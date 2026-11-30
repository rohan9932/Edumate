import { sql } from 'drizzle-orm';
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const habits = sqliteTable('habits', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  question: text('question').notNull(),
  reminderTime: text('reminder_time'),
  notes: text('notes'),
  createdAt: integer('created_at').notNull(),
});

export const habitSchedules = sqliteTable(
  'habit_schedules',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    habitId: integer('habit_id')
      .notNull()
      .references(() => habits.id, { onDelete: 'cascade' }),
    frequencyDays: integer('frequency_days').notNull(),
    effectiveFrom: text('effective_from').notNull(),
  },
  (t) => [index('idx_habit_schedules_habit').on(t.habitId, t.effectiveFrom)]
);

export const habitLogs = sqliteTable(
  'habit_logs',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    habitId: integer('habit_id')
      .notNull()
      .references(() => habits.id, { onDelete: 'cascade' }),
    date: text('date').notNull(),
    isDone: integer('is_done', { mode: 'boolean' })
      .notNull()
      .default(sql`1`),
    loggedAt: integer('logged_at').notNull(),
  },
  (t) => [uniqueIndex('uq_habit_logs_habit_date').on(t.habitId, t.date)]
);
