import { asc, eq, inArray } from 'drizzle-orm';

import { db } from '@/db/client';
import { nowMs, runInTransaction } from '@/db/repositories/base';
import { courses, routineEntries, routineSettings } from '@/db/schema';

export type RoutineSettingsRecord = typeof routineSettings.$inferSelect;
export type RoutineEntryRecord = typeof routineEntries.$inferSelect;

export interface RoutineEntryWithCourse extends RoutineEntryRecord {
  courseName: string;
  courseCode: string | null;
  courseType: 'theory' | 'lab';
}

export interface SaveRoutineSettingsInput {
  semesterId: number;
  slotCount: number;
  slotDurationMin: number;
  labSpanSlots?: number;
  startTime: string;
  activeDays: number[];
  pruneEntryIds?: number[];
}

export interface SaveRoutineEntryInput {
  semesterId: number;
  courseId: number;
  dayOfWeek: number;
  startSlot: number;
  spanSlots: number;
  room: string;
  stackOrder: number;
}

export function routineSettingsBySemesterQuery(semesterId: number) {
  return db
    .select()
    .from(routineSettings)
    .where(eq(routineSettings.semesterId, semesterId))
    .limit(1);
}

export function routineEntriesWithCoursesQuery(semesterId: number) {
  return db
    .select({
      id: routineEntries.id,
      semesterId: routineEntries.semesterId,
      courseId: routineEntries.courseId,
      dayOfWeek: routineEntries.dayOfWeek,
      startSlot: routineEntries.startSlot,
      spanSlots: routineEntries.spanSlots,
      room: routineEntries.room,
      stackOrder: routineEntries.stackOrder,
      courseName: courses.name,
      courseCode: courses.code,
      courseType: courses.type,
    })
    .from(routineEntries)
    .innerJoin(courses, eq(routineEntries.courseId, courses.id))
    .where(eq(routineEntries.semesterId, semesterId))
    .orderBy(
      asc(routineEntries.dayOfWeek),
      asc(routineEntries.startSlot),
      asc(routineEntries.stackOrder),
      asc(routineEntries.id)
    );
}

export function saveRoutineSettings(input: SaveRoutineSettingsInput): void {
  const activeDaysJson = JSON.stringify(input.activeDays);
  const now = nowMs();

  runInTransaction((tx) => {
    if (input.pruneEntryIds && input.pruneEntryIds.length > 0) {
      tx.delete(routineEntries).where(inArray(routineEntries.id, input.pruneEntryIds)).run();
    }

    const existing = tx
      .select()
      .from(routineSettings)
      .where(eq(routineSettings.semesterId, input.semesterId))
      .get();

    if (existing) {
      tx.update(routineSettings)
        .set({
          slotCount: input.slotCount,
          slotDurationMin: input.slotDurationMin,
          labSpanSlots: input.labSpanSlots ?? existing.labSpanSlots,
          startTime: input.startTime,
          activeDays: activeDaysJson,
          updatedAt: now,
        })
        .where(eq(routineSettings.id, existing.id))
        .run();
      return;
    }

    tx.insert(routineSettings)
      .values({
        semesterId: input.semesterId,
        slotCount: input.slotCount,
        slotDurationMin: input.slotDurationMin,
        labSpanSlots: input.labSpanSlots ?? 3,
        startTime: input.startTime,
        activeDays: activeDaysJson,
        updatedAt: now,
      })
      .run();
  });
}

export function createRoutineEntry(input: SaveRoutineEntryInput): RoutineEntryRecord {
  const rows = db
    .insert(routineEntries)
    .values({
      semesterId: input.semesterId,
      courseId: input.courseId,
      dayOfWeek: input.dayOfWeek,
      startSlot: input.startSlot,
      spanSlots: input.spanSlots,
      room: input.room.trim(),
      stackOrder: input.stackOrder,
    })
    .returning()
    .all();

  const created = rows[0];
  if (!created) throw new Error('Failed to create routine entry.');
  return created;
}

export function updateRoutineEntry(
  id: number,
  input: Omit<SaveRoutineEntryInput, 'semesterId'>
): void {
  db.update(routineEntries)
    .set({
      courseId: input.courseId,
      dayOfWeek: input.dayOfWeek,
      startSlot: input.startSlot,
      spanSlots: input.spanSlots,
      room: input.room.trim(),
      stackOrder: input.stackOrder,
    })
    .where(eq(routineEntries.id, id))
    .run();
}

export function deleteRoutineEntry(id: number): void {
  db.delete(routineEntries).where(eq(routineEntries.id, id)).run();
}
