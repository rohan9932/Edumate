import { BACKUP_TABLES, BACKUP_TABLE_ORDER, type BackupData, type BackupRow, type BackupTable } from './backupSchema';
import { parseHHMMToMinutes, parseLocalDate } from './dates';

const ENUMS: Record<string, readonly string[]> = {
  'courses.type': ['theory', 'lab'], 'tasks.priority': ['P1', 'P2', 'P3', 'P4'],
  'assignments.status': ['not_started', 'working', 'finished'],
  'pomodoro_state.phase': ['focus', 'short_break', 'long_break'],
  'pomodoro_state.status': ['idle', 'running', 'paused', 'waiting_next'],
  'settings.theme': ['light', 'dark', 'system'],
  'routine_settings.view_mode': ['vertical', 'horizontal'],
  'notifications.type': ['daily_summary', 'habit', 'exam', 'assignment', 'class', 'pomodoro'],
};
const TIMES = new Set(['start_time', 'reminder_time', 'daily_summary_time', 'exam_alert_time', 'assignment_alert_time']);
const DATES = new Set(['due_date', 'date', 'effective_from']);
const RANGES: Record<string, readonly [number, number]> = {
  'routine_settings.slot_count': [1, 20],
  'routine_settings.slot_duration_min': [10, 240],
  'routine_settings.lab_span_slots': [1, 10],
  'routine_entries.day_of_week': [0, 6],
  'routine_entries.start_slot': [0, 19],
  'routine_entries.span_slots': [1, 20],
  'routine_entries.stack_order': [0, 1],
  'habit_schedules.frequency_days': [1, 365],
};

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
    const range = RANGES[`${table}.${key}`];
    if (range && (typeof field !== 'number' || field < range[0] || field > range[1])) throw new Error(`Invalid ${table}.${key}.`);
    if (table === 'routine_settings' && key === 'active_days' && typeof field === 'string') {
      let days: unknown;
      try { days = JSON.parse(field); } catch { throw new Error('Invalid routine active days.'); }
      if (!Array.isArray(days) || !days.length || days.some((day: unknown) => !Number.isInteger(day) || typeof day !== 'number' || day < 0 || day > 6) || new Set(days).size !== days.length) throw new Error('Invalid routine active days.');
    }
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
