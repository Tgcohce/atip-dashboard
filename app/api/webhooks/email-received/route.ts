import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/lib/db';
import { eq } from 'drizzle-orm';
import path from 'path';
import fs from 'fs/promises';

interface Attachment {
  filename: string;
  mimeType: string;
  size: number;
  content: string; // base64
}

interface EmailPayload {
  requestId: string;
  email: {
    messageId: string;
    to: string;
    from: string;
    subject: string;
    htmlBody: string;
    textBody: string;
    receivedAt: string;
    attachments: Attachment[];
  };
  rawEmail: string;
}

export async function POST(request: NextRequest) {
  try {
    // Verify webhook secret
    const secret = request.headers.get('x-webhook-secret');
    if (secret !== process.env.EMAIL_WEBHOOK_SECRET) {
      console.error('[Webhook] Invalid secret');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const payload: EmailPayload = await request.json();
    console.log('[Webhook] Received email:', {
      requestId: payload.requestId,
      from: payload.email.from,
      subject: payload.email.subject,
      attachments: payload.email.attachments.length,
    });
    
    // Find request by requestId
    const [requestRecord] = await db
      .select()
      .from(schema.requests)
      .where(eq(schema.requests.requestId, payload.requestId))
      .limit(1);
    
    if (!requestRecord) {
      console.error('[Webhook] Request not found:', payload.requestId);
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }
    
    console.log('[Webhook] Found request:', requestRecord.id);
    
    // Save email to database
    const [emailRecord] = await db
      .insert(schema.emails)
      .values({
        requestId: requestRecord.id,
        messageId: payload.email.messageId,
        toAddress: payload.email.to,
        fromAddress: payload.email.from,
        fromName: extractName(payload.email.from),
        subject: payload.email.subject,
        htmlBody: payload.email.htmlBody,
        textBody: payload.email.textBody,
        hasAttachments: payload.email.attachments.length > 0,
        attachmentCount: payload.email.attachments.length,
        rawEmail: payload.rawEmail,
        receivedAt: payload.email.receivedAt,
        processedAt: new Date().toISOString(),
      })
      .returning();
    
    console.log('[Webhook] Email saved:', emailRecord.id);
    
    // Process attachments
    const documentsDir = path.join(process.cwd(), 'data', 'documents');
    await fs.mkdir(documentsDir, { recursive: true });
    
    for (const attachment of payload.email.attachments) {
      try {
        // Decode base64 content
        const buffer = Buffer.from(attachment.content, 'base64');
        
        // Generate unique filename
        const timestamp = Date.now();
        const sanitizedFilename = attachment.filename.replace(/[^a-zA-Z0-9.-]/g, '_');
        const filename = `${requestRecord.requestId}-${timestamp}-${sanitizedFilename}`;
        const filePath = path.join(documentsDir, filename);
        
        // Save file
        await fs.writeFile(filePath, buffer);
        console.log('[Webhook] Saved attachment:', filename, `(${buffer.length} bytes)`);
        
        // Determine document type
        const documentType = classifyDocument(attachment.filename, attachment.mimeType);
        
        // Save document record
        const [documentRecord] = await db
          .insert(schema.documents)
          .values({
            emailId: emailRecord.id,
            requestId: requestRecord.id,
            filename,
            originalFilename: attachment.filename,
            filePath,
            mimeType: attachment.mimeType,
            fileSize: buffer.length,
            documentType,
            isPublished: true, // Auto-publish
            publishedAt: new Date().toISOString(),
          })
          .returning();
        
        console.log('[Webhook] Document saved:', documentRecord.id, `(${documentType})`);
        
      } catch (err) {
        console.error('[Webhook] Error saving attachment:', attachment.filename, err);
      }
    }
    
    // Update request status
    await db
      .update(schema.requests)
      .set({
        status: 'processing',
        actualResponseDate: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .where(eq(schema.requests.id, requestRecord.id));
    
    // Log activity
    await db.insert(schema.activityLog).values({
      requestId: requestRecord.id,
      action: 'email_received',
      description: `Received email from ${payload.email.from} with ${payload.email.attachments.length} attachments`,
      metadata: JSON.stringify({
        messageId: payload.email.messageId,
        subject: payload.email.subject,
        attachmentCount: payload.email.attachments.length,
      }),
    });
    
    console.log('[Webhook] Processing complete');
    
    return NextResponse.json({
      success: true,
      emailId: emailRecord.id,
      documentsCount: payload.email.attachments.length,
    });
    
  } catch (error) {
    console.error('[Webhook] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function extractName(emailAddress: string): string {
  const match = emailAddress.match(/^(.+?)\s*<.+>$/);
  return match ? match[1].trim() : '';
}

function classifyDocument(filename: string, mimeType: string): string {
  const lower = filename.toLowerCase();
  
  if (lower.includes('response') || lower.includes('reply') || lower.includes('letter')) {
    return 'response_letter';
  }
  
  if (lower.includes('records') || lower.includes('documents') || lower.includes('release')) {
    return 'released_records';
  }
  
  if (mimeType === 'application/pdf') {
    return 'released_records'; // Assume PDFs are released records
  }
  
  return 'other';
}
