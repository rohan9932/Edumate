import {
  buildTaskListItems,
  classifyTaskGroup,
  computeTasksRingStats,
  countVisibleCompletedTasks,
  shouldPurgeTask,
  TWENTY_FOUR_HOURS_MS,
  type TaskRecord,
} from '../tasks';

function makeTask(overrides: Partial<TaskRecord> & { id: number; name: string }): TaskRecord {
  return {
    priority: 'P4',
    description: null,
    dueDate: null,
    completedAt: null,
    hiddenAt: null,
    createdAt: 1_000,
    ...overrides,
  };
}

describe('task grouping, sorting, cleanup, and ring preservation', () => {
  const today = '2026-11-30';
  const nowMs = new Date(2026, 10, 30, 14, 0, 0).getTime();

  it('classifies tasks into overdue, today, future, undated, and completed', () => {
    expect(classifyTaskGroup({ dueDate: '2026-11-29' }, today)).toBe('overdue');
    expect(classifyTaskGroup({ dueDate: '2026-11-30' }, today)).toBe('today');
    expect(classifyTaskGroup({ dueDate: '2026-12-01' }, today)).toBe('future');
    expect(classifyTaskGroup({ dueDate: null }, today)).toBe('undated');
    expect(classifyTaskGroup({ dueDate: '2026-11-30', completedAt: nowMs }, today)).toBe('completed');
  });

  it('groups in exact order and sorts P1..P4 within each group', () => {
    const tasks: TaskRecord[] = [
      makeTask({ id: 1, name: 'Undated P4', priority: 'P4', dueDate: null }),
      makeTask({ id: 2, name: 'Future P2', priority: 'P2', dueDate: '2026-12-03' }),
      makeTask({ id: 3, name: 'Today P3', priority: 'P3', dueDate: today }),
      makeTask({ id: 4, name: 'Today P1', priority: 'P1', dueDate: today }),
      makeTask({ id: 5, name: 'Overdue P2', priority: 'P2', dueDate: '2026-11-28' }),
      makeTask({ id: 6, name: 'Overdue P1', priority: 'P1', dueDate: '2026-11-29' }),
    ];

    const items = buildTaskListItems(tasks, today, nowMs);
    const summary = items.map((item) =>
      item.kind === 'header' ? `#${item.label}` : `${item.task.priority}:${item.task.name}`
    );

    expect(summary).toEqual([
      '#OVERDUE',
      'P1:Overdue P1',
      'P2:Overdue P2',
      '#TODAY',
      'P1:Today P1',
      'P3:Today P3',
      '#FUTURE',
      'P2:Future P2',
      '#UNDATED',
      'P4:Undated P4',
    ]);
    expect(items.some((i) => i.kind === 'header' && i.group === 'completed')).toBe(false);
  });

  it('enforces 24-hour purge boundary and hides cleared tasks while preserving today ring count', () => {
    const completedToday = nowMs - 2 * 60 * 60 * 1000;
    const completed23hAgo = nowMs - TWENTY_FOUR_HOURS_MS + 60_000;
    const completed25hAgo = nowMs - TWENTY_FOUR_HOURS_MS - 60_000;

    expect(shouldPurgeTask({ completedAt: completed23hAgo }, nowMs)).toBe(false);
    expect(shouldPurgeTask({ completedAt: completed25hAgo }, nowMs)).toBe(true);

    const tasks: TaskRecord[] = [
      makeTask({ id: 1, name: 'Open today', dueDate: today }),
      makeTask({ id: 2, name: 'Open overdue', dueDate: '2026-11-28' }),
      makeTask({ id: 3, name: 'Done visible', dueDate: today, completedAt: completedToday }),
      makeTask({
        id: 4,
        name: 'Done & cleared today',
        dueDate: today,
        completedAt: completedToday,
        hiddenAt: nowMs - 1000,
      }),
      makeTask({
        id: 5,
        name: 'Expired > 24h',
        dueDate: '2026-11-29',
        completedAt: completed25hAgo,
      }),
      makeTask({ id: 6, name: 'Open future', dueDate: '2026-12-02' }),
    ];

    const items = buildTaskListItems(tasks, today, nowMs);
    const visibleNames = items.filter((i) => i.kind === 'task').map((i) => i.task.name);

    expect(visibleNames).toEqual(['Open overdue', 'Open today', 'Open future', 'Done visible']);
    expect(items.some((i) => i.kind === 'header' && i.label === 'COMPLETED TASKS')).toBe(true);
    expect(countVisibleCompletedTasks(tasks, nowMs)).toBe(1);

    // Done today = 2 (id 3 visible + id 4 cleared via hiddenAt)
    // Open due <= today = 2 (id 1 today + id 2 overdue)
    expect(computeTasksRingStats(tasks, today)).toEqual({ done: 2, total: 4 });
  });
});
