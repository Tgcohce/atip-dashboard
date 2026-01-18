/**
 * Cloudflare Email Worker
 * 
 * This worker intercepts emails sent to req-{requestId}@ati.yourdomain.com
 * and forwards them to your Next.js webhook for processing.
 * 
 * Setup:
 * 1. Deploy this worker to Cloudflare
 * 2. Set up Email Routing in Cloudflare Dashboard:
 *    - Add catch-all route: *@ati.yourdomain.com → this worker
 * 3. Set environment variables in worker settings:
 *    - WEBHOOK_URL: https://your-app.vercel.app/api/webhooks/email-received
 *    - WEBHOOK_SECRET: your-random-secret-here
 */

import PostalMime from 'postal-mime';

interface Env {
  WEBHOOK_URL: string;
  WEBHOOK_SECRET: string;
}

export default {
  async email(message: any, env: Env, ctx: any) {
    try {
      console.log('Email received:', {
        to: message.to,
        from: message.from,
        subject: message.headers.get('subject'),
      });
      
      // Extract requestId from email address
      // Format: req-{requestId}@ati.yourdomain.com
      const toAddress = message.to;
      const requestIdMatch = toAddress.match(/req-([a-z0-9]+)@/);
      
      if (!requestIdMatch) {
        console.error('Invalid email format, expected req-{requestId}@domain.com:', toAddress);
        return;
      }
      
      const requestId = requestIdMatch[1];
      console.log('Extracted requestId:', requestId);
      
      // Parse email using postal-mime
      const parser = new PostalMime();
      const rawEmail = await new Response(message.raw).text();
      const parsed = await parser.parse(rawEmail);
      
      // Prepare payload
      const payload = {
        requestId,
        email: {
          messageId: message.headers.get('message-id'),
          to: toAddress,
          from: message.from,
          subject: parsed.subject,
          htmlBody: parsed.html || '',
          textBody: parsed.text || '',
          receivedAt: new Date().toISOString(),
          attachments: parsed.attachments?.map((att: any) => ({
            filename: att.filename,
            mimeType: att.mimeType,
            size: att.content?.length || 0,
            content: att.content ? Buffer.from(att.content).toString('base64') : null,
          })) || [],
        },
        rawEmail,
      };
      
      console.log('Sending to webhook:', {
        url: env.WEBHOOK_URL,
        requestId,
        attachmentCount: payload.email.attachments.length,
      });
      
      // Forward to webhook
      const response = await fetch(env.WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Secret': env.WEBHOOK_SECRET,
        },
        body: JSON.stringify(payload),
      });
      
      if (!response.ok) {
        console.error('Webhook failed:', response.status, await response.text());
        throw new Error(`Webhook failed: ${response.status}`);
      }
      
      console.log('Email processed successfully');
      
    } catch (error) {
      console.error('Error processing email:', error);
      // Don't throw - we don't want emails to bounce
    }
  },
};
