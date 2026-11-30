import { sql } from 'drizzle-orm';
import { index, integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const semesters = sqliteTable(
  'semesters',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    isArchived: integer('is_archived', { mode: 'boolean' })
      .notNull()
      .default(sql`0`),
    createdAt: integer('created_at').notNull(),
    archivedAt: integer('archived_at'),
  },
  (t) => [index('idx_semesters_archived').on(t.isArchived)]
);

export const courses = sqliteTable(
  'courses',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    semesterId: integer('semester_id')
      .notNull()
      .references(() => semesters.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    code: text('code'),
    teacherName: text('teacher_name').notNull().default(''),
    overview: text('overview').notNull().default(''),
    credit: real('credit').notNull().default(3.0),
    type: text('type', { enum: ['theory', 'lab'] }).notNull(),
    createdAt: integer('created_at').notNull(),
  },
  (t) => [index('idx_courses_semester').on(t.semesterId)]
);

export const topics = sqliteTable(
  'topics',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    courseId: integer('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    dueDate: text('due_date'),
    isDone: integer('is_done', { mode: 'boolean' })
      .notNull()
      .default(sql`0`),
    createdAt: integer('created_at').notNull(),
  },
  (t) => [
    index('idx_topics_course').on(t.courseId),
    index('idx_topics_due').on(t.isDone, t.dueDate),
  ]
);

export const assignments = sqliteTable(
  'assignments',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    courseId: integer('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    description: text('description'),
    status: text('status', { enum: ['not_started', 'working', 'finished'] })
      .notNull()
      .default('not_started'),
    dueDate: text('due_date'),
    createdAt: integer('created_at').notNull(),
  },
  (t) => [index('idx_assignments_course').on(t.courseId)]
);

export const exams = sqliteTable(
  'exams',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    courseId: integer('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    date: text('date').notNull(),
    createdAt: integer('created_at').notNull(),
  },
  (t) => [
    index('idx_exams_course').on(t.courseId),
    index('idx_exams_date').on(t.date),
  ]
);
