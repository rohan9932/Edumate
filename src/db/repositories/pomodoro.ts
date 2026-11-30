import { eq } from 'drizzle-orm';

import { db } from '@/db/client';
import { notifications, pomodoroState } from '@/db/schema';
import {
  DEFAULT_POMODORO_DURATIONS,
  type PomodoroDurations,
  type PomodoroPhase,
  type PomodoroStatus,
} from '@/lib/pomodoro';

export type PomodoroStateRecord = typeof pomodoroState.$inferSelect;

const POMODORO_DEDUPE_KEY = 'pomodoro:active';

export function pomodoroStateQuery() {
  return db.select().from(pomodoroState).where(eq(pomodoroState.id, 1)).limit(1);
}

export function ensurePomodoroRow(): PomodoroStateRecord {
  const existing = db.select().from(pomodoroState).where(eq(pomodoroState.id, 1)).get();
  if (existing) return existing;

  const rows = db
    .insert(pomodoroState)
    .values({
      id: 1,
      phase: 'focus',
      status: 'idle',
      round: 1,
      focusMin: DEFAULT_POMODORO_DURATIONS.focusMin,
      shortBreakMin: DEFAULT_POMODORO_DURATIONS.shortBreakMin,
      longBreakMin: DEFAULT_POMODORO_DURATIONS.longBreakMin,
      roundsBeforeLong: DEFAULT_POMODORO_DURATIONS.roundsBeforeLong,
      phaseEndAt: null,
      remainingMs: null,
    })
    .returning()
    .all();

  const created = rows[0];
  if (!created) throw new Error('Failed to initialize pomodoro state.');
  return created;
}

export function savePomodoroState(
  patch: Partial<{
    phase: PomodoroPhase;
    status: PomodoroStatus;
    round: number;
    focusMin: number;
    shortBreakMin: number;
    longBreakMin: number;
    roundsBeforeLong: number;
    phaseEndAt: number | null;
    remainingMs: number | null;
  }>
): void {
  ensurePomodoroRow();
  db.update(pomodoroState).set(patch).where(eq(pomodoroState.id, 1)).run();
}

export function updatePomodoroDurations(durations: Partial<PomodoroDurations>): void {
  ensurePomodoroRow();
  db.update(pomodoroState).set(durations).where(eq(pomodoroState.id, 1)).run();
}

export function getActivePomodoroOsNotificationId(): string | null {
  const row = db
    .select()
    .from(notifications)
    .where(eq(notifications.dedupeKey, POMODORO_DEDUPE_KEY))
    .get();
  if (!row || row.isCancelled) return null;
  return row.osNotificationId;
}

export function savePomodoroNotificationRow(
  title: string,
  body: string,
  fireAt: number,
  osNotificationId: string | null
): void {
  const existing = db
    .select()
    .from(notifications)
    .where(eq(notifications.dedupeKey, POMODORO_DEDUPE_KEY))
    .get();

  if (existing) {
    db.update(notifications)
      .set({
        type: 'pomodoro',
        title,
        body,
        fireAt,
        isCancelled: false,
        osNotificationId,
        refType: 'pomodoro',
        refId: 1,
      })
      .where(eq(notifications.id, existing.id))
      .run();
    return;
  }

  db.insert(notifications)
    .values({
      dedupeKey: POMODORO_DEDUPE_KEY,
      type: 'pomodoro',
      title,
      body,
      fireAt,
      isCancelled: false,
      osNotificationId,
      refType: 'pomodoro',
      refId: 1,
    })
    .run();
}

export function markPomodoroNotificationCancelled(): void {
  db.update(notifications)
    .set({ isCancelled: true, osNotificationId: null })
    .where(eq(notifications.dedupeKey, POMODORO_DEDUPE_KEY))
    .run();
}
