import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const settings = sqliteTable('settings', {
  id: integer('id').primaryKey(),
  theme: text('theme', { enum: ['light', 'dark', 'system'] })
    .notNull()
    .default('system'),
  hapticsEnabled: integer('haptics_enabled', { mode: 'boolean' })
    .notNull()
    .default(sql`1`),
  dailySummaryEnabled: integer('daily_summary_enabled', { mode: 'boolean' })
    .notNull()
    .default(sql`1`),
  dailySummaryTime: text('daily_summary_time').notNull().default('08:00'),
  habitRemindersEnabled: integer('habit_reminders_enabled', { mode: 'boolean' })
    .notNull()
    .default(sql`1`),
  examRemindersEnabled: integer('exam_reminders_enabled', { mode: 'boolean' })
    .notNull()
    .default(sql`1`),
  examAlertLeadDays: integer('exam_alert_lead_days').notNull().default(2),
  examAlertTime: text('exam_alert_time').notNull().default('08:00'),
  assignmentRemindersEnabled: integer('assignment_reminders_enabled', { mode: 'boolean' })
    .notNull()
    .default(sql`1`),
  assignmentAlertLeadDays: integer('assignment_alert_lead_days').notNull().default(1),
  assignmentAlertTime: text('assignment_alert_time').notNull().default('08:00'),
  classRemindersEnabled: integer('class_reminders_enabled', { mode: 'boolean' })
    .notNull()
    .default(sql`1`),
  classAlertLeadMin: integer('class_alert_lead_min').notNull().default(10),
  lastManualExportAt: integer('last_manual_export_at'),
  dashboardRings: text('dashboard_rings').notNull().default('tasks,habits,classes,exams'),
  googleCalendarConnected: integer('google_calendar_connected', { mode: 'boolean' })
    .notNull()
    .default(sql`0`),
  googleAccountEmail: text('google_account_email'),
  googleLastSyncAt: integer('google_last_sync_at'),
  googleLastSyncError: text('google_last_sync_error'),
});
