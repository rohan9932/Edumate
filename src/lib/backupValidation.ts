import { BACKUP_TABLES, BACKUP_TABLE_ORDER, type BackupData, type BackupRow, type BackupTable } from './backupSchema';
import { parseHHMMToMinutes, parseLocalDate } from './dates';

const ENUMS: Record<string, readonly string[]> = {
  'courses.type': ['theory', 'lab'], 'tasks.priority': ['P1', 'P2', 'P3', 'P4'],
  'assignments.status': ['not_started', 'working', 'finished'],
  'pomodoro_state.phase': ['focus', 'short_break', 'long_break'],
  'pomodoro_state.status': ['idle', 'running', 'paused', 'waiting_next'],
  'settings.theme': ['light', 'dark', 'system'],
  'notifications.type': ['daily_summary', 'habit', 'exam', 'assignment', 'class', 'pomodoro'],
};
const TIMES = new Set(['start_time', 'reminder_time', 'daily_summary_time', 'exam_alert_time', 'assignment_alert_time']);
const DATES = new Set(['due_date', 'date', 'effective_from']);

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validValue(value: unknown, kind: string): boolean {
  if (value === null) return kind.endsWith('?');
  const base = kind.replace('?', '');
  if (base === 's') return typeof value === 'string';
  if (typeof value !== 'number' || !Number.isFinite(value)) return false;
  if (base === 'f') return true;
  if (!Number.isSafeInteger(value)) return false;
  return base !== 'b' || value === 0 || value === 1;
}

function validateRow(table: BackupTable, value: unknown): BackupRow {
  if (!record(value)) throw new Error(`Invalid row in ${table}.`);
  const columns: Record<string, string> = BACKUP_TABLES[table];
  if (Object.keys(value).length !== Object.keys(columns).length) throw new Error(`Invalid columns in ${table}.`);
  for (const [key, kind] of Object.entries(columns)) {
    const field = value[key];
    if (!validValue(field, kind)) throw new Error(`Invalid ${table}.${key}.`);
    if (field === null) continue;
    const choices = ENUMS[`${table}.${key}`];
    if (choices && (typeof field !== 'string' || !choices.includes(field))) throw new Error(`Invalid ${table}.${key}.`);
    if (typeof field === 'string' && TIMES.has(key)) parseHHMMToMinutes(field);
    if (typeof field === 'string' && DATES.has(key)) parseLocalDate(field);
    if ((key === 'id' || key.endsWith('_id')) && typeof field === 'number' && field < 1) throw new Error(`Invalid ${table}.${key}.`);
  }
  return value as BackupRow;
}

/** Validates every table and raw SQLite column before any data is replaced. */
export function validateBackupData(value: unknown): BackupData {
  if (!record(value) || Object.keys(value).length !== BACKUP_TABLE_ORDER.length) throw new Error('Invalid backup tables.');
  const result = {} as BackupData;
  for (const table of BACKUP_TABLE_ORDER) {
    const rows = value[table];
    if (!Array.isArray(rows)) throw new Error(`Missing ${table} table.`);
    result[table] = rows.map((row) => validateRow(table, row));
    if (new Set(result[table].map((row) => row.id)).size !== result[table].length) throw new Error(`Duplicate IDs in ${table}.`);
  }
  for (const table of ['settings', 'pomodoro_state'] as const) {
    if (result[table].length !== 1 || result[table][0]?.id !== 1) throw new Error(`Invalid ${table} singleton.`);
  }
  return result;
}
