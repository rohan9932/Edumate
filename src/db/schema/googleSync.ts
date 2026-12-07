import { integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const googleCalendarEvents = sqliteTable(
  'google_calendar_events',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    entityType: text('entity_type', { enum: ['task', 'routine_entry'] }).notNull(),
    entityId: integer('entity_id').notNull(),
    googleEventId: text('google_event_id').notNull(),
    syncHash: text('sync_hash').notNull(),
    updatedAt: integer('updated_at').notNull(),
  },
  (t) => [uniqueIndex('uq_google_calendar_entity').on(t.entityType, t.entityId)]
);
