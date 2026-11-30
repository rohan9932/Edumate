import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import * as React from 'react';

import {
  activeSemesterQuery,
  coursesBySemesterQuery,
  createCourse,
  createSemester,
  type CreateCourseInput,
} from '@/db/repositories/courses';
import {
  createRoutineEntry,
  deleteRoutineEntry,
  routineEntriesWithCoursesQuery,
  routineSettingsBySemesterQuery,
  saveRoutineSettings,
  updateRoutineEntry,
  type SaveRoutineEntryInput,
  type SaveRoutineSettingsInput,
} from '@/db/repositories/routine';
import { buildRoutineSlots, DEFAULT_ACTIVE_DAYS, parseActiveDays } from '@/lib/routine';
import { triggerLightHaptic } from '@/services/haptics';
import { requestReconcile } from '@/services/notifications';

/** Provides live active semester, routine settings, routine entries, and mutations. */
export function useRoutine() {
  const { data: semesterRows } = useLiveQuery(activeSemesterQuery());
  const activeSemester = semesterRows[0] ?? null;
  const semesterId = activeSemester?.id ?? -1;

  const { data: courses } = useLiveQuery(coursesBySemesterQuery(semesterId), [semesterId]);
  const { data: settingsRows } = useLiveQuery(routineSettingsBySemesterQuery(semesterId), [
    semesterId,
  ]);
  const { data: entries } = useLiveQuery(routineEntriesWithCoursesQuery(semesterId), [semesterId]);

  const settings = settingsRows[0] ?? null;

  const activeDays = React.useMemo(
    () => (settings ? parseActiveDays(settings.activeDays) : [...DEFAULT_ACTIVE_DAYS]),
    [settings]
  );

  const slots = React.useMemo(
    () =>
      settings
        ? buildRoutineSlots(settings.startTime, settings.slotCount, settings.slotDurationMin)
        : [],
    [settings]
  );

  const startSemesterAndSaveSettings = React.useCallback(
    (semesterName: string, input: Omit<SaveRoutineSettingsInput, 'semesterId'>) => {
      const sem = createSemester(semesterName);
      saveRoutineSettings({ ...input, semesterId: sem.id });
      void triggerLightHaptic();
      requestReconcile();
    },
    []
  );

  const saveSettings = React.useCallback(
    (input: Omit<SaveRoutineSettingsInput, 'semesterId'>) => {
      if (!activeSemester) return;
      saveRoutineSettings({ ...input, semesterId: activeSemester.id });
      void triggerLightHaptic();
      requestReconcile();
    },
    [activeSemester]
  );

  const addEntry = React.useCallback(
    (input: Omit<SaveRoutineEntryInput, 'semesterId'>) => {
      if (!activeSemester) return;
      createRoutineEntry({ ...input, semesterId: activeSemester.id });
      void triggerLightHaptic();
      requestReconcile();
    },
    [activeSemester]
  );

  const editEntry = React.useCallback(
    (id: number, input: Omit<SaveRoutineEntryInput, 'semesterId'>) => {
      updateRoutineEntry(id, input);
      void triggerLightHaptic();
      requestReconcile();
    },
    []
  );

  const removeEntry = React.useCallback((id: number) => {
    deleteRoutineEntry(id);
    void triggerLightHaptic();
    requestReconcile();
  }, []);

  const addQuickCourse = React.useCallback(
    (input: Omit<CreateCourseInput, 'semesterId'>) => {
      if (!activeSemester) return null;
      const created = createCourse({ ...input, semesterId: activeSemester.id });
      void triggerLightHaptic();
      return created;
    },
    [activeSemester]
  );

  return {
    activeSemester,
    courses,
    settings,
    activeDays,
    slots,
    entries,
    startSemesterAndSaveSettings,
    saveSettings,
    addEntry,
    editEntry,
    removeEntry,
    addQuickCourse,
  };
}
