CREATE TABLE `google_calendar_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` integer NOT NULL,
	`google_event_id` text NOT NULL,
	`sync_hash` text NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_google_calendar_entity` ON `google_calendar_events` (`entity_type`,`entity_id`);--> statement-breakpoint
ALTER TABLE `settings` ADD `google_calendar_connected` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `settings` ADD `google_account_email` text;--> statement-breakpoint
ALTER TABLE `settings` ADD `google_last_sync_at` integer;--> statement-breakpoint
ALTER TABLE `settings` ADD `google_last_sync_error` text;