import { db, expoDb, type AppDatabase } from '@/db/client';

export type DbTransaction = Parameters<Parameters<AppDatabase['transaction']>[0]>[0];

/** Current timestamp in epoch milliseconds. */
export function nowMs(): number {
  return Date.now();
}

/** Runs a synchronous all-or-nothing SQLite transaction. */
export function runInTransaction<T>(fn: (tx: DbTransaction) => T): T {
  return db.transaction(fn);
}

/** Flushes SQLite WAL frames into the main database file (used before Android Auto Backup). */
export function checkpointWal(): void {
  expoDb.execSync('PRAGMA wal_checkpoint(TRUNCATE);');
}
