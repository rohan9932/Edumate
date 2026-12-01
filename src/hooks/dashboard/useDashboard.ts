import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import * as React from "react";
import { AppState } from "react-native";

import {
  allExamsQuery,
  allTopicsQuery,
  toggleTopicDone,
} from "@/db/repositories/courseItems";
import { allTasksQuery, toggleTaskCompletion } from "@/db/repositories/tasks";
import { useHabits } from "@/hooks/habits/useHabits";
import { useRoutine } from "@/hooks/routine/useRoutine";
import {
  computeHabitsRingStats,
  computeTasksRingStats,
  filterWeeklyExams,
  filterWeeklyTopics,
} from "@/lib/dashboard";
import { getTodayDateString, parseLocalDate } from "@/lib/dates";
import { compareTasks } from "@/lib/tasks";
import { triggerLightHaptic } from "@/services/haptics";
import { requestReconcile } from "@/services/notifications";

export function useDashboard() {
  const tasksQuery = useLiveQuery(allTasksQuery());
  const examsQuery = useLiveQuery(allExamsQuery());
  const topicsQuery = useLiveQuery(allTopicsQuery());
  const habits = useHabits();
  const routine = useRoutine();
  const [today, setToday] = React.useState(getTodayDateString);
  const [touchedTasks, setTouchedTasks] = React.useState<number[]>([]);
  const [touchedTopics, setTouchedTopics] = React.useState<number[]>([]);
  React.useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") setToday(getTodayDateString());
    });
    return () => sub.remove();
  }, []);
  const courses = new Map(routine.courses.map((course) => [course.id, course]));
  const exams = filterWeeklyExams(examsQuery.data, today)
    .filter((exam) => courses.has(exam.courseId))
    .map((exam) => ({
      ...exam,
      courseName: courses.get(exam.courseId)?.name ?? "",
    }));
  const topics = filterWeeklyTopics(
    topicsQuery.data.map((topic) =>
      touchedTopics.includes(topic.id) ? { ...topic, isDone: false } : topic,
    ),
    today,
  )
    .filter((topic) => courses.has(topic.courseId))
    .map((topic) => ({
      ...topic,
      isDone:
        topicsQuery.data.find((row) => row.id === topic.id)?.isDone ?? false,
      courseName: courses.get(topic.courseId)?.name ?? "",
    }));
  const tasks = tasksQuery.data
    .filter(
      (task) =>
        (task.completedAt === null || touchedTasks.includes(task.id)) &&
        task.hiddenAt === null &&
        task.dueDate !== null &&
        task.dueDate <= today,
    )
    .sort(compareTasks);
  const classes = routine.entries.filter(
    (entry) => entry.dayOfWeek === parseLocalDate(today).getDay(),
  );
  const toggleTask = (id: number) => {
    setTouchedTasks((ids) => (ids.includes(id) ? ids : [...ids, id]));
    toggleTaskCompletion(id);
    void triggerLightHaptic();
    requestReconcile();
  };
  const toggleTopic = (id: number) => {
    setTouchedTopics((ids) => (ids.includes(id) ? ids : [...ids, id]));
    toggleTopicDone(id);
    void triggerLightHaptic();
    requestReconcile();
  };
  return {
    today,
    tasks,
    exams,
    topics,
    classes,
    slots: routine.slots,
    hasRoutine: routine.settings !== null,
    taskStats: computeTasksRingStats(tasksQuery.data, today),
    habitStats: computeHabitsRingStats(habits.items),
    toggleTask,
    toggleTopic,
    error: tasksQuery.error || examsQuery.error || topicsQuery.error,
  };
}
