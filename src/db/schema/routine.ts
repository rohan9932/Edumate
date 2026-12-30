import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import { courses, semesters } from './courses';

export const routineSettings = sqliteTable('routine_settings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  semesterId: integer('semester_id')
    .notNull()
    .unique()
    .references(() => semesters.id, { onDelete: 'cascade' }),
  slotCount: integer('slot_count').notNull(),
  slotDurationMin: integer('slot_duration_min').notNull(),
  labSpanSlots: integer('lab_span_slots').notNull().default(3),
  startTime: text('start_time').notNull().default('08:00'),
  activeDays: text('active_days').notNull().default('[0,1,2,3,4]'),
  viewMode: text('view_mode', { enum: ['vertical', 'horizontal'] })
    .notNull()
    .default('vertical'),
  showCourseTitle: integer('show_course_title', { mode: 'boolean' }).notNull().default(false),
  updatedAt: integer('updated_at').notNull(),
});

export const routineEntries = sqliteTable(
  'routine_entries',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    semesterId: integer('semester_id')
      .notNull()
      .references(() => semesters.id, { onDelete: 'cascade' }),
    courseId: integer('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    dayOfWeek: integer('day_of_week').notNull(),
    startSlot: integer('start_slot').notNull(),
    spanSlots: integer('span_slots').notNull().default(1),
    room: text('room').notNull().default(''),
    stackOrder: integer('stack_order').notNull().default(0),
  },
  (t) => [index('idx_routine_semester_day').on(t.semesterId, t.dayOfWeek, t.startSlot)]
);
