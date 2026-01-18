CREATE TABLE `documents` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`filename` text NOT NULL,
	`original_filename` text NOT NULL,
	`mime_type` text NOT NULL,
	`size` integer NOT NULL,
	`file_path` text NOT NULL,
	`checksum` text NOT NULL,
	`request_id` integer,
	`email_id` integer,
	`document_type` text,
	`is_public` integer DEFAULT true,
	`uploaded_at` integer NOT NULL,
	`metadata` text,
	FOREIGN KEY (`request_id`) REFERENCES `requests`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`email_id`) REFERENCES `emails`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `emails` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`message_id` text NOT NULL,
	`from` text NOT NULL,
	`to` text NOT NULL,
	`subject` text NOT NULL,
	`body` text,
	`html_body` text,
	`request_id` integer,
	`match_confidence` text,
	`received_at` integer NOT NULL,
	`processed_at` integer,
	`has_attachments` integer DEFAULT false,
	`raw_email` text,
	FOREIGN KEY (`request_id`) REFERENCES `requests`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `emails_message_id_unique` ON `emails` (`message_id`);--> statement-breakpoint
CREATE TABLE `ijf_records` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`ijf_id` text,
	`title` text NOT NULL,
	`description` text,
	`organization` text,
	`url` text,
	`document_url` text,
	`released_date` integer,
	`linked_request_id` integer,
	`imported` integer DEFAULT false,
	`scraped_at` integer NOT NULL,
	`metadata` text,
	FOREIGN KEY (`linked_request_id`) REFERENCES `requests`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ijf_records_ijf_id_unique` ON `ijf_records` (`ijf_id`);--> statement-breakpoint
CREATE TABLE `requests` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`reference_number` text NOT NULL,
	`department` text NOT NULL,
	`subject` text NOT NULL,
	`description` text,
	`requester_name` text NOT NULL,
	`requester_email` text NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`submitted_at` integer,
	`completed_at` integer,
	`form_url` text,
	`form_data` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`notes` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `requests_reference_number_unique` ON `requests` (`reference_number`);