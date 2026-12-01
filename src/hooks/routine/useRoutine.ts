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
  const { data: semesterRows, updatedAt: semesterLoadedAt, error: semesterError } = useLiveQuery(activeSemesterQuery());
  const activeSemester = semesterRows[0]
    ?? (semesterLoadedAt ? activeSemesterQuery().get() : undefined)
    ?? null;
  const semesterId = activeSemester?.id ?? -1;

  const { data: courseRows } = useLiveQuery(coursesBySemesterQuery(semesterId), [semesterId]);
  const { data: settingsRows, updatedAt: settingsLoadedAt, error: settingsError } = useLiveQuery(routineSettingsBySemesterQuery(semesterId), [
    semesterId,
  ]);
  const { data: entryRows } = useLiveQuery(routineEntriesWithCoursesQuery(semesterId), [semesterId]);

  // Live queries retain their previous result while the semester changes. Read the
  // current semester when needed so the grid and course picker do not flash empty.
  const courses = React.useMemo(() => {
    if (semesterId < 1) return [];
    const current = courseRows.filter((row) => row.semesterId === semesterId);
    return current.length ? current : coursesBySemesterQuery(semesterId).all();
  }, [courseRows, semesterId]);
  const entries = React.useMemo(() => {
    if (semesterId < 1) return [];
    const current = entryRows.filter((row) => row.semesterId === semesterId);
    return current.length ? current : routineEntriesWithCoursesQuery(semesterId).all();
  }, [entryRows, semesterId]);

  // The settings query changes when the active semester arrives. Its previous result can
  // belong to another semester, so check the current row directly until live data catches up.
  const settings = settingsRows.find((row) => row.semesterId === semesterId)
    ?? (semesterId > 0 ? routineSettingsBySemesterQuery(semesterId).get() : undefined)
    ?? null;
  const isLoading = !semesterLoadedAt || (semesterId > 0 && !settingsLoadedAt && !settings);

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
    isLoading,
    error: semesterError ?? settingsError,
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
