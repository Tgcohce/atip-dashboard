import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { eq } from 'drizzle-orm';
import { db, documents } from '../db';
import type { Attachment } from 'mailparser';

const DOCUMENTS_PATH = process.env.DOCUMENTS_PATH || './data/documents';

// Ensure documents directory exists
if (!fs.existsSync(DOCUMENTS_PATH)) {
  fs.mkdirSync(DOCUMENTS_PATH, { recursive: true });
}

export async function extractAndSaveDocuments(
  attachments: Attachment[],
  emailId: number,
  requestId?: number | null
) {
  console.log(`Processing ${attachments.length} attachment(s)`);

  for (const attachment of attachments) {
    try {
      await saveDocument(attachment, emailId, requestId);
    } catch (error) {
      console.error(`Failed to save attachment ${attachment.filename}:`, error);
    }
  }
}

async function saveDocument(
  attachment: Attachment,
  emailId: number,
  requestId?: number | null
) {
  const originalFilename = attachment.filename || 'unnamed';
  const content = attachment.content;

  // Calculate checksum
  const checksum = crypto
    .createHash('sha256')
    .update(content)
    .digest('hex');

  // Check for duplicate by checksum
  const existing = await db.query.documents.findFirst({
    where: (docs, { eq }) => eq(docs.checksum, checksum),
  });

  if (existing) {
    console.log(`Document ${originalFilename} already exists (checksum match)`);
    return existing;
  }

  // Generate unique filename
  const ext = path.extname(originalFilename);
  const uniqueFilename = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
  const filePath = path.join(DOCUMENTS_PATH, uniqueFilename);

  // Save file to disk
  fs.writeFileSync(filePath, content);
  console.log(`Saved document: ${filePath}`);

  // Determine document type based on filename and content
  const documentType = classifyDocument(originalFilename, content);

  // Save to database
  const [savedDoc] = await db.insert(documents).values({
    filename: uniqueFilename,
    originalFilename,
    mimeType: attachment.contentType,
    size: content.length,
    filePath,
    checksum,
    requestId: requestId || null,
    emailId,
    documentType,
    isPublic: true,
  }).returning();

  console.log(`Document saved to database with ID: ${savedDoc.id}`);
  return savedDoc;
}

function classifyDocument(filename: string, content: Buffer): string {
  const lowerFilename = filename.toLowerCase();

  if (lowerFilename.includes('acknowledgment') || lowerFilename.includes('acknowledgement')) {
    return 'acknowledgment';
  }

  if (lowerFilename.includes('denial') || lowerFilename.includes('reject')) {
    return 'denial';
  }

  if (lowerFilename.includes('response') || lowerFilename.includes('letter')) {
    return 'response_letter';
  }

  // Check file extension
  const ext = path.extname(filename).toLowerCase();
  
  if (['.pdf', '.doc', '.docx'].includes(ext)) {
    return 'released_document';
  }

  if (['.jpg', '.jpeg', '.png', '.gif'].includes(ext)) {
    return 'image';
  }

  if (['.zip', '.tar', '.gz'].includes(ext)) {
    return 'archive';
  }

  return 'other';
}

export async function getDocumentPath(documentId: number): Promise<string | null> {
  const doc = await db.query.documents.findFirst({
    where: (docs, { eq }) => eq(docs.id, documentId),
  });

  if (!doc || !fs.existsSync(doc.filePath)) {
    return null;
  }

  return doc.filePath;
}

export async function deleteDocument(documentId: number): Promise<boolean> {
  const doc = await db.query.documents.findFirst({
    where: (docs, { eq }) => eq(docs.id, documentId),
  });

  if (!doc) {
    return false;
  }

  // Delete file from disk
  if (fs.existsSync(doc.filePath)) {
    fs.unlinkSync(doc.filePath);
  }

  // Delete from database
  await db.delete(documents).where(eq(documents.id, documentId));

  return true;
}
