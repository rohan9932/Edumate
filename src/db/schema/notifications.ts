import { sql } from 'drizzle-orm';
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const notifications = sqliteTable(
  'notifications',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    dedupeKey: text('dedupe_key').notNull().unique(),
    type: text('type', {
      enum: ['daily_summary', 'habit', 'exam', 'assignment', 'class', 'pomodoro'],
    }).notNull(),
    title: text('title').notNull(),
    body: text('body').notNull(),
    fireAt: integer('fire_at').notNull(),
    isCancelled: integer('is_cancelled', { mode: 'boolean' })
      .notNull()
      .default(sql`0`),
    osNotificationId: text('os_notification_id'),
    refType: text('ref_type'),
    refId: integer('ref_id'),
  },
  (t) => [index('idx_notifications_fire').on(t.isCancelled, t.fireAt)]
);
