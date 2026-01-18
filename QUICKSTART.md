# Quick Start Guide

## For Non-Technical Users

### What You Need
1. Windows computer
2. Email account (Gmail, Outlook, or Yahoo)
3. 30 minutes

### Installation Steps

1. **Install Node.js** (one-time only)
   - Go to https://nodejs.org
   - Download the LTS version (green button)
   - Run the installer
   - Restart your computer

2. **Download ATI Records System**
   - Download the ZIP file
   - Extract it to your Desktop or Documents folder

3. **Run Setup**
   - Find the folder you just extracted
   - Double-click `SETUP.bat`
   - Wait for it to finish (5 minutes)

4. **Start the Application**
   - Double-click `START.bat`
   - Your browser will open automatically
   - Follow the setup wizard

That's it! The setup wizard will guide you through the rest.

### Daily Use

**To Start:**
- Double-click `START.bat`
- Keep the black window open

**To Stop:**
- Close the black window

### Need Help?

See SETUP-GUIDE.md for detailed instructions and troubleshooting.

## For Technical Users

### Quick Setup

```bash
# Install dependencies
npm install

# Install browsers
npx playwright install chromium

# Initialize database
npm run db:generate && npm run db:migrate

# Create directories
mkdir -p data/documents data/screenshots

# Configure (or use wizard)
cp .env.example .env
# Edit .env with your settings

# Start
npm run dev
```

### Environment Variables

```env
EMAIL_HOST=imap.gmail.com
EMAIL_PORT=993
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_TLS=true
DATABASE_PATH=./data/atip.db
PORT=3000
DOCUMENTS_PATH=./data/documents
```

### API Endpoints

- `GET /` - Setup wizard or dashboard
- `GET /api/stats` - System statistics
- `GET /api/requests` - List requests
- `POST /api/requests` - Create request
- `POST /api/requests/:id/fill-form` - Auto-fill form
- `POST /api/email-monitor/start` - Start monitoring
- `POST /api/ijf/scrape` - Run IJF scraper

Full API documentation in README.md

### Architecture

```
src/
├── db/                 # Database schema and ORM
├── services/           
│   ├── email-monitor   # IMAP email monitoring
│   ├── request-matcher # Smart email-to-request matching
│   ├── document-handler# File storage and management
│   └── form-filler     # Playwright automation
├── scrapers/
│   └── ijf-scraper     # IJF database scraper
└── index.ts            # API server

public/
├── setup.html          # Setup wizard
└── dashboard.html      # Main UI
```

### Development

```bash
npm run dev           # Development server with hot reload
npm run build         # Build for production
npm run db:studio     # Open database UI
```
