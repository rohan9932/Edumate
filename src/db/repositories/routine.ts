import { asc, eq, inArray } from 'drizzle-orm';

import { db } from '@/db/client';
import { nowMs, runInTransaction } from '@/db/repositories/base';
import { courses, routineEntries, routineSettings } from '@/db/schema';
import type { ParsedRoutine } from '@/lib/routineFormat';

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
  viewMode?: 'vertical' | 'horizontal';
  showCourseTitle?: boolean;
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
          viewMode: input.viewMode ?? existing.viewMode,
          showCourseTitle: input.showCourseTitle ?? existing.showCourseTitle,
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
        viewMode: input.viewMode ?? 'vertical',
        showCourseTitle: input.showCourseTitle ?? false,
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

/** Purges a semester's existing routine, then imports settings and entries from a parsed .routine file, creating missing courses. */
export function importParsedRoutine(semesterId: number, parsed: ParsedRoutine): void {
  const now = nowMs();
  const activeDaysJson = JSON.stringify(parsed.activeDays);

  runInTransaction((tx) => {
    // Purge the existing routine before importing so stale entries/settings never survive.
    tx.delete(routineEntries).where(eq(routineEntries.semesterId, semesterId)).run();
    tx.delete(routineSettings).where(eq(routineSettings.semesterId, semesterId)).run();

    tx.insert(routineSettings)
      .values({
        semesterId,
        slotCount: parsed.slotCount,
        slotDurationMin: parsed.slotDurationMin,
        labSpanSlots: parsed.labSpanSlots,
        startTime: parsed.startTime,
        activeDays: activeDaysJson,
        viewMode: parsed.viewMode,
        showCourseTitle: parsed.showCourseTitle,
        updatedAt: now,
      })
      .run();

    const semesterCourses = tx
      .select()
      .from(courses)
      .where(eq(courses.semesterId, semesterId))
      .all();

    const courseIdByKey = new Map<string, number>();
    for (const course of semesterCourses) {
      const key = course.code?.trim().toLowerCase() || course.name.trim().toLowerCase();
      if (key) courseIdByKey.set(key, course.id);
    }

    for (const entry of parsed.entries) {
      const lookupKey =
        entry.courseCode.trim().toLowerCase() || entry.courseName.trim().toLowerCase();
      let courseId = courseIdByKey.get(lookupKey);

      if (courseId === undefined) {
        const created = tx
          .insert(courses)
          .values({
            semesterId,
            name: entry.courseName,
            code: entry.courseCode || null,
            teacherName: '',
            overview: '',
            credit: entry.courseType === 'lab' ? 1.5 : 3,
            type: entry.courseType,
            createdAt: now,
          })
          .returning()
          .get();
        if (!created) throw new Error(`Failed to create course "${entry.courseName}".`);
        courseId = created.id;
        courseIdByKey.set(lookupKey, courseId);
      }

      tx.insert(routineEntries)
        .values({
          semesterId,
          courseId,
          dayOfWeek: entry.dayOfWeek,
          startSlot: entry.startSlot,
          spanSlots: entry.spanSlots,
          room: entry.room,
          stackOrder: entry.stackOrder,
        })
        .run();
    }
  });
}
