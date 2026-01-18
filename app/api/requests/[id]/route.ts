import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/lib/db';
import { eq } from 'drizzle-orm';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const requestId = params.id;
    
    // Fetch request by requestId (not database ID)
    const requests = await db.select()
      .from(schema.requests)
      .where(eq(schema.requests.requestId, requestId))
      .limit(1);
    
    if (requests.length === 0) {
      return NextResponse.json(
        { error: 'Request not found' },
        { status: 404 }
      );
    }
    
    const req = requests[0];
    
    // Fetch associated emails
    const emails = await db.select({
      id: schema.emails.id,
      fromAddress: schema.emails.fromAddress,
      fromName: schema.emails.fromName,
      subject: schema.emails.subject,
      receivedAt: schema.emails.receivedAt,
      hasAttachments: schema.emails.hasAttachments,
      attachmentCount: schema.emails.attachmentCount,
    })
      .from(schema.emails)
      .where(eq(schema.emails.requestId, req.id))
      .orderBy(schema.emails.receivedAt);
    
    // Fetch associated documents
    const documents = await db.select({
      id: schema.documents.id,
      filename: schema.documents.filename,
      originalFilename: schema.documents.originalFilename,
      mimeType: schema.documents.mimeType,
      fileSize: schema.documents.fileSize,
      isPublished: schema.documents.isPublished,
      createdAt: schema.documents.createdAt,
    })
      .from(schema.documents)
      .where(eq(schema.documents.requestId, req.id))
      .orderBy(schema.documents.createdAt);
    
    // Fetch activity log
    const activity = await db.select({
      id: schema.activityLog.id,
      action: schema.activityLog.action,
      description: schema.activityLog.description,
      createdAt: schema.activityLog.createdAt,
    })
      .from(schema.activityLog)
      .where(eq(schema.activityLog.requestId, req.id))
      .orderBy(schema.activityLog.createdAt);
    
    return NextResponse.json({
      request: req,
      emails,
      documents,
      activity,
    });
    
  } catch (error) {
    console.error('[API] Error fetching request details:', error);
    return NextResponse.json(
      { error: 'Failed to fetch request details' },
      { status: 500 }
    );
  }
}
