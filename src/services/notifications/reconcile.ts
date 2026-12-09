import { AppState } from 'react-native';

import {
  getFuturePlannedRows,
  loadPlannerSnapshot,
  markNotificationCancelled,
  upsertPlannedNotification,
} from '@/db/repositories/notifications';
import { planNotifications } from '@/lib/notifications';
import { registerNotificationChannels } from '@/services/notifications/channels';
import { getNotificationPermissionStatus } from '@/services/notifications/permissions';
import {
  cancelLocalNotification,
  getAllScheduledNotifications,
  scheduleLocalNotification,
} from '@/services/notifications/scheduler';

let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let runningPromise: Promise<void> | null = null;
let rerunRequested = false;

async function runReconcilePass(forceReschedule = false): Promise<void> {
  await registerNotificationChannels();
  const nowMs = Date.now();
  const existingRows = getFuturePlannedRows(nowMs);
  const { granted } = await getNotificationPermissionStatus();

  if (!granted) {
    for (const row of existingRows) {
      await cancelLocalNotification(row.osNotificationId);
      markNotificationCancelled(row.id);
    }
    return;
  }

  const snapshot = loadPlannerSnapshot(nowMs);
  const desired = planNotifications(snapshot);
  const desiredByKey = new Map(desired.map((item) => [item.dedupeKey, item]));
  const existingByKey = new Map(existingRows.map((row) => [row.dedupeKey, row]));

  const osScheduled = await getAllScheduledNotifications();
  const osScheduledIds = new Set(osScheduled.map((req) => req.identifier));

  for (const row of existingRows) {
    const next = desiredByKey.get(row.dedupeKey);
    const unchanged =
      !forceReschedule &&
      next !== undefined &&
      next.fireAt === row.fireAt &&
      next.title === row.title &&
      next.body === row.body &&
      row.osNotificationId !== null &&
      osScheduledIds.has(row.osNotificationId);

    if (!unchanged) {
      await cancelLocalNotification(row.osNotificationId);
      if (!next) {
        markNotificationCancelled(row.id);
      }
    }
  }

  for (const item of desired) {
    const existing = existingByKey.get(item.dedupeKey);
    const alreadyScheduled =
      !forceReschedule &&
      existing !== undefined &&
      existing.fireAt === item.fireAt &&
      existing.title === item.title &&
      existing.body === item.body &&
      existing.osNotificationId !== null &&
      osScheduledIds.has(existing.osNotificationId);

    if (alreadyScheduled) continue;

    const osId = await scheduleLocalNotification({
      title: item.title,
      body: item.body,
      fireAtMs: item.fireAt,
      channelId: item.channelId,
      data: {
        dedupeKey: item.dedupeKey,
        type: item.type,
        refType: item.refType,
        refId: item.refId,
      },
    });
    upsertPlannedNotification(item, osId);
  }
}

let forceRescheduleRequested = false;

/** Runs a serialized 14-day / 60-pending notification reconcile pass. */
export async function reconcileNotifications(forceReschedule = false): Promise<void> {
  if (forceReschedule) {
    forceRescheduleRequested = true;
  }
  if (runningPromise) {
    rerunRequested = true;
    return runningPromise;
  }

  runningPromise = (async () => {
    try {
      do {
        rerunRequested = false;
        const shouldForce = forceRescheduleRequested;
        forceRescheduleRequested = false;
        await runReconcilePass(shouldForce);
      } while (rerunRequested || forceRescheduleRequested);
    } finally {
      runningPromise = null;
    }
  })();

  return runningPromise;
}

/** Schedules a debounced reconciliation after relevant DB writes. */
export function requestReconcile(): void {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    void reconcileNotifications();
  }, 350);
}

/** Starts initial reconcile and re-reconciles whenever the app returns to foreground. */
export function startNotificationReconciler(): () => void {
  void reconcileNotifications();
  const sub = AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      void reconcileNotifications();
    }
  });
  return () => sub.remove();
}
