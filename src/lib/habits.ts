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

export interface HabitTrendInput {
  schedules: HabitScheduleVersion[];
  doneDates: ReadonlySet<string>;
}

export interface HabitTrendPoint {
  date: string;
  done: number;
  due: number;
  rate: number;
}

export interface HabitCompletionTrend {
  points: HabitTrendPoint[];
  averageRate: number;
  todayDone: number;
  todayDue: number;
}

/** Builds a daily completion rate series across all habits for the last `days` days. */
export function buildHabitCompletionTrend(
  habits: HabitTrendInput[],
  todayDateStr: string,
  days: number = 14
): HabitCompletionTrend {
  const safeDays = Math.max(2, days);
  const points: HabitTrendPoint[] = [];
  let activeDayCount = 0;
  let rateSum = 0;

  for (let offset = -(safeDays - 1); offset <= 0; offset += 1) {
    const date = addDays(todayDateStr, offset);
    let due = 0;
    let done = 0;
    for (const habit of habits) {
      if (!isHabitDueOnDate(date, habit.schedules)) continue;
      due += 1;
      if (habit.doneDates.has(date)) done += 1;
    }
    const rate = due > 0 ? done / due : 0;
    if (due > 0) {
      activeDayCount += 1;
      rateSum += rate;
    }
    points.push({ date, done, due, rate });
  }

  const last = points[points.length - 1];
  return {
    points,
    averageRate: activeDayCount > 0 ? rateSum / activeDayCount : 0,
    todayDone: last?.done ?? 0,
    todayDue: last?.due ?? 0,
  };
}

/** Builds a rolling-window completion progress series for a single habit over `days` days. */
export function buildHabitProgressTrend(
  schedules: HabitScheduleVersion[],
  doneDates: ReadonlySet<string>,
  todayDateStr: string,
  days: number = 30,
  windowDays: number = 7
): HabitCompletionTrend {
  const safeDays = Math.max(2, days);
  const safeWindow = Math.max(1, windowDays);
  const points: HabitTrendPoint[] = [];
  let activeDayCount = 0;
  let rateSum = 0;

  for (let offset = -(safeDays - 1); offset <= 0; offset += 1) {
    const date = addDays(todayDateStr, offset);
    let due = 0;
    let done = 0;
    for (let w = -(safeWindow - 1); w <= 0; w += 1) {
      const wd = addDays(date, w);
      if (!isHabitDueOnDate(wd, schedules)) continue;
      due += 1;
      if (doneDates.has(wd)) done += 1;
    }
    const rate = due > 0 ? done / due : 0;
    if (due > 0) {
      activeDayCount += 1;
      rateSum += rate;
    }
    points.push({ date, done, due, rate });
  }

  const todayDue = isHabitDueOnDate(todayDateStr, schedules) ? 1 : 0;
  const todayDone = todayDue === 1 && doneDates.has(todayDateStr) ? 1 : 0;

  return {
    points,
    averageRate: activeDayCount > 0 ? rateSum / activeDayCount : 0,
    todayDone,
    todayDue,
  };
}
