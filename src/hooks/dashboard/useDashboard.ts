import * as React from "react";
import { AppState } from "react-native";

import {
  allAssignmentsQuery,
  allExamsQuery,
  allTopicsQuery,
  toggleTopicDone,
  type AssignmentRecord,
  type ExamRecord,
  type TopicRecord,
} from "@/db/repositories/courseItems";
import { pomodoroStateQuery, type PomodoroStateRecord } from "@/db/repositories/pomodoro";
import { settingsQuery, type SettingsRecord } from "@/db/repositories/settings";
import { allTasksQuery, toggleTaskCompletion } from "@/db/repositories/tasks";
import { useHabits } from "@/hooks/habits/useHabits";
import { useRoutine } from "@/hooks/routine/useRoutine";
import { useCachedLiveQuery } from "@/hooks/useCachedLiveQuery";
import type { TaskRecord } from "@/lib/tasks";
import {
  computeAssignmentsRingStats,
  computeClassesRingStats,
  computeExamsRingStats,
  computeHabitsRingStats,
  computePomodoroRingStats,
  computeTasksRingStats,
  computeTopicsRingStats,
  DASHBOARD_RING_OPTIONS,
  filterWeeklyExams,
  filterWeeklyTopics,
  parseDashboardRings,
  type DashboardRingId,
  type RingChartColorKey,
} from "@/lib/dashboard";
import { getTodayDateString, parseLocalDate } from "@/lib/dates";
import { compareTasks } from "@/lib/tasks";
import { requestCalendarSync } from "@/services/googleCalendar";
import { triggerLightHaptic } from "@/services/haptics";
import { requestReconcile } from "@/services/notifications";

function getCurrentTimeHHMM(now: Date = new Date()): string {
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export interface DashboardRingItem {
  id: DashboardRingId;
  label: string;
  colorKey: RingChartColorKey;
  done: number;
  total: number;
}

export function useDashboard() {
  const tasksQuery = useCachedLiveQuery<TaskRecord[]>("tasks:all", allTasksQuery());
  const examsQuery = useCachedLiveQuery<ExamRecord[]>("exams:all", allExamsQuery());
  const topicsQuery = useCachedLiveQuery<TopicRecord[]>("topics:all", allTopicsQuery());
  const assignmentsQuery = useCachedLiveQuery<AssignmentRecord[]>("assignments:all", allAssignmentsQuery());
  const pomodoroQuery = useCachedLiveQuery<PomodoroStateRecord[]>("pomodoro:state", pomodoroStateQuery());
  const settingsLive = useCachedLiveQuery<SettingsRecord[]>("settings:singleton", settingsQuery());
  const habits = useHabits();
  const routine = useRoutine();
  const isLoading =
    tasksQuery.isLoading ||
    examsQuery.isLoading ||
    topicsQuery.isLoading ||
    assignmentsQuery.isLoading ||
    pomodoroQuery.isLoading ||
    settingsLive.isLoading ||
    habits.isLoading ||
    routine.isLoading;
  const [today, setToday] = React.useState(getTodayDateString);
  const [nowHHMM, setNowHHMM] = React.useState(getCurrentTimeHHMM);
  const [touchedTasks, setTouchedTasks] = React.useState<number[]>([]);
  const [touchedTopics, setTouchedTopics] = React.useState<number[]>([]);
  React.useEffect(() => {
    const refreshClock = () => {
      setToday(getTodayDateString());
      setNowHHMM(getCurrentTimeHHMM());
    };
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") refreshClock();
    });
    const timer = setInterval(refreshClock, 60_000);
    return () => {
      sub.remove();
      clearInterval(timer);
    };
  }, []);
  const courses = React.useMemo(
    () => new Map(routine.courses.map((course) => [course.id, course])),
    [routine.courses],
  );
  const activeExams = React.useMemo(
    () => examsQuery.data.filter((exam) => courses.has(exam.courseId)),
    [examsQuery.data, courses],
  );
  const exams = React.useMemo(
    () =>
      filterWeeklyExams(activeExams, today).map((exam) => ({
        ...exam,
        courseName: courses.get(exam.courseId)?.name ?? "",
      })),
    [activeExams, today, courses],
  );
  const topics = React.useMemo(() => {
    const topicDoneById = new Map(topicsQuery.data.map((row) => [row.id, row.isDone]));
    return filterWeeklyTopics(
      topicsQuery.data.map((topic) =>
        touchedTopics.includes(topic.id) ? { ...topic, isDone: false } : topic,
      ),
      today,
    )
      .filter((topic) => courses.has(topic.courseId))
      .map((topic) => ({
        ...topic,
        isDone: topicDoneById.get(topic.id) ?? false,
        courseName: courses.get(topic.courseId)?.name ?? "",
      }));
  }, [topicsQuery.data, touchedTopics, today, courses]);
  const tasks = React.useMemo(
    () =>
      tasksQuery.data
        .filter(
          (task) =>
            (task.completedAt === null || touchedTasks.includes(task.id)) &&
            task.hiddenAt === null &&
            task.dueDate !== null &&
            task.dueDate <= today,
        )
        .sort(compareTasks),
    [tasksQuery.data, touchedTasks, today],
  );
  const classes = React.useMemo(() => {
    const day = parseLocalDate(today).getDay();
    return routine.entries.filter((entry) => entry.dayOfWeek === day);
  }, [routine.entries, today]);
  const classesStats = React.useMemo(
    () => computeClassesRingStats(classes, routine.slots, nowHHMM),
    [classes, routine.slots, nowHHMM],
  );
  const allClassesCompleted =
    classesStats.total > 0 && classesStats.done === classesStats.total;
  const toggleTask = React.useCallback((id: number) => {
    setTouchedTasks((ids) => (ids.includes(id) ? ids : [...ids, id]));
    toggleTaskCompletion(id);
    void triggerLightHaptic();
    requestReconcile();
    requestCalendarSync();
  }, []);
  const toggleTopic = React.useCallback((id: number) => {
    setTouchedTopics((ids) => (ids.includes(id) ? ids : [...ids, id]));
    toggleTopicDone(id);
    void triggerLightHaptic();
    requestReconcile();
  }, []);
  const rings = React.useMemo<DashboardRingItem[]>(() => {
    const activeTopics = topicsQuery.data.filter((topic) => courses.has(topic.courseId));
    const activeAssignments = assignmentsQuery.data.filter((a) => courses.has(a.courseId));
    const ringStatsById: Record<DashboardRingId, { done: number; total: number }> = {
      tasks: computeTasksRingStats(tasksQuery.data, today),
      habits: computeHabitsRingStats(habits.items),
      classes: classesStats,
      exams: computeExamsRingStats(activeExams, today),
      pomodoro: computePomodoroRingStats(pomodoroQuery.data[0]),
      topics: computeTopicsRingStats(activeTopics, today),
      assignments: computeAssignmentsRingStats(activeAssignments),
    };
    const selectedRingIds = parseDashboardRings(settingsLive.data[0]?.dashboardRings);
    return selectedRingIds.map((id) => {
      const meta = DASHBOARD_RING_OPTIONS.find((opt) => opt.id === id) ?? DASHBOARD_RING_OPTIONS[0]!;
      return {
        id,
        label: meta.shortLabel,
        colorKey: meta.colorKey,
        ...ringStatsById[id],
      };
    });
  }, [
    topicsQuery.data,
    assignmentsQuery.data,
    tasksQuery.data,
    habits.items,
    classesStats,
    activeExams,
    today,
    pomodoroQuery.data,
    settingsLive.data,
    courses,
  ]);

  return {
    today,
    nowHHMM,
    isLoading,
    tasks,
    exams,
    topics,
    classes,
    allClassesCompleted,
    slots: routine.slots,
    hasRoutine: routine.settings !== null,
    rings,
    toggleTask,
    toggleTopic,
    error: tasksQuery.error || examsQuery.error || topicsQuery.error,
  };
}
