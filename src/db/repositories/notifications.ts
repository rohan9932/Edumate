import { and, desc, eq, gt, ne } from 'drizzle-orm';

import { db } from '@/db/client';
import {
  assignments,
  courses,
  exams,
  habitLogs,
  habits,
  habitSchedules,
  notifications,
  routineEntries,
  routineSettings,
  semesters,
  settings,
  tasks,
} from '@/db/schema';
import type { HabitScheduleVersion } from '@/lib/habits';
import type {
  NotificationPlannerInput,
  PlannedNotification,
  PlannerSettings,
} from '@/lib/notifications';

export type NotificationRecord = typeof notifications.$inferSelect;

const DEFAULT_PLANNER_SETTINGS: PlannerSettings = {
  dailySummaryEnabled: true,
  dailySummaryTime: '08:00',
  habitRemindersEnabled: true,
  examRemindersEnabled: true,
  examAlertLeadDays: 2,
  examAlertTime: '08:00',
  assignmentRemindersEnabled: true,
  assignmentAlertLeadDays: 1,
  assignmentAlertTime: '08:00',
  classRemindersEnabled: true,
  classAlertLeadMin: 10,
};

export function activeNotificationsQuery() {
  return db
    .select()
    .from(notifications)
    .where(eq(notifications.isCancelled, false))
    .orderBy(desc(notifications.fireAt), desc(notifications.id));
}

export function loadPlannerSnapshot(nowMs: number): NotificationPlannerInput {
  const settingsRow = db.select().from(settings).where(eq(settings.id, 1)).get();
  const plannerSettings: PlannerSettings = settingsRow ?? DEFAULT_PLANNER_SETTINGS;

  const taskRows = db
    .select({
      id: tasks.id,
      dueDate: tasks.dueDate,
      completedAt: tasks.completedAt,
    })
    .from(tasks)
    .all();

  const habitRows = db.select().from(habits).all();
  const scheduleRows = db.select().from(habitSchedules).all();
  const logRows = db.select().from(habitLogs).all();

  const schedulesByHabit = new Map<number, HabitScheduleVersion[]>();
  for (const s of scheduleRows) {
    const list = schedulesByHabit.get(s.habitId) ?? [];
    list.push({ frequencyDays: s.frequencyDays, effectiveFrom: s.effectiveFrom });
    schedulesByHabit.set(s.habitId, list);
  }

  const doneByHabit = new Map<number, Set<string>>();
  for (const l of logRows) {
    if (!l.isDone) continue;
    const set = doneByHabit.get(l.habitId) ?? new Set<string>();
    set.add(l.date);
    doneByHabit.set(l.habitId, set);
  }

  const plannerHabits = habitRows.map((h) => ({
    id: h.id,
    name: h.name,
    question: h.question,
    reminderTime: h.reminderTime,
    schedules: schedulesByHabit.get(h.id) ?? [],
    doneDates: doneByHabit.get(h.id) ?? new Set<string>(),
  }));

  const activeSem = db
    .select()
    .from(semesters)
    .where(eq(semesters.isArchived, false))
    .orderBy(desc(semesters.id))
    .limit(1)
    .get();

  let activeSemester: NotificationPlannerInput['activeSemester'] = null;
  if (activeSem) {
    const semCourses = db
      .select()
      .from(courses)
      .where(eq(courses.semesterId, activeSem.id))
      .all();
    const courseMap = new Map(semCourses.map((c) => [c.id, c]));

    const semExams = db
      .select()
      .from(exams)
      .innerJoin(courses, eq(exams.courseId, courses.id))
      .where(eq(courses.semesterId, activeSem.id))
      .all()
      .map((row) => ({
        id: row.exams.id,
        title: row.exams.title,
        date: row.exams.date,
        courseLabel: row.courses.code ?? row.courses.name,
      }));

    const semAssignments = db
      .select()
      .from(assignments)
      .innerJoin(courses, eq(assignments.courseId, courses.id))
      .where(eq(courses.semesterId, activeSem.id))
      .all()
      .map((row) => ({
        id: row.assignments.id,
        title: row.assignments.title,
        status: row.assignments.status,
        dueDate: row.assignments.dueDate,
        courseLabel: row.courses.code ?? row.courses.name,
      }));

    const semRoutineSettings =
      db.select().from(routineSettings).where(eq(routineSettings.semesterId, activeSem.id)).get() ??
      null;

    const semRoutineEntries = db
      .select()
      .from(routineEntries)
      .where(eq(routineEntries.semesterId, activeSem.id))
      .all()
      .flatMap((entry) => {
        const course = courseMap.get(entry.courseId);
        if (!course) return [];
        return [
          {
            id: entry.id,
            dayOfWeek: entry.dayOfWeek,
            startSlot: entry.startSlot,
            room: entry.room,
            courseLabel: course.code ?? course.name,
            courseName: course.name,
          },
        ];
      });

    activeSemester = {
      exams: semExams,
      assignments: semAssignments,
      routineSettings: semRoutineSettings,
      routineEntries: semRoutineEntries,
    };
  }

  return {
    nowMs,
    settings: plannerSettings,
    tasks: taskRows,
    habits: plannerHabits,
    activeSemester,
  };
}

export function getFuturePlannedRows(nowMs: number): NotificationRecord[] {
  return db
    .select()
    .from(notifications)
    .where(
      and(
        eq(notifications.isCancelled, false),
        gt(notifications.fireAt, nowMs),
        ne(notifications.type, 'pomodoro')
      )
    )
    .all();
}

export function markNotificationCancelled(id: number): void {
  db.update(notifications).set({ isCancelled: true }).where(eq(notifications.id, id)).run();
}

export function upsertPlannedNotification(
  item: PlannedNotification,
  osNotificationId: string | null
): void {
  const existing = db
    .select()
    .from(notifications)
    .where(eq(notifications.dedupeKey, item.dedupeKey))
    .get();

  if (existing) {
    db.update(notifications)
      .set({
        type: item.type,
        title: item.title,
        body: item.body,
        fireAt: item.fireAt,
        isCancelled: false,
        osNotificationId,
        refType: item.refType,
        refId: item.refId,
      })
      .where(eq(notifications.id, existing.id))
      .run();
    return;
  }

  db.insert(notifications)
    .values({
      dedupeKey: item.dedupeKey,
      type: item.type,
      title: item.title,
      body: item.body,
      fireAt: item.fireAt,
      isCancelled: false,
      osNotificationId,
      refType: item.refType,
      refId: item.refId,
    })
    .run();
}
