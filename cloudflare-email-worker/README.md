# Cloudflare Email Worker

This worker intercepts emails sent to `req-{requestId}@ati.yourdomain.com` and forwards them to your Next.js webhook.

## Setup

### 1. Install Dependencies
```bash
cd cloudflare-email-worker
npm install
```

### 2. Configure Cloudflare Email Routing

1. Go to Cloudflare Dashboard → Email → Email Routing
2. Add your domain (e.g., `ati.yourdomain.com`)
3. Verify domain ownership (add DNS records)
4. Create catch-all route: `*@ati.yourdomain.com` → Worker → `ati-email-worker`

### 3. Set Environment Variables

```bash
cd cloudflare-email-worker

# Set your webhook URL (your Next.js app)
npx wrangler secret put WEBHOOK_URL
# Enter: https://your-app.vercel.app/api/webhooks/email-received

# Set webhook secret (generate random string)
npx wrangler secret put WEBHOOK_SECRET
# Enter: your-random-secret-here (save this for Next.js env vars)
```

### 4. Deploy Worker

```bash
npm run deploy
```

### 5. Test Email Routing

Send a test email to `req-test123@ati.yourdomain.com` and check:
- Cloudflare Worker logs: `npm run tail`
- Your Next.js webhook logs

## How It Works

1. Government sends response to `req-abc123@ati.yourdomain.com`
2. Cloudflare Email Worker intercepts it
3. Worker extracts `requestId` from email address (`abc123`)
4. Worker parses email with `postal-mime` (body + attachments)
5. Worker sends JSON payload to Next.js webhook: `POST /api/webhooks/email-received`
6. Next.js saves email, extracts attachments, auto-publishes documents

## Troubleshooting

**Emails not being received?**
- Check Cloudflare Email Routing logs
- Verify catch-all route is active
- Check worker logs: `npm run tail`

**Webhook failing?**
- Verify `WEBHOOK_URL` and `WEBHOOK_SECRET` are set correctly
- Check Next.js logs
- Test webhook manually with curl

**Attachment encoding issues?**
- Attachments are base64 encoded in the payload
- Next.js webhook decodes them before saving
