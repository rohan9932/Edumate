import { DAYS_IN_WEEK } from './constants';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^(\d{2}):(\d{2})$/;
const MS_PER_DAY = 86_400_000;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** Formats a Date into local calendar YYYY-MM-DD (never UTC-shifted). */
export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  return `${year}-${month}-${day}`;
}

/** Parses a strict YYYY-MM-DD string into a local midnight Date. */
export function parseLocalDate(dateStr: string): Date {
  const match = DATE_PATTERN.exec(dateStr);
  if (!match) {
    throw new Error(`Invalid YYYY-MM-DD date: "${dateStr}"`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    throw new Error(`Non-existent calendar date: "${dateStr}"`);
  }
  return parsed;
}

/** Returns today's local YYYY-MM-DD string. */
export function getTodayDateString(now: Date = new Date()): string {
  return formatLocalDate(now);
}

/** Adds signed calendar days to a YYYY-MM-DD string in local time. */
export function addDays(dateStr: string, days: number): string {
  const d = parseLocalDate(dateStr);
  d.setDate(d.getDate() + days);
  return formatLocalDate(d);
}

/** Returns signed calendar day difference (toDate - fromDate), immune to DST. */
export function diffCalendarDays(fromDateStr: string, toDateStr: string): number {
  const from = parseLocalDate(fromDateStr);
  const to = parseLocalDate(toDateStr);
  const fromUtc = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const toUtc = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((toUtc - fromUtc) / MS_PER_DAY);
}

/** Returns the Sunday (week start) for the week containing dateStr. */
export function getWeekStartSunday(dateStr: string): string {
  const d = parseLocalDate(dateStr);
  return addDays(dateStr, -d.getDay());
}

/** Returns the Saturday (week end) for the week containing dateStr. */
export function getWeekEndSaturday(dateStr: string): string {
  const start = getWeekStartSunday(dateStr);
  return addDays(start, DAYS_IN_WEEK - 1);
}

/** Returns Sunday-to-Saturday bounds for the week containing dateStr. */
export function getCurrentWeekRange(dateStr: string): { start: string; end: string } {
  const start = getWeekStartSunday(dateStr);
  return { start, end: addDays(start, DAYS_IN_WEEK - 1) };
}

/** Formats relative exam/deadline days left per PRODUCT_SPEC.md. */
export function formatDaysLeftLabel(targetDateStr: string, todayDateStr: string): string {
  const diff = diffCalendarDays(todayDateStr, targetDateStr);
  if (diff < 0) return 'Overdue';
  if (diff === 0) return 'Today';
  if (diff === 1) return 'in 1 day';
  return `in ${diff} days`;
}

/** Returns bounds and calendar metadata for a 0-indexed month (0 = January). */
export function getMonthGridBounds(
  year: number,
  monthIndex0: number
): { start: string; end: string; daysInMonth: number; firstWeekday: number } {
  const first = new Date(year, monthIndex0, 1);
  const last = new Date(year, monthIndex0 + 1, 0);
  return {
    start: formatLocalDate(first),
    end: formatLocalDate(last),
    daysInMonth: last.getDate(),
    firstWeekday: first.getDay(),
  };
}

/** Parses HH:MM (24-hour) into minutes since midnight. */
export function parseHHMMToMinutes(timeHHMM: string): number {
  const match = TIME_PATTERN.exec(timeHHMM);
  if (!match) {
    throw new Error(`Invalid HH:MM time: "${timeHHMM}"`);
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) {
    throw new Error(`Out-of-range HH:MM time: "${timeHHMM}"`);
  }
  return hours * 60 + minutes;
}

/** Formats a stored 24-hour HH:MM clock time for display in 12-hour AM/PM form. */
export function formatClockTime12(timeHHMM: string): string {
  const minutes = parseHHMMToMinutes(timeHHMM);
  const hour = Math.floor(minutes / 60);
  return `${hour % 12 || 12}:${pad2(minutes % 60)} ${hour < 12 ? 'AM' : 'PM'}`;
}

/** Formats minutes since midnight (wrapped modulo 24h) into HH:MM. */
export function formatMinutesAsHHMM(totalMinutes: number): string {
  const normalized = ((Math.trunc(totalMinutes) % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  return `${pad2(hours)}:${pad2(minutes)}`;
}

/** Combines local YYYY-MM-DD and HH:MM into epoch milliseconds. */
export function combineLocalDateAndTimeMs(dateStr: string, timeHHMM: string): number {
  const d = parseLocalDate(dateStr);
  const totalMinutes = parseHHMMToMinutes(timeHHMM);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), hours, minutes, 0, 0).getTime();
}
