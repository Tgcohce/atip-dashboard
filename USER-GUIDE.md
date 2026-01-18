# ATI Records System - Complete User Guide

## For People with No Technical Experience

This guide will walk you through everything step-by-step with pictures and simple explanations.

---

## Table of Contents
1. [What This Does](#what-this-does)
2. [Installation](#installation)
3. [First Time Setup](#first-time-setup)
4. [Daily Use](#daily-use)
5. [Common Tasks](#common-tasks)
6. [Problems and Solutions](#problems-and-solutions)

---

## What This Does

This software helps journalists, researchers, and citizens:

1. **Submit ATI Requests** - Automatically fill out government forms
2. **Monitor Email** - Watch for responses automatically
3. **Extract Documents** - Automatically save documents from emails
4. **Track Progress** - See the status of all your requests in one place
5. **Import IJF Records** - Get documents already released by IJF

**You don't need to know anything about computers or coding to use this!**

---

## Installation

### What You Need
- Windows computer
- Internet connection
- Email account (Gmail recommended)
- 30 minutes

### Step 1: Install Node.js

1. Open your web browser
2. Go to: **https://nodejs.org**
3. You'll see a green button that says "LTS" - click it
4. Wait for the file to download
5. Find the downloaded file (usually in Downloads folder)
6. Double-click it
7. Click "Next" on every screen
8. Click "Install"
9. Wait for it to finish
10. Click "Finish"
11. **IMPORTANT: Restart your computer**

### Step 2: Get the ATI Software

1. Download the ATI Records System ZIP file
2. Find it in your Downloads folder
3. Right-click it
4. Choose "Extract All"
5. Choose where to save it (Desktop is good)
6. Click "Extract"

### Step 3: Run the Setup

1. Open the folder you just extracted
2. Find the file called **SETUP.bat**
3. Double-click it
4. A black window will appear - this is normal!
5. You'll see text scrolling - just wait
6. This takes about 5 minutes
7. When it says "Setup Complete", press any key

**If you see an error, go to the [Troubleshooting](#troubleshooting) section below.**

---

## First Time Setup

### Step 1: Start the Application

1. Find **START.bat** in the ATI folder
2. Double-click it
3. A black window will open - **DO NOT CLOSE IT**
4. Your web browser will open automatically
5. You'll see a welcome screen

### Step 2: Setup Wizard

The wizard will guide you through 6 steps:

#### Screen 1: Welcome
- Just click "Get Started"

#### Screen 2: Your Information
- Enter your full name (example: John Smith)
- Enter your email address (example: john@gmail.com)
- Click "Continue"

#### Screen 3: Email Provider
- Click on your email provider (Gmail, Outlook, or Yahoo)
- Follow the instructions that appear
- Don't worry - we'll explain each one!

**For Gmail Users:**
1. Click the link to "Google Account Security"
2. Turn on "2-Step Verification" if it's not already on
3. Go back and click the link to "App Passwords"
4. Choose "Mail" and "Windows Computer"
5. Click "Generate"
6. You'll see a 16-character password like: `abcd efgh ijkl mnop`
7. Copy this password (highlight it and press Ctrl+C)
8. Go back to the wizard and click "Continue"

**For Outlook Users:**
- Just click "Continue"
- You'll use your regular password

**For Yahoo Users:**
1. Click the link to "Yahoo Account Security"
2. Click "Generate app password"
3. Choose "Other App" and type "ATI Records"
4. Click "Generate"
5. Copy the password that appears
6. Go back to the wizard and click "Continue"

#### Screen 4: Email Configuration
- Your email address should already be filled in
- Paste your app password (press Ctrl+V)
- Click "Test Connection"

If it says "Success" - great! If not, see [Troubleshooting](#troubleshooting).

#### Screen 5: Testing
- Just wait while it tests everything
- This takes about 10 seconds

#### Screen 6: Complete!
- Click "Go to Dashboard"

---

## Daily Use

### Starting the Application

1. Find **START.bat** in the ATI folder
2. Double-click it
3. A black window opens - **keep it open**
4. Your browser opens to the dashboard

**Remember: Keep the black window open while using the application!**

### Stopping the Application

- Just close the black window
- Or click the X on the black window

### Understanding the Dashboard

When you open the application, you see:

**Top Section - Numbers:**
- Total Requests: How many ATI requests you've made
- Total Emails: How many responses received
- Total Documents: How many files downloaded
- Unmatched Emails: Emails that couldn't be matched to a request

**Tabs:**
- **Requests**: Your ATI requests
- **Emails**: Responses you've received
- **Documents**: Files that were downloaded
- **IJF Records**: Records from the IJF database

---

## Common Tasks

### Making a New ATI Request

1. Click the "Requests" tab
2. Click "Create New Request"
3. Fill in the form:
   - **Department**: Which government department (example: Health Canada)
   - **Subject**: What you're requesting (example: COVID-19 meeting minutes)
   - **Description**: More details about what you want
   - **Your Name**: Your full name
   - **Your Email**: Where they should reply
   - **Form URL**: (Optional) The department's ATI form web address
4. Click "Create Request"

### Auto-Filling a Form

1. Go to the "Requests" tab
2. Find your request in the list
3. Click "Fill Form"
4. A browser window will open
5. Watch as it fills in the form automatically!
6. Take a screenshot when it's done
7. Click Submit yourself (or let the system do it)

**Note:** Form auto-fill only works if we have that department configured. See the list of supported departments below.

### Importing Email Responses

When you receive an ATI response email, import it into the system:

1. **Open your email client** and find the ATI response
2. **View the email source:**
   - **Gmail**: Click ⋮ menu → "Show original"
   - **Outlook**: File → Properties → Internet Headers
   - **Apple Mail**: View → Message Source
3. **Copy all the text** (Ctrl+A, Ctrl+C)
4. **In the dashboard**, click the "Emails" tab
5. Click **"Import Email"**
6. **Paste** the email content (Ctrl+V)
7. Click **"Import"**

The system will:
- Automatically match the email to your request
- Extract any attached documents
- Update the request status
- Save everything to the database

**Why manual import?** This is more reliable than automatic email monitoring and works with any email provider!

### Checking for New Emails

1. Click the "Emails" tab
2. Click "Refresh"
3. See all imported emails

### Downloading a Document

1. Click the "Documents" tab
2. Find the document you want
3. Click "Download"
4. The file will download to your Downloads folder

### Running the IJF Scraper

The IJF (International Journalists Foundation) maintains a database of already-released documents.

1. Click the "IJF Records" tab
2. Click "Run Scraper"
3. Click "Yes" to confirm
4. Wait 2-5 minutes
5. The list will fill with records
6. Click any record to see details

---

## Supported Departments

These departments have pre-configured form templates:

- Health Canada / Public Health Agency
- Royal Canadian Mounted Police (RCMP)
- Immigration, Refugees and Citizenship Canada (IRCC)
- Canada Revenue Agency (CRA)
- Transport Canada
- Environment and Climate Change Canada (ECCC)
- Generic Federal Standard (works with most departments)

**Don't see your department?** You can still use the system! Just:
1. Create the request manually
2. Enter the form URL
3. The system will try to auto-detect the form fields

---

## Problems and Solutions

### "Node.js is not installed"
- Did you install Node.js from https://nodejs.org?
- Did you **restart your computer** after installing?
- Try downloading and installing Node.js again

### "Email connection failed"
- Are you using an **app password** (not your regular password)?
- Did you enable 2-Factor Authentication first?
- Try creating a new app password
- Check your internet connection

### Black window closes immediately
- Right-click START.bat
- Choose "Run as Administrator"
- If you see an error, take a screenshot and check TROUBLESHOOTING.md

### Browser doesn't open
- Open your browser manually
- Type in the address bar: `localhost:3000`
- Press Enter

### Form auto-fill doesn't work
- Make sure the department is in our list
- Check that you entered the Form URL
- The form might have changed - contact support

### Can't see emails
- Click "Start Email Monitor" in the dashboard
- Check the black window for errors
- Make sure your email settings are correct

### Documents aren't downloading
- Check the data/documents folder - they might be there
- Make sure the emails actually had attachments
- Check the black window for errors

### Everything is broken
If nothing works:
1. Stop the application (close black window)
2. Delete these folders:
   - node_modules
   - data
3. Delete the .env file
4. Run SETUP.bat again
5. Start fresh

---

## Tips and Best Practices

1. **Keep the black window open** while using the app
2. **Back up your data folder** regularly
3. **Check emails daily** for new responses
4. **Take screenshots** when submitting forms
5. **Use clear, specific subjects** for your requests
6. **Save the reference number** from submitted requests

---

## Privacy and Security

- Your email password is stored **only on your computer**
- Nobody else can see it
- The system doesn't send any information anywhere
- All your documents are stored locally
- To delete everything, just delete the ATI folder

---

## Getting Help

1. **Read the error message** in the black window
2. **Check TROUBLESHOOTING.md** for solutions
3. **Take screenshots** of any errors
4. **Contact your IT support** with:
   - What you were doing
   - What happened
   - Screenshots of errors

---

## Keyboard Shortcuts

- **Ctrl+C**: Copy
- **Ctrl+V**: Paste
- **Ctrl+Shift+Esc**: Open Task Manager
- **F5**: Refresh the page

---

## Glossary

- **ATI**: Access to Information (requesting government records)
- **ATIP**: Access to Information and Privacy
- **App Password**: A special password for apps (not your regular password)
- **Node.js**: Software that runs the application
- **Dashboard**: The main screen where you see everything
- **Black window**: The command prompt window that runs the server
- **localhost**: Your own computer (not the internet)

---

## Video Tutorials

Coming soon! Check the website for video guides.

---

## Updates

To update to a new version:
1. Download the new version
2. Copy your `data` folder from the old version
3. Paste it into the new version
4. Run SETUP.bat in the new version

---

## Advanced Users

Want to customize the system? Check out:
- **README.md** - Technical documentation
- **src/config/department-templates.ts** - Add new departments
- **.env** - Configuration settings

---

## Credits

Created for journalists and researchers to make ATI requests easier.

Built with: Node.js, TypeScript, SQLite, Playwright

---

**Remember: Keep the black window open while using the application!**

For detailed troubleshooting, see **TROUBLESHOOTING.md**
