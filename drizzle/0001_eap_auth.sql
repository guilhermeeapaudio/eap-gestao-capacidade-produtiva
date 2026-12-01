CREATE TABLE `auth_credentials` (
  `user_id` TEXT PRIMARY KEY NOT NULL,
  `email` TEXT NOT NULL UNIQUE,
  `password_hash` TEXT NOT NULL,
  `password_salt` TEXT NOT NULL,
  `password_iterations` INTEGER NOT NULL,
  `failed_attempts` INTEGER NOT NULL DEFAULT 0,
  `locked_until` TEXT,
  `last_login_at` TEXT,
  `created_at` TEXT NOT NULL,
  `updated_at` TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE `auth_sessions` (
  `token_hash` TEXT PRIMARY KEY NOT NULL,
  `user_id` TEXT NOT NULL,
  `email` TEXT NOT NULL,
  `created_at` TEXT NOT NULL,
  `expires_at` TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX `auth_sessions_user_id_idx` ON `auth_sessions` (`user_id`);
--> statement-breakpoint
CREATE INDEX `auth_sessions_expires_at_idx` ON `auth_sessions` (`expires_at`);
