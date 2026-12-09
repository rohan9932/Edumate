import {
  computeAssignmentsRingStats,
  computeClassesRingStats,
  computeExamsRingStats,
  computeHabitsRingStats,
  computePomodoroRingStats,
  computeTasksRingStats,
  computeTopicsRingStats,
  filterWeeklyExams,
  filterWeeklyTopics,
  getClassTimeStatus,
  parseDashboardRings,
  toggleDashboardRing,
} from "../dashboard";
import type { TaskRecord } from "../tasks";

describe("dashboard", () => {
  it("counts today completions including cleared tasks and pending due tasks", () => {
    const task = (changes: Partial<TaskRecord>): TaskRecord => ({
      id: 1,
      name: "Task",
      priority: "P1",
      description: null,
      dueDate: null,
      completedAt: null,
      hiddenAt: null,
      createdAt: 0,
      ...changes,
    });
    const today = "2026-12-01";
    expect(
      computeTasksRingStats(
        [
          task({
            completedAt: new Date(2026, 11, 1, 10).getTime(),
            hiddenAt: 1,
          }),
          task({ dueDate: "2026-11-30" }),
          task({ dueDate: "2026-12-02" }),
        ],
        today,
      ),
    ).toEqual({ done: 1, total: 2 });
    expect(computeTasksRingStats([], today)).toEqual({ done: 0, total: 0 });
  });
  it("counts only habits due today", () => {
    expect(
      computeHabitsRingStats([
        { isDueToday: true, isDoneToday: true },
        { isDueToday: true, isDoneToday: false },
        { isDueToday: false, isDoneToday: true },
      ]),
    ).toEqual({ done: 1, total: 2 });
  });
  it("includes exams from today through Saturday only", () => {
    const exams = ["2026-11-30", "2026-12-01", "2026-12-05", "2026-12-06"].map(
      (date) => ({ date }),
    );
    expect(
      filterWeeklyExams(exams, "2026-12-01").map((exam) => exam.date),
    ).toEqual(["2026-12-01", "2026-12-05"]);
    expect(
      filterWeeklyExams(exams, "2026-12-05").map((exam) => exam.date),
    ).toEqual(["2026-12-05"]);
  });
  it("includes open overdue and dated topics through Saturday", () => {
    const topics = [
      { dueDate: "2026-11-01", isDone: false },
      { dueDate: "2026-12-05", isDone: false },
      { dueDate: "2026-12-06", isDone: false },
      { dueDate: null, isDone: false },
      { dueDate: "2026-12-01", isDone: true },
    ];
    expect(filterWeeklyTopics(topics, "2026-12-01")).toEqual(
      topics.slice(0, 2),
    );
  });
  it("counts today classes whose end time has passed", () => {
    const slots = [
      { endTime: "08:50" },
      { endTime: "09:40" },
      { endTime: "10:30" },
    ];
    const classes = [
      { startSlot: 0, spanSlots: 1 },
      { startSlot: 1, spanSlots: 2 },
    ];
    expect(computeClassesRingStats(classes, slots, "09:00")).toEqual({
      done: 1,
      total: 2,
    });
    expect(computeClassesRingStats(classes, slots, "10:30")).toEqual({
      done: 2,
      total: 2,
    });
  });
  it("counts completed vs total exams in the current Sunday-Saturday week", () => {
    const exams = [
      { date: "2026-11-28" }, // prev week
      { date: "2026-11-30" }, // Mon (done before Tue 2026-12-01)
      { date: "2026-12-01" }, // Tue (today, not yet done)
      { date: "2026-12-05" }, // Sat (upcoming)
      { date: "2026-12-06" }, // next week
    ];
    expect(computeExamsRingStats(exams, "2026-12-01")).toEqual({
      done: 1,
      total: 3,
    });
  });
  it("parses and toggles dashboard rings with min 1 and max 4 bounds", () => {
    expect(parseDashboardRings(null)).toEqual(["tasks", "habits", "classes", "exams"]);
    expect(parseDashboardRings("pomodoro,topics")).toEqual(["pomodoro", "topics"]);
    expect(toggleDashboardRing(["tasks"], "tasks")).toEqual(["tasks"]);
    expect(toggleDashboardRing(["tasks", "habits", "classes", "exams"], "topics")).toEqual([
      "tasks",
      "habits",
      "classes",
      "exams",
    ]);
    expect(toggleDashboardRing(["tasks", "habits"], "topics")).toEqual([
      "tasks",
      "habits",
      "topics",
    ]);
    expect(toggleDashboardRing(["tasks", "habits"], "habits")).toEqual(["tasks"]);
  });
  it("computes pomodoro, topics, and assignments ring stats", () => {
    expect(computePomodoroRingStats({ round: 3, roundsBeforeLong: 4, phase: "focus" })).toEqual({
      done: 2,
      total: 4,
    });
    expect(computePomodoroRingStats({ round: 4, roundsBeforeLong: 4, phase: "long_break" })).toEqual({
      done: 4,
      total: 4,
    });
    expect(
      computeTopicsRingStats(
        [
          { dueDate: "2026-11-20", isDone: false },
          { dueDate: "2026-12-01", isDone: true },
          { dueDate: "2026-12-05", isDone: false },
          { dueDate: null, isDone: false },
        ],
        "2026-12-01",
      ),
    ).toEqual({ done: 1, total: 3 });
    expect(
      computeAssignmentsRingStats([
        { status: "not_started" },
        { status: "working" },
        { status: "finished" },
      ]),
    ).toEqual({ done: 1, total: 3 });
  });
  it("classifies today classes as completed, active, or upcoming", () => {
    const slots = [
      { startTime: "08:00", endTime: "08:50" },
      { startTime: "08:50", endTime: "09:40" },
      { startTime: "09:40", endTime: "10:30" },
    ];
    const first = { startSlot: 0, spanSlots: 1 };
    const lab = { startSlot: 1, spanSlots: 2 };
    expect(getClassTimeStatus(first, slots, "07:59")).toBe("upcoming");
    expect(getClassTimeStatus(first, slots, "08:00")).toBe("active");
    expect(getClassTimeStatus(first, slots, "08:50")).toBe("completed");
    expect(getClassTimeStatus(lab, slots, "09:30")).toBe("active");
    expect(getClassTimeStatus(lab, slots, "10:30")).toBe("completed");
  });
});
