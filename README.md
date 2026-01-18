# ATI Records Automation System v2.0

**Automated system for submitting and tracking Canadian government Access to Information (ATI) requests**

Built for journalists, researchers, and citizens who need to request and manage government records efficiently.

---

## What This System Does (Non-Technical Explanation)

Imagine you need to request documents from the Canadian government. Normally, you would:
1. Find the right government form online
2. Fill out the same information over and over
3. Submit the form
4. Wait for emails and manually save any attachments
5. Try to remember which email goes with which request

**This system automates all of that!**

### Key Features

- **Auto-Fill Government Forms** - The system fills out ATI request forms automatically using your information
- **Track All Your Requests** - See all your requests in one place with their current status
- **Automatic Email Matching** - When the government responds, the system automatically knows which request it's for
- **Document Extraction** - Attachments are automatically downloaded and organized for you
- **IJF Database Import** - Access 58,000+ already-released documents from the IJF database
- **Web Dashboard** - Use it like any website - no technical knowledge needed

### The Revolutionary Feature: Unique Email Per Request

**Old way:** You submit a request, they email you back, and you have to manually figure out which request it's for.

**New way:** Each request gets its own unique email address (like `req-abc123@ati.yourdomain.com`). When the government replies to that address, the system instantly knows which request it belongs to. 100% accurate matching, zero manual work.

---

## Quick Start

### What You Need

- A computer (Windows, Mac, or Linux)
- Internet connection
- A domain name (for the email routing feature - can set up later)
- 15 minutes

### Installation Steps

1. **Install Node.js**
   - Go to https://nodejs.org
   - Download the LTS version (the green button)
   - Install it and restart your computer

2. **Download This System**
   - Download or clone this repository
   - Extract it to a folder on your computer

3. **Install Dependencies**
   - Open a terminal/command prompt in the folder
   - Run: `npm install`
   - Wait for it to finish (2-3 minutes)

4. **Set Up Configuration**
   - Copy the file `.env.example` to a new file named `.env`
   - Edit `.env` with your information (see below)

5. **Initialize Database**
   - Run: `npm run db:migrate`
   - This creates the database tables

6. **Start the System**
   - Run: `npm run dev`
   - Your browser will open to `http://localhost:3000`
   - You're ready to go!

---

## Configuration Guide

The `.env` file contains all your settings. Here's what each setting means:

### Basic Information

```env
# Your personal information
REQUESTER_NAME=Your Full Name
REQUESTER_EMAIL=your.email@example.com
```

This is the name and email that will appear on your ATI requests.

### Email Domain (For Automatic Matching)

```env
# Your domain for unique email addresses
EMAIL_DOMAIN=ati.yourdomain.com
```

This is the domain you'll use for unique email addresses. Each request will get an email like `req-abc123@ati.yourdomain.com`.

**Don't have a domain yet?** That's okay! You can still use the system manually. The domain is only needed for automatic email matching.

### Security

```env
# Secret key for email webhooks (keep this private!)
EMAIL_WEBHOOK_SECRET=your-random-secret-here
```

Generate a random secret: `openssl rand -hex 32` (on Mac/Linux) or use a password generator.

### File Storage

```env
# Where to store data
DATABASE_PATH=./data/ati.db
DOCUMENTS_PATH=./data/documents
SCREENSHOTS_PATH=./data/screenshots
```

These are the default locations. You can change them if you want to store files elsewhere.

---

## How to Use the System

### Daily Workflow

1. **Start the System**
   - Run: `npm run dev`
   - Go to `http://localhost:3000` in your browser

2. **Create a New Request**
   - Click "Create New Request"
   - Fill in the department, subject, and description
   - Click "Create Request"

3. **Submit the Request**
   - Option A: Click "Auto-Submit" and the system will fill the form for you
   - Option B: Uncheck "Auto-Submit" and manually submit the form yourself

4. **Wait for Responses**
   - The system will automatically capture emails sent to your unique request email
   - Documents will be automatically extracted and saved
   - Status will be updated automatically

5. **View Results**
   - Go to the "Requests" tab to see all your requests
   - Click on any request to see details, emails, and documents
   - Download documents as needed

### Using the Dashboard

The dashboard has several sections:

#### Stats Overview
At the top, you'll see:
- **Total Requests** - How many ATI requests you've created
- **Total Emails** - How many government responses you've received
- **Total Documents** - How many files have been extracted
- **Active Requests** - Requests still waiting for responses

#### Requests Tab
- View all your ATI requests
- See the status of each request (submitted, acknowledged, completed, etc.)
- Click on a request to see full details

#### IJF Browser Tab
- Search 58,000+ already-released documents
- See what others have requested
- Find documents without making a new request

#### Documents Tab
- View all documents extracted from email responses
- Download documents
- See which request each document is associated with

#### Admin Panel
- Configure system settings
- Run the IJF scraper
- Set up Cloudflare email worker
- View system status

---

## Understanding Request Statuses

Your requests move through these statuses automatically:

1. **Draft** - Request created but not submitted yet
2. **Submitted** - Form submitted to the government
3. **Acknowledged** - Government confirmed they received it
4. **In Progress** - Government is processing your request
5. **Completed** - Documents received
6. **Rejected** - Request was denied or no records exist

The status updates automatically based on the emails you receive.

---

## Setting Up Email Routing (Optional but Recommended)

This is the advanced feature that enables automatic email matching. You'll need:
- A domain name (e.g., `yourdomain.com`)
- A Cloudflare account (free)

### Step-by-Step

1. **Add Domain to Cloudflare**
   - Sign up at cloudflare.com (free)
   - Add your domain
   - Update nameservers at your domain registrar

2. **Enable Email Routing**
   - In Cloudflare Dashboard, go to Email → Email Routing
   - Enable Email Routing for your domain
   - Verify DNS records

3. **Deploy Email Worker**
   - Go to the `cloudflare-email-worker` folder
   - Run: `npm install`
   - Run: `npx wrangler login`
   - Run: `npx wrangler deploy`

4. **Configure Secrets**
   ```bash
   npx wrangler secret put WEBHOOK_URL
   # Enter: https://your-app-url.com/api/webhooks/email-received
   
   npx wrangler secret put WEBHOOK_SECRET
   # Enter: (same as EMAIL_WEBHOOK_SECRET in your .env file)
   ```

5. **Set Up Email Route**
   - In Cloudflare Dashboard → Email Routing → Routes
   - Create custom address: `*@ati.yourdomain.com`
   - Action: Send to Worker → Select your deployed worker
   - Save

Now any email sent to `req-anything@ati.yourdomain.com` will be automatically processed!

---

## Importing Already-Released Documents (IJF Scraper)

The IJF (Info Justice Foundation) maintains a database of 58,000+ government documents that have already been released through ATI requests.

### How to Use It

1. Go to the Admin panel
2. Click "Run IJF Scraper"
3. Enter how many records to scrape (start with 100)
4. Wait 2-5 minutes
5. Go to the "IJF Browser" tab to search the records

### What You Can Do
- Search by department, title, or keywords
- See what documents already exist
- Avoid making duplicate requests
- Find useful documents without waiting months

---

## Supported Government Departments

The system has pre-configured forms for these departments:

- Health Canada / Public Health Agency (PHAC)
- Royal Canadian Mounted Police (RCMP)
- Immigration, Refugees and Citizenship Canada (IRCC)
- Canada Revenue Agency (CRA)
- Transport Canada
- Environment and Climate Change Canada (ECCC)
- Federal Standard Form (works with most departments)

**Don't see your department?** The system can still auto-fill most forms by detecting field types. Just enter the form URL when creating your request.

---

## Manual Email Import (If Not Using Auto-Routing)

If you haven't set up email routing yet, you can still use the system! Just manually import emails:

1. **Get Email Source**
   - **Gmail**: Open email → Click ⋮ → "Show original" → Copy all
   - **Outlook**: Open email → File → Properties → Copy Internet Headers
   - **Apple Mail**: Select email → View → Message → Raw Source → Copy all

2. **Import to System**
   - Go to Emails tab in dashboard
   - Click "Import Email"
   - Paste the email content
   - Click "Import"

3. **Automatic Processing**
   - System extracts attachments
   - Attempts to match to a request
   - Saves everything to database

---

## Troubleshooting

### Application Won't Start

**Problem**: Error when running `npm run dev`

**Solutions**:
- Make sure Node.js is installed: `node --version` (should show v18 or higher)
- Delete `node_modules` and `.next` folders, then run `npm install` again
- Check if port 3000 is already in use (close other apps)

### Database Errors

**Problem**: "Database locked" or "Can't open database"

**Solutions**:
- Make sure the `data` folder exists: `mkdir data`
- Check file permissions (make sure you can write to the folder)
- Close Drizzle Studio if it's open (`npm run db:studio`)
- Try deleting `data/ati.db` and running `npm run db:migrate` again

### Form Auto-Fill Not Working

**Problem**: "Fill Form" button doesn't work

**Solutions**:
- Make sure Playwright browsers are installed: `npx playwright install chromium`
- Check if the form URL is correct
- The department might not be configured yet
- Try the form URL in a regular browser first to make sure it works

### Emails Not Being Matched

**Problem**: Emails appear as "unmatched"

**Solutions**:
- Make sure email routing is set up correctly
- Check that the `EMAIL_WEBHOOK_SECRET` matches in both `.env` and Cloudflare
- Manually link the email to a request in the dashboard
- Check the webhook logs to see if emails are being received

### Cloudflare Worker Issues

**Problem**: Email worker not receiving emails

**Solutions**:
- Check Cloudflare Email Routing is enabled
- Verify DNS records (MX records) are correct
- Check worker logs: `npx wrangler tail`
- Make sure catch-all route is configured: `*@ati.yourdomain.com`

### Performance Issues

**Problem**: System is slow

**Solutions**:
- Clear old requests and documents you don't need
- Run database optimization: `npm run db:studio` → Tools → Vacuum
- Restart the server
- Check system resources (CPU, memory)

### Need More Help?

1. Check the error message in your terminal
2. Look for the specific error in this guide
3. Search GitHub issues: [link to your repo]
4. Create a new issue with:
   - What you were trying to do
   - What happened instead
   - Error messages (copy/paste)
   - Screenshots if helpful

---

## Privacy & Security

### Your Data

- **Everything runs on your computer** - No data is sent to external servers
- **Local storage** - Database and documents are stored in the `data` folder
- **You control everything** - You can delete all data by deleting the folder

### Email Security

- **Webhook secret** - Only requests with the correct secret can add emails
- **No email storage** - Emails pass through Cloudflare Worker to your app
- **No third-party access** - Only you can access your requests and documents

### Best Practices

1. **Keep your `.env` file private** - Don't commit it to git, don't share it
2. **Use a strong webhook secret** - Generate with `openssl rand -hex 32`
3. **Regular backups** - Copy the `data` folder regularly
4. **Update dependencies** - Run `npm update` monthly
5. **Monitor access** - Check Cloudflare logs for suspicious activity

---

## Backing Up Your Data

### What to Back Up

Back up these folders/files:
- `data/` folder (database and documents)
- `.env` file (your configuration)

### How to Back Up

**Simple Way:**
1. Stop the application
2. Copy the entire `data` folder
3. Save it somewhere safe (USB drive, cloud storage, external hard drive)
4. Copy the `.env` file as well

**Automated Way (Advanced):**
Create a backup script that runs daily:

```bash
#!/bin/bash
DATE=$(date +%Y-%m-%d)
tar -czf backups/ati-backup-$DATE.tar.gz data/ .env
# Keep last 30 days
find backups/ -name "ati-backup-*.tar.gz" -mtime +30 -delete
```

### How to Restore

1. Stop the application
2. Delete the current `data` folder
3. Copy your backed-up `data` folder into the project
4. Copy your backed-up `.env` file
5. Start the application: `npm run dev`

---

## Deployment to Production

Want to run this 24/7 on a server? See the deployment options:

### Option 1: VPS/Server (Ubuntu)

1. **Set up server**
   - Rent a VPS (DigitalOcean, Linode, AWS, etc.)
   - Install Node.js 18+
   - Upload your code to `/var/www/ati-agent`

2. **Install and build**
   ```bash
   cd /var/www/ati-agent
   npm install --production
   npm run build
   ```

3. **Set up PM2 (keeps app running)**
   ```bash
   npm install -g pm2
   pm2 start npm --name "ati-agent" -- start
   pm2 startup
   pm2 save
   ```

4. **Set up Nginx (web server)**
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
       }
   }
   ```

5. **Enable HTTPS**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

### Option 2: Docker

1. **Build image**
   ```bash
   docker build -t ati-agent .
   ```

2. **Run container**
   ```bash
   docker run -d \
     --name ati-agent \
     -p 3000:3000 \
     -v ./data:/app/data \
     --env-file .env \
     ati-agent
   ```

3. **Or use docker-compose**
   ```bash
   docker-compose up -d
   ```

### Option 3: Vercel (Serverless)

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy**
   ```bash
   vercel --prod
   ```

3. **Add environment variables**
   - Go to Vercel Dashboard
   - Settings → Environment Variables
   - Add all variables from your `.env`

**Note**: Serverless has limitations - the IJF scraper and form automation may not work.

---

## File Structure

Here's what each folder/file does:

```
atip-agent/
├── app/                          # Next.js pages and API routes
│   ├── page.tsx                  # Dashboard (main page)
│   ├── layout.tsx                # App layout
│   ├── admin/                    # Admin panel
│   ├── requests/                 # Request management pages
│   │   ├── new/                  # Create request page
│   │   └── [id]/                 # Request details page
│   ├── ijf/                      # IJF browser
│   ├── documents/                # Documents page
│   └── api/                      # API endpoints
│       ├── requests/             # Request APIs
│       ├── admin/                # Admin APIs
│       └── webhooks/             # Email webhook
├── lib/                          # Core system code
│   ├── db/                       # Database
│   │   ├── schema.ts             # Database structure
│   │   └── index.ts              # Database connection
│   ├── scrapers/                 # Web scrapers
│   │   └── ijf-scraper.ts        # IJF database scraper
│   └── form-submitter/           # Form automation
│       ├── index.ts              # Main form filler
│       └── department-configs.ts # Department form configs
├── cloudflare-email-worker/      # Email routing worker
│   ├── src/index.ts              # Worker code
│   ├── package.json              # Worker dependencies
│   └── wrangler.toml             # Cloudflare config
├── data/                         # Your data (not in git)
│   ├── ati.db                    # SQLite database
│   ├── documents/                # Downloaded files
│   └── screenshots/              # Form screenshots
├── .env                          # Configuration (not in git)
├── .env.example                  # Configuration template
├── package.json                  # Node.js dependencies
├── tsconfig.json                 # TypeScript config
├── next.config.js                # Next.js config
└── README.md                     # This file
```

---

## Understanding the Technology

(For those curious about how it works)

### The Stack

- **Next.js 14** - Modern web framework (handles the website and API)
- **TypeScript** - Programming language (JavaScript with types)
- **SQLite** - Database (stores all your data in one file)
- **Drizzle ORM** - Database tool (makes working with data easy)
- **Playwright** - Browser automation (fills forms automatically)
- **Cloudflare Workers** - Email routing (catches incoming emails)

### How It Works

1. **You create a request** → Saved to SQLite database with unique ID
2. **System generates unique email** → `req-{id}@ati.yourdomain.com`
3. **Playwright opens browser** → Fills government form automatically
4. **Form is submitted** → Government receives your request
5. **Government sends response** → Email goes to unique address
6. **Cloudflare Worker catches email** → Extracts ID from address
7. **Worker forwards to webhook** → Sends to your Next.js app
8. **System processes email** → Extracts attachments, updates status
9. **You see results** → Dashboard shows new documents

### The Database

Six tables store everything:

1. **sources** - Track where records come from (IJF, manual, etc.)
2. **known_records** - IJF database records
3. **requests** - Your ATI requests
4. **emails** - Government responses
5. **documents** - Extracted files
6. **activity_log** - Complete audit trail

---

## Contributing

Want to improve this system? Great!

### How to Contribute

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Test thoroughly
5. Commit: `git commit -m "Add feature-name"`
6. Push: `git push origin feature-name`
7. Create a Pull Request

### Adding New Department Forms

To add support for a new government department:

1. Find the department's ATI form URL
2. Inspect the form fields (use browser dev tools)
3. Add configuration to `lib/form-submitter/department-configs.ts`:

```typescript
export const DEPARTMENT_CONFIGS = {
  'new-department': {
    name: 'New Department',
    formUrl: 'https://department.gc.ca/ati-form',
    selectors: {
      firstName: '#firstName',
      lastName: '#lastName',
      email: '#email',
      subject: '#subject',
      description: '#description',
      submit: 'button[type="submit"]'
    }
  }
};
```

4. Test with a real request
5. Submit a pull request

---

## Credits & License

### Built For

Journalists, researchers, transparency advocates, and citizens who believe in government accountability.

### Technology Credits

- Next.js by Vercel
- Playwright by Microsoft
- Drizzle ORM by Drizzle Team
- SQLite by D. Richard Hipp
- Cloudflare Workers by Cloudflare

### License

MIT License - Free to use, modify, and distribute.

See [LICENSE](LICENSE) file for details.

---

## Getting Help

### Resources

- **GitHub Issues** - Report bugs or request features
- **Documentation** - You're reading it!
- **Email Support** - [Your support email]

### Frequently Asked Questions

**Q: Is this legal?**
A: Yes! Access to Information is a legal right in Canada. This system just automates the paperwork.

**Q: Does this work for other countries?**
A: The core system works anywhere, but form automation is configured for Canadian government departments. You'd need to configure forms for your country.

**Q: Can I use this for commercial purposes?**
A: Yes, the MIT license allows commercial use.

**Q: How much does it cost to run?**
A: If running locally: free. If deploying: ~$5-10/month for VPS + domain.

**Q: Do I need to know how to code?**
A: No! Follow the installation steps and use the web interface.

**Q: Can multiple people use the same instance?**
A: Currently it's designed for single-user. Multi-user support would require authentication and access control.

---

## Roadmap

### Completed ✅
- Web dashboard
- Request management
- Form auto-fill
- Email routing
- Document extraction
- IJF scraper
- Cloudflare Worker
- Docker support

### Planned 🚧
- User authentication
- Multi-user support
- Email notifications
- Advanced search
- Document OCR
- Analytics dashboard
- Mobile app
- Browser extension

### Ideas 💡
- AI-powered request suggestions
- Collaboration features
- Public request sharing
- FOI request support (other provinces)
- Integration with document analysis tools

---

## Support This Project

If this system helps your work:

- ⭐ Star the repository
- 🐛 Report bugs
- 💡 Suggest features
- 📝 Improve documentation
- 🔧 Submit pull requests
- 💬 Tell others about it

---

## Version History

### v2.0.0 (Current)
- Complete rewrite in Next.js 14
- Unique email per request strategy
- Cloudflare Worker integration
- Modern web dashboard
- Improved form automation
- Better email matching
- Docker support

### v1.0.0 (Legacy)
- Original Node.js/Express version
- Basic email monitoring
- Manual email matching
- Simple web interface

---

**Built with ❤️ for transparency and accountability**

Remember: "Sunlight is the best disinfectant." - Louis Brandeis

---

## Quick Command Reference

```bash
# Development
npm run dev              # Start development server
npm run build            # Build for production
npm run start            # Start production server

# Database
npm run db:generate      # Generate migrations
npm run db:migrate       # Apply migrations
npm run db:studio        # Open database UI

# Testing
npm run test             # Run tests
npm run lint             # Check code quality

# Deployment
npm run deploy           # Deploy to production

# Cloudflare Worker
cd cloudflare-email-worker
npm install              # Install worker dependencies
npx wrangler login       # Login to Cloudflare
npx wrangler deploy      # Deploy worker
npx wrangler tail        # View worker logs
```

---

**Need help? Check the troubleshooting section above or create an issue on GitHub.**

**Ready to get started? Follow the Quick Start section at the top!**
