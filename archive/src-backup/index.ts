import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { db, requests, emails, documents, ijfRecords } from './db';
import { eq, desc, sql } from 'drizzle-orm';
import { autoFillATIForm } from './services/form-filler';
import { startEmailMonitor, stopEmailMonitor } from './services/email-monitor';
import { runIJFScraper, IJFScraper } from './scrapers/ijf-scraper';
import { getDocumentPath } from './services/document-handler';
import { getDepartmentList } from './config/department-templates';
import fs from 'fs';
import path from 'path';
import 'dotenv/config';

const app = new Hono();

// CORS middleware
app.use('*', async (c, next) => {
  c.header('Access-Control-Allow-Origin', '*');
  c.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  c.header('Access-Control-Allow-Headers', 'Content-Type');
  
  if (c.req.method === 'OPTIONS') {
    return new Response('', { status: 204 });
  }
  
  await next();
});

// Check if first-time setup is needed
function needsSetup(): boolean {
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return true;
  
  const envContent = fs.readFileSync(envPath, 'utf-8');
  return !envContent.includes('EMAIL_USER=') || envContent.includes('your-email@');
}

// Serve static frontend
app.get('/', async (c) => {
  // Redirect to setup if needed
  if (needsSetup()) {
    const setupPath = path.join(process.cwd(), 'public', 'setup.html');
    if (fs.existsSync(setupPath)) {
      const html = fs.readFileSync(setupPath, 'utf-8');
      return c.html(html);
    }
  }
  
  const indexPath = path.join(process.cwd(), 'public', 'dashboard.html');
  if (fs.existsSync(indexPath)) {
    const html = fs.readFileSync(indexPath, 'utf-8');
    return c.html(html);
  }
  return c.json({
    status: 'ok',
    service: 'ATI Records Automation System',
    version: '1.0.0',
  });
});

// Serve setup page
app.get('/setup', async (c) => {
  const setupPath = path.join(process.cwd(), 'public', 'setup.html');
  if (fs.existsSync(setupPath)) {
    const html = fs.readFileSync(setupPath, 'utf-8');
    return c.html(html);
  }
  return c.redirect('/');
});

// Serve dashboard
app.get('/dashboard.html', async (c) => {
  const dashboardPath = path.join(process.cwd(), 'public', 'dashboard.html');
  if (fs.existsSync(dashboardPath)) {
    const html = fs.readFileSync(dashboardPath, 'utf-8');
    return c.html(html);
  }
  return c.redirect('/');
});

// ===== REQUEST ENDPOINTS =====

// List all requests
app.get('/api/requests', async (c) => {
  const allRequests = await db.query.requests.findMany({
    orderBy: [desc(requests.createdAt)],
    limit: 100,
  });
  
  return c.json(allRequests);
});

// Get single request with related data
app.get('/api/requests/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  
  const request = await db.query.requests.findFirst({
    where: eq(requests.id, id),
    with: {
      emails: true,
      documents: true,
    },
  });
  
  if (!request) {
    return c.json({ error: 'Request not found' }, 404);
  }
  
  return c.json(request);
});

// Create new request
app.post('/api/requests', async (c) => {
  const body = await c.req.json();
  
  const [newRequest] = await db.insert(requests).values({
    referenceNumber: body.referenceNumber || `REQ-${Date.now()}`,
    department: body.department,
    subject: body.subject,
    description: body.description,
    requesterName: body.requesterName,
    requesterEmail: body.requesterEmail,
    status: 'draft',
    formUrl: body.formUrl,
  }).returning();
  
  return c.json(newRequest, 201);
});

// Update request
app.put('/api/requests/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  const body = await c.req.json();
  
  const [updated] = await db.update(requests)
    .set({
      ...body,
      updatedAt: new Date(),
    })
    .where(eq(requests.id, id))
    .returning();
  
  if (!updated) {
    return c.json({ error: 'Request not found' }, 404);
  }
  
  return c.json(updated);
});

// Delete request
app.delete('/api/requests/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  
  await db.delete(requests).where(eq(requests.id, id));
  
  return c.json({ success: true });
});

// Auto-fill form for request
app.post('/api/requests/:id/fill-form', async (c) => {
  const id = parseInt(c.req.param('id'));
  const body = await c.req.json();
  const submit = body.submit || false;
  
  try {
    const result = await autoFillATIForm(id, submit);
    return c.json(result);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// ===== EMAIL ENDPOINTS =====

// List all emails
app.get('/api/emails', async (c) => {
  const allEmails = await db.query.emails.findMany({
    orderBy: [desc(emails.receivedAt)],
    limit: 100,
  });
  
  return c.json(allEmails);
});

// Get single email
app.get('/api/emails/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  
  const email = await db.query.emails.findFirst({
    where: eq(emails.id, id),
    with: {
      documents: true,
    },
  });
  
  if (!email) {
    return c.json({ error: 'Email not found' }, 404);
  }
  
  return c.json(email);
});

// Get unmatched emails
app.get('/api/emails/unmatched', async (c) => {
  const unmatched = await db.query.emails.findMany({
    where: sql`${emails.requestId} IS NULL`,
    orderBy: [desc(emails.receivedAt)],
  });
  
  return c.json(unmatched);
});

// Manually link email to request
app.post('/api/emails/:id/link', async (c) => {
  const id = parseInt(c.req.param('id'));
  const body = await c.req.json();
  
  const [updated] = await db.update(emails)
    .set({
      requestId: body.requestId,
      matchConfidence: 'manual',
    })
    .where(eq(emails.id, id))
    .returning();
  
  return c.json(updated);
});

// Import email from text/raw content
app.post('/api/emails/import-text', async (c) => {
  try {
    const body = await c.req.json();
    const emailText = body.emailContent;
    
    if (!emailText) {
      return c.json({ error: 'emailContent is required' }, 400);
    }
    
    const { getEmailMonitor } = await import('./services/email-monitor');
    const monitor = getEmailMonitor();
    const result = await monitor.importEmailFromText(emailText);
    
    return c.json(result);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Import email from file
app.post('/api/emails/import-file', async (c) => {
  try {
    const body = await c.req.json();
    const filePath = body.filePath;
    
    if (!filePath) {
      return c.json({ error: 'filePath is required' }, 400);
    }
    
    const { getEmailMonitor } = await import('./services/email-monitor');
    const monitor = getEmailMonitor();
    const result = await monitor.importEmailFromFile(filePath);
    
    return c.json(result);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Start email monitoring
app.post('/api/email-monitor/start', (c) => {
  try {
    const monitor = startEmailMonitor();
    const status = monitor.getStatus();
    return c.json({ 
      status: 'started',
      ...status,
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Stop email monitoring
app.post('/api/email-monitor/stop', (c) => {
  stopEmailMonitor();
  return c.json({ status: 'stopped' });
});

// Get email monitor status
app.get('/api/email-monitor/status', (c) => {
  const { getEmailMonitor } = require('./services/email-monitor');
  const monitor = getEmailMonitor();
  return c.json(monitor.getStatus());
});

// ===== DOCUMENT ENDPOINTS =====

// List all documents
app.get('/api/documents', async (c) => {
  const allDocuments = await db.query.documents.findMany({
    orderBy: [desc(documents.uploadedAt)],
    limit: 100,
  });
  
  return c.json(allDocuments);
});

// Get single document metadata
app.get('/api/documents/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  
  const doc = await db.query.documents.findFirst({
    where: eq(documents.id, id),
  });
  
  if (!doc) {
    return c.json({ error: 'Document not found' }, 404);
  }
  
  return c.json(doc);
});

// Download document
app.get('/api/documents/:id/download', async (c) => {
  const id = parseInt(c.req.param('id'));
  
  const filePath = await getDocumentPath(id);
  
  if (!filePath) {
    return c.json({ error: 'Document not found' }, 404);
  }
  
  const doc = await db.query.documents.findFirst({
    where: eq(documents.id, id),
  });
  
  const fileBuffer = fs.readFileSync(filePath);
  
  return new Response(fileBuffer, {
    headers: {
      'Content-Type': doc?.mimeType || 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${doc?.originalFilename}"`,
    },
  });
});

// Get public documents
app.get('/api/documents/public', async (c) => {
  const publicDocs = await db.query.documents.findMany({
    where: eq(documents.isPublic, true),
    orderBy: [desc(documents.uploadedAt)],
  });
  
  return c.json(publicDocs);
});

// ===== IJF RECORDS ENDPOINTS =====

// List IJF records
app.get('/api/ijf-records', async (c) => {
  const records = await db.query.ijfRecords.findMany({
    orderBy: [desc(ijfRecords.scrapedAt)],
    limit: 100,
  });
  
  return c.json(records);
});

// Get single IJF record
app.get('/api/ijf-records/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  
  const record = await db.query.ijfRecords.findFirst({
    where: eq(ijfRecords.id, id),
  });
  
  if (!record) {
    return c.json({ error: 'Record not found' }, 404);
  }
  
  return c.json(record);
});

// Trigger IJF scraper
app.post('/api/ijf/scrape', async (c) => {
  try {
    const result = await runIJFScraper();
    return c.json(result);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Scrape details for specific IJF record
app.post('/api/ijf-records/:id/scrape-details', async (c) => {
  const id = parseInt(c.req.param('id'));
  
  const scraper = new IJFScraper();
  
  try {
    const result = await scraper.scrapeRecordDetails(id);
    return c.json(result);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  } finally {
    await scraper.close();
  }
});

// Download document from IJF record
app.post('/api/ijf-records/:id/download', async (c) => {
  const id = parseInt(c.req.param('id'));
  
  const scraper = new IJFScraper();
  
  try {
    const filePath = await scraper.downloadDocument(id);
    
    if (!filePath) {
      return c.json({ error: 'Failed to download document' }, 500);
    }
    
    return c.json({ success: true, filePath });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  } finally {
    await scraper.close();
  }
});

// ===== SETUP ENDPOINTS =====

// Save configuration
app.post('/api/setup/configure', async (c) => {
  try {
    const config = await c.req.json();
    
    const envPath = path.join(process.cwd(), '.env');
    const envContent = `# Email Configuration
EMAIL_HOST=${config.EMAIL_HOST}
EMAIL_PORT=${config.EMAIL_PORT}
EMAIL_USER=${config.EMAIL_USER}
EMAIL_PASSWORD=${config.EMAIL_PASSWORD}
EMAIL_TLS=${config.EMAIL_TLS}

# Database
DATABASE_PATH=./data/atip.db

# Server
PORT=3000

# File Storage
DOCUMENTS_PATH=./data/documents
`;

    fs.writeFileSync(envPath, envContent);
    
    return c.json({ success: true });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Test email connection
app.post('/api/setup/test-email', async (c) => {
  try {
    // Reload env variables
    require('dotenv').config({ override: true });
    
    // Check if credentials exist
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      return c.json({ 
        success: false, 
        error: 'Email credentials not found in configuration' 
      }, 400);
    }
    
    // In stub mode, just validate credentials exist
    const { getEmailMonitor } = await import('./services/email-monitor');
    const monitor = getEmailMonitor();
    
    await monitor.connect();
    
    return c.json({ 
      success: true,
      mode: 'stub',
      message: 'Email configuration saved. Email monitoring is in manual mode - import emails via API.'
    });
  } catch (error: any) {
    console.error('Email test failed:', error);
    return c.json({ 
      success: false,
      error: error.message 
    }, 500);
  }
});

// ===== STATS ENDPOINTS =====

app.get('/api/stats', async (c) => {
  const stats = {
    totalRequests: await db.select({ count: sql<number>`count(*)` }).from(requests).then(r => r[0].count),
    totalEmails: await db.select({ count: sql<number>`count(*)` }).from(emails).then(r => r[0].count),
    totalDocuments: await db.select({ count: sql<number>`count(*)` }).from(documents).then(r => r[0].count),
    totalIJFRecords: await db.select({ count: sql<number>`count(*)` }).from(ijfRecords).then(r => r[0].count),
    
    requestsByStatus: await db
      .select({ status: requests.status, count: sql<number>`count(*)` })
      .from(requests)
      .groupBy(requests.status),
    
    unmatchedEmails: await db
      .select({ count: sql<number>`count(*)` })
      .from(emails)
      .where(sql`${emails.requestId} IS NULL`)
      .then(r => r[0].count),
  };
  
  return c.json(stats);
});

// Get available department templates
app.get('/api/departments', (c) => {
  const departments = getDepartmentList();
  return c.json(departments);
});

// Start server
const port = parseInt(process.env.PORT || '3000');

console.log(`Starting ATI Records Automation API on port ${port}`);

serve({
  fetch: app.fetch,
  port,
}, (info) => {
  console.log(`Server running at http://localhost:${info.port}`);
});
