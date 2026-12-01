import type { SQLiteDatabase } from 'expo-sqlite';

import { BACKUP_TABLES, BACKUP_TABLE_ORDER, type BackupData, type BackupRow } from '@/lib/backupSchema';

export type BackupProgress = (step: string, percent: number) => void;

export async function recordManualExport(db: SQLiteDatabase, timestamp: number): Promise<void> {
  await db.runAsync('UPDATE settings SET last_manual_export_at = ? WHERE id = 1', timestamp);
}

/** Reads the 14 app tables using one caller-owned SQLite transaction. */
export async function readBackupData(tx: SQLiteDatabase): Promise<BackupData> {
  const data = {} as BackupData;
  for (const table of BACKUP_TABLE_ORDER) {
    data[table] = await tx.getAllAsync<BackupRow>(`SELECT * FROM "${table}"`);
  }
  return data;
}

/** Replaces rows in foreign-key order; the caller owns commit and rollback. */
export async function replaceBackupData(tx: SQLiteDatabase, data: BackupData, onProgress: BackupProgress): Promise<void> {
  for (const table of [...BACKUP_TABLE_ORDER].reverse()) {
    await tx.runAsync(`DELETE FROM "${table}"`);
  }
  for (const [index, table] of BACKUP_TABLE_ORDER.entries()) {
    const columns = Object.keys(BACKUP_TABLES[table]);
    const sql = `INSERT INTO "${table}" (${columns.map((name) => `"${name}"`).join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`;
    for (const row of data[table]) {
      await tx.runAsync(sql, columns.map((column) => row[column] ?? null));
    }
    onProgress(`Restoring ${table.replaceAll('_', ' ')}`, 20 + Math.round(((index + 1) / BACKUP_TABLE_ORDER.length) * 65));
  }
  const violations = await tx.getAllAsync<Record<string, unknown>>('PRAGMA foreign_key_check');
  if (violations.length) throw new Error('Backup contains invalid references. No data was replaced.');
  await tx.runAsync('UPDATE notifications SET os_notification_id = NULL');
  await tx.runAsync("UPDATE pomodoro_state SET status = 'waiting_next', phase_end_at = NULL, remaining_ms = 0 WHERE status = 'running' AND phase_end_at <= ?", Date.now());
}
