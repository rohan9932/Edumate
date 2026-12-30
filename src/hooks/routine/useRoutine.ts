import * as React from 'react';

import {
  activeSemesterQuery,
  coursesBySemesterQuery,
  createCourse,
  createSemester,
  type CourseRecord,
  type CreateCourseInput,
  type SemesterRecord,
} from '@/db/repositories/courses';
import {
  createRoutineEntry,
  deleteRoutineEntry,
  importParsedRoutine,
  routineEntriesWithCoursesQuery,
  routineSettingsBySemesterQuery,
  saveRoutineSettings,
  updateRoutineEntry,
  type RoutineEntryWithCourse,
  type RoutineSettingsRecord,
  type SaveRoutineEntryInput,
  type SaveRoutineSettingsInput,
} from '@/db/repositories/routine';
import { useCachedLiveQuery } from '@/hooks/useCachedLiveQuery';
import { buildRoutineSlots, DEFAULT_ACTIVE_DAYS, parseActiveDays } from '@/lib/routine';
import type { ParsedRoutine } from '@/lib/routineFormat';
import { requestCalendarSync } from '@/services/googleCalendar';
import { triggerLightHaptic } from '@/services/haptics';
import { requestReconcile } from '@/services/notifications';

/** Provides live active semester, routine settings, routine entries, and mutations. */
export function useRoutine() {
  const { data: semesterRows, error: semesterError, isLoading: semesterLoading } =
    useCachedLiveQuery<SemesterRecord[]>('semester:active', activeSemesterQuery());
  const activeSemester = semesterRows[0]
    ?? activeSemesterQuery().get()
    ?? null;
  const semesterId = activeSemester?.id ?? -1;

  const { data: courseRows } = useCachedLiveQuery<CourseRecord[]>(
    semesterId > 0 ? `courses:semester:${semesterId}` : null,
    coursesBySemesterQuery(semesterId),
    [semesterId]
  );
  const { data: settingsRows, error: settingsError, isLoading: settingsLoading } =
    useCachedLiveQuery<RoutineSettingsRecord[]>(
      semesterId > 0 ? `routineSettings:${semesterId}` : null,
      routineSettingsBySemesterQuery(semesterId),
      [semesterId]
    );
  const { data: entryRows, isLoading: entriesLoading } =
    useCachedLiveQuery<RoutineEntryWithCourse[]>(
      semesterId > 0 ? `routineEntries:${semesterId}` : null,
      routineEntriesWithCoursesQuery(semesterId),
      [semesterId]
    );
  const isLoading = semesterLoading || settingsLoading || entriesLoading;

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
      requestCalendarSync();
    },
    [activeSemester]
  );

  const addEntry = React.useCallback(
    (input: Omit<SaveRoutineEntryInput, 'semesterId'>) => {
      if (!activeSemester) return;
      createRoutineEntry({ ...input, semesterId: activeSemester.id });
      void triggerLightHaptic();
      requestReconcile();
      requestCalendarSync();
    },
    [activeSemester]
  );

  const editEntry = React.useCallback(
    (id: number, input: Omit<SaveRoutineEntryInput, 'semesterId'>) => {
      updateRoutineEntry(id, input);
      void triggerLightHaptic();
      requestReconcile();
      requestCalendarSync();
    },
    []
  );

  const removeEntry = React.useCallback((id: number) => {
    deleteRoutineEntry(id);
    void triggerLightHaptic();
    requestReconcile();
    requestCalendarSync();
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

  const importRoutine = React.useCallback(
    (parsed: ParsedRoutine) => {
      if (!activeSemester) return;
      importParsedRoutine(activeSemester.id, parsed);
      void triggerLightHaptic();
      requestReconcile();
      requestCalendarSync();
    },
    [activeSemester]
  );

  return {
    activeSemester,
    error: semesterError ?? settingsError,
    isLoading,
    courses,
    settings,
    activeDays,
    slots,
    entries,
    startSemesterAndSaveSettings,
    saveSettings,
    importRoutine,
    addEntry,
    editEntry,
    removeEntry,
    addQuickCourse,
  };
}
