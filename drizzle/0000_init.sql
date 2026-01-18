-- New schema v2.0
CREATE TABLE `sources` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL UNIQUE,
	`description` text,
	`url` text,
	`last_scraped` text,
	`record_count` integer DEFAULT 0,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP)
);

CREATE TABLE `known_records` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`source_id` integer,
	`ijf_id` text UNIQUE,
	`title` text NOT NULL,
	`department` text NOT NULL,
	`year` text,
	`summary` text,
	`pdf_url` text,
	`page_count` integer,
	`file_size` integer,
	`release_date` text,
	`request_date` text,
	`completion_date` text,
	`tags` text,
	`related_records` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`source_id`) REFERENCES `sources`(`id`) ON UPDATE no action ON DELETE no action
);

CREATE TABLE `requests` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`request_id` text NOT NULL UNIQUE,
	`unique_email` text NOT NULL UNIQUE,
	`department` text NOT NULL,
	`subject` text NOT NULL,
	`description` text,
	`requester_name` text NOT NULL,
	`requester_email` text NOT NULL,
	`requester_address` text,
	`status` text NOT NULL DEFAULT 'draft',
	`form_url` text,
	`form_submitted_at` text,
	`form_submission_id` text,
	`screenshot_path` text,
	`known_record_id` integer,
	`expected_response_date` text,
	`actual_response_date` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`known_record_id`) REFERENCES `known_records`(`id`) ON UPDATE no action ON DELETE no action
);

CREATE TABLE `emails` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`request_id` integer,
	`message_id` text UNIQUE,
	`to_address` text NOT NULL,
	`from_address` text NOT NULL,
	`from_name` text,
	`subject` text,
	`html_body` text,
	`text_body` text,
	`has_attachments` integer DEFAULT false,
	`attachment_count` integer DEFAULT 0,
	`raw_email` text,
	`received_at` text NOT NULL,
	`processed_at` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`request_id`) REFERENCES `requests`(`id`) ON UPDATE no action ON DELETE no action
);

CREATE TABLE `documents` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email_id` integer,
	`request_id` integer,
	`filename` text NOT NULL,
	`original_filename` text NOT NULL,
	`file_path` text NOT NULL,
	`mime_type` text,
	`file_size` integer,
	`document_type` text,
	`page_count` integer,
	`is_published` integer DEFAULT false,
	`published_at` text,
	`public_url` text,
	`tags` text,
	`notes` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`email_id`) REFERENCES `emails`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`request_id`) REFERENCES `requests`(`id`) ON UPDATE no action ON DELETE no action
);

CREATE TABLE `activity_log` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`request_id` integer,
	`action` text NOT NULL,
	`description` text,
	`metadata` text,
	`created_at` text DEFAULT (CURRENT_TIMESTAMP),
	FOREIGN KEY (`request_id`) REFERENCES `requests`(`id`) ON UPDATE no action ON DELETE no action
);
