import {
  computeHabitsRingStats,
  computeTasksRingStats,
  filterWeeklyExams,
  filterWeeklyTopics,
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
});
