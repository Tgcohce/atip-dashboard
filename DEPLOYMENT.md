# Deployment Checklist

Complete guide for deploying ATI Automation System v2.0 to production.

## Pre-Deployment Checklist

### 1. System Requirements
- [ ] Node.js 18+ installed
- [ ] npm or yarn installed
- [ ] Domain name purchased (for email routing)
- [ ] Cloudflare account created (free tier works)
- [ ] Database directory writable (`data/`)
- [ ] Document storage available (minimum 1GB recommended)

### 2. Configuration
- [ ] `.env` file configured (use `.env.example` as template)
- [ ] `EMAIL_DOMAIN` set to your actual domain
- [ ] `REQUESTER_NAME` and `REQUESTER_EMAIL` filled in
- [ ] `EMAIL_WEBHOOK_SECRET` generated (use `openssl rand -hex 32`)
- [ ] `DATABASE_PATH` points to correct location
- [ ] File storage paths configured (`DOCUMENTS_PATH`, `SCREENSHOTS_PATH`)

### 3. Database Setup
- [ ] Database migrations applied (`npm run db:migrate`)
- [ ] Database directory exists and is writable
- [ ] Verify 6 tables created: sources, known_records, requests, emails, documents, activity_log

### 4. Cloudflare Email Worker
- [ ] Domain added to Cloudflare
- [ ] Email Routing enabled in Cloudflare Dashboard
- [ ] Worker deployed (`cd cloudflare-email-worker && npm run deploy`)
- [ ] `WEBHOOK_URL` secret set in worker
- [ ] `WEBHOOK_SECRET` secret set in worker (must match `.env`)
- [ ] Catch-all route configured: `*@yourdomain.com` → Worker
- [ ] Test email sent and received successfully

---

## Deployment Steps

### Step 1: Build for Production

```bash
npm install
npm run build
```

Verify build succeeds without errors.

### Step 2: Test Locally

```bash
npm run start  # Production mode on port 3000
```

Test all features:
- [ ] Dashboard loads
- [ ] Create request works
- [ ] Admin panel accessible
- [ ] IJF scraper runs
- [ ] All API endpoints respond

### Step 3: Deploy Application

#### Option A: VPS/Server Deployment

1. **Copy files to server**
```bash
rsync -avz --exclude node_modules --exclude .next . user@server:/app
```

2. **Install dependencies on server**
```bash
ssh user@server
cd /app
npm install --production
npm run build
```

3. **Set up PM2 (Process Manager)**
```bash
npm install -g pm2
pm2 start npm --name "ati-automation" -- start
pm2 startup  # Enable auto-start on reboot
pm2 save
```

4. **Configure reverse proxy (Nginx)**
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

5. **Enable HTTPS with Let's Encrypt**
```bash
apt install certbot python3-certbot-nginx
certbot --nginx -d your-domain.com
```

#### Option B: Vercel Deployment

1. **Install Vercel CLI**
```bash
npm i -g vercel
```

2. **Deploy**
```bash
vercel --prod
```

3. **Configure environment variables in Vercel Dashboard**
   - Add all variables from `.env`
   - Set up Edge Config for database (or use external database)

#### Option C: Docker Deployment

1. **Build image**
```bash
docker build -t ati-automation .
```

2. **Run container**
```bash
docker run -d \
  --name ati-automation \
  -p 3000:3000 \
  -v ./data:/app/data \
  -v ./data/documents:/app/data/documents \
  --env-file .env \
  ati-automation
```

### Step 4: Deploy Cloudflare Email Worker

```bash
cd cloudflare-email-worker
npm install
wrangler login
wrangler deploy
```

Set secrets:
```bash
wrangler secret put WEBHOOK_URL
# Enter: https://your-domain.com/api/webhooks/email-received

wrangler secret put WEBHOOK_SECRET
# Enter: (same value as EMAIL_WEBHOOK_SECRET in .env)
```

### Step 5: Configure DNS & Email Routing

1. **In Cloudflare Dashboard:**
   - Go to Email → Email Routing
   - Add your domain
   - Verify DNS records (MX, TXT)
   
2. **Create catch-all route:**
   - Pattern: `*@ati.yourdomain.com`
   - Action: Send to Worker → `ati-email-worker`

3. **Test email routing:**
```bash
# Send test email to: req-test123@ati.yourdomain.com
# Check Next.js logs for webhook receipt
```

---

## Post-Deployment Verification

### Health Checks

- [ ] Application responds at `https://your-domain.com`
- [ ] Database is writable (test by creating a request)
- [ ] Admin panel accessible at `/admin`
- [ ] Email webhook endpoint responds: `/api/webhooks/email-received`
- [ ] Cloudflare Worker deployed and running
- [ ] Email routing works (test with dummy email)
- [ ] IJF scraper works (run from admin panel)

### Security Checks

- [ ] `.env` file NOT committed to git (in `.gitignore`)
- [ ] `EMAIL_WEBHOOK_SECRET` is strong (32+ characters)
- [ ] HTTPS enabled (SSL certificate valid)
- [ ] Database file has proper permissions (not publicly readable)
- [ ] Admin routes protected (add authentication if needed)
- [ ] API rate limiting configured (if public-facing)

### Monitoring Setup

- [ ] Error logging configured
- [ ] Uptime monitoring enabled (UptimeRobot, etc.)
- [ ] Disk space monitoring (database growth)
- [ ] Email delivery monitoring
- [ ] Performance monitoring (response times)

---

## Troubleshooting

### Application Won't Start
```bash
# Check Node.js version
node --version  # Should be 18+

# Clear cache and rebuild
rm -rf .next
npm run build
npm run start
```

### Database Errors
```bash
# Verify database exists
ls -la data/ati.db

# Check permissions
chmod 755 data/
chmod 644 data/ati.db

# Re-run migrations if needed
npm run db:migrate
```

### Email Worker Not Receiving
```bash
# Check worker logs
wrangler tail

# Verify secrets set correctly
wrangler secret list

# Test webhook manually
curl -X POST https://your-domain.com/api/webhooks/email-received \
  -H "Content-Type: application/json" \
  -H "X-Webhook-Secret: your-secret" \
  -d '{"test": true}'
```

### Scraper Fails
```bash
# Install Playwright browsers
npx playwright install chromium

# Test manually
npm run scrape:ijf
```

---

## Maintenance

### Daily Tasks
- Monitor email inbox for failed deliveries
- Check application logs for errors
- Verify disk space available

### Weekly Tasks
- Review activity log for anomalies
- Test creating a new request
- Check database size and cleanup old records if needed

### Monthly Tasks
- Update Node.js dependencies: `npm update`
- Review and optimize database
- Test full backup and restore procedure
- Update department form configurations if government sites changed

### Backup Strategy

**Database Backup (Daily)**
```bash
# Automated backup script
#!/bin/bash
DATE=$(date +%Y-%m-%d)
cp data/ati.db backups/ati-$DATE.db
gzip backups/ati-$DATE.db
# Keep last 30 days
find backups/ -name "ati-*.db.gz" -mtime +30 -delete
```

**Full System Backup (Weekly)**
```bash
tar -czf backup-$(date +%Y-%m-%d).tar.gz \
  --exclude=node_modules \
  --exclude=.next \
  .
```

---

## Rollback Procedure

If deployment fails:

1. **Stop new application**
```bash
pm2 stop ati-automation
```

2. **Restore previous database**
```bash
cp backups/ati-YYYY-MM-DD.db data/ati.db
```

3. **Restore previous code**
```bash
git checkout <previous-commit>
npm install
npm run build
pm2 restart ati-automation
```

4. **Verify functionality**
   - Test creating request
   - Check database integrity
   - Verify email routing

---

## Production URLs

After deployment, document your URLs:

- **Application:** https://your-domain.com
- **Admin Panel:** https://your-domain.com/admin
- **Email Webhook:** https://your-domain.com/api/webhooks/email-received
- **Cloudflare Worker:** https://ati-email-worker.your-account.workers.dev

---

## Support

For issues:
1. Check logs: `pm2 logs ati-automation`
2. Review [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
3. Check GitHub issues
4. Contact maintainer

---

## Version Info

- **System Version:** 2.0.0
- **Node.js Required:** 18+
- **Database:** SQLite 3
- **Framework:** Next.js 14
