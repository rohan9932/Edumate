import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import * as React from 'react';

import { useDbStatus } from '@/db/DbProvider';
import { settingsQuery } from '@/db/repositories/settings';
import { useThemePreference } from '@/hooks/useThemePreference';
import type { BackupFile } from '@/lib/backup';
import { exportBackup, restoreBackup } from '@/services/backup';
import { pickBackupFile } from '@/services/backupFiles';

function message(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

export function useBackup() {
  const { data } = useLiveQuery(settingsQuery());
  const { setPreference } = useThemePreference();
  const { refreshDb } = useDbStatus();
  const [pending, setPending] = React.useState<BackupFile | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [progress, setProgress] = React.useState({ step: '', percent: 0 });
  const [notice, setNotice] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const exportFile = React.useCallback(async () => {
    setError(null); setNotice(null); setBusy(true); setProgress({ step: 'Preparing backup', percent: 0 });
    try { await exportBackup(); setNotice('Backup ready to share.'); }
    catch (err) { setError(message(err)); }
    finally { setBusy(false); }
  }, []);

  const selectFile = React.useCallback(async () => {
    setError(null); setNotice(null);
    try { const backup = await pickBackupFile(); if (backup) setPending(backup); }
    catch (err) { setError(message(err)); }
  }, []);

  const importFile = React.useCallback(async () => {
    if (!pending) return;
    const backup = pending;
    setPending(null); setError(null); setNotice(null); setBusy(true);
    setProgress({ step: 'Preparing restore', percent: 0 });
    try {
      const warning = await restoreBackup(backup, (step, percent) => setProgress({ step, percent }));
      const theme = backup.data.settings[0]?.theme;
      if (theme === 'light' || theme === 'dark' || theme === 'system') setPreference(theme);
      refreshDb();
      setNotice(warning ?? 'Backup restored successfully.');
    } catch (err) { setError(message(err)); }
    finally { setBusy(false); }
  }, [pending, setPreference, refreshDb]);

  return { lastExportAt: data[0]?.lastManualExportAt ?? null, pending: pending !== null, cancelImport: () => setPending(null), busy, progress, notice, error, exportFile, selectFile, importFile };
}
