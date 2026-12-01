import type { BackupData } from './backupSchema';
import { validateBackupData } from './backupValidation';

export const BACKUP_FORMAT_VERSION = 1;
export const BACKUP_SCHEMA_VERSION = 1;

// Schema 1 is the first released schema. Future versions add forward transforms here.
const SCHEMA_MIGRATORS: Partial<Record<number, (data: unknown) => unknown>> = {};

export interface BackupFile {
  formatVersion: number;
  schemaVersion: number;
  appVersion: string;
  exportedAt: number;
  data: BackupData;
}

/** Validates a backup envelope and refuses newer schemas before reading any rows. */
export function parseBackup(text: string): BackupFile {
  let input: unknown;
  try { input = JSON.parse(text); } catch { throw new Error('This file is not valid JSON.'); }
  if (typeof input !== 'object' || input === null || Array.isArray(input)) throw new Error('Invalid backup file.');
  const obj = input as Record<string, unknown>;
  if (typeof obj.schemaVersion !== 'number' || !Number.isSafeInteger(obj.schemaVersion)) throw new Error('Invalid backup schema version.');
  if (obj.schemaVersion > BACKUP_SCHEMA_VERSION) throw new Error('Update Edumate to import this backup.');
  if (obj.formatVersion !== BACKUP_FORMAT_VERSION) throw new Error('Unsupported backup format.');
  if (typeof obj.appVersion !== 'string' || !Number.isSafeInteger(obj.exportedAt) || (obj.exportedAt as number) < 0) throw new Error('Invalid backup metadata.');
  let version = obj.schemaVersion;
  let data = obj.data;
  while (version < BACKUP_SCHEMA_VERSION) {
    const migrate = SCHEMA_MIGRATORS[version];
    if (!migrate) throw new Error('Unsupported older backup schema.');
    data = migrate(data);
    version += 1;
  }
  return { formatVersion: BACKUP_FORMAT_VERSION, schemaVersion: BACKUP_SCHEMA_VERSION, appVersion: obj.appVersion, exportedAt: obj.exportedAt as number, data: validateBackupData(data) };
}
