import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';
import { AppState, type AppStateStatus } from 'react-native';

import * as schema from './schema';

export const DATABASE_NAME = 'edumate.db';

export const expoDb = openDatabaseSync(DATABASE_NAME, {
  enableChangeListener: true,
});

expoDb.execSync('PRAGMA foreign_keys = ON;');
expoDb.execSync('PRAGMA journal_mode = WAL;');
expoDb.execSync('PRAGMA synchronous = NORMAL;');
expoDb.execSync('PRAGMA temp_store = MEMORY;');
expoDb.execSync('PRAGMA cache_size = -4000;');

export function checkpointWalOnBackground(state: AppStateStatus): void {
  if (state !== 'background') {
    return;
  }
  try {
    expoDb.execSync('PRAGMA wal_checkpoint(TRUNCATE);');
  } catch {
    // Ignore checkpoint errors if the database is already closed during teardown.
  }
}

AppState?.addEventListener?.('change', checkpointWalOnBackground);

export const db = drizzle(expoDb, { schema });

export type AppDatabase = typeof db;
