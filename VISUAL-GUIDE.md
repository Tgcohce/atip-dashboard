# ATI Records System - Visual Workflow

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                   ATI RECORDS SYSTEM                         │
│                                                              │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐             │
│  │  Create  │ -> │ Auto-Fill│ -> │  Submit  │             │
│  │ Request  │    │   Form   │    │  Request │             │
│  └──────────┘    └──────────┘    └──────────┘             │
│                                                              │
│                        ↓                                     │
│                                                              │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐             │
│  │  Email   │ -> │  Match   │ -> │ Extract  │             │
│  │ Monitor  │    │ Request  │    │Documents │             │
│  └──────────┘    └──────────┘    └──────────┘             │
│                                                              │
│                        ↓                                     │
│                                                              │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐             │
│  │  Store   │ -> │ Publish  │ -> │  Track   │             │
│  │  Files   │    │   Data   │    │  Status  │             │
│  └──────────┘    └──────────┘    └──────────┘             │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Installation Flow

```
START
  │
  ├─> Install Node.js
  │   └─> Download from nodejs.org
  │   └─> Run installer
  │   └─> Restart computer
  │
  ├─> Extract ATI folder
  │   └─> Right-click ZIP
  │   └─> Extract All
  │   └─> Choose location
  │
  ├─> Run SETUP.bat
  │   └─> Installs dependencies
  │   └─> Sets up database
  │   └─> Creates folders
  │   └─> Takes ~5 minutes
  │
  ├─> Run START.bat
  │   └─> Opens application
  │   └─> Opens browser
  │
  └─> Complete Setup Wizard
      └─> Enter personal info
      └─> Configure email
      └─> Test connection
      └─> Done!
```

## Email Setup Flow (Gmail)

```
┌──────────────────────────────────────┐
│  Enable 2-Factor Authentication      │
│                                      │
│  myaccount.google.com/security       │
└──────────────┬───────────────────────┘
               │
               ▼
┌──────────────────────────────────────┐
│  Create App Password                 │
│                                      │
│  myaccount.google.com/apppasswords   │
└──────────────┬───────────────────────┘
               │
               ▼
┌──────────────────────────────────────┐
│  Select: Mail + Windows Computer     │
│                                      │
│  Click: Generate                     │
└──────────────┬───────────────────────┘
               │
               ▼
┌──────────────────────────────────────┐
│  Copy 16-character password          │
│                                      │
│  Example: abcd efgh ijkl mnop        │
└──────────────┬───────────────────────┘
               │
               ▼
┌──────────────────────────────────────┐
│  Paste into Setup Wizard             │
│                                      │
│  Click: Test Connection              │
└──────────────┬───────────────────────┘
               │
               ▼
            SUCCESS!
```

## Request Workflow

```
┌─────────────────┐
│ Create Request  │
│                 │
│ • Department    │
│ • Subject       │
│ • Description   │
│ • Your info     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Auto-Fill      │     ┌──────────────┐
│  Form?          ├─No─>│ Manual       │
│                 │     │ Submission   │
└────────┬────────┘     └──────────────┘
         │Yes
         ▼
┌─────────────────┐
│ Browser Opens   │
│ Form Fills      │
│ Screenshot      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Submit Form     │
│ Get Reference # │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Email Monitor   │
│ Watches Inbox   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Response Arrives│
│                 │
│ • Matched?      │
│ • Extracted?    │
│ • Saved?        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Documents       │
│ Available in    │
│ Dashboard       │
└─────────────────┘
```

## Email Matching Logic

```
Incoming Email
      │
      ▼
┌─────────────────────┐
│ Extract Reference # │
│ From:               │
│ • Subject line      │
│ • Email body        │
└──────────┬──────────┘
           │
           ├─> Found? ──> Match to Request ─> HIGH CONFIDENCE
           │
           ├─> Not Found
           │       │
           │       ▼
           │  ┌────────────────────┐
           │  │ Check Department   │
           │  │ • Sender domain    │
           │  │ • Keywords         │
           │  └─────────┬──────────┘
           │            │
           │            ├─> Strong Match ─> MEDIUM CONFIDENCE
           │            │
           │            ├─> Weak Match ───> LOW CONFIDENCE
           │            │
           │            └─> No Match ─────> UNMATCHED
           │                                 (Manual review)
           │
           └─> Extract Attachments
                      │
                      ▼
                  Save Files
                      │
                      ▼
                Update Status
```

## Folder Structure

```
ATI-Records-System/
│
├── START.bat                 ← Double-click to start
├── SETUP.bat                 ← Run once to install
│
├── data/                     ← Your data
│   ├── atip.db              ← Database
│   ├── documents/           ← Downloaded files
│   └── screenshots/         ← Form screenshots
│
├── src/                      ← Program code
│   ├── db/                  ← Database
│   ├── services/            ← Core features
│   ├── scrapers/            ← IJF scraper
│   └── config/              ← Settings
│
├── public/                   ← Web interface
│   ├── setup.html           ← Setup wizard
│   └── dashboard.html       ← Main interface
│
├── .env                      ← Your configuration
│
└── Documentation/
    ├── USER-GUIDE.md        ← Complete guide
    ├── QUICK-REFERENCE.md   ← Quick tips
    ├── TROUBLESHOOTING.md   ← Fix problems
    └── SETUP-GUIDE.md       ← Installation help
```

## Data Flow

```
                    ┌──────────────┐
                    │ Your Request │
                    └──────┬───────┘
                           │
           ┌───────────────┼───────────────┐
           │               │               │
           ▼               ▼               ▼
    ┌──────────┐    ┌──────────┐    ┌──────────┐
    │ Database │    │  Email   │    │Government│
    │  (Local) │    │ Monitor  │    │  Server  │
    └──────────┘    └──────────┘    └──────────┘
           │               │               │
           │               │               │
           │               ▼               │
           │        ┌──────────┐          │
           │        │ Receives │          │
           │        │ Response │          │
           │        └──────┬───┘          │
           │               │              │
           │               ▼              │
           │        ┌──────────┐          │
           └────────┤ Matches  │          │
                    │ Request  │          │
                    └──────┬───┘          │
                           │              │
                           ▼              │
                    ┌──────────┐          │
                    │ Extracts │          │
                    │Documents │          │
                    └──────┬───┘          │
                           │              │
                           ▼              │
                    ┌──────────┐          │
                    │  Stores  │──────────┘
                    │  Locally │
                    └──────────┘
```

## Status Flow

```
Request Status Journey:

DRAFT
  │ (Create request)
  ▼
SUBMITTED
  │ (Email: "We received your request")
  ▼
ACKNOWLEDGED
  │ (Email: "Your request is being processed")
  ▼
IN_PROGRESS
  │ (Email: "Documents attached" or "Here are the records")
  ▼
COMPLETED

                OR

  │ (Email: "Request denied" or "No records found")
  ▼
REJECTED
```

## Backup Strategy

```
┌──────────────────────────────────────┐
│  What to Back Up                     │
│                                      │
│  ✓ data/ folder                     │
│    • atip.db (database)             │
│    • documents/ (files)             │
│    • screenshots/                   │
│                                      │
│  ✓ .env file                        │
│    (your email config)              │
│                                      │
└──────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  How to Back Up                      │
│                                      │
│  1. Stop application                 │
│  2. Copy data folder                 │
│  3. Copy .env file                   │
│  4. Save to:                         │
│     • USB drive                      │
│     • Cloud storage                  │
│     • External drive                 │
│                                      │
└──────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  How to Restore                      │
│                                      │
│  1. Stop application                 │
│  2. Copy backed-up data folder       │
│  3. Paste into ATI folder            │
│  4. Replace when asked               │
│  5. Start application                │
│                                      │
└──────────────────────────────────────┘
```

## Decision Tree: Form Auto-Fill

```
Want to submit request?
         │
         ▼
Is department in supported list?
         │
    ┌────┴────┐
    │         │
   YES       NO
    │         │
    │         └─> Can you find the department's
    │             ATI form URL?
    │                 │
    │            ┌────┴────┐
    │            │         │
    │           YES       NO
    │            │         │
    │            │         └─> Submit manually
    │            │             on their website
    │            │
    │            └─> Enter Form URL in request
    │                Try "Discovery Mode"
    │                May or may not work
    │
    └─> Use Fill Form button
        Works automatically!
```

## Troubleshooting Decision Tree

```
Problem?
    │
    ▼
Did you restart after
installing Node.js?
    │
┌───┴───┐
│       │
NO     YES
│       │
│       ▼
│   Is the black window
│   showing errors?
│       │
│   ┌───┴───┐
│   │       │
│  YES     NO
│   │       │
│   │       └─> Try:
│   │           • Refresh browser
│   │           • Restart app
│   │           • Check firewall
│   │
│   └─> Read error message
│       Check TROUBLESHOOTING.md
│       for that specific error
│
└─> RESTART COMPUTER
    Run SETUP.bat again
```

---

**This visual guide helps you understand how the system works!**

For detailed instructions, see **USER-GUIDE.md**
