import { eq } from 'drizzle-orm';
import { db, emails, documents, requests } from '../db';
import { matchEmailToRequest } from './request-matcher';
import { extractAndSaveDocuments } from './document-handler';
import crypto from 'crypto';
import { simpleParser, ParsedMail } from 'mailparser';

// Stub interface for email monitoring
// In production, replace with actual IMAP implementation or webhook service
export class EmailMonitor {
  private isRunning = false;
  private checkInterval: NodeJS.Timeout | null = null;

  constructor() {
    console.log('Email Monitor initialized (stub mode)');
  }

  async connect() {
    console.log('Email Monitor: Connect called (stub mode)');
    
    // Check if email credentials are configured
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      throw new Error('Email credentials not configured. Please complete setup first.');
    }

    // In stub mode, just validate credentials exist
    console.log(`Email configured for: ${process.env.EMAIL_USER}`);
    return Promise.resolve();
  }

  start() {
    if (this.isRunning) {
      console.log('Email monitor already running');
      return;
    }

    this.isRunning = true;
    console.log('Email monitor started (stub mode - manual import only)');
    
    // Optional: Set up periodic check (disabled in stub mode)
    // this.checkInterval = setInterval(() => this.checkForEmails(), 60000);
  }

  stop() {
    this.isRunning = false;
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    console.log('Email monitor stopped');
  }

  disconnect() {
    this.stop();
  }

  // Manual email import from file
  async importEmailFromFile(filePath: string) {
    const fs = require('fs');
    const emailContent = fs.readFileSync(filePath, 'utf-8');
    
    const parsed = await simpleParser(emailContent);
    return this.processEmail(parsed);
  }

  // Manual email import from raw text
  async importEmailFromText(emailText: string) {
    const parsed = await simpleParser(emailText);
    return this.processEmail(parsed);
  }

  // Process a parsed email
  private async processEmail(parsed: ParsedMail) {
    try {
      console.log(`Processing email: ${parsed.subject}`);
      
      const messageId = parsed.messageId || this.generateMessageId(parsed);
      
      // Check if already processed
      const existing = await db.query.emails.findFirst({
        where: (emails, { eq }) => eq(emails.messageId, messageId),
      });

      if (existing) {
        console.log('Email already processed');
        return { success: false, message: 'Email already exists', email: existing };
      }

      // Match to request
      const match = await matchEmailToRequest(parsed);

      // Save email
      const [savedEmail] = await db.insert(emails).values({
        messageId,
        from: Array.isArray(parsed.from) ? parsed.from[0]?.text || '' : parsed.from?.text || '',
        to: Array.isArray(parsed.to) ? parsed.to[0]?.text || '' : parsed.to?.text || '',
        subject: parsed.subject || '',
        body: parsed.text || '',
        htmlBody: parsed.html || '',
        requestId: match?.requestId || null,
        matchConfidence: match?.confidence || null,
        receivedAt: parsed.date || new Date(),
        processedAt: new Date(),
        hasAttachments: (parsed.attachments?.length || 0) > 0,
      }).returning();

      console.log(`Email saved with ID: ${savedEmail.id}`);

      // Extract attachments
      let documentCount = 0;
      if (parsed.attachments && parsed.attachments.length > 0) {
        await extractAndSaveDocuments(
          parsed.attachments,
          savedEmail.id,
          match?.requestId
        );
        documentCount = parsed.attachments.length;
      }

      // Update request status
      if (match?.requestId) {
        await this.updateRequestStatus(match.requestId, parsed);
      }

      return {
        success: true,
        email: savedEmail,
        matched: !!match,
        confidence: match?.confidence,
        documentsExtracted: documentCount,
      };

    } catch (error) {
      console.error('Error processing email:', error);
      throw error;
    }
  }

  private generateMessageId(parsed: ParsedMail): string {
    const hash = crypto.createHash('sha256');
    hash.update(parsed.from?.text || '');
    hash.update(parsed.subject || '');
    hash.update(parsed.date?.toISOString() || new Date().toISOString());
    return hash.digest('hex');
  }

  private async updateRequestStatus(requestId: number, parsed: ParsedMail) {
    const body = (parsed.text || '').toLowerCase();
    const subject = (parsed.subject || '').toLowerCase();
    
    let newStatus = 'in_progress';
    
    if (body.includes('completed') || body.includes('attached') || body.includes('released')) {
      newStatus = 'completed';
    } else if (body.includes('acknowledged') || subject.includes('acknowledgment')) {
      newStatus = 'acknowledged';
    } else if (body.includes('denied') || body.includes('rejected')) {
      newStatus = 'rejected';
    }

    await db.update(requests)
      .set({ 
        status: newStatus,
        updatedAt: new Date(),
      })
      .where(eq(requests.id, requestId));
    
    console.log(`Updated request ${requestId} status to: ${newStatus}`);
  }

  // Get status
  getStatus() {
    return {
      running: this.isRunning,
      mode: 'stub',
      message: 'Email monitoring is in manual mode. Import emails using the API or wait for full IMAP integration.',
    };
  }
}

// Singleton
let monitorInstance: EmailMonitor | null = null;

export function startEmailMonitor() {
  if (!monitorInstance) {
    monitorInstance = new EmailMonitor();
  }
  monitorInstance.start();
  return monitorInstance;
}

export function stopEmailMonitor() {
  if (monitorInstance) {
    monitorInstance.stop();
  }
}

export function getEmailMonitor() {
  if (!monitorInstance) {
    monitorInstance = new EmailMonitor();
  }
  return monitorInstance;
}

// Standalone script mode
if (require.main === module) {
  console.log('Email monitor stub mode');
  console.log('To import emails, use the API endpoints:');
  console.log('  POST /api/emails/import-file');
  console.log('  POST /api/emails/import-text');
}
