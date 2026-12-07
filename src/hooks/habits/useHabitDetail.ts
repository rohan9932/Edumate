import * as React from 'react';
import { AppState } from 'react-native';

import {
  allHabitLogsQuery,
  allHabitSchedulesQuery,
  allHabitsQuery,
  deleteHabit,
  toggleHabitToday,
  updateHabit,
  type HabitLogRecord,
  type HabitRecord,
  type HabitScheduleRecord,
  type UpdateHabitInput,
} from '@/db/repositories/habits';
import type { HabitItemView } from '@/hooks/habits/useHabits';
import { useCachedLiveQuery } from '@/hooks/useCachedLiveQuery';
import { getTodayDateString } from '@/lib/dates';
import {
  buildCurrentMonthHeatmap,
  buildHabitProgressTrend,
  computeHabitStreak,
  getNextDueDate,
  isHabitDueOnDate,
  type HabitCompletionTrend,
  type HabitScheduleVersion,
} from '@/lib/habits';
import { triggerLightHaptic } from '@/services/haptics';
import { requestReconcile } from '@/services/notifications';

export interface HabitDetailView {
  item: HabitItemView;
  progressTrend: HabitCompletionTrend;
}

const detailCache = new Map<number, HabitDetailView>();

/** Provides live detail data, 30-day rolling progress trend, and mutations for one habit. */
export function useHabitDetail(habitId: number) {
  const { data: habitRows, isLoading: habitsLoading } = useCachedLiveQuery<HabitRecord[]>('habits:all', allHabitsQuery());
  const { data: scheduleRows, isLoading: schedulesLoading } = useCachedLiveQuery<HabitScheduleRecord[]>(
    'habitSchedules:all',
    allHabitSchedulesQuery()
  );
  const { data: logRows, isLoading: logsLoading } = useCachedLiveQuery<HabitLogRecord[]>(
    'habitLogs:all',
    allHabitLogsQuery()
  );
  const [todayDateStr, setTodayDateStr] = React.useState(() => getTodayDateString());
  const isLoading = habitsLoading || schedulesLoading || logsLoading;

  React.useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setTodayDateStr(getTodayDateString());
      }
    });
    return () => sub.remove();
  }, []);

  const detail = React.useMemo<HabitDetailView | null>(() => {
    const habit = habitRows.find((h) => h.id === habitId);
    if (!habit) return null;

    const schedules: HabitScheduleVersion[] = scheduleRows
      .filter((s) => s.habitId === habitId)
      .map((s) => ({ frequencyDays: s.frequencyDays, effectiveFrom: s.effectiveFrom }));

    const doneDates = new Set<string>();
    for (const log of logRows) {
      if (log.habitId === habitId && log.isDone) {
        doneDates.add(log.date);
      }
    }

    const latestSchedule = schedules[schedules.length - 1];
    const currentFrequencyDays = latestSchedule?.frequencyDays ?? 1;
    const isDueToday = isHabitDueOnDate(todayDateStr, schedules);
    const isDoneToday = doneDates.has(todayDateStr);
    const nextDueDate = isDueToday ? null : getNextDueDate(todayDateStr, schedules);
    const streak = computeHabitStreak(schedules, doneDates, todayDateStr);
    const heatmap = buildCurrentMonthHeatmap(schedules, doneDates, todayDateStr);
    const progressTrend = buildHabitProgressTrend(schedules, doneDates, todayDateStr, 30, 7);

    const computed: HabitDetailView = {
      item: {
        habit,
        currentFrequencyDays,
        isDueToday,
        isDoneToday,
        nextDueDate,
        streak,
        heatmap,
      },
      progressTrend,
    };
    detailCache.set(habitId, computed);
    return computed;
  }, [habitId, habitRows, scheduleRows, logRows, todayDateStr]);

  const resolvedDetail = detail ?? (isLoading ? (detailCache.get(habitId) ?? null) : null);

  const editHabit = React.useCallback(
    (input: UpdateHabitInput) => {
      updateHabit(habitId, input, todayDateStr);
      void triggerLightHaptic();
      requestReconcile();
    },
    [habitId, todayDateStr]
  );

  const toggleToday = React.useCallback(() => {
    toggleHabitToday(habitId, todayDateStr);
    void triggerLightHaptic();
    requestReconcile();
  }, [habitId, todayDateStr]);

  const removeHabit = React.useCallback(() => {
    deleteHabit(habitId);
    void triggerLightHaptic();
    requestReconcile();
  }, [habitId]);

  return { detail: resolvedDetail, isLoading, editHabit, toggleToday, removeHabit };
}
