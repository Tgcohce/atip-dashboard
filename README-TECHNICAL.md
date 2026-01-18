# ATI Records Automation System

Automated system for managing ATI/ATIP (Access to Information) records requests.

## Features

- **Automated Form Filling**: Auto-fill ATI request forms using Playwright
- **Email Monitoring**: Monitor a single inbox for responses and automatically extract documents
- **Smart Matching**: Match incoming emails to requests using reference numbers and content analysis
- **Document Management**: Automatically extract, classify, and store documents from email attachments
- **IJF Scraper**: Import records from the IJF Open by Default database
- **Web Dashboard**: Monitor requests, emails, and documents through a web interface

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Install Playwright Browsers

```bash
npx playwright install
```

### 3. Configure Environment

Copy `.env.example` to `.env` and configure:

```env
# Email Configuration
EMAIL_HOST=imap.gmail.com
EMAIL_PORT=993
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_TLS=true

# Database
DATABASE_PATH=./data/atip.db

# Server
PORT=3000

# File Storage
DOCUMENTS_PATH=./data/documents
```

**Gmail Setup:**
- Enable 2-factor authentication
- Generate an App Password: https://myaccount.google.com/apppasswords
- Use the app password in `EMAIL_PASSWORD`

### 4. Initialize Database

```bash
npm run db:generate
npm run db:migrate
```

### 5. Create Required Directories

```bash
mkdir -p data/documents data/screenshots
```

## Usage

### Start the Server

```bash
npm run dev
```

The API will be available at `http://localhost:3000`
The web dashboard will be available at `http://localhost:3000`

### Start Email Monitoring (Standalone)

```bash
npm run email:monitor
```

### Run IJF Scraper (Standalone)

```bash
npm run scraper:ijf
```

## API Endpoints

### Requests
- `GET /api/requests` - List all requests
- `POST /api/requests` - Create new request
- `GET /api/requests/:id` - Get request details
- `PUT /api/requests/:id` - Update request
- `DELETE /api/requests/:id` - Delete request
- `POST /api/requests/:id/fill-form` - Auto-fill form

### Emails
- `GET /api/emails` - List all emails
- `GET /api/emails/:id` - Get email details
- `GET /api/emails/unmatched` - Get unmatched emails
- `POST /api/emails/:id/link` - Manually link email to request
- `POST /api/email-monitor/start` - Start email monitoring
- `POST /api/email-monitor/stop` - Stop email monitoring

### Documents
- `GET /api/documents` - List all documents
- `GET /api/documents/:id` - Get document metadata
- `GET /api/documents/:id/download` - Download document
- `GET /api/documents/public` - Get public documents

### IJF Records
- `GET /api/ijf-records` - List IJF records
- `GET /api/ijf-records/:id` - Get IJF record details
- `POST /api/ijf/scrape` - Run IJF scraper
- `POST /api/ijf-records/:id/scrape-details` - Scrape details for specific record
- `POST /api/ijf-records/:id/download` - Download document from IJF

### Stats
- `GET /api/stats` - Get system statistics

## Database Schema

### Requests
- Tracks ATI requests with status, department, subject, etc.
- Status: draft, submitted, acknowledged, in_progress, completed, rejected

### Emails
- Stores incoming emails with matching confidence
- Links to requests when matched

### Documents
- Stores extracted documents with metadata
- Links to requests and emails
- Automatically classified by type

### IJF Records
- Stores records scraped from IJF database
- Can be linked to local requests

## Workflow

1. **Create Request**: Use the web UI or API to create a new ATI request
2. **Fill Form**: Use the form filler to auto-fill and submit the request
3. **Monitor Email**: Email monitor watches for responses
4. **Auto-Match**: System matches emails to requests using reference numbers
5. **Extract Documents**: Attachments are automatically extracted and stored
6. **Update Status**: Request status is automatically updated based on email content
7. **View Results**: Monitor progress through the web dashboard

## Form Configuration

To configure form auto-fill for a specific department, edit `src/services/form-filler.ts`:

```typescript
export const FORM_CONFIGS: { [department: string]: FormConfig } = {
  'department-name': {
    url: 'https://example.gov/ati-form',
    fields: {
      firstName: { selector: '#firstName', type: 'input' },
      // ... more fields
    },
    submitButton: 'button[type="submit"]',
  },
};
```

## Email Matching

The system uses multiple strategies to match emails to requests:

1. **Reference Number**: Extracts reference numbers from subject/body
2. **Department**: Matches sender domain to department
3. **Subject Keywords**: Analyzes subject line similarity
4. **Content Analysis**: Scores email content against request details

Match confidence: high, medium, low, or manual

## Development

### Database Management

```bash
# Generate migrations
npm run db:generate

# Apply migrations
npm run db:migrate

# Open database UI
npm run db:studio
```

### Build

```bash
npm run build
npm start
```

## Technologies

- **Backend**: Node.js, Hono, TypeScript
- **Database**: SQLite with Drizzle ORM
- **Email**: IMAP, mailparser
- **Automation**: Playwright
- **Scraping**: Cheerio
- **Frontend**: Vanilla HTML/CSS/JS

## License

MIT
