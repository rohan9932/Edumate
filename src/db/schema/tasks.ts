import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const tasks = sqliteTable(
  'tasks',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    priority: text('priority', { enum: ['P1', 'P2', 'P3', 'P4'] })
      .notNull()
      .default('P4'),
    description: text('description'),
    dueDate: text('due_date'),
    completedAt: integer('completed_at'),
    hiddenAt: integer('hidden_at'),
    createdAt: integer('created_at').notNull(),
  },
  (t) => [
    index('idx_tasks_due').on(t.dueDate),
    index('idx_tasks_completed').on(t.completedAt),
  ]
);
