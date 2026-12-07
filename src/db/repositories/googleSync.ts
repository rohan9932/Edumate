import { and, eq } from 'drizzle-orm';

import { db } from '@/db/client';
import {
  courses,
  googleCalendarEvents,
  routineEntries,
  routineSettings,
  semesters,
  tasks,
} from '@/db/schema';
import type {
  ExistingCalendarLink,
  SyncableRoutineEntry,
  SyncableRoutineSettings,
  SyncableTask,
  SyncEntityType,
} from '@/lib/googleCalendar';
import { parseActiveDays } from '@/lib/routine';

export function getAllGoogleCalendarLinks(): ExistingCalendarLink[] {
  return db.select().from(googleCalendarEvents).all();
}

export function upsertGoogleCalendarLink(
  entityType: SyncEntityType,
  entityId: number,
  googleEventId: string,
  syncHash: string
): void {
  const now = Date.now();
  const existing = db
    .select()
    .from(googleCalendarEvents)
    .where(
      and(
        eq(googleCalendarEvents.entityType, entityType),
        eq(googleCalendarEvents.entityId, entityId)
      )
    )
    .get();

  if (existing) {
    db.update(googleCalendarEvents)
      .set({ googleEventId, syncHash, updatedAt: now })
      .where(eq(googleCalendarEvents.id, existing.id))
      .run();
  } else {
    db.insert(googleCalendarEvents)
      .values({ entityType, entityId, googleEventId, syncHash, updatedAt: now })
      .run();
  }
}

export function deleteGoogleCalendarLinkById(id: number): void {
  db.delete(googleCalendarEvents).where(eq(googleCalendarEvents.id, id)).run();
}

export function clearAllGoogleCalendarLinks(): void {
  db.delete(googleCalendarEvents).run();
}

export function getSyncableTasks(): SyncableTask[] {
  return db
    .select({
      id: tasks.id,
      name: tasks.name,
      priority: tasks.priority,
      description: tasks.description,
      dueDate: tasks.dueDate,
      completedAt: tasks.completedAt,
      hiddenAt: tasks.hiddenAt,
    })
    .from(tasks)
    .all();
}

export function getSyncableRoutineData(): {
  settings: SyncableRoutineSettings | null;
  entries: SyncableRoutineEntry[];
} {
  const activeSemester = db
    .select()
    .from(semesters)
    .where(eq(semesters.isArchived, false))
    .limit(1)
    .get();

  if (!activeSemester) {
    return { settings: null, entries: [] };
  }

  const rSettings = db
    .select()
    .from(routineSettings)
    .where(eq(routineSettings.semesterId, activeSemester.id))
    .limit(1)
    .get();

  if (!rSettings) {
    return { settings: null, entries: [] };
  }

  const rows = db
    .select({
      id: routineEntries.id,
      courseName: courses.name,
      courseCode: courses.code,
      courseType: courses.type,
      dayOfWeek: routineEntries.dayOfWeek,
      startSlot: routineEntries.startSlot,
      spanSlots: routineEntries.spanSlots,
      room: routineEntries.room,
    })
    .from(routineEntries)
    .innerJoin(courses, eq(routineEntries.courseId, courses.id))
    .where(eq(routineEntries.semesterId, activeSemester.id))
    .all();

  return {
    settings: {
      startTime: rSettings.startTime,
      slotDurationMin: rSettings.slotDurationMin,
      activeDays: parseActiveDays(rSettings.activeDays),
      semesterCreatedAt: activeSemester.createdAt,
    },
    entries: rows,
  };
}
