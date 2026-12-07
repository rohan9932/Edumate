import * as React from 'react';

import {
  allAssignmentsQuery,
  allExamsQuery,
  allTopicsQuery,
  type AssignmentRecord,
  type ExamRecord,
  type TopicRecord,
} from '@/db/repositories/courseItems';
import {
  activeSemesterQuery,
  allCoursesQuery,
  archivedSemestersQuery,
  coursesBySemesterQuery,
  deleteArchivedSemesters,
  reviveSemester,
  semesterByIdQuery,
  type CourseRecord,
  type SemesterRecord,
} from '@/db/repositories/courses';
import {
  routineEntriesWithCoursesQuery,
  routineSettingsBySemesterQuery,
  type RoutineEntryWithCourse,
  type RoutineSettingsRecord,
} from '@/db/repositories/routine';
import { useCachedLiveQuery } from '@/hooks/useCachedLiveQuery';
import { buildRoutineSlots, DEFAULT_ACTIVE_DAYS, parseActiveDays } from '@/lib/routine';
import { triggerLightHaptic } from '@/services/haptics';
import { requestReconcile } from '@/services/notifications';

export interface ArchivedSemesterSummary {
  semester: SemesterRecord;
  courseCount: number;
}

export interface ArchivedCourseItems {
  topics: TopicRecord[];
  assignments: AssignmentRecord[];
  exams: ExamRecord[];
}

/** Lists all archived semesters (newest first) with course counts, plus revive and delete-all actions. */
export function useArchivedSemesters() {
  const { data: semesters, isLoading: semestersLoading } =
    useCachedLiveQuery<SemesterRecord[]>('semesters:archived', archivedSemestersQuery());
  const { data: activeRows, isLoading: activeLoading } =
    useCachedLiveQuery<SemesterRecord[]>('semester:active', activeSemesterQuery());
  const { data: courses, isLoading: coursesLoading } =
    useCachedLiveQuery<CourseRecord[]>('courses:all', allCoursesQuery());
  const isLoading = semestersLoading || activeLoading || coursesLoading;

  const activeSemester = activeRows[0] ?? null;

  const archived = React.useMemo<ArchivedSemesterSummary[]>(() => {
    const counts = new Map<number, number>();
    for (const course of courses) {
      counts.set(course.semesterId, (counts.get(course.semesterId) ?? 0) + 1);
    }
    return semesters.map((semester) => ({
      semester,
      courseCount: counts.get(semester.id) ?? 0,
    }));
  }, [semesters, courses]);

  const revive = React.useCallback((id: number) => {
    reviveSemester(id);
    void triggerLightHaptic();
    requestReconcile();
  }, []);

  const deleteAllArchived = React.useCallback(() => {
    deleteArchivedSemesters();
    void triggerLightHaptic();
  }, []);

  return {
    archived,
    activeSemester,
    isLoading,
    revive,
    deleteAllArchived,
  };
}

/** Read-only live detail for one archived semester: courses, child items, and routine. */
export function useArchivedSemesterDetail(semesterId: number) {
  const validId = Number.isInteger(semesterId) && semesterId > 0 ? semesterId : -1;

  const { data: semesterRows, isLoading: semLoading } = useCachedLiveQuery<SemesterRecord[]>(
    validId > 0 ? `semester:${validId}` : null,
    semesterByIdQuery(validId),
    [validId]
  );
  const { data: courses, isLoading: coursesLoading } = useCachedLiveQuery<CourseRecord[]>(
    validId > 0 ? `courses:semester:${validId}` : null,
    coursesBySemesterQuery(validId),
    [validId]
  );
  const { data: topics, isLoading: topicsLoading } =
    useCachedLiveQuery<TopicRecord[]>('topics:all', allTopicsQuery());
  const { data: assignments, isLoading: assignmentsLoading } =
    useCachedLiveQuery<AssignmentRecord[]>('assignments:all', allAssignmentsQuery());
  const { data: exams, isLoading: examsLoading } =
    useCachedLiveQuery<ExamRecord[]>('exams:all', allExamsQuery());
  const { data: settingsRows, isLoading: settingsLoading } = useCachedLiveQuery<RoutineSettingsRecord[]>(
    validId > 0 ? `routineSettings:${validId}` : null,
    routineSettingsBySemesterQuery(validId),
    [validId]
  );
  const { data: routineEntries, isLoading: entriesLoading } = useCachedLiveQuery<RoutineEntryWithCourse[]>(
    validId > 0 ? `routineEntries:${validId}` : null,
    routineEntriesWithCoursesQuery(validId),
    [validId]
  );
  const isLoading =
    semLoading || coursesLoading || topicsLoading || assignmentsLoading || examsLoading || settingsLoading || entriesLoading;

  const semester = semesterRows[0] ?? null;
  const routineSettings = settingsRows[0] ?? null;

  const theoryCourses = React.useMemo(
    () => courses.filter((course) => course.type === 'theory'),
    [courses]
  );

  const labCourses = React.useMemo(
    () => courses.filter((course) => course.type === 'lab'),
    [courses]
  );

  const itemsByCourseId = React.useMemo(() => {
    const courseIdSet = new Set(courses.map((c) => c.id));
    const map = new Map<number, ArchivedCourseItems>();
    const ensure = (id: number): ArchivedCourseItems => {
      let entry = map.get(id);
      if (!entry) {
        entry = { topics: [], assignments: [], exams: [] };
        map.set(id, entry);
      }
      return entry;
    };

    for (const topic of topics) {
      if (courseIdSet.has(topic.courseId)) ensure(topic.courseId).topics.push(topic);
    }
    for (const assignment of assignments) {
      if (courseIdSet.has(assignment.courseId)) ensure(assignment.courseId).assignments.push(assignment);
    }
    for (const exam of exams) {
      if (courseIdSet.has(exam.courseId)) ensure(exam.courseId).exams.push(exam);
    }
    return map;
  }, [courses, topics, assignments, exams]);

  const activeDays = React.useMemo(
    () => (routineSettings ? parseActiveDays(routineSettings.activeDays) : [...DEFAULT_ACTIVE_DAYS]),
    [routineSettings]
  );

  const slots = React.useMemo(
    () =>
      routineSettings
        ? buildRoutineSlots(
            routineSettings.startTime,
            routineSettings.slotCount,
            routineSettings.slotDurationMin
          )
        : [],
    [routineSettings]
  );

  return {
    semester,
    isLoading,
    theoryCourses,
    labCourses,
    itemsByCourseId,
    routineSettings,
    activeDays,
    slots,
    routineEntries,
  };
}
