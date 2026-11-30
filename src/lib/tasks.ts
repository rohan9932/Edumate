import { formatLocalDate } from './dates';
import type { TaskPriority } from './theme';

export const TASK_PRIORITIES: readonly TaskPriority[] = ['P1', 'P2', 'P3', 'P4'];
export const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

export const PRIORITY_RANK: Record<TaskPriority, number> = {
  P1: 1,
  P2: 2,
  P3: 3,
  P4: 4,
};

export type TaskGroupKey = 'overdue' | 'today' | 'future' | 'undated' | 'completed';

export const TASK_GROUP_ORDER: readonly TaskGroupKey[] = [
  'overdue',
  'today',
  'future',
  'undated',
  'completed',
];

export const TASK_GROUP_LABELS: Record<TaskGroupKey, string> = {
  overdue: 'OVERDUE',
  today: 'TODAY',
  future: 'FUTURE',
  undated: 'UNDATED',
  completed: 'COMPLETED TASKS',
};

export interface TaskRecord {
  id: number;
  name: string;
  priority: TaskPriority;
  description: string | null;
  dueDate: string | null;
  completedAt: number | null;
  hiddenAt: number | null;
  createdAt: number;
}

export type TaskListItem =
  | {
      kind: 'header';
      key: string;
      group: TaskGroupKey;
      label: string;
      count: number;
    }
  | {
      kind: 'task';
      key: string;
      group: TaskGroupKey;
      task: TaskRecord;
    };

/** Classifies a task into Overdue, Today, Future, Undated, or Completed based on local YYYY-MM-DD. */
export function classifyTaskGroup(
  task: Pick<TaskRecord, 'dueDate'> & { completedAt?: number | null },
  todayDateStr: string
): TaskGroupKey {
  if (task.completedAt !== undefined && task.completedAt !== null) return 'completed';
  if (!task.dueDate) return 'undated';
  if (task.dueDate < todayDateStr) return 'overdue';
  if (task.dueDate === todayDateStr) return 'today';
  return 'future';
}

/** Sorts tasks by priority P1..P4, then dueDate ascending, then creation order. */
export function compareTasks(a: TaskRecord, b: TaskRecord): number {
  const rankDiff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
  if (rankDiff !== 0) return rankDiff;

  if (a.dueDate !== b.dueDate) {
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return a.dueDate.localeCompare(b.dueDate);
  }

  if (a.createdAt !== b.createdAt) return a.createdAt - b.createdAt;
  return a.id - b.id;
}

/** Returns true when a completed task is older than 24 hours and eligible for SQLite purge. */
export function shouldPurgeTask(task: Pick<TaskRecord, 'completedAt'>, nowEpochMs: number): boolean {
  return task.completedAt !== null && task.completedAt < nowEpochMs - TWENTY_FOUR_HOURS_MS;
}

/** Filters out manually cleared (hiddenAt) and >24h expired completed tasks for the Tasks list UI. */
export function getVisibleTasks(
  allTasks: readonly TaskRecord[],
  nowEpochMs: number
): TaskRecord[] {
  return allTasks.filter((task) => task.hiddenAt === null && !shouldPurgeTask(task, nowEpochMs));
}

/** Counts visible completed tasks (controls visibility of the Clear completed button). */
export function countVisibleCompletedTasks(
  allTasks: readonly TaskRecord[],
  nowEpochMs: number
): number {
  return getVisibleTasks(allTasks, nowEpochMs).filter((t) => t.completedAt !== null).length;
}

/** Builds flat section-grouped items for FlashList in Overdue -> Today -> Future -> Undated -> Completed order. */
export function buildTaskListItems(
  allTasks: readonly TaskRecord[],
  todayDateStr: string,
  nowEpochMs: number
): TaskListItem[] {
  const visible = getVisibleTasks(allTasks, nowEpochMs);
  const buckets: Record<TaskGroupKey, TaskRecord[]> = {
    overdue: [],
    today: [],
    future: [],
    undated: [],
    completed: [],
  };

  for (const task of visible) {
    buckets[classifyTaskGroup(task, todayDateStr)].push(task);
  }

  const items: TaskListItem[] = [];
  for (const group of TASK_GROUP_ORDER) {
    const bucket = buckets[group];
    if (bucket.length === 0) continue;
    if (group === 'completed') {
      bucket.sort(
        (a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0) || compareTasks(a, b)
      );
    } else {
      bucket.sort(compareTasks);
    }
    items.push({
      kind: 'header',
      key: `header-${group}`,
      group,
      label: TASK_GROUP_LABELS[group],
      count: bucket.length,
    });
    for (const task of bucket) {
      items.push({
        kind: 'task',
        key: `task-${task.id}`,
        group,
        task,
      });
    }
  }
  return items;
}

/**
 * Computes Home Tasks StatRing counts per PRODUCT_SPEC.md:
 * - done: tasks completed today (including cleared ones with hiddenAt set)
 * - total: done + open tasks with dueDate <= today
 */
export function computeTasksRingStats(
  allTasks: readonly TaskRecord[],
  todayDateStr: string
): { done: number; total: number } {
  let done = 0;
  let openDueTodayOrEarlier = 0;

  for (const task of allTasks) {
    if (task.completedAt !== null) {
      if (formatLocalDate(new Date(task.completedAt)) === todayDateStr) {
        done += 1;
      }
      continue;
    }

    if (task.dueDate !== null && task.dueDate <= todayDateStr) {
      openDueTodayOrEarlier += 1;
    }
  }

  return { done, total: done + openDueTodayOrEarlier };
}
