import { and, eq, isNotNull, isNull, lt } from 'drizzle-orm';

import { db } from '@/db/client';
import { nowMs, runInTransaction } from '@/db/repositories/base';
import { tasks } from '@/db/schema';
import { TWENTY_FOUR_HOURS_MS, type TaskRecord } from '@/lib/tasks';
import type { TaskPriority } from '@/lib/theme';

export interface CreateTaskInput {
  name: string;
  priority: TaskPriority;
  description?: string | null;
  dueDate?: string | null;
}

export interface UpdateTaskInput {
  name: string;
  priority: TaskPriority;
  description: string | null;
  dueDate: string | null;
}

export function allTasksQuery() {
  return db.select().from(tasks);
}

export function taskByIdQuery(id: number) {
  return db.select().from(tasks).where(eq(tasks.id, id));
}

export function createTask(input: CreateTaskInput): TaskRecord {
  const cleanName = input.name.trim();
  const cleanDescription = input.description?.trim() ? input.description.trim() : null;
  const rows = db
    .insert(tasks)
    .values({
      name: cleanName,
      priority: input.priority,
      description: cleanDescription,
      dueDate: input.dueDate ?? null,
      createdAt: nowMs(),
    })
    .returning()
    .all();

  const created = rows[0];
  if (!created) {
    throw new Error('Failed to create task.');
  }
  return created;
}

export function updateTask(id: number, input: UpdateTaskInput): void {
  const cleanName = input.name.trim();
  const cleanDescription = input.description?.trim() ? input.description.trim() : null;
  db.update(tasks)
    .set({
      name: cleanName,
      priority: input.priority,
      description: cleanDescription,
      dueDate: input.dueDate,
    })
    .where(eq(tasks.id, id))
    .run();
}

export function toggleTaskCompletion(id: number): boolean {
  return runInTransaction((tx) => {
    const existing = tx.select().from(tasks).where(eq(tasks.id, id)).get();
    if (!existing) return false;
    const nextCompletedAt = existing.completedAt === null ? nowMs() : null;
    tx.update(tasks)
      .set({
        completedAt: nextCompletedAt,
        hiddenAt: nextCompletedAt === null ? null : existing.hiddenAt,
      })
      .where(eq(tasks.id, id))
      .run();
    return nextCompletedAt !== null;
  });
}

export function clearCompletedTasks(): void {
  db.update(tasks)
    .set({ hiddenAt: nowMs() })
    .where(and(isNotNull(tasks.completedAt), isNull(tasks.hiddenAt)))
    .run();
}

export function deleteCompletedTasks(): void {
  db.delete(tasks).where(isNotNull(tasks.completedAt)).run();
}

export function deleteTask(id: number): void {
  db.delete(tasks).where(eq(tasks.id, id)).run();
}

export function purgeExpiredCompletedTasks(referenceMs: number = nowMs()): void {
  const cutoff = referenceMs - TWENTY_FOUR_HOURS_MS;
  db.delete(tasks)
    .where(and(isNotNull(tasks.completedAt), lt(tasks.completedAt, cutoff)))
    .run();
}
