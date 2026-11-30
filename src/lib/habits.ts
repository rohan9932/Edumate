import {
  addDays,
  diffCalendarDays,
  getMonthGridBounds,
  parseLocalDate,
} from '@/lib/dates';

export interface HabitScheduleVersion {
  frequencyDays: number;
  effectiveFrom: string;
}

export type HabitDayStatus = 'done' | 'missed' | 'due_today' | 'not_scheduled' | 'future';

export interface HeatmapCell {
  date: string;
  dayOfMonth: number;
  status: HabitDayStatus;
}

export interface MonthHeatmapData {
  monthLabel: string;
  cells: HeatmapCell[];
}

/** Sorts schedule versions ascending by effectiveFrom date (YYYY-MM-DD). */
export function sortSchedules(schedules: HabitScheduleVersion[]): HabitScheduleVersion[] {
  return [...schedules].sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom));
}

/** Returns the active schedule for dateStr, or null if dateStr precedes creation (PD-08). */
export function getScheduleForDate(
  dateStr: string,
  sortedSchedules: HabitScheduleVersion[]
): HabitScheduleVersion | null {
  let active: HabitScheduleVersion | null = null;
  for (const schedule of sortedSchedules) {
    if (schedule.effectiveFrom <= dateStr) {
      active = schedule;
    } else {
      break;
    }
  }
  return active;
}

/** Returns true if the habit is scheduled on dateStr based on its versioned schedules. */
export function isHabitDueOnDate(
  dateStr: string,
  schedules: HabitScheduleVersion[]
): boolean {
  if (schedules.length === 0) return false;
  const sorted = sortSchedules(schedules);
  const active = getScheduleForDate(dateStr, sorted);
  if (!active || active.frequencyDays < 1) return false;
  const diff = diffCalendarDays(active.effectiveFrom, dateStr);
  return diff >= 0 && diff % active.frequencyDays === 0;
}

/** Finds the next scheduled due date strictly after fromDateStr (within maxDays). */
export function getNextDueDate(
  fromDateStr: string,
  schedules: HabitScheduleVersion[],
  maxDays: number = 365
): string | null {
  for (let offset = 1; offset <= maxDays; offset += 1) {
    const candidate = addDays(fromDateStr, offset);
    if (isHabitDueOnDate(candidate, schedules)) {
      return candidate;
    }
  }
  return null;
}

/** Evaluates a single calendar day's status for heatmap display. */
export function getHabitDayStatus(
  dateStr: string,
  schedules: HabitScheduleVersion[],
  doneDates: ReadonlySet<string>,
  todayDateStr: string
): HabitDayStatus {
  if (dateStr > todayDateStr) return 'future';
  if (!isHabitDueOnDate(dateStr, schedules)) return 'not_scheduled';
  if (doneDates.has(dateStr)) return 'done';
  if (dateStr === todayDateStr) return 'due_today';
  return 'missed';
}

/** Builds current-month heatmap cells (OQ-01: defaults to current month). */
export function buildCurrentMonthHeatmap(
  schedules: HabitScheduleVersion[],
  doneDates: ReadonlySet<string>,
  todayDateStr: string
): MonthHeatmapData {
  const today = parseLocalDate(todayDateStr);
  const year = today.getFullYear();
  const monthIndex0 = today.getMonth();
  const { start, daysInMonth } = getMonthGridBounds(year, monthIndex0);
  const sorted = sortSchedules(schedules);

  const monthLabel = today.toLocaleDateString(undefined, {
    month: 'short',
    year: 'numeric',
  });

  const cells: HeatmapCell[] = [];
  for (let i = 0; i < daysInMonth; i += 1) {
    const date = addDays(start, i);
    cells.push({
      date,
      dayOfMonth: i + 1,
      status: getHabitDayStatus(date, sorted, doneDates, todayDateStr),
    });
  }

  return { monthLabel, cells };
}

/** Computes consecutive scheduled completions up to today (unmarked today does not break streak). */
export function computeHabitStreak(
  schedules: HabitScheduleVersion[],
  doneDates: ReadonlySet<string>,
  todayDateStr: string
): number {
  const sorted = sortSchedules(schedules);
  const first = sorted[0];
  if (!first || todayDateStr < first.effectiveFrom) return 0;

  const totalDays = diffCalendarDays(first.effectiveFrom, todayDateStr);
  let streak = 0;

  for (let offset = 0; offset <= totalDays; offset += 1) {
    const dateStr = addDays(todayDateStr, -offset);
    if (!isHabitDueOnDate(dateStr, sorted)) {
      continue;
    }
    if (doneDates.has(dateStr)) {
      streak += 1;
      continue;
    }
    if (dateStr === todayDateStr) {
      continue;
    }
    break;
  }

  return streak;
}
