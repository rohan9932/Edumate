import {
  addDays,
  combineLocalDateAndTimeMs,
  formatLocalDate,
  parseLocalDate,
} from '@/lib/dates';
import { isHabitDueOnDate, type HabitScheduleVersion } from '@/lib/habits';
import { buildRoutineSlots, parseActiveDays } from '@/lib/routine';

export const RECONCILE_WINDOW_DAYS = 14;
export const MAX_PENDING_NOTIFICATIONS = 60;
const MS_PER_DAY = 86_400_000;

export type PlannedNotificationType = 'daily_summary' | 'habit' | 'exam' | 'assignment' | 'class';
export type NotificationChannel = 'daily_summary' | 'habits' | 'deadlines' | 'classes';

export interface PlannedNotification {
  dedupeKey: string;
  type: PlannedNotificationType;
  channelId: NotificationChannel;
  title: string;
  body: string;
  fireAt: number;
  refType: string | null;
  refId: number | null;
}

export interface PlannerSettings {
  dailySummaryEnabled: boolean;
  dailySummaryTime: string;
  habitRemindersEnabled: boolean;
  examRemindersEnabled: boolean;
  examAlertLeadDays: number;
  examAlertTime: string;
  assignmentRemindersEnabled: boolean;
  assignmentAlertLeadDays: number;
  assignmentAlertTime: string;
  classRemindersEnabled: boolean;
  classAlertLeadMin: number;
}

export interface PlannerTask {
  id: number;
  dueDate: string | null;
  completedAt: number | null;
}

export interface PlannerHabit {
  id: number;
  name: string;
  question: string;
  reminderTime: string | null;
  schedules: HabitScheduleVersion[];
  doneDates: ReadonlySet<string>;
}

export interface PlannerExam {
  id: number;
  title: string;
  date: string;
  courseLabel: string;
}

export interface PlannerAssignment {
  id: number;
  title: string;
  status: 'not_started' | 'working' | 'finished';
  dueDate: string | null;
  courseLabel: string;
}

export interface PlannerRoutineSettings {
  slotCount: number;
  slotDurationMin: number;
  startTime: string;
  activeDays: string;
}

export interface PlannerRoutineEntry {
  id: number;
  dayOfWeek: number;
  startSlot: number;
  room: string;
  courseLabel: string;
  courseName: string;
}

export interface NotificationPlannerInput {
  nowMs: number;
  settings: PlannerSettings;
  tasks: PlannerTask[];
  habits: PlannerHabit[];
  activeSemester: {
    exams: PlannerExam[];
    assignments: PlannerAssignment[];
    routineSettings: PlannerRoutineSettings | null;
    routineEntries: PlannerRoutineEntry[];
  } | null;
}

/** Plans up to 60 future local notifications within the next 14 days. */
export function planNotifications(input: NotificationPlannerInput): PlannedNotification[] {
  const { nowMs, settings, tasks, habits, activeSemester } = input;
  const windowEndMs = nowMs + RECONCILE_WINDOW_DAYS * MS_PER_DAY;
  const todayDateStr = formatLocalDate(new Date(nowMs));
  const planned: PlannedNotification[] = [];

  const pushIfInWindow = (item: PlannedNotification) => {
    if (item.fireAt > nowMs && item.fireAt <= windowEndMs) {
      planned.push(item);
    }
  };

  if (settings.dailySummaryEnabled) {
    const openDatedTasks = tasks.filter((t) => t.completedAt === null && t.dueDate !== null);
    for (let offset = 0; offset < RECONCILE_WINDOW_DAYS; offset += 1) {
      const dateStr = addDays(todayDateStr, offset);
      const dueToday = openDatedTasks.filter((t) => t.dueDate === dateStr).length;
      const overdue = openDatedTasks.filter((t) => t.dueDate !== null && t.dueDate < dateStr).length;
      if (dueToday + overdue === 0) continue;

      const body =
        overdue > 0
          ? `You have ${dueToday} ${dueToday === 1 ? 'task' : 'tasks'} due today (${overdue} overdue).`
          : `You have ${dueToday} ${dueToday === 1 ? 'task' : 'tasks'} due today.`;

      pushIfInWindow({
        dedupeKey: `daily_summary:${dateStr}`,
        type: 'daily_summary',
        channelId: 'daily_summary',
        title: "Today's Tasks",
        body,
        fireAt: combineLocalDateAndTimeMs(dateStr, settings.dailySummaryTime),
        refType: 'daily_summary',
        refId: null,
      });
    }
  }

  if (settings.habitRemindersEnabled) {
    for (const habit of habits) {
      if (!habit.reminderTime) continue;
      for (let offset = 0; offset < RECONCILE_WINDOW_DAYS; offset += 1) {
        const dateStr = addDays(todayDateStr, offset);
        if (!isHabitDueOnDate(dateStr, habit.schedules)) continue;
        if (offset === 0 && habit.doneDates.has(todayDateStr)) continue;

        pushIfInWindow({
          dedupeKey: `habit:${habit.id}:${dateStr}`,
          type: 'habit',
          channelId: 'habits',
          title: habit.name,
          body: habit.question,
          fireAt: combineLocalDateAndTimeMs(dateStr, habit.reminderTime),
          refType: 'habit',
          refId: habit.id,
        });
      }
    }
  }

  if (activeSemester) {
    if (settings.examRemindersEnabled) {
      for (const exam of activeSemester.exams) {
        const alertDate = addDays(exam.date, -settings.examAlertLeadDays);
        pushIfInWindow({
          dedupeKey: `exam:${exam.id}:${alertDate}`,
          type: 'exam',
          channelId: 'deadlines',
          title: `Upcoming Exam: ${exam.courseLabel}`,
          body: `${exam.title} on ${exam.date}`,
          fireAt: combineLocalDateAndTimeMs(alertDate, settings.examAlertTime),
          refType: 'exam',
          refId: exam.id,
        });
      }
    }

    if (settings.assignmentRemindersEnabled) {
      for (const assignment of activeSemester.assignments) {
        if (assignment.status === 'finished' || !assignment.dueDate) continue;
        const alertDate = addDays(assignment.dueDate, -settings.assignmentAlertLeadDays);
        const body =
          settings.assignmentAlertLeadDays === 1
            ? `${assignment.title} is due tomorrow`
            : `${assignment.title} due on ${assignment.dueDate}`;

        pushIfInWindow({
          dedupeKey: `assignment:${assignment.id}:${alertDate}`,
          type: 'assignment',
          channelId: 'deadlines',
          title: `Assignment Due: ${assignment.courseLabel}`,
          body,
          fireAt: combineLocalDateAndTimeMs(alertDate, settings.assignmentAlertTime),
          refType: 'assignment',
          refId: assignment.id,
        });
      }
    }

    if (settings.classRemindersEnabled && activeSemester.routineSettings) {
      const { slotCount, slotDurationMin, startTime, activeDays } = activeSemester.routineSettings;
      const slots = buildRoutineSlots(startTime, slotCount, slotDurationMin);
      const activeDaySet = new Set(parseActiveDays(activeDays));

      for (let offset = 0; offset < RECONCILE_WINDOW_DAYS; offset += 1) {
        const dateStr = addDays(todayDateStr, offset);
        const dayOfWeek = parseLocalDate(dateStr).getDay();
        if (!activeDaySet.has(dayOfWeek)) continue;

        for (const entry of activeSemester.routineEntries) {
          if (entry.dayOfWeek !== dayOfWeek) continue;
          const slot = slots[entry.startSlot];
          if (!slot) continue;

          const classStartMs = combineLocalDateAndTimeMs(dateStr, slot.startTime);
          const fireAt = classStartMs - settings.classAlertLeadMin * 60_000;
          pushIfInWindow({
            dedupeKey: `class:${entry.id}:${dateStr}`,
            type: 'class',
            channelId: 'classes',
            title: `Class in ${settings.classAlertLeadMin} min: ${entry.courseLabel}`,
            body: entry.room ? `Room ${entry.room}` : entry.courseName,
            fireAt,
            refType: 'routine_entry',
            refId: entry.id,
          });
        }
      }
    }
  }

  return planned
    .sort((a, b) => a.fireAt - b.fireAt || a.dedupeKey.localeCompare(b.dedupeKey))
    .slice(0, MAX_PENDING_NOTIFICATIONS);
}
