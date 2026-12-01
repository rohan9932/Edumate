import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import * as React from 'react';

import {
  assignmentsByCourseQuery,
  courseByIdQuery,
  createAssignment,
  createExam,
  createTopic,
  deleteAssignment,
  deleteExam,
  deleteTopic,
  examsByCourseQuery,
  toggleTopicDone,
  topicsByCourseQuery,
  updateAssignment,
  updateAssignmentStatus,
  updateExam,
  updateTopic,
  type AssignmentInput,
  type AssignmentStatus,
  type ExamInput,
  type TopicInput,
} from '@/db/repositories/courseItems';
import {
  deleteCourse,
  updateCourse,
  type UpdateCourseInput,
} from '@/db/repositories/courses';
import { triggerLightHaptic } from '@/services/haptics';
import { requestReconcile } from '@/services/notifications';

/** Provides live course, topics, assignments, exams, and CRUD mutations for CourseDetailScreen. */
export function useCourseDetail(courseId: number) {
  const validId = Number.isInteger(courseId) && courseId > 0 ? courseId : -1;

  const { data: courseRows, updatedAt: courseLoadedAt, error: courseError } = useLiveQuery(courseByIdQuery(validId), [validId]);
  const { data: topics } = useLiveQuery(topicsByCourseQuery(validId), [validId]);
  const { data: assignments } = useLiveQuery(assignmentsByCourseQuery(validId), [validId]);
  const { data: exams } = useLiveQuery(examsByCourseQuery(validId), [validId]);

  const course = courseRows.find((row) => row.id === validId) ?? (validId > 0 ? courseByIdQuery(validId).get() : undefined) ?? null;

  const editCourse = React.useCallback(
    (input: UpdateCourseInput) => {
      if (validId < 1) return;
      updateCourse(validId, input);
      void triggerLightHaptic();
    },
    [validId]
  );

  const removeCourse = React.useCallback(() => {
    if (validId < 1) return;
    deleteCourse(validId);
    void triggerLightHaptic();
    requestReconcile();
  }, [validId]);

  const addTopic = React.useCallback(
    (input: TopicInput) => {
      if (validId < 1) return;
      createTopic(validId, input);
      void triggerLightHaptic();
      requestReconcile();
    },
    [validId]
  );

  const editTopic = React.useCallback((id: number, input: TopicInput) => {
    updateTopic(id, input);
    void triggerLightHaptic();
    requestReconcile();
  }, []);

  const toggleTopic = React.useCallback((id: number) => {
    toggleTopicDone(id);
    void triggerLightHaptic();
    requestReconcile();
  }, []);

  const removeTopic = React.useCallback((id: number) => {
    deleteTopic(id);
    void triggerLightHaptic();
    requestReconcile();
  }, []);

  const addAssignment = React.useCallback(
    (input: AssignmentInput) => {
      if (validId < 1) return;
      createAssignment(validId, input);
      void triggerLightHaptic();
      requestReconcile();
    },
    [validId]
  );

  const editAssignment = React.useCallback((id: number, input: AssignmentInput) => {
    updateAssignment(id, input);
    void triggerLightHaptic();
    requestReconcile();
  }, []);

  const changeAssignmentStatus = React.useCallback((id: number, status: AssignmentStatus) => {
    updateAssignmentStatus(id, status);
    void triggerLightHaptic();
    requestReconcile();
  }, []);

  const removeAssignment = React.useCallback((id: number) => {
    deleteAssignment(id);
    void triggerLightHaptic();
    requestReconcile();
  }, []);

  const addExam = React.useCallback(
    (input: ExamInput) => {
      if (validId < 1) return;
      createExam(validId, input);
      void triggerLightHaptic();
      requestReconcile();
    },
    [validId]
  );

  const editExam = React.useCallback((id: number, input: ExamInput) => {
    updateExam(id, input);
    void triggerLightHaptic();
    requestReconcile();
  }, []);

  const removeExam = React.useCallback((id: number) => {
    deleteExam(id);
    void triggerLightHaptic();
    requestReconcile();
  }, []);

  return {
    course,
    isLoading: !courseLoadedAt && !course,
    error: courseError,
    topics,
    assignments,
    exams,
    editCourse,
    removeCourse,
    addTopic,
    editTopic,
    toggleTopic,
    removeTopic,
    addAssignment,
    editAssignment,
    changeAssignmentStatus,
    removeAssignment,
    addExam,
    editExam,
    removeExam,
  };
}
