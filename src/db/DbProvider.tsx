import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import * as React from 'react';

import { clearQueryCache } from '@/lib/queryCache';
import { resetHapticsCache } from '@/services/haptics';

import { db } from './client';
import migrations from './migrations/migrations';
import { pomodoroState, settings } from './schema';

interface DbStatus {
  isReady: boolean;
  error: Error | null;
  dbRevision: number;
  refreshDb: () => void;
}

const DbStatusContext = React.createContext<DbStatus>({
  isReady: false,
  error: null,
  dbRevision: 0,
  refreshDb: () => undefined,
});

function seedSingletonRows(): void {
  db.transaction((tx) => {
    tx.insert(settings).values({ id: 1 }).onConflictDoNothing().run();
    tx.insert(pomodoroState).values({ id: 1 }).onConflictDoNothing().run();
  });
}

/** Runs pending Drizzle migrations and ensures singleton id = 1 rows exist. */
export function DbProvider({ children }: { children: React.ReactNode }) {
  const { success, error } = useMigrations(db, migrations);
  const [seeded, setSeeded] = React.useState(false);
  const [seedError, setSeedError] = React.useState<Error | null>(null);
  const [dbRevision, setDbRevision] = React.useState(0);

  const refreshDb = React.useCallback(() => {
    clearQueryCache();
    resetHapticsCache();
    setDbRevision((rev) => rev + 1);
  }, []);

  React.useEffect(() => {
    if (!success || seeded) return;
    let mounted = true;
    void Promise.resolve().then(() => {
      try {
        seedSingletonRows();
        if (mounted) setSeeded(true);
      } catch (err) {
        if (mounted) setSeedError(err instanceof Error ? err : new Error(String(err)));
      }
    });
    return () => {
      mounted = false;
    };
  }, [success, seeded]);

  const status = React.useMemo<DbStatus>(
    () => ({
      isReady: Boolean(success && seeded),
      error: error ?? seedError,
      dbRevision,
      refreshDb,
    }),
    [success, seeded, error, seedError, dbRevision, refreshDb]
  );

  return <DbStatusContext.Provider value={status}>{children}</DbStatusContext.Provider>;
}

export function useDbStatus(): DbStatus {
  return React.useContext(DbStatusContext);
}
