CREATE TABLE `app_state` (
  `id` TEXT PRIMARY KEY NOT NULL,
  `version` INTEGER NOT NULL DEFAULT 1,
  `data` TEXT NOT NULL,
  `updated_at` TEXT NOT NULL,
  `updated_by` TEXT
);
--> statement-breakpoint
CREATE TABLE `audit_log` (
  `id` INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  `actor_id` TEXT,
  `actor_email` TEXT,
  `action` TEXT NOT NULL,
  `entity_type` TEXT,
  `entity_id` TEXT,
  `summary` TEXT NOT NULL,
  `before_value` TEXT,
  `after_value` TEXT,
  `reason` TEXT,
  `created_at` TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX `audit_log_created_at_idx` ON `audit_log` (`created_at`);
