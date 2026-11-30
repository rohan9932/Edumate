import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const pomodoroState = sqliteTable('pomodoro_state', {
  id: integer('id').primaryKey(),
  phase: text('phase', { enum: ['focus', 'short_break', 'long_break'] })
    .notNull()
    .default('focus'),
  status: text('status', { enum: ['idle', 'running', 'paused', 'waiting_next'] })
    .notNull()
    .default('idle'),
  round: integer('round').notNull().default(1),
  focusMin: integer('focus_min').notNull().default(25),
  shortBreakMin: integer('short_break_min').notNull().default(5),
  longBreakMin: integer('long_break_min').notNull().default(15),
  roundsBeforeLong: integer('rounds_before_long').notNull().default(4),
  phaseEndAt: integer('phase_end_at'),
  remainingMs: integer('remaining_ms'),
});
