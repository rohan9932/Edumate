import { and, asc, desc, eq } from 'drizzle-orm';

import { db } from '@/db/client';
import { nowMs, runInTransaction } from '@/db/repositories/base';
import { habitLogs, habits, habitSchedules } from '@/db/schema';
import { getTodayDateString } from '@/lib/dates';

export type HabitRecord = typeof habits.$inferSelect;
export type HabitScheduleRecord = typeof habitSchedules.$inferSelect;
export type HabitLogRecord = typeof habitLogs.$inferSelect;

export interface CreateHabitInput {
  name: string;
  question: string;
  frequencyDays: number;
  reminderTime?: string | null;
  notes?: string | null;
}

export interface UpdateHabitInput {
  name: string;
  question: string;
  frequencyDays: number;
  reminderTime?: string | null;
  notes?: string | null;
}

export function allHabitsQuery() {
  return db.select().from(habits).orderBy(asc(habits.createdAt), asc(habits.id));
}

export function allHabitSchedulesQuery() {
  return db
    .select()
    .from(habitSchedules)
    .orderBy(asc(habitSchedules.effectiveFrom), asc(habitSchedules.id));
}

export function allHabitLogsQuery() {
  return db.select().from(habitLogs);
}

export function habitByIdQuery(id: number) {
  return db.select().from(habits).where(eq(habits.id, id)).limit(1);
}

export function habitSchedulesByHabitQuery(habitId: number) {
  return db
    .select()
    .from(habitSchedules)
    .where(eq(habitSchedules.habitId, habitId))
    .orderBy(asc(habitSchedules.effectiveFrom), asc(habitSchedules.id));
}

export function habitLogsByHabitQuery(habitId: number) {
  return db.select().from(habitLogs).where(eq(habitLogs.habitId, habitId));
}

export function createHabit(
  input: CreateHabitInput,
  todayDateStr: string = getTodayDateString()
): HabitRecord {
  const cleanNotes = input.notes?.trim() ? input.notes.trim() : null;

  return runInTransaction((tx) => {
    const rows = tx
      .insert(habits)
      .values({
        name: input.name.trim(),
        question: input.question.trim(),
        reminderTime: input.reminderTime ?? null,
        notes: cleanNotes,
        createdAt: nowMs(),
      })
      .returning()
      .all();

    const created = rows[0];
    if (!created) throw new Error('Failed to create habit.');

    tx.insert(habitSchedules)
      .values({
        habitId: created.id,
        frequencyDays: Math.max(1, Math.trunc(input.frequencyDays)),
        effectiveFrom: todayDateStr,
      })
      .run();

    return created;
  });
}

export function updateHabit(
  id: number,
  input: UpdateHabitInput,
  todayDateStr: string = getTodayDateString()
): void {
  const cleanNotes = input.notes?.trim() ? input.notes.trim() : null;
  const nextFrequency = Math.max(1, Math.trunc(input.frequencyDays));

  runInTransaction((tx) => {
    tx.update(habits)
      .set({
        name: input.name.trim(),
        question: input.question.trim(),
        reminderTime: input.reminderTime ?? null,
        notes: cleanNotes,
      })
      .where(eq(habits.id, id))
      .run();

    const latest = tx
      .select()
      .from(habitSchedules)
      .where(eq(habitSchedules.habitId, id))
      .orderBy(desc(habitSchedules.effectiveFrom), desc(habitSchedules.id))
      .get();

    if (!latest || latest.frequencyDays !== nextFrequency) {
      if (latest && latest.effectiveFrom === todayDateStr) {
        tx.update(habitSchedules)
          .set({ frequencyDays: nextFrequency })
          .where(eq(habitSchedules.id, latest.id))
          .run();
      } else {
        tx.insert(habitSchedules)
          .values({
            habitId: id,
            frequencyDays: nextFrequency,
            effectiveFrom: todayDateStr,
          })
          .run();
      }
    }
  });
}

export function toggleHabitToday(
  habitId: number,
  todayDateStr: string = getTodayDateString()
): boolean {
  return runInTransaction((tx) => {
    const existing = tx
      .select()
      .from(habitLogs)
      .where(and(eq(habitLogs.habitId, habitId), eq(habitLogs.date, todayDateStr)))
      .get();

    if (existing) {
      tx.delete(habitLogs).where(eq(habitLogs.id, existing.id)).run();
      return false;
    }

    tx.insert(habitLogs)
      .values({
        habitId,
        date: todayDateStr,
        isDone: true,
        loggedAt: nowMs(),
      })
      .run();
    return true;
  });
}

export function deleteHabit(id: number): void {
  db.delete(habits).where(eq(habits.id, id)).run();
}
