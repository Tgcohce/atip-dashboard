import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const requests = sqliteTable('requests', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  
  // Request Details
  referenceNumber: text('reference_number').unique().notNull(),
  department: text('department').notNull(),
  subject: text('subject').notNull(),
  description: text('description'),
  
  // Contact Info
  requesterName: text('requester_name').notNull(),
  requesterEmail: text('requester_email').notNull(),
  
  // Status Tracking
  status: text('status').notNull().default('draft'), // draft, submitted, acknowledged, in_progress, completed, rejected
  submittedAt: integer('submitted_at', { mode: 'timestamp' }),
  completedAt: integer('completed_at', { mode: 'timestamp' }),
  
  // Form Details
  formUrl: text('form_url'),
  formData: text('form_data'), // JSON of filled form data
  
  // Metadata
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  notes: text('notes'),
});

export const emails = sqliteTable('emails', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  
  // Email Details
  messageId: text('message_id').unique().notNull(),
  from: text('from').notNull(),
  to: text('to').notNull(),
  subject: text('subject').notNull(),
  body: text('body'),
  htmlBody: text('html_body'),
  
  // Linkage
  requestId: integer('request_id').references(() => requests.id),
  matchConfidence: text('match_confidence'), // high, medium, low, manual
  
  // Metadata
  receivedAt: integer('received_at', { mode: 'timestamp' }).notNull(),
  processedAt: integer('processed_at', { mode: 'timestamp' }),
  hasAttachments: integer('has_attachments', { mode: 'boolean' }).default(false),
  
  // Raw Data
  rawEmail: text('raw_email'), // Store raw email for debugging
});

export const documents = sqliteTable('documents', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  
  // Document Details
  filename: text('filename').notNull(),
  originalFilename: text('original_filename').notNull(),
  mimeType: text('mime_type').notNull(),
  size: integer('size').notNull(), // bytes
  
  // Storage
  filePath: text('file_path').notNull(),
  checksum: text('checksum').notNull(), // SHA-256 hash
  
  // Linkage
  requestId: integer('request_id').references(() => requests.id),
  emailId: integer('email_id').references(() => emails.id),
  
  // Classification
  documentType: text('document_type'), // response_letter, released_document, denial, etc
  isPublic: integer('is_public', { mode: 'boolean' }).default(true),
  
  // Metadata
  uploadedAt: integer('uploaded_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  metadata: text('metadata'), // JSON for additional metadata
});

export const ijfRecords = sqliteTable('ijf_records', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  
  // IJF Details
  ijfId: text('ijf_id').unique(),
  title: text('title').notNull(),
  description: text('description'),
  organization: text('organization'),
  url: text('url'),
  
  // Document Info
  documentUrl: text('document_url'),
  releasedDate: integer('released_date', { mode: 'timestamp' }),
  
  // Linkage
  linkedRequestId: integer('linked_request_id').references(() => requests.id),
  
  // Status
  imported: integer('imported', { mode: 'boolean' }).default(false),
  
  // Metadata
  scrapedAt: integer('scraped_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  metadata: text('metadata'), // JSON for additional fields
});

export type Request = typeof requests.$inferSelect;
export type NewRequest = typeof requests.$inferInsert;
export type Email = typeof emails.$inferSelect;
export type NewEmail = typeof emails.$inferInsert;
export type Document = typeof documents.$inferSelect;
export type NewDocument = typeof documents.$inferInsert;
export type IJFRecord = typeof ijfRecords.$inferSelect;
export type NewIJFRecord = typeof ijfRecords.$inferInsert;
