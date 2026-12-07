import * as React from 'react';
import { AppState } from 'react-native';

import {
  allTasksQuery,
  clearCompletedTasks,
  createTask,
  deleteCompletedTasks,
  deleteTask,
  purgeExpiredCompletedTasks,
  taskByIdQuery,
  toggleTaskCompletion,
  updateTask,
  type CreateTaskInput,
  type UpdateTaskInput,
} from '@/db/repositories/tasks';
import { useCachedLiveQuery } from '@/hooks/useCachedLiveQuery';
import { getTodayDateString } from '@/lib/dates';
import {
  buildTaskListItems,
  countVisibleCompletedTasks,
  type TaskListItem,
  type TaskRecord,
} from '@/lib/tasks';
import { requestCalendarSync } from '@/services/googleCalendar';
import { triggerLightHaptic } from '@/services/haptics';
import { requestReconcile } from '@/services/notifications';

export interface UseTasksResult {
  items: TaskListItem[];
  completedCount: number;
  isLoading: boolean;
  todayDateStr: string;
  addTask: (input: CreateTaskInput) => TaskRecord;
  editTask: (id: number, input: UpdateTaskInput) => void;
  toggleTask: (id: number) => void;
  clearCompleted: () => void;
  deleteCompleted: () => void;
  removeTask: (id: number) => void;
}

/** Provides live grouped/sorted tasks, 24h auto-purge, and task CRUD actions. */
export function useTasks(): UseTasksResult {
  const { data, isLoading } = useCachedLiveQuery<TaskRecord[]>('tasks:all', allTasksQuery());
  const [clockState, setClockState] = React.useState(() => ({
    todayDateStr: getTodayDateString(),
    nowEpochMs: Date.now(),
  }));

  const refreshAndPurge = React.useCallback(() => {
    const now = Date.now();
    purgeExpiredCompletedTasks(now);
    setClockState({
      todayDateStr: getTodayDateString(new Date(now)),
      nowEpochMs: now,
    });
  }, []);

  React.useEffect(() => {
    purgeExpiredCompletedTasks();
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        refreshAndPurge();
      }
    });
    return () => sub.remove();
  }, [refreshAndPurge]);

  const items = React.useMemo(
    () => buildTaskListItems(data, clockState.todayDateStr, clockState.nowEpochMs),
    [data, clockState.todayDateStr, clockState.nowEpochMs]
  );

  const completedCount = React.useMemo(
    () => countVisibleCompletedTasks(data, clockState.nowEpochMs),
    [data, clockState.nowEpochMs]
  );

  const addTask = React.useCallback((input: CreateTaskInput) => {
    const created = createTask(input);
    void triggerLightHaptic();
    requestReconcile();
    requestCalendarSync();
    return created;
  }, []);

  const editTask = React.useCallback((id: number, input: UpdateTaskInput) => {
    updateTask(id, input);
    void triggerLightHaptic();
    requestReconcile();
    requestCalendarSync();
  }, []);

  const toggleTask = React.useCallback((id: number) => {
    toggleTaskCompletion(id);
    void triggerLightHaptic();
    requestReconcile();
    requestCalendarSync();
  }, []);

  const clearCompleted = React.useCallback(() => {
    clearCompletedTasks();
    void triggerLightHaptic();
    requestCalendarSync();
  }, []);

  const deleteCompleted = React.useCallback(() => {
    deleteCompletedTasks();
    void triggerLightHaptic();
    requestReconcile();
    requestCalendarSync();
  }, []);

  const removeTask = React.useCallback((id: number) => {
    deleteTask(id);
    void triggerLightHaptic();
    requestReconcile();
    requestCalendarSync();
  }, []);

  return {
    items,
    completedCount,
    isLoading,
    todayDateStr: clockState.todayDateStr,
    addTask,
    editTask,
    toggleTask,
    clearCompleted,
    deleteCompleted,
    removeTask,
  };
}

/** Provides live single-task state and edit/toggle/delete actions for TaskDetailScreen. */
export function useTaskDetail(taskId: number) {
  const validId = Number.isInteger(taskId) && taskId > 0 ? taskId : -1;
  const { data, isLoading } = useCachedLiveQuery<TaskRecord[]>(
    validId > 0 ? `task:${validId}` : null,
    taskByIdQuery(validId),
    [validId]
  );
  const task = data[0] ?? null;

  const toggleTask = React.useCallback(() => {
    if (validId < 1) return;
    toggleTaskCompletion(validId);
    void triggerLightHaptic();
    requestReconcile();
    requestCalendarSync();
  }, [validId]);

  const editTask = React.useCallback(
    (input: UpdateTaskInput) => {
      if (validId < 1) return;
      updateTask(validId, input);
      void triggerLightHaptic();
      requestReconcile();
      requestCalendarSync();
    },
    [validId]
  );

  const removeTask = React.useCallback(() => {
    if (validId < 1) return;
    deleteTask(validId);
    void triggerLightHaptic();
    requestReconcile();
    requestCalendarSync();
  }, [validId]);

  return { task, isLoading, toggleTask, editTask, removeTask };
}
