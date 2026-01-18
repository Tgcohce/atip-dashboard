import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/lib/db';
import { createId } from '@paralleldrive/cuid2';
import { eq } from 'drizzle-orm';
import { FormSubmitter } from '@/lib/form-submitter';

// GET /api/requests - List all requests
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    
    let query = db.select().from(schema.requests);
    
    if (status) {
      query = query.where(eq(schema.requests.status, status)) as any;
    }
    
    const requests = await query;
    
    return NextResponse.json({ requests });
  } catch (error) {
    console.error('[API] Error fetching requests:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/requests - Create new request
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const {
      department,
      subject,
      description,
      requesterName,
      requesterEmail,
      requesterAddress,
      knownRecordId,
      formUrl,
      autoSubmit = false,
    } = body;
    
    // Validate required fields
    if (!department || !subject || !description || !requesterName || !requesterEmail) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    // Generate unique request ID
    const requestId = createId();
    
    // Generate unique email address
    const emailDomain = process.env.EMAIL_DOMAIN || 'ati.example.com';
    const uniqueEmail = `req-${requestId}@${emailDomain}`;
    
    console.log('[API] Creating request:', {
      requestId,
      uniqueEmail,
      department,
      subject,
    });
    
    // Create request record
    const [requestRecord] = await db
      .insert(schema.requests)
      .values({
        requestId,
        uniqueEmail,
        department,
        subject,
        description,
        requesterName,
        requesterEmail,
        requesterAddress,
        knownRecordId: knownRecordId || null,
        formUrl: formUrl || null,
        status: 'draft',
      })
      .returning();
    
    console.log('[API] Request created:', requestRecord.id);
    
    // Log activity
    await db.insert(schema.activityLog).values({
      requestId: requestRecord.id,
      action: 'created',
      description: `Request created: ${subject}`,
      metadata: JSON.stringify({
        department,
        knownRecordId,
      }),
    });
    
    // Auto-submit form if requested
    if (autoSubmit && formUrl) {
      console.log('[API] Auto-submitting form...');
      
      try {
        const submitter = new FormSubmitter();
        const result = await submitter.submitForm(department, {
          name: requesterName,
          email: uniqueEmail, // Use unique email!
          address: requesterAddress,
          subject,
          description,
        }, formUrl);
        
        if (result.success) {
          // Update request with submission details
          await db
            .update(schema.requests)
            .set({
              status: 'submitted',
              formSubmittedAt: new Date().toISOString(),
              formSubmissionId: result.confirmationNumber,
              screenshotPath: result.screenshotPath,
              updatedAt: new Date().toISOString(),
            })
            .where(eq(schema.requests.id, requestRecord.id));
          
          // Log activity
          await db.insert(schema.activityLog).values({
            requestId: requestRecord.id,
            action: 'submitted',
            description: `Form submitted successfully`,
            metadata: JSON.stringify({
              confirmationNumber: result.confirmationNumber,
              screenshotPath: result.screenshotPath,
            }),
          });
          
          console.log('[API] Form submitted successfully:', result.confirmationNumber);
        } else {
          console.error('[API] Form submission failed:', result.error);
        }
      } catch (err) {
        console.error('[API] Error submitting form:', err);
      }
    }
    
    return NextResponse.json({
      success: true,
      request: requestRecord,
    });
    
  } catch (error) {
    console.error('[API] Error creating request:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
