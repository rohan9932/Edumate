import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import * as React from 'react';
import { AppState } from 'react-native';

import {
  allHabitLogsQuery,
  allHabitSchedulesQuery,
  allHabitsQuery,
  deleteHabit,
  toggleHabitToday,
  updateHabit,
  type UpdateHabitInput,
} from '@/db/repositories/habits';
import type { HabitItemView } from '@/hooks/habits/useHabits';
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

/** Provides live detail data, 30-day rolling progress trend, and mutations for one habit. */
export function useHabitDetail(habitId: number) {
  const { data: habitRows } = useLiveQuery(allHabitsQuery());
  const { data: scheduleRows } = useLiveQuery(allHabitSchedulesQuery());
  const { data: logRows } = useLiveQuery(allHabitLogsQuery());
  const [todayDateStr, setTodayDateStr] = React.useState(() => getTodayDateString());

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

    return {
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
  }, [habitId, habitRows, scheduleRows, logRows, todayDateStr]);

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

  return { detail, editHabit, toggleToday, removeHabit };
}
