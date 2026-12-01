import {
  addDays,
  combineLocalDateAndTimeMs,
  diffCalendarDays,
  formatDaysLeftLabel,
  formatClockTime12,
  formatLocalDate,
  formatMinutesAsHHMM,
  getCurrentWeekRange,
  getMonthGridBounds,
  getWeekEndSaturday,
  getWeekStartSunday,
  parseHHMMToMinutes,
  parseLocalDate,
} from '../dates';

describe('date and week helpers', () => {
  it('formats midnight, noon, morning and evening in 12-hour time', () => {
    expect(formatClockTime12('00:00')).toBe('12:00 AM');
    expect(formatClockTime12('12:00')).toBe('12:00 PM');
    expect(formatClockTime12('08:05')).toBe('8:05 AM');
    expect(formatClockTime12('23:59')).toBe('11:59 PM');
    expect(() => formatClockTime12('24:00')).toThrow();
  });
  it('formats and parses local dates strictly without UTC shift', () => {
    const d = new Date(2026, 10, 30, 23, 55);
    expect(formatLocalDate(d)).toBe('2026-11-30');
    const parsed = parseLocalDate('2026-11-30');
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(10);
    expect(parsed.getDate()).toBe(30);
    expect(() => parseLocalDate('2026-02-30')).toThrow();
    expect(() => parseLocalDate('invalid')).toThrow();
  });

  it('adds days and calculates signed calendar day diffs across month/year boundaries', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
    expect(diffCalendarDays('2026-11-30', '2026-12-02')).toBe(2);
    expect(diffCalendarDays('2026-12-02', '2026-11-30')).toBe(-2);
  });

  it('computes Sunday-to-Saturday week boundaries for any day of week', () => {
    // 2026-11-29 is Sunday, 2026-11-30 is Monday, 2026-12-05 is Saturday
    expect(getWeekStartSunday('2026-11-29')).toBe('2026-11-29');
    expect(getWeekEndSaturday('2026-11-29')).toBe('2026-12-05');
    expect(getCurrentWeekRange('2026-11-30')).toEqual({
      start: '2026-11-29',
      end: '2026-12-05',
    });
    expect(getCurrentWeekRange('2026-12-05')).toEqual({
      start: '2026-11-29',
      end: '2026-12-05',
    });
  });

  it('formats days-left labels and month grid bounds accurately', () => {
    expect(formatDaysLeftLabel('2026-11-29', '2026-11-30')).toBe('Overdue');
    expect(formatDaysLeftLabel('2026-11-30', '2026-11-30')).toBe('Today');
    expect(formatDaysLeftLabel('2026-12-01', '2026-11-30')).toBe('in 1 day');
    expect(formatDaysLeftLabel('2026-12-03', '2026-11-30')).toBe('in 3 days');

    expect(getMonthGridBounds(2026, 1)).toEqual({
      start: '2026-02-01',
      end: '2026-02-28',
      daysInMonth: 28,
      firstWeekday: 0,
    });
  });

  it('parses and formats HH:MM and combines local date + time into epoch ms', () => {
    expect(parseHHMMToMinutes('08:00')).toBe(480);
    expect(formatMinutesAsHHMM(480 + 50)).toBe('08:50');
    expect(formatMinutesAsHHMM(1440 + 10)).toBe('00:10');
    expect(() => parseHHMMToMinutes('24:00')).toThrow();

    const ts = combineLocalDateAndTimeMs('2026-11-30', '08:30');
    const reconstructed = new Date(ts);
    expect(reconstructed.getFullYear()).toBe(2026);
    expect(reconstructed.getMonth()).toBe(10);
    expect(reconstructed.getDate()).toBe(30);
    expect(reconstructed.getHours()).toBe(8);
    expect(reconstructed.getMinutes()).toBe(30);
  });
});
