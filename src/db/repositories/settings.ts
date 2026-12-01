import { eq } from 'drizzle-orm';

import { db } from '@/db/client';
import { settings } from '@/db/schema';

export type SettingsRecord = typeof settings.$inferSelect;
export type SettingsUpdate = Partial<Omit<SettingsRecord, 'id' | 'lastManualExportAt'>>;

export function settingsQuery() {
  return db.select().from(settings).where(eq(settings.id, 1)).limit(1);
}

export function getSettings(): SettingsRecord | undefined {
  return settingsQuery().get();
}

export function updateSettings(values: SettingsUpdate): void {
  db.update(settings).set(values).where(eq(settings.id, 1)).run();
}
