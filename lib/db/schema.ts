import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// Sources table - Track where ATI records come from
export const sources = sqliteTable('sources', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().unique(), // e.g., "IJF", "PCPCC", "Manual"
  description: text('description'),
  url: text('url'),
  lastScraped: text('last_scraped'), // ISO datetime
  recordCount: integer('record_count').default(0),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// Known Records table - IJF-scraped records (58k+ records)
export const knownRecords = sqliteTable('known_records', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  sourceId: integer('source_id').references(() => sources.id),
  
  // IJF metadata
  ijfId: text('ijf_id').unique(), // IJF's unique identifier
  title: text('title').notNull(),
  department: text('department').notNull(),
  year: text('year'),
  summary: text('summary'),
  
  // Document info
  pdfUrl: text('pdf_url'),
  pageCount: integer('page_count'),
  fileSize: integer('file_size'), // bytes
  
  // Dates
  releaseDate: text('release_date'), // ISO date
  requestDate: text('request_date'),
  completionDate: text('completion_date'),
  
  // Metadata
  tags: text('tags'), // JSON array
  relatedRecords: text('related_records'), // JSON array of IDs
  
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
});

// Requests table - User-created ATI requests
export const requests = sqliteTable('requests', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  requestId: text('request_id').notNull().unique(), // CUID2
  
  // Unique email strategy
  uniqueEmail: text('unique_email').notNull().unique(), // req-{requestId}@domain.com
  
  // Request details
  department: text('department').notNull(),
  subject: text('subject').notNull(),
  description: text('description'),
  
  // Requester info
  requesterName: text('requester_name').notNull(),
  requesterEmail: text('requester_email').notNull(),
  requesterAddress: text('requester_address'),
  
  // Status tracking
  status: text('status').notNull().default('draft'), // draft, submitted, acknowledged, processing, completed, closed
  
  // Form submission
  formUrl: text('form_url'),
  formSubmittedAt: text('form_submitted_at'),
  formSubmissionId: text('form_submission_id'), // Government tracking number
  screenshotPath: text('screenshot_path'),
  
  // Linked to IJF record (if created from known record)
  knownRecordId: integer('known_record_id').references(() => knownRecords.id),
  
  // Response tracking
  expectedResponseDate: text('expected_response_date'),
  actualResponseDate: text('actual_response_date'),
  
  // Dates
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
});

// Emails table - Received government responses
export const emails = sqliteTable('emails', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  requestId: integer('request_id').references(() => requests.id),
  
  // Email metadata
  messageId: text('message_id').unique(),
  toAddress: text('to_address').notNull(), // req-{requestId}@domain.com
  fromAddress: text('from_address').notNull(),
  fromName: text('from_name'),
  
  subject: text('subject'),
  htmlBody: text('html_body'),
  textBody: text('text_body'),
  
  // Parsing
  hasAttachments: integer('has_attachments', { mode: 'boolean' }).default(false),
  attachmentCount: integer('attachment_count').default(0),
  
  // Raw email
  rawEmail: text('raw_email'), // Store full email for debugging
  
  receivedAt: text('received_at').notNull(),
  processedAt: text('processed_at'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// Documents table - Extracted attachments
export const documents = sqliteTable('documents', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  emailId: integer('email_id').references(() => emails.id),
  requestId: integer('request_id').references(() => requests.id),
  
  // File info
  filename: text('filename').notNull(),
  originalFilename: text('original_filename').notNull(),
  filePath: text('file_path').notNull(),
  mimeType: text('mime_type'),
  fileSize: integer('file_size'), // bytes
  
  // Document classification
  documentType: text('document_type'), // 'response_letter', 'released_records', 'other'
  pageCount: integer('page_count'),
  
  // Public database
  isPublished: integer('is_published', { mode: 'boolean' }).default(false),
  publishedAt: text('published_at'),
  publicUrl: text('public_url'),
  
  // Metadata
  tags: text('tags'), // JSON array
  notes: text('notes'),
  
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// Activity Log table - Audit trail
export const activityLog = sqliteTable('activity_log', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  requestId: integer('request_id').references(() => requests.id),
  
  action: text('action').notNull(), // 'created', 'submitted', 'email_received', 'document_extracted', etc.
  description: text('description'),
  metadata: text('metadata'), // JSON object
  
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});
