import { combineLocalDateAndTimeMs } from '@/lib/dates';
import {
  MAX_PENDING_NOTIFICATIONS,
  planNotifications,
  type PlannerSettings,
} from '@/lib/notifications';

const BASE_SETTINGS: PlannerSettings = {
  dailySummaryEnabled: true,
  dailySummaryTime: '08:00',
  habitRemindersEnabled: true,
  examRemindersEnabled: true,
  examAlertLeadDays: 2,
  examAlertTime: '08:00',
  assignmentRemindersEnabled: true,
  assignmentAlertLeadDays: 1,
  assignmentAlertTime: '08:00',
  classRemindersEnabled: true,
  classAlertLeadMin: 10,
};

describe('notifications planner', () => {
  it('excludes completed tasks, finished assignments, done-today habits, and null activeSemester', () => {
    const nowMs = combineLocalDateAndTimeMs('2026-11-30', '07:00');
    const planned = planNotifications({
      nowMs,
      settings: BASE_SETTINGS,
      tasks: [
        { id: 1, dueDate: '2026-11-30', completedAt: nowMs - 1000 },
        { id: 2, dueDate: '2026-12-01', completedAt: null },
      ],
      habits: [
        {
          id: 1,
          name: 'Read',
          question: 'Read today?',
          reminderTime: '09:00',
          schedules: [{ frequencyDays: 1, effectiveFrom: '2026-11-30' }],
          doneDates: new Set(['2026-11-30']),
        },
      ],
      activeSemester: null,
    });

    // Today's summary has 0 open tasks, Dec 1 has 1 open task
    expect(planned.some((p) => p.dedupeKey === 'daily_summary:2026-11-30')).toBe(false);
    expect(planned.some((p) => p.dedupeKey === 'daily_summary:2026-12-01')).toBe(true);
    // Habit done today is skipped on Nov 30, scheduled on Dec 1
    expect(planned.some((p) => p.dedupeKey === 'habit:1:2026-11-30')).toBe(false);
    expect(planned.some((p) => p.dedupeKey === 'habit:1:2026-12-01')).toBe(true);
  });

  it('plans exam, assignment, and class alerts for active semester and skips finished assignments', () => {
    const nowMs = combineLocalDateAndTimeMs('2026-11-29', '07:00'); // Sunday
    const planned = planNotifications({
      nowMs,
      settings: BASE_SETTINGS,
      tasks: [],
      habits: [],
      activeSemester: {
        exams: [{ id: 10, title: 'Midterm', date: '2026-12-02', courseLabel: 'CSE 2207' }],
        assignments: [
          {
            id: 20,
            title: 'Lab 1',
            status: 'working',
            dueDate: '2026-12-01',
            courseLabel: 'CSE 2208',
          },
          {
            id: 21,
            title: 'Lab 2',
            status: 'finished',
            dueDate: '2026-12-01',
            courseLabel: 'CSE 2208',
          },
        ],
        routineSettings: {
          slotCount: 4,
          slotDurationMin: 50,
          startTime: '08:00',
          activeDays: '[0]',
        },
        routineEntries: [
          {
            id: 30,
            dayOfWeek: 0,
            startSlot: 0,
            room: 'R-302',
            courseLabel: 'CSE 2207',
            courseName: 'Data Structures',
          },
        ],
      },
    });

    expect(planned.some((p) => p.dedupeKey === 'exam:10:2026-11-30')).toBe(true);
    expect(planned.some((p) => p.dedupeKey === 'assignment:20:2026-11-30')).toBe(true);
    expect(planned.some((p) => p.dedupeKey.startsWith('assignment:21:'))).toBe(false);
    const firstClass = planned.find((p) => p.dedupeKey === 'class:30:2026-11-29');
    expect(firstClass?.fireAt).toBe(combineLocalDateAndTimeMs('2026-11-29', '07:50'));
  });

  it('caps total planned notifications at 60 sorted chronologically', () => {
    const nowMs = combineLocalDateAndTimeMs('2026-11-30', '06:00');
    const manyHabits = Array.from({ length: 10 }, (_, idx) => ({
      id: idx + 1,
      name: `Habit ${idx + 1}`,
      question: 'Done?',
      reminderTime: '09:00',
      schedules: [{ frequencyDays: 1, effectiveFrom: '2026-11-30' }],
      doneDates: new Set<string>(),
    }));

    const planned = planNotifications({
      nowMs,
      settings: BASE_SETTINGS,
      tasks: [],
      habits: manyHabits,
      activeSemester: null,
    });

    expect(planned).toHaveLength(MAX_PENDING_NOTIFICATIONS);
    for (let i = 1; i < planned.length; i += 1) {
      expect(planned[i]!.fireAt).toBeGreaterThanOrEqual(planned[i - 1]!.fireAt);
    }
  });
});
