/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { resolve } from 'node:path';

import type { SQLiteDatabase } from 'expo-sqlite';

import { parseBackup } from '../backup';
import { readBackupData, replaceBackupData } from '../../services/backupData';

function database() {
  const db = new DatabaseSync(':memory:');
  const migrationsDir = resolve('src/db/migrations');
  for (const file of readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort()) {
    db.exec(readFileSync(resolve(migrationsDir, file), 'utf8'));
  }
  db.exec("PRAGMA foreign_keys = ON; INSERT INTO settings (id) VALUES (1); INSERT INTO pomodoro_state (id) VALUES (1); INSERT INTO semesters (id, name, created_at) VALUES (1, 'Term', 1); INSERT INTO tasks (id, name, priority, created_at) VALUES (1, 'Original', 'P1', 1);");
  const tx = {
    getAllAsync: async (sql: string) => db.prepare(sql).all(),
    runAsync: async (sql: string, ...args: unknown[]) => {
      const values = Array.isArray(args[0]) ? args[0] : args;
      return db.prepare(sql).run(...values);
    },
  } as unknown as SQLiteDatabase;
  return { db, tx };
}

test('actual schema exports validate and a failed restore rolls back existing rows', async () => {
  const { db, tx } = database();
  try {
    const data = await readBackupData(tx);
    const backup = parseBackup(JSON.stringify({ formatVersion: 1, schemaVersion: 1, appVersion: '1', exportedAt: 1, data }));
    expect(Object.keys(backup.data)).toHaveLength(14);
    backup.data.courses.push({ id: 1, semester_id: 999, name: 'Invalid', code: null, teacher_name: '', overview: '', credit: 3, type: 'theory', created_at: 1 });
    db.exec('BEGIN');
    await expect(replaceBackupData(tx, backup.data, () => {})).rejects.toThrow();
    db.exec('ROLLBACK');
    expect(db.prepare('SELECT name FROM tasks WHERE id = 1').get()).toEqual({ name: 'Original' });
    expect(db.prepare('SELECT name FROM semesters WHERE id = 1').get()).toEqual({ name: 'Term' });
  } finally { db.close(); }
});

test('restores a valid snapshot and clears stale notification IDs', async () => {
  const { db, tx } = database();
  try {
    db.exec("INSERT INTO notifications (id, dedupe_key, type, title, body, fire_at, os_notification_id) VALUES (1, 'task:test', 'daily_summary', 'Title', 'Body', 1000, 'old-id')");
    const data = await readBackupData(tx);
    db.exec("UPDATE tasks SET name = 'Changed' WHERE id = 1");
    const progress: number[] = [];
    db.exec('BEGIN');
    await replaceBackupData(tx, data, (_, value) => progress.push(value));
    db.exec('COMMIT');
    expect(db.prepare('SELECT name FROM tasks WHERE id = 1').get()).toEqual({ name: 'Original' });
    expect(db.prepare('SELECT os_notification_id FROM notifications WHERE id = 1').get()).toEqual({ os_notification_id: null });
    expect(progress).toHaveLength(14);
    expect(progress.at(-1)).toBe(85);
  } finally { db.close(); }
});
