import {
  clearAllGoogleCalendarLinks,
  deleteGoogleCalendarLinkById,
  getAllGoogleCalendarLinks,
  getSyncableRoutineData,
  getSyncableTasks,
  upsertGoogleCalendarLink,
} from '@/db/repositories/googleSync';
import { getSettings, updateSettings } from '@/db/repositories/settings';
import {
  buildRoutineCalendarEvent,
  buildTaskCalendarEvent,
  computeCalendarSyncPlan,
  hashCalendarPayload,
  type DesiredCalendarEvent,
  type GoogleCalendarEventInput,
} from '@/lib/googleCalendar';
import { disconnectGoogleAccount, getValidGoogleAccessToken } from '@/services/googleAuth';

const CALENDAR_EVENTS_BASE = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
const DEBOUNCE_MS = 600;

export interface CalendarSyncResult {
  synced: boolean;
  created: number;
  updated: number;
  deleted: number;
  error?: string;
}

let activeSyncPromise: Promise<CalendarSyncResult> | null = null;
let resyncRequested = false;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

function getDeviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

async function createRemoteEvent(
  accessToken: string,
  payload: GoogleCalendarEventInput
): Promise<string> {
  const res = await fetch(CALENDAR_EVENTS_BASE, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Google Calendar create failed (${res.status})`);
  }
  const data = (await res.json()) as { id?: string };
  if (!data.id) {
    throw new Error('Google Calendar create response missing event id.');
  }
  return data.id;
}

async function updateRemoteEvent(
  accessToken: string,
  eventId: string,
  payload: GoogleCalendarEventInput
): Promise<string> {
  const res = await fetch(`${CALENDAR_EVENTS_BASE}/${encodeURIComponent(eventId)}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (res.status === 404 || res.status === 410) {
    return createRemoteEvent(accessToken, payload);
  }
  if (!res.ok) {
    throw new Error(`Google Calendar update failed (${res.status})`);
  }
  return eventId;
}

async function deleteRemoteEvent(accessToken: string, eventId: string): Promise<void> {
  const res = await fetch(`${CALENDAR_EVENTS_BASE}/${encodeURIComponent(eventId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (res.status === 404 || res.status === 410 || res.ok) {
    return;
  }
  throw new Error(`Google Calendar delete failed (${res.status})`);
}

function collectDesiredEvents(): DesiredCalendarEvent[] {
  const desired: DesiredCalendarEvent[] = [];
  const timeZone = getDeviceTimeZone();

  for (const task of getSyncableTasks()) {
    const payload = buildTaskCalendarEvent(task);
    if (!payload) continue;
    desired.push({
      entityType: 'task',
      entityId: task.id,
      payload,
      syncHash: hashCalendarPayload(payload),
    });
  }

  const { settings: routineSettings, entries } = getSyncableRoutineData();
  if (routineSettings) {
    for (const entry of entries) {
      const payload = buildRoutineCalendarEvent(entry, routineSettings, timeZone);
      if (!payload) continue;
      desired.push({
        entityType: 'routine_entry',
        entityId: entry.id,
        payload,
        syncHash: hashCalendarPayload(payload),
      });
    }
  }

  return desired;
}

async function executeSync(): Promise<CalendarSyncResult> {
  const currentSettings = getSettings();
  if (!currentSettings?.googleCalendarConnected) {
    return { synced: false, created: 0, updated: 0, deleted: 0 };
  }

  const accessToken = await getValidGoogleAccessToken();
  if (!accessToken) {
    const msg = 'Session expired. Reconnect Google Calendar in Settings.';
    updateSettings({ googleLastSyncError: msg });
    return { synced: false, created: 0, updated: 0, deleted: 0, error: msg };
  }

  try {
    const desired = collectDesiredEvents();
    const existing = getAllGoogleCalendarLinks();
    const plan = computeCalendarSyncPlan(desired, existing);

    for (const item of plan.toCreate) {
      const googleEventId = await createRemoteEvent(accessToken, item.payload);
      upsertGoogleCalendarLink(item.entityType, item.entityId, googleEventId, item.syncHash);
    }

    for (const { desired: item, link } of plan.toUpdate) {
      const googleEventId = await updateRemoteEvent(
        accessToken,
        link.googleEventId,
        item.payload
      );
      upsertGoogleCalendarLink(item.entityType, item.entityId, googleEventId, item.syncHash);
    }

    for (const link of plan.toDelete) {
      await deleteRemoteEvent(accessToken, link.googleEventId);
      deleteGoogleCalendarLinkById(link.id);
    }

    updateSettings({
      googleLastSyncAt: Date.now(),
      googleLastSyncError: null,
    });

    return {
      synced: true,
      created: plan.toCreate.length,
      updated: plan.toUpdate.length,
      deleted: plan.toDelete.length,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Google Calendar sync failed.';
    updateSettings({ googleLastSyncError: msg });
    return { synced: false, created: 0, updated: 0, deleted: 0, error: msg };
  }
}

/** Runs an immediate one-way sync to the user's primary Google Calendar (single-flight). */
export async function syncGoogleCalendarNow(): Promise<CalendarSyncResult> {
  if (activeSyncPromise) {
    resyncRequested = true;
    return activeSyncPromise;
  }

  activeSyncPromise = (async () => {
    let result = await executeSync();
    while (resyncRequested) {
      resyncRequested = false;
      result = await executeSync();
    }
    return result;
  })();

  try {
    return await activeSyncPromise;
  } finally {
    activeSyncPromise = null;
  }
}

/** Schedules a debounced, non-blocking background sync when Google Calendar is connected. */
export function requestCalendarSync(): void {
  const currentSettings = getSettings();
  if (!currentSettings?.googleCalendarConnected) return;

  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    void syncGoogleCalendarNow();
  }, DEBOUNCE_MS);
}

/** Disconnects Google Calendar, clears local sync state, and optionally deletes synced events. */
export async function disconnectAndCleanupGoogleCalendar(
  removeRemoteEvents: boolean
): Promise<void> {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }

  if (removeRemoteEvents) {
    const accessToken = await getValidGoogleAccessToken();
    if (accessToken) {
      const links = getAllGoogleCalendarLinks();
      for (const link of links) {
        try {
          await deleteRemoteEvent(accessToken, link.googleEventId);
        } catch {
          // Best-effort remote cleanup; never block disconnecting
        }
      }
    }
  }

  clearAllGoogleCalendarLinks();
  await disconnectGoogleAccount();
  updateSettings({
    googleCalendarConnected: false,
    googleAccountEmail: null,
    googleLastSyncAt: null,
    googleLastSyncError: null,
  });
}
