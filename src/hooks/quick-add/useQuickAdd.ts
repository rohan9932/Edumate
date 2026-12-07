import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import * as React from 'react';

import {
  createAssignment,
  createExam,
  createTopic,
  type AssignmentInput,
  type ExamInput,
  type TopicInput,
} from '@/db/repositories/courseItems';
import {
  activeSemesterQuery,
  coursesBySemesterQuery,
  createCourse,
  createSemester,
  type CourseRecord,
  type CreateCourseInput,
} from '@/db/repositories/courses';
import { createTask, type CreateTaskInput } from '@/db/repositories/tasks';
import { requestCalendarSync } from '@/services/googleCalendar';
import { triggerLightHaptic } from '@/services/haptics';
import { requestReconcile } from '@/services/notifications';

/** Provides active semester, current-semester courses, and Quick-Add save actions. */
export function useQuickAdd() {
  const { data: semesterRows } = useLiveQuery(activeSemesterQuery());
  const activeSemester = semesterRows[0] ?? null;
  const semesterId = activeSemester?.id ?? -1;

  const { data: courses } = useLiveQuery(coursesBySemesterQuery(semesterId), [semesterId]);

  const saveTask = React.useCallback((input: CreateTaskInput) => {
    createTask(input);
    void triggerLightHaptic();
    requestReconcile();
    requestCalendarSync();
  }, []);

  const saveTopic = React.useCallback((courseId: number, input: TopicInput) => {
    createTopic(courseId, input);
    void triggerLightHaptic();
    requestReconcile();
  }, []);

  const saveExam = React.useCallback((courseId: number, input: ExamInput) => {
    createExam(courseId, input);
    void triggerLightHaptic();
    requestReconcile();
  }, []);

  const saveAssignment = React.useCallback((courseId: number, input: AssignmentInput) => {
    createAssignment(courseId, input);
    void triggerLightHaptic();
    requestReconcile();
  }, []);

  const createCourseForQuickAdd = React.useCallback(
    (
      courseInput: Omit<CreateCourseInput, 'semesterId'>,
      semesterNameIfMissing?: string
    ): CourseRecord | null => {
      let targetSemesterId = activeSemester?.id;
      if (!targetSemesterId) {
        const cleanSem = semesterNameIfMissing?.trim();
        if (!cleanSem) return null;
        targetSemesterId = createSemester(cleanSem).id;
      }
      const created = createCourse({
        ...courseInput,
        semesterId: targetSemesterId,
      });
      void triggerLightHaptic();
      return created;
    },
    [activeSemester]
  );

  return {
    activeSemester,
    courses,
    saveTask,
    saveTopic,
    saveExam,
    saveAssignment,
    createCourseForQuickAdd,
  };
}
