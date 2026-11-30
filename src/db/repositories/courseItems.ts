import { asc, eq } from 'drizzle-orm';

import { db } from '@/db/client';
import { nowMs, runInTransaction } from '@/db/repositories/base';
import { assignments, courses, exams, topics } from '@/db/schema';

export type TopicRecord = typeof topics.$inferSelect;
export type AssignmentRecord = typeof assignments.$inferSelect;
export type ExamRecord = typeof exams.$inferSelect;
export type AssignmentStatus = 'not_started' | 'working' | 'finished';

export interface TopicInput {
  title: string;
  dueDate?: string | null;
}

export interface AssignmentInput {
  title: string;
  status: AssignmentStatus;
  description?: string | null;
  dueDate?: string | null;
}

export interface ExamInput {
  title: string;
  date: string;
}

export function courseByIdQuery(courseId: number) {
  return db.select().from(courses).where(eq(courses.id, courseId));
}

export function topicsByCourseQuery(courseId: number) {
  return db
    .select()
    .from(topics)
    .where(eq(topics.courseId, courseId))
    .orderBy(asc(topics.isDone), asc(topics.dueDate), asc(topics.id));
}

export function assignmentsByCourseQuery(courseId: number) {
  return db
    .select()
    .from(assignments)
    .where(eq(assignments.courseId, courseId))
    .orderBy(asc(assignments.dueDate), asc(assignments.id));
}

export function examsByCourseQuery(courseId: number) {
  return db
    .select()
    .from(exams)
    .where(eq(exams.courseId, courseId))
    .orderBy(asc(exams.date), asc(exams.id));
}

export function allTopicsQuery() {
  return db.select().from(topics).orderBy(asc(topics.isDone), asc(topics.dueDate), asc(topics.id));
}

export function allAssignmentsQuery() {
  return db.select().from(assignments).orderBy(asc(assignments.dueDate), asc(assignments.id));
}

export function allExamsQuery() {
  return db.select().from(exams).orderBy(asc(exams.date), asc(exams.id));
}

export function createTopic(courseId: number, input: TopicInput): TopicRecord {
  const rows = db
    .insert(topics)
    .values({
      courseId,
      title: input.title.trim(),
      dueDate: input.dueDate ?? null,
      isDone: false,
      createdAt: nowMs(),
    })
    .returning()
    .all();

  const created = rows[0];
  if (!created) throw new Error('Failed to create topic.');
  return created;
}

export function updateTopic(id: number, input: TopicInput): void {
  db.update(topics)
    .set({
      title: input.title.trim(),
      dueDate: input.dueDate ?? null,
    })
    .where(eq(topics.id, id))
    .run();
}

export function toggleTopicDone(id: number): boolean {
  return runInTransaction((tx) => {
    const existing = tx.select().from(topics).where(eq(topics.id, id)).get();
    if (!existing) return false;
    const nextDone = !existing.isDone;
    tx.update(topics).set({ isDone: nextDone }).where(eq(topics.id, id)).run();
    return nextDone;
  });
}

export function deleteTopic(id: number): void {
  db.delete(topics).where(eq(topics.id, id)).run();
}

export function createAssignment(courseId: number, input: AssignmentInput): AssignmentRecord {
  const cleanDesc = input.description?.trim() ? input.description.trim() : null;
  const rows = db
    .insert(assignments)
    .values({
      courseId,
      title: input.title.trim(),
      status: input.status,
      description: cleanDesc,
      dueDate: input.dueDate ?? null,
      createdAt: nowMs(),
    })
    .returning()
    .all();

  const created = rows[0];
  if (!created) throw new Error('Failed to create assignment.');
  return created;
}

export function updateAssignment(id: number, input: AssignmentInput): void {
  const cleanDesc = input.description?.trim() ? input.description.trim() : null;
  db.update(assignments)
    .set({
      title: input.title.trim(),
      status: input.status,
      description: cleanDesc,
      dueDate: input.dueDate ?? null,
    })
    .where(eq(assignments.id, id))
    .run();
}

export function updateAssignmentStatus(id: number, status: AssignmentStatus): void {
  db.update(assignments).set({ status }).where(eq(assignments.id, id)).run();
}

export function deleteAssignment(id: number): void {
  db.delete(assignments).where(eq(assignments.id, id)).run();
}

export function createExam(courseId: number, input: ExamInput): ExamRecord {
  const rows = db
    .insert(exams)
    .values({
      courseId,
      title: input.title.trim(),
      date: input.date,
      createdAt: nowMs(),
    })
    .returning()
    .all();

  const created = rows[0];
  if (!created) throw new Error('Failed to create exam.');
  return created;
}

export function updateExam(id: number, input: ExamInput): void {
  db.update(exams)
    .set({
      title: input.title.trim(),
      date: input.date,
    })
    .where(eq(exams.id, id))
    .run();
}

export function deleteExam(id: number): void {
  db.delete(exams).where(eq(exams.id, id)).run();
}
