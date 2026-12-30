/** Raw SQLite column types used by backup format version 1. ? marks nullable values. */
export const BACKUP_TABLES = {
  semesters: { id: 'i', name: 's', is_archived: 'b', created_at: 'i', archived_at: 'i?' },
  courses: { id: 'i', semester_id: 'i', name: 's', code: 's?', teacher_name: 's', overview: 's', credit: 'f', type: 's', created_at: 'i' },
  routine_settings: { id: 'i', semester_id: 'i', slot_count: 'i', slot_duration_min: 'i', lab_span_slots: 'i', start_time: 's', active_days: 's', view_mode: 's', show_course_title: 'b', updated_at: 'i' },
  routine_entries: { id: 'i', semester_id: 'i', course_id: 'i', day_of_week: 'i', start_slot: 'i', span_slots: 'i', room: 's', stack_order: 'i' },
  topics: { id: 'i', course_id: 'i', title: 's', due_date: 's?', is_done: 'b', created_at: 'i' },
  assignments: { id: 'i', course_id: 'i', title: 's', description: 's?', status: 's', due_date: 's?', created_at: 'i' },
  exams: { id: 'i', course_id: 'i', title: 's', date: 's', created_at: 'i' },
  tasks: { id: 'i', name: 's', priority: 's', description: 's?', due_date: 's?', completed_at: 'i?', hidden_at: 'i?', created_at: 'i' },
  habits: { id: 'i', name: 's', question: 's', reminder_time: 's?', notes: 's?', created_at: 'i' },
  habit_schedules: { id: 'i', habit_id: 'i', frequency_days: 'i', effective_from: 's' },
  habit_logs: { id: 'i', habit_id: 'i', date: 's', is_done: 'b', logged_at: 'i' },
  pomodoro_state: { id: 'i', phase: 's', status: 's', round: 'i', focus_min: 'i', short_break_min: 'i', long_break_min: 'i', rounds_before_long: 'i', phase_end_at: 'i?', remaining_ms: 'i?' },
  notifications: { id: 'i', dedupe_key: 's', type: 's', title: 's', body: 's', fire_at: 'i', is_cancelled: 'b', os_notification_id: 's?', ref_type: 's?', ref_id: 'i?' },
  settings: { id: 'i', theme: 's', haptics_enabled: 'b', daily_summary_enabled: 'b', daily_summary_time: 's', habit_reminders_enabled: 'b', exam_reminders_enabled: 'b', exam_alert_lead_days: 'i', exam_alert_time: 's', assignment_reminders_enabled: 'b', assignment_alert_lead_days: 'i', assignment_alert_time: 's', class_reminders_enabled: 'b', class_alert_lead_min: 'i', last_manual_export_at: 'i?', dashboard_rings: 's', google_calendar_connected: 'b', google_account_email: 's?', google_last_sync_at: 'i?', google_last_sync_error: 's?' },
} as const;

export type BackupTable = keyof typeof BACKUP_TABLES;
export type BackupValue = string | number | null;
export type BackupRow = Record<string, BackupValue>;
export type BackupData = Record<BackupTable, BackupRow[]>;
export const BACKUP_TABLE_ORDER = Object.keys(BACKUP_TABLES) as BackupTable[];
