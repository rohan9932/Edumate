CREATE TABLE `assignments` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`course_id` integer NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`status` text DEFAULT 'not_started' NOT NULL,
	`due_date` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`course_id`) REFERENCES `courses`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_assignments_course` ON `assignments` (`course_id`);--> statement-breakpoint
CREATE TABLE `courses` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`semester_id` integer NOT NULL,
	`name` text NOT NULL,
	`code` text,
	`teacher_name` text DEFAULT '' NOT NULL,
	`overview` text DEFAULT '' NOT NULL,
	`credit` real DEFAULT 3 NOT NULL,
	`type` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`semester_id`) REFERENCES `semesters`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_courses_semester` ON `courses` (`semester_id`);--> statement-breakpoint
CREATE TABLE `exams` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`course_id` integer NOT NULL,
	`title` text NOT NULL,
	`date` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`course_id`) REFERENCES `courses`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_exams_course` ON `exams` (`course_id`);--> statement-breakpoint
CREATE INDEX `idx_exams_date` ON `exams` (`date`);--> statement-breakpoint
CREATE TABLE `semesters` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`is_archived` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`archived_at` integer
);
--> statement-breakpoint
CREATE INDEX `idx_semesters_archived` ON `semesters` (`is_archived`);--> statement-breakpoint
CREATE TABLE `topics` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`course_id` integer NOT NULL,
	`title` text NOT NULL,
	`due_date` text,
	`is_done` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`course_id`) REFERENCES `courses`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_topics_course` ON `topics` (`course_id`);--> statement-breakpoint
CREATE INDEX `idx_topics_due` ON `topics` (`is_done`,`due_date`);--> statement-breakpoint
CREATE TABLE `habit_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`habit_id` integer NOT NULL,
	`date` text NOT NULL,
	`is_done` integer DEFAULT 1 NOT NULL,
	`logged_at` integer NOT NULL,
	FOREIGN KEY (`habit_id`) REFERENCES `habits`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_habit_logs_habit_date` ON `habit_logs` (`habit_id`,`date`);--> statement-breakpoint
CREATE TABLE `habit_schedules` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`habit_id` integer NOT NULL,
	`frequency_days` integer NOT NULL,
	`effective_from` text NOT NULL,
	FOREIGN KEY (`habit_id`) REFERENCES `habits`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_habit_schedules_habit` ON `habit_schedules` (`habit_id`,`effective_from`);--> statement-breakpoint
CREATE TABLE `habits` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`question` text NOT NULL,
	`reminder_time` text,
	`notes` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`dedupe_key` text NOT NULL,
	`type` text NOT NULL,
	`title` text NOT NULL,
	`body` text NOT NULL,
	`fire_at` integer NOT NULL,
	`is_cancelled` integer DEFAULT 0 NOT NULL,
	`os_notification_id` text,
	`ref_type` text,
	`ref_id` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `notifications_dedupe_key_unique` ON `notifications` (`dedupe_key`);--> statement-breakpoint
CREATE INDEX `idx_notifications_fire` ON `notifications` (`is_cancelled`,`fire_at`);--> statement-breakpoint
CREATE TABLE `pomodoro_state` (
	`id` integer PRIMARY KEY NOT NULL,
	`phase` text DEFAULT 'focus' NOT NULL,
	`status` text DEFAULT 'idle' NOT NULL,
	`round` integer DEFAULT 1 NOT NULL,
	`focus_min` integer DEFAULT 25 NOT NULL,
	`short_break_min` integer DEFAULT 5 NOT NULL,
	`long_break_min` integer DEFAULT 15 NOT NULL,
	`rounds_before_long` integer DEFAULT 4 NOT NULL,
	`phase_end_at` integer,
	`remaining_ms` integer
);
--> statement-breakpoint
CREATE TABLE `routine_entries` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`semester_id` integer NOT NULL,
	`course_id` integer NOT NULL,
	`day_of_week` integer NOT NULL,
	`start_slot` integer NOT NULL,
	`span_slots` integer DEFAULT 1 NOT NULL,
	`room` text DEFAULT '' NOT NULL,
	`stack_order` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`semester_id`) REFERENCES `semesters`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`course_id`) REFERENCES `courses`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_routine_semester_day` ON `routine_entries` (`semester_id`,`day_of_week`,`start_slot`);--> statement-breakpoint
CREATE TABLE `routine_settings` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`semester_id` integer NOT NULL,
	`slot_count` integer NOT NULL,
	`slot_duration_min` integer NOT NULL,
	`start_time` text DEFAULT '08:00' NOT NULL,
	`active_days` text DEFAULT '[0,1,2,3,4]' NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`semester_id`) REFERENCES `semesters`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `routine_settings_semester_id_unique` ON `routine_settings` (`semester_id`);--> statement-breakpoint
CREATE TABLE `settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`theme` text DEFAULT 'system' NOT NULL,
	`haptics_enabled` integer DEFAULT 1 NOT NULL,
	`daily_summary_enabled` integer DEFAULT 1 NOT NULL,
	`daily_summary_time` text DEFAULT '08:00' NOT NULL,
	`habit_reminders_enabled` integer DEFAULT 1 NOT NULL,
	`exam_reminders_enabled` integer DEFAULT 1 NOT NULL,
	`exam_alert_lead_days` integer DEFAULT 2 NOT NULL,
	`exam_alert_time` text DEFAULT '08:00' NOT NULL,
	`assignment_reminders_enabled` integer DEFAULT 1 NOT NULL,
	`assignment_alert_lead_days` integer DEFAULT 1 NOT NULL,
	`assignment_alert_time` text DEFAULT '08:00' NOT NULL,
	`class_reminders_enabled` integer DEFAULT 1 NOT NULL,
	`class_alert_lead_min` integer DEFAULT 10 NOT NULL,
	`last_manual_export_at` integer
);
--> statement-breakpoint
CREATE TABLE `tasks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`priority` text DEFAULT 'P4' NOT NULL,
	`description` text,
	`due_date` text,
	`completed_at` integer,
	`hidden_at` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_tasks_due` ON `tasks` (`due_date`);--> statement-breakpoint
CREATE INDEX `idx_tasks_completed` ON `tasks` (`completed_at`);