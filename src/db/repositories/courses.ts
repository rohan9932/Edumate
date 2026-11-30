import { asc, desc, eq } from 'drizzle-orm';

import { db } from '@/db/client';
import { nowMs, runInTransaction } from '@/db/repositories/base';
import { courses, semesters } from '@/db/schema';

export type SemesterRecord = typeof semesters.$inferSelect;
export type CourseRecord = typeof courses.$inferSelect;
export type CourseType = 'theory' | 'lab';

export interface CreateCourseInput {
  semesterId: number;
  name: string;
  code?: string | null;
  teacherName?: string;
  overview?: string;
  credit: number;
  type: CourseType;
}

export interface UpdateCourseInput {
  name: string;
  code?: string | null;
  teacherName?: string;
  overview?: string;
  credit: number;
  type: CourseType;
}

export function activeSemesterQuery() {
  return db
    .select()
    .from(semesters)
    .where(eq(semesters.isArchived, false))
    .orderBy(desc(semesters.id))
    .limit(1);
}

export function archivedSemestersQuery() {
  return db
    .select()
    .from(semesters)
    .where(eq(semesters.isArchived, true))
    .orderBy(desc(semesters.archivedAt), desc(semesters.id));
}

export function semesterByIdQuery(semesterId: number) {
  return db.select().from(semesters).where(eq(semesters.id, semesterId)).limit(1);
}

export function allCoursesQuery() {
  return db.select().from(courses);
}

export function coursesBySemesterQuery(semesterId: number) {
  return db
    .select()
    .from(courses)
    .where(eq(courses.semesterId, semesterId))
    .orderBy(asc(courses.createdAt), asc(courses.id));
}

export function createSemester(name: string): SemesterRecord {
  const cleanName = name.trim();
  const rows = db
    .insert(semesters)
    .values({
      name: cleanName,
      isArchived: false,
      createdAt: nowMs(),
      archivedAt: null,
    })
    .returning()
    .all();

  const created = rows[0];
  if (!created) {
    throw new Error('Failed to create semester.');
  }
  return created;
}

export function archiveSemester(id: number): void {
  db.update(semesters)
    .set({
      isArchived: true,
      archivedAt: nowMs(),
    })
    .where(eq(semesters.id, id))
    .run();
}

export function reviveSemester(id: number): void {
  const now = nowMs();
  runInTransaction((tx) => {
    tx.update(semesters)
      .set({
        isArchived: true,
        archivedAt: now,
      })
      .where(eq(semesters.isArchived, false))
      .run();

    tx.update(semesters)
      .set({
        isArchived: false,
        archivedAt: null,
      })
      .where(eq(semesters.id, id))
      .run();
  });
}

export function deleteArchivedSemesters(): void {
  db.delete(semesters).where(eq(semesters.isArchived, true)).run();
}

export function createCourse(input: CreateCourseInput): CourseRecord {
  const cleanName = input.name.trim();
  const cleanCode = input.code?.trim() ? input.code.trim() : null;
  const cleanTeacher = input.teacherName?.trim() ?? '';
  const cleanOverview = input.overview?.trim() ?? '';

  const rows = db
    .insert(courses)
    .values({
      semesterId: input.semesterId,
      name: cleanName,
      code: cleanCode,
      teacherName: cleanTeacher,
      overview: cleanOverview,
      credit: input.credit,
      type: input.type,
      createdAt: nowMs(),
    })
    .returning()
    .all();

  const created = rows[0];
  if (!created) {
    throw new Error('Failed to create course.');
  }
  return created;
}

export function updateCourse(id: number, input: UpdateCourseInput): void {
  const cleanName = input.name.trim();
  const cleanCode = input.code?.trim() ? input.code.trim() : null;
  const cleanTeacher = input.teacherName?.trim() ?? '';
  const cleanOverview = input.overview?.trim() ?? '';

  db.update(courses)
    .set({
      name: cleanName,
      code: cleanCode,
      teacherName: cleanTeacher,
      overview: cleanOverview,
      credit: input.credit,
      type: input.type,
    })
    .where(eq(courses.id, id))
    .run();
}

export function deleteCourse(id: number): void {
  db.delete(courses).where(eq(courses.id, id)).run();
}
