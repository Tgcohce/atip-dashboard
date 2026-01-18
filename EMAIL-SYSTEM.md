# Email System - Technical Notes

## Current Implementation: Stub Mode

The email monitoring system is currently in **stub mode** to ensure reliability. This means automatic IMAP monitoring is disabled by default.

### Why Stub Mode?

1. **Reliability**: IMAP connections can be fragile and fail for many reasons
2. **Security**: App passwords and IMAP access vary by provider
3. **Simplicity**: Easier for users to understand and troubleshoot
4. **Flexibility**: Works with any email provider

### How It Works

Instead of automatically monitoring your inbox, you manually import emails:

#### Method 1: Via Dashboard (Recommended)
1. Open your email client
2. Find the ATI response email
3. View the email source/original (usually in a menu)
4. Copy the entire email content
5. In the dashboard, go to Emails tab
6. Click "Import Email"
7. Paste the email content
8. Click "Import"

The system will:
- Parse the email
- Match it to a request (if possible)
- Extract attachments
- Update request status
- Store everything in the database

#### Method 2: Via API
```bash
curl -X POST http://localhost:3000/api/emails/import-text \
  -H "Content-Type: application/json" \
  -d '{"emailContent": "From: ...\nTo: ...\n..."}'
```

#### Method 3: From File
```bash
curl -X POST http://localhost:3000/api/emails/import-file \
  -H "Content-Type: application/json" \
  -d '{"filePath": "/path/to/email.eml"}'
```

### Email Format

The system accepts standard RFC822 email format:

```
From: department@example.gov
To: you@email.com
Subject: Re: ATI Request #12345
Date: Mon, 15 Jan 2025 10:00:00 -0500
Content-Type: text/plain; charset="UTF-8"

[Email body here...]
```

### Exporting Emails from Your Client

**Gmail:**
1. Open the email
2. Click the three dots (⋮)
3. Click "Show original"
4. Copy all the text
5. Paste into the import dialog

**Outlook:**
1. Open the email
2. File → Properties → Internet Headers
3. Or: File → Save As → .eml format
4. Use the file import method

**Apple Mail:**
1. Select the email
2. File → Save As → Raw Message Source
3. Use the file import method

**Thunderbird:**
1. Select the email
2. View → Message Source
3. Copy all text

### Advantages of Stub Mode

✅ **Reliable**: No IMAP connection issues
✅ **Secure**: You control when data is imported
✅ **Flexible**: Works with any email provider
✅ **Debuggable**: Can inspect emails before import
✅ **Testable**: Easy to test with sample emails
✅ **No polling**: Doesn't constantly check email

### Future: Full IMAP Mode

For users who want automatic monitoring, a full IMAP implementation is available in `/src/services/email-monitor-imap.ts` (to be created). To enable:

1. Set `EMAIL_MODE=imap` in `.env`
2. Configure IMAP credentials
3. The system will automatically poll your inbox

However, this requires:
- Stable IMAP connection
- Correct credentials
- Firewall configuration
- Error handling for connection issues

## For Developers

The email monitor interface:

```typescript
interface EmailMonitor {
  connect(): Promise<void>;
  start(): void;
  stop(): void;
  disconnect(): void;
  importEmailFromText(text: string): Promise<Result>;
  importEmailFromFile(path: string): Promise<Result>;
  getStatus(): Status;
}
```

The stub implementation satisfies this interface but doesn't actually connect to IMAP.

## Recommendation

**For most users: Stick with stub mode**

It's simpler, more reliable, and you can batch-import emails when you receive them.

**For power users: Implement full IMAP**

If you're technical and want automatic monitoring, the architecture supports it - just replace the stub implementation.

## Troubleshooting

### Email won't import
- Check the email format is complete (has headers)
- Make sure you copied the full source
- Try saving as .eml and using file import

### No attachments extracted
- Check if the email actually has attachments
- Some attachment types might not be supported
- Check the console for errors

### Email not matched to request
- The email might not contain a reference number
- You can manually link it in the dashboard
- Go to Emails tab → find email → Link to Request

### Want automatic monitoring?
- Consider using email forwarding rules to forward ATI responses to a webhook
- Or implement a custom IMAP poller
- Or use a service like Zapier/Make.com to monitor your inbox
