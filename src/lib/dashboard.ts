import { getWeekEndSaturday } from "./dates";
export { computeTasksRingStats } from "./tasks";

export function computeHabitsRingStats(
  habits: readonly { isDueToday: boolean; isDoneToday: boolean }[],
) {
  const due = habits.filter((habit) => habit.isDueToday);
  return {
    done: due.filter((habit) => habit.isDoneToday).length,
    total: due.length,
  };
}

export function filterWeeklyExams<T extends { date: string }>(
  exams: readonly T[],
  today: string,
): T[] {
  const end = getWeekEndSaturday(today);
  return exams.filter((exam) => exam.date >= today && exam.date <= end);
}

export function filterWeeklyTopics<
  T extends { dueDate: string | null; isDone: boolean },
>(topics: readonly T[], today: string): T[] {
  const end = getWeekEndSaturday(today);
  return topics.filter(
    (topic) => !topic.isDone && topic.dueDate !== null && topic.dueDate <= end,
  );
}
