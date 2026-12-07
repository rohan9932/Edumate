import { addDays, formatLocalDate, formatMinutesAsHHMM, parseHHMMToMinutes } from '@/lib/dates';

export const ICAL_WEEKDAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'] as const;

export type SyncEntityType = 'task' | 'routine_entry';

export interface GoogleCalendarEventInput {
  summary: string;
  description?: string;
  location?: string;
  start: { date: string } | { dateTime: string; timeZone: string };
  end: { date: string } | { dateTime: string; timeZone: string };
  recurrence?: string[];
}

export interface SyncableTask {
  id: number;
  name: string;
  priority: 'P1' | 'P2' | 'P3' | 'P4';
  description: string | null;
  dueDate: string | null;
  completedAt: number | null;
  hiddenAt: number | null;
}

export interface SyncableRoutineEntry {
  id: number;
  courseName: string;
  courseCode: string | null;
  courseType: 'theory' | 'lab';
  dayOfWeek: number;
  startSlot: number;
  spanSlots: number;
  room: string;
}

export interface SyncableRoutineSettings {
  startTime: string;
  slotDurationMin: number;
  activeDays: number[];
  semesterCreatedAt: number;
}

export interface DesiredCalendarEvent {
  entityType: SyncEntityType;
  entityId: number;
  payload: GoogleCalendarEventInput;
  syncHash: string;
}

export interface ExistingCalendarLink {
  id: number;
  entityType: SyncEntityType;
  entityId: number;
  googleEventId: string;
  syncHash: string;
}

export interface CalendarSyncPlan {
  toCreate: DesiredCalendarEvent[];
  toUpdate: { desired: DesiredCalendarEvent; link: ExistingCalendarLink }[];
  toDelete: ExistingCalendarLink[];
}

/** Computes a deterministic non-cryptographic hash for sync payload diffing. */
export function hashCalendarPayload(payload: GoogleCalendarEventInput): string {
  const json = JSON.stringify(payload);
  let hash = 0x811c9dc5;
  for (let i = 0; i < json.length; i += 1) {
    hash ^= json.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

/** Builds a Google Calendar all-day event payload for an active dated task, or null if skipped. */
export function buildTaskCalendarEvent(task: SyncableTask): GoogleCalendarEventInput | null {
  if (!task.dueDate || task.completedAt !== null || task.hiddenAt !== null) {
    return null;
  }
  const payload: GoogleCalendarEventInput = {
    summary: `[${task.priority}] ${task.name}`,
    start: { date: task.dueDate },
    end: { date: addDays(task.dueDate, 1) },
  };
  if (task.description && task.description.trim().length > 0) {
    payload.description = task.description.trim();
  }
  return payload;
}

/** Finds the first YYYY-MM-DD on or after anchorDate with the given weekday (0=Sun..6=Sat). */
export function firstWeekdayOnOrAfter(anchorDateStr: string, dayOfWeek: number): string {
  const normalizedDay = ((dayOfWeek % 7) + 7) % 7;
  const anchor = new Date(
    Number(anchorDateStr.slice(0, 4)),
    Number(anchorDateStr.slice(5, 7)) - 1,
    Number(anchorDateStr.slice(8, 10))
  );
  const delta = (normalizedDay - anchor.getDay() + 7) % 7;
  return addDays(anchorDateStr, delta);
}

/** Builds a weekly recurring Google Calendar event for a routine entry, or null if inactive. */
export function buildRoutineCalendarEvent(
  entry: SyncableRoutineEntry,
  settings: SyncableRoutineSettings,
  timeZone: string
): GoogleCalendarEventInput | null {
  if (!settings.activeDays.includes(entry.dayOfWeek)) {
    return null;
  }
  if (entry.dayOfWeek < 0 || entry.dayOfWeek > 6) {
    return null;
  }

  const baseStartMin = parseHHMMToMinutes(settings.startTime);
  const startMin = baseStartMin + entry.startSlot * settings.slotDurationMin;
  const endMin = startMin + Math.max(1, entry.spanSlots) * settings.slotDurationMin;

  // Cap within a single day if slots wrap past midnight
  if (endMin > 24 * 60 || startMin < 0) {
    return null;
  }

  const anchorDate = formatLocalDate(new Date(settings.semesterCreatedAt));
  const firstDate = firstWeekdayOnOrAfter(anchorDate, entry.dayOfWeek);
  const startHHMM = formatMinutesAsHHMM(startMin);
  const endHHMM = formatMinutesAsHHMM(endMin);
  const icalDay = ICAL_WEEKDAYS[entry.dayOfWeek];

  const summary =
    entry.courseCode && entry.courseCode.trim().length > 0
      ? `${entry.courseCode.trim()} — ${entry.courseName}`
      : entry.courseName;

  const typeLabel = entry.courseType === 'lab' ? 'Lab' : 'Theory';

  const payload: GoogleCalendarEventInput = {
    summary,
    description: `Edumate class routine (${typeLabel})`,
    start: { dateTime: `${firstDate}T${startHHMM}:00`, timeZone },
    end: { dateTime: `${firstDate}T${endHHMM}:00`, timeZone },
    recurrence: [`RRULE:FREQ=WEEKLY;BYDAY=${icalDay}`],
  };

  if (entry.room.trim().length > 0) {
    payload.location = entry.room.trim();
  }

  return payload;
}

/** Computes create/update/delete operations between desired events and stored links. */
export function computeCalendarSyncPlan(
  desired: DesiredCalendarEvent[],
  existing: ExistingCalendarLink[]
): CalendarSyncPlan {
  const existingMap = new Map<string, ExistingCalendarLink>();
  for (const link of existing) {
    existingMap.set(`${link.entityType}:${link.entityId}`, link);
  }

  const desiredKeys = new Set<string>();
  const toCreate: DesiredCalendarEvent[] = [];
  const toUpdate: CalendarSyncPlan['toUpdate'] = [];

  for (const item of desired) {
    const key = `${item.entityType}:${item.entityId}`;
    desiredKeys.add(key);
    const prev = existingMap.get(key);
    if (!prev) {
      toCreate.push(item);
    } else if (prev.syncHash !== item.syncHash) {
      toUpdate.push({ desired: item, link: prev });
    }
  }

  const toDelete = existing.filter(
    (link) => !desiredKeys.has(`${link.entityType}:${link.entityId}`)
  );

  return { toCreate, toUpdate, toDelete };
}
