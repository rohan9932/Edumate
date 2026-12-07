import * as React from 'react';
import { AppState } from 'react-native';

import {
  allHabitLogsQuery,
  allHabitSchedulesQuery,
  allHabitsQuery,
  createHabit,
  deleteHabit,
  toggleHabitToday,
  updateHabit,
  type CreateHabitInput,
  type HabitLogRecord,
  type HabitRecord,
  type HabitScheduleRecord,
  type UpdateHabitInput,
} from '@/db/repositories/habits';
import { useCachedLiveQuery } from '@/hooks/useCachedLiveQuery';
import { getTodayDateString } from '@/lib/dates';
import {
  buildCurrentMonthHeatmap,
  buildHabitCompletionTrend,
  computeHabitStreak,
  getNextDueDate,
  isHabitDueOnDate,
  type HabitCompletionTrend,
  type HabitScheduleVersion,
  type HabitTrendInput,
  type MonthHeatmapData,
} from '@/lib/habits';
import { triggerLightHaptic } from '@/services/haptics';
import { requestReconcile } from '@/services/notifications';

export interface HabitItemView {
  habit: HabitRecord;
  currentFrequencyDays: number;
  isDueToday: boolean;
  isDoneToday: boolean;
  nextDueDate: string | null;
  streak: number;
  heatmap: MonthHeatmapData;
}

/** Provides live habits with versioned schedules, streaks, current-month heatmaps, and CRUD. */
export function useHabits() {
  const { data: habitRows, isLoading: habitsLoading } = useCachedLiveQuery<HabitRecord[]>('habits:all', allHabitsQuery());
  const { data: scheduleRows, isLoading: schedulesLoading } = useCachedLiveQuery<HabitScheduleRecord[]>(
    'habitSchedules:all',
    allHabitSchedulesQuery()
  );
  const { data: logRows, isLoading: logsLoading } = useCachedLiveQuery<HabitLogRecord[]>(
    'habitLogs:all',
    allHabitLogsQuery()
  );
  const isLoading = habitsLoading || schedulesLoading || logsLoading;
  const [todayDateStr, setTodayDateStr] = React.useState(() => getTodayDateString());

  React.useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setTodayDateStr(getTodayDateString());
      }
    });
    return () => sub.remove();
  }, []);

  const { items, completionTrend } = React.useMemo<{
    items: HabitItemView[];
    completionTrend: HabitCompletionTrend;
  }>(() => {
    const schedulesByHabit = new Map<number, HabitScheduleVersion[]>();
    for (const s of scheduleRows) {
      const list = schedulesByHabit.get(s.habitId) ?? [];
      list.push({ frequencyDays: s.frequencyDays, effectiveFrom: s.effectiveFrom });
      schedulesByHabit.set(s.habitId, list);
    }

    const doneDatesByHabit = new Map<number, Set<string>>();
    for (const log of logRows) {
      if (!log.isDone) continue;
      const set = doneDatesByHabit.get(log.habitId) ?? new Set<string>();
      set.add(log.date);
      doneDatesByHabit.set(log.habitId, set);
    }

    const trendInputs: HabitTrendInput[] = [];
    const builtItems = habitRows.map((habit) => {
      const schedules = schedulesByHabit.get(habit.id) ?? [];
      const doneDates = doneDatesByHabit.get(habit.id) ?? new Set<string>();
      trendInputs.push({ schedules, doneDates });
      const latestSchedule = schedules[schedules.length - 1];
      const currentFrequencyDays = latestSchedule?.frequencyDays ?? 1;
      const isDueToday = isHabitDueOnDate(todayDateStr, schedules);
      const isDoneToday = doneDates.has(todayDateStr);
      const nextDueDate = isDueToday ? null : getNextDueDate(todayDateStr, schedules);
      const streak = computeHabitStreak(schedules, doneDates, todayDateStr);
      const heatmap = buildCurrentMonthHeatmap(schedules, doneDates, todayDateStr);

      return {
        habit,
        currentFrequencyDays,
        isDueToday,
        isDoneToday,
        nextDueDate,
        streak,
        heatmap,
      };
    });

    return {
      items: builtItems,
      completionTrend: buildHabitCompletionTrend(trendInputs, todayDateStr, 14),
    };
  }, [habitRows, scheduleRows, logRows, todayDateStr]);

  const addHabit = React.useCallback(
    (input: CreateHabitInput) => {
      createHabit(input, todayDateStr);
      void triggerLightHaptic();
      requestReconcile();
    },
    [todayDateStr]
  );

  const editHabit = React.useCallback(
    (id: number, input: UpdateHabitInput) => {
      updateHabit(id, input, todayDateStr);
      void triggerLightHaptic();
      requestReconcile();
    },
    [todayDateStr]
  );

  const toggleToday = React.useCallback(
    (id: number) => {
      toggleHabitToday(id, todayDateStr);
      void triggerLightHaptic();
      requestReconcile();
    },
    [todayDateStr]
  );

  const removeHabit = React.useCallback((id: number) => {
    deleteHabit(id);
    void triggerLightHaptic();
    requestReconcile();
  }, []);

  return {
    items,
    completionTrend,
    isLoading,
    todayDateStr,
    addHabit,
    editHabit,
    toggleToday,
    removeHabit,
  };
}
