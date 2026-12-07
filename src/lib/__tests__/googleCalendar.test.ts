import {
  buildRoutineCalendarEvent,
  buildTaskCalendarEvent,
  computeCalendarSyncPlan,
  firstWeekdayOnOrAfter,
  hashCalendarPayload,
  type DesiredCalendarEvent,
  type ExistingCalendarLink,
} from '@/lib/googleCalendar';

describe('googleCalendar pure helpers', () => {
  it('builds all-day event for active dated task and skips completed/undated/hidden tasks', () => {
    expect(
      buildTaskCalendarEvent({
        id: 1,
        name: 'Submit lab report',
        priority: 'P1',
        description: 'Upload PDF',
        dueDate: '2026-12-10',
        completedAt: null,
        hiddenAt: null,
      })
    ).toEqual({
      summary: '[P1] Submit lab report',
      description: 'Upload PDF',
      start: { date: '2026-12-10' },
      end: { date: '2026-12-11' },
    });

    expect(
      buildTaskCalendarEvent({
        id: 2,
        name: 'Undated',
        priority: 'P4',
        description: null,
        dueDate: null,
        completedAt: null,
        hiddenAt: null,
      })
    ).toBeNull();

    expect(
      buildTaskCalendarEvent({
        id: 3,
        name: 'Done',
        priority: 'P2',
        description: null,
        dueDate: '2026-12-10',
        completedAt: 1700000000000,
        hiddenAt: null,
      })
    ).toBeNull();
  });

  it('finds first weekday on or after anchor date', () => {
    // 2026-12-07 is Monday (day 1)
    expect(firstWeekdayOnOrAfter('2026-12-07', 1)).toBe('2026-12-07');
    expect(firstWeekdayOnOrAfter('2026-12-07', 3)).toBe('2026-12-09');
    expect(firstWeekdayOnOrAfter('2026-12-07', 0)).toBe('2026-12-13');
  });

  it('builds weekly recurring routine event with course code, room, and RRULE', () => {
    // Local midnight 2026-12-07 (Monday)
    const createdAt = new Date(2026, 11, 7, 9, 0, 0).getTime();
    const event = buildRoutineCalendarEvent(
      {
        id: 10,
        courseName: 'Algorithms',
        courseCode: 'CSE 2207',
        courseType: 'theory',
        dayOfWeek: 3, // Wednesday -> 2026-12-09
        startSlot: 1,
        spanSlots: 2,
        room: 'UB20301',
      },
      {
        startTime: '08:00',
        slotDurationMin: 50,
        activeDays: [0, 1, 2, 3, 4],
        semesterCreatedAt: createdAt,
      },
      'Asia/Dhaka'
    );

    expect(event).toEqual({
      summary: 'CSE 2207 — Algorithms',
      description: 'Edumate class routine (Theory)',
      location: 'UB20301',
      start: { dateTime: '2026-12-09T08:50:00', timeZone: 'Asia/Dhaka' },
      end: { dateTime: '2026-12-09T10:30:00', timeZone: 'Asia/Dhaka' },
      recurrence: ['RRULE:FREQ=WEEKLY;BYDAY=WE'],
    });
  });

  it('skips routine entry on inactive day', () => {
    const createdAt = new Date(2026, 11, 7, 9, 0, 0).getTime();
    expect(
      buildRoutineCalendarEvent(
        {
          id: 11,
          courseName: 'Physics',
          courseCode: null,
          courseType: 'lab',
          dayOfWeek: 5,
          startSlot: 0,
          spanSlots: 1,
          room: '',
        },
        {
          startTime: '08:00',
          slotDurationMin: 50,
          activeDays: [0, 1, 2, 3, 4],
          semesterCreatedAt: createdAt,
        },
        'UTC'
      )
    ).toBeNull();
  });

  it('computes create, update, and delete sync plan from hashes', () => {
    const p1 = buildTaskCalendarEvent({
      id: 1,
      name: 'Task A',
      priority: 'P2',
      description: null,
      dueDate: '2026-12-10',
      completedAt: null,
      hiddenAt: null,
    })!;
    const p2 = buildTaskCalendarEvent({
      id: 2,
      name: 'Task B updated',
      priority: 'P1',
      description: null,
      dueDate: '2026-12-11',
      completedAt: null,
      hiddenAt: null,
    })!;

    const desired: DesiredCalendarEvent[] = [
      { entityType: 'task', entityId: 1, payload: p1, syncHash: hashCalendarPayload(p1) },
      { entityType: 'task', entityId: 2, payload: p2, syncHash: hashCalendarPayload(p2) },
    ];
    const existing: ExistingCalendarLink[] = [
      { id: 100, entityType: 'task', entityId: 2, googleEventId: 'g-2', syncHash: 'oldhash0' },
      { id: 101, entityType: 'task', entityId: 3, googleEventId: 'g-3', syncHash: 'deadbeef' },
    ];

    const plan = computeCalendarSyncPlan(desired, existing);
    expect(plan.toCreate.map((d) => d.entityId)).toEqual([1]);
    expect(plan.toUpdate.map((u) => u.link.googleEventId)).toEqual(['g-2']);
    expect(plan.toDelete.map((d) => d.googleEventId)).toEqual(['g-3']);
  });
});
