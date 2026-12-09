import { getWeekEndSaturday, getWeekStartSunday } from "./dates";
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

export type ClassTimeStatus = "completed" | "active" | "upcoming";

export function getClassTimeStatus(
  entry: { startSlot: number; spanSlots: number },
  slots: readonly { startTime: string; endTime: string }[],
  currentTimeHHMM: string,
): ClassTimeStatus {
  const startTime = slots[entry.startSlot]?.startTime;
  const endIdx = Math.min(slots.length - 1, entry.startSlot + entry.spanSlots - 1);
  const endTime = slots[endIdx]?.endTime;
  if (!startTime || !endTime) return "upcoming";
  if (endTime <= currentTimeHHMM) return "completed";
  if (startTime <= currentTimeHHMM && currentTimeHHMM < endTime) return "active";
  return "upcoming";
}

export function computeClassesRingStats(
  classes: readonly { startSlot: number; spanSlots: number }[],
  slots: readonly { endTime: string }[],
  currentTimeHHMM: string,
) {
  if (classes.length === 0 || slots.length === 0) {
    return { done: 0, total: classes.length };
  }
  const done = classes.filter((entry) => {
    const endIdx = Math.min(slots.length - 1, entry.startSlot + entry.spanSlots - 1);
    const endTime = slots[endIdx]?.endTime;
    return Boolean(endTime && endTime <= currentTimeHHMM);
  }).length;
  return { done, total: classes.length };
}

export function computeExamsRingStats(
  exams: readonly { date: string }[],
  today: string,
) {
  const start = getWeekStartSunday(today);
  const end = getWeekEndSaturday(today);
  const weekly = exams.filter((exam) => exam.date >= start && exam.date <= end);
  return {
    done: weekly.filter((exam) => exam.date < today).length,
    total: weekly.length,
  };
}

export type DashboardRingId =
  | "tasks"
  | "habits"
  | "classes"
  | "exams"
  | "pomodoro"
  | "topics"
  | "assignments";

export type RingChartColorKey = "chart1" | "chart2" | "chart3" | "chart4" | "chart5";

export const DASHBOARD_RING_OPTIONS: {
  id: DashboardRingId;
  label: string;
  shortLabel: string;
  scope: string;
  colorKey: RingChartColorKey;
}[] = [
  { id: "tasks", label: "Tasks", shortLabel: "Tasks", scope: "Today", colorKey: "chart1" },
  { id: "habits", label: "Habits", shortLabel: "Habits", scope: "Today", colorKey: "chart2" },
  { id: "classes", label: "Classes", shortLabel: "Classes", scope: "Today", colorKey: "chart3" },
  { id: "exams", label: "Exams", shortLabel: "Exams", scope: "This week", colorKey: "chart4" },
  { id: "pomodoro", label: "Pomodoro cycle", shortLabel: "Pomodoro", scope: "Current cycle", colorKey: "chart5" },
  { id: "topics", label: "Topics", shortLabel: "Topics", scope: "This week", colorKey: "chart1" },
  { id: "assignments", label: "Assignments", shortLabel: "Assignments", scope: "This semester", colorKey: "chart2" },
];

export const DEFAULT_DASHBOARD_RINGS: DashboardRingId[] = [
  "tasks",
  "habits",
  "classes",
  "exams",
];

const VALID_RING_IDS = new Set<string>(DASHBOARD_RING_OPTIONS.map((o) => o.id));

export function parseDashboardRings(raw: string | null | undefined): DashboardRingId[] {
  if (!raw) return [...DEFAULT_DASHBOARD_RINGS];
  const parsed: DashboardRingId[] = [];
  for (const part of raw.split(",")) {
    const trimmed = part.trim();
    if (VALID_RING_IDS.has(trimmed) && !parsed.includes(trimmed as DashboardRingId)) {
      parsed.push(trimmed as DashboardRingId);
    }
    if (parsed.length === 4) break;
  }
  return parsed.length > 0 ? parsed : [...DEFAULT_DASHBOARD_RINGS];
}

export function serializeDashboardRings(rings: readonly DashboardRingId[]): string {
  const valid = rings.filter((id, idx) => VALID_RING_IDS.has(id) && rings.indexOf(id) === idx).slice(0, 4);
  return (valid.length > 0 ? valid : DEFAULT_DASHBOARD_RINGS).join(",");
}

export function toggleDashboardRing(
  current: readonly DashboardRingId[],
  id: DashboardRingId,
): DashboardRingId[] {
  if (current.includes(id)) {
    return current.length <= 1 ? [...current] : current.filter((item) => item !== id);
  }
  return current.length >= 4 ? [...current] : [...current, id];
}

export function computePomodoroRingStats(
  state: { round: number; roundsBeforeLong: number; phase: string } | null | undefined,
) {
  const total = Math.max(1, state?.roundsBeforeLong ?? 4);
  if (!state) return { done: 0, total };
  if (state.phase === "long_break") return { done: total, total };
  if (state.phase === "short_break") {
    return { done: Math.min(total, Math.max(0, state.round)), total };
  }
  return { done: Math.min(total, Math.max(0, state.round - 1)), total };
}

export function computeTopicsRingStats(
  topics: readonly { dueDate: string | null; isDone: boolean }[],
  today: string,
) {
  const start = getWeekStartSunday(today);
  const end = getWeekEndSaturday(today);
  const weekly = topics.filter(
    (topic) =>
      topic.dueDate !== null &&
      ((topic.dueDate >= start && topic.dueDate <= end) ||
        (!topic.isDone && topic.dueDate < start)),
  );
  return {
    done: weekly.filter((topic) => topic.isDone).length,
    total: weekly.length,
  };
}

export function computeAssignmentsRingStats(
  assignments: readonly { status: string }[],
) {
  return {
    done: assignments.filter((a) => a.status === "finished").length,
    total: assignments.length,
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
