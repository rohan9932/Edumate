import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import * as React from 'react';

import {
  activeSemesterQuery,
  archiveSemester,
  coursesBySemesterQuery,
  createCourse,
  createSemester,
  deleteCourse,
  updateCourse,
  type CourseRecord,
  type CreateCourseInput,
  type SemesterRecord,
  type UpdateCourseInput,
} from '@/db/repositories/courses';
import { requestCalendarSync } from '@/services/googleCalendar';
import { triggerLightHaptic } from '@/services/haptics';
import { requestReconcile } from '@/services/notifications';

export interface UseCoursesResult {
  activeSemester: SemesterRecord | null;
  courses: CourseRecord[];
  theoryCourses: CourseRecord[];
  labCourses: CourseRecord[];
  startSemester: (name: string) => SemesterRecord;
  addCourse: (input: Omit<CreateCourseInput, 'semesterId'>) => CourseRecord | null;
  editCourse: (id: number, input: UpdateCourseInput) => void;
  removeCourse: (id: number) => void;
  archiveCurrentSemester: () => void;
}

/** Provides live active semester, Theory/Lab grouped courses, and semester/course mutations. */
export function useCourses(): UseCoursesResult {
  const { data: semesterRows } = useLiveQuery(activeSemesterQuery());
  const activeSemester = semesterRows[0] ?? null;
  const semesterId = activeSemester?.id ?? -1;

  const { data: courseRows } = useLiveQuery(coursesBySemesterQuery(semesterId), [semesterId]);

  const theoryCourses = React.useMemo(
    () => courseRows.filter((course) => course.type === 'theory'),
    [courseRows]
  );

  const labCourses = React.useMemo(
    () => courseRows.filter((course) => course.type === 'lab'),
    [courseRows]
  );

  const startSemester = React.useCallback((name: string) => {
    const created = createSemester(name);
    void triggerLightHaptic();
    return created;
  }, []);

  const addCourse = React.useCallback(
    (input: Omit<CreateCourseInput, 'semesterId'>) => {
      if (!activeSemester) return null;
      const created = createCourse({
        ...input,
        semesterId: activeSemester.id,
      });
      void triggerLightHaptic();
      return created;
    },
    [activeSemester]
  );

  const editCourse = React.useCallback((id: number, input: UpdateCourseInput) => {
    updateCourse(id, input);
    void triggerLightHaptic();
    requestCalendarSync();
  }, []);

  const removeCourse = React.useCallback((id: number) => {
    deleteCourse(id);
    void triggerLightHaptic();
    requestReconcile();
    requestCalendarSync();
  }, []);

  const archiveCurrentSemester = React.useCallback(() => {
    if (!activeSemester) return;
    archiveSemester(activeSemester.id);
    void triggerLightHaptic();
    requestReconcile();
    requestCalendarSync();
  }, [activeSemester]);

  return {
    activeSemester,
    courses: courseRows,
    theoryCourses,
    labCourses,
    startSemester,
    addCourse,
    editCourse,
    removeCourse,
    archiveCurrentSemester,
  };
}
