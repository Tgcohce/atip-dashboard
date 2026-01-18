import { NextResponse } from 'next/server';
import { db, schema } from '@/lib/db';
import { sql } from 'drizzle-orm';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    // Check database
    const dbPath = path.join(process.cwd(), 'data', 'ati.db');
    const databaseExists = fs.existsSync(dbPath);
    
    // Count IJF records
    const [ijfCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(schema.knownRecords);
    
    // Check environment configuration
    const emailDomain = process.env.EMAIL_DOMAIN || '';
    const webhookSecret = process.env.EMAIL_WEBHOOK_SECRET || '';
    const requesterName = process.env.REQUESTER_NAME || '';
    const requesterEmail = process.env.REQUESTER_EMAIL || '';
    
    const emailConfigured = !!(emailDomain && webhookSecret);
    
    // Cloudflare is configured if email is configured (worker needs to be deployed separately)
    const cloudflareConfigured = emailConfigured;
    
    return NextResponse.json({
      database: databaseExists,
      emailConfigured,
      cloudflareConfigured,
      ijfRecordsCount: Number(ijfCount.count),
      config: {
        emailDomain,
        webhookSecret: webhookSecret ? '***' : '', // Mask secret
        requesterName,
        requesterEmail,
      },
    });
  } catch (error) {
    console.error('[API] Status check error:', error);
    return NextResponse.json(
      { error: 'Failed to check status' },
      { status: 500 }
    );
  }
}
