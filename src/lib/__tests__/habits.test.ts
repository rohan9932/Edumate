import {
  buildCurrentMonthHeatmap,
  computeHabitStreak,
  getNextDueDate,
  isHabitDueOnDate,
  type HabitScheduleVersion,
} from '@/lib/habits';

describe('habits helpers', () => {
  it('evaluates every-N-days due dates from creation date and preserves past versions', () => {
    const schedules: HabitScheduleVersion[] = [
      { frequencyDays: 2, effectiveFrom: '2026-11-01' },
      { frequencyDays: 3, effectiveFrom: '2026-11-06' },
    ];

    expect(isHabitDueOnDate('2026-10-31', schedules)).toBe(false);
    expect(isHabitDueOnDate('2026-11-01', schedules)).toBe(true);
    expect(isHabitDueOnDate('2026-11-02', schedules)).toBe(false);
    expect(isHabitDueOnDate('2026-11-05', schedules)).toBe(true);
    expect(isHabitDueOnDate('2026-11-06', schedules)).toBe(true);
    expect(isHabitDueOnDate('2026-11-07', schedules)).toBe(false);
    expect(isHabitDueOnDate('2026-11-09', schedules)).toBe(true);
  });

  it('computes streak without breaking when today is unmarked, and breaks on missed past due day', () => {
    const daily: HabitScheduleVersion[] = [{ frequencyDays: 1, effectiveFrom: '2026-11-01' }];
    const done = new Set(['2026-11-03', '2026-11-04', '2026-11-05']);

    expect(computeHabitStreak(daily, done, '2026-11-06')).toBe(3);

    const withToday = new Set(['2026-11-03', '2026-11-04', '2026-11-05', '2026-11-06']);
    expect(computeHabitStreak(daily, withToday, '2026-11-06')).toBe(4);

    const gapped = new Set(['2026-11-02', '2026-11-05']);
    expect(computeHabitStreak(daily, gapped, '2026-11-06')).toBe(1);
  });

  it('finds next due date for interval habits', () => {
    const everyThree: HabitScheduleVersion[] = [{ frequencyDays: 3, effectiveFrom: '2026-11-01' }];
    expect(getNextDueDate('2026-11-02', everyThree)).toBe('2026-11-04');
  });

  it('builds current-month heatmap cells with done, missed, due_today, not_scheduled, and future', () => {
    const schedules: HabitScheduleVersion[] = [{ frequencyDays: 2, effectiveFrom: '2026-11-02' }];
    const done = new Set(['2026-11-02']);
    const heatmap = buildCurrentMonthHeatmap(schedules, done, '2026-11-06');

    expect(heatmap.cells).toHaveLength(30);
    expect(heatmap.cells[0]?.status).toBe('not_scheduled'); // Nov 1 (before creation)
    expect(heatmap.cells[1]?.status).toBe('done'); // Nov 2
    expect(heatmap.cells[2]?.status).toBe('not_scheduled'); // Nov 3
    expect(heatmap.cells[3]?.status).toBe('missed'); // Nov 4
    expect(heatmap.cells[5]?.status).toBe('due_today'); // Nov 6
    expect(heatmap.cells[6]?.status).toBe('future'); // Nov 7
  });
});
