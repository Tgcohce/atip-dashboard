# ATI Records System - Setup Guide for Non-Technical Users

## What This Software Does

This software helps you:
- Submit ATI (Access to Information) requests automatically
- Monitor your email for responses
- Download and organize documents automatically
- Track the status of all your requests in one place

## Before You Start

You need:
1. A Windows computer
2. An email account (Gmail recommended)
3. 30 minutes for setup

## Step-by-Step Setup

### Part 1: Install Node.js (One-Time Setup)

1. **Download Node.js**
   - Go to: https://nodejs.org
   - Click the big green button that says "LTS" (Long Term Support)
   - Wait for the download to finish

2. **Install Node.js**
   - Find the downloaded file (usually in your Downloads folder)
   - Double-click it to start the installer
   - Click "Next" through all the screens
   - Click "Install" (you may need to enter your password)
   - Wait for it to finish
   - Click "Finish"

3. **Restart your computer**
   - This ensures Node.js is properly installed

### Part 2: Run the Setup Script

1. **Find the ATI System folder**
   - This is the folder containing SETUP.bat

2. **Run the setup**
   - Double-click `SETUP.bat`
   - A black window will appear - this is normal!
   - Wait while it installs everything (3-5 minutes)
   - When it says "Setup Complete", press any key

### Part 3: Configure Your Email

#### For Gmail Users (Recommended)

1. **Enable 2-Factor Authentication**
   - Go to: https://myaccount.google.com/security
   - Find "2-Step Verification" and turn it on
   - Follow the instructions (you'll need your phone)

2. **Create an App Password**
   - Go to: https://myaccount.google.com/apppasswords
   - For "Select app", choose "Mail"
   - For "Select device", choose "Windows Computer"
   - Click "Generate"
   - **Copy the 16-character password** (you'll need this next)

3. **Edit the Configuration File**
   - Find the file named `.env` in the ATI System folder
   - Right-click it and choose "Open with" → "Notepad"
   - Find these lines and fill them in:
     ```
     EMAIL_HOST=imap.gmail.com
     EMAIL_PORT=993
     EMAIL_USER=your-email@gmail.com
     EMAIL_PASSWORD=paste-the-16-character-password-here
     EMAIL_TLS=true
     ```
   - Replace `your-email@gmail.com` with your actual Gmail address
   - Replace `paste-the-16-character-password-here` with the password you copied
   - Save the file (File → Save)
   - Close Notepad

#### For Other Email Providers

**Yahoo Mail:**
```
EMAIL_HOST=imap.mail.yahoo.com
EMAIL_PORT=993
EMAIL_USER=your-email@yahoo.com
EMAIL_PASSWORD=your-app-password
EMAIL_TLS=true
```

**Outlook/Hotmail:**
```
EMAIL_HOST=outlook.office365.com
EMAIL_PORT=993
EMAIL_USER=your-email@outlook.com
EMAIL_PASSWORD=your-password
EMAIL_TLS=true
```

### Part 4: Start Using the System

1. **Launch the Application**
   - Double-click `START.bat`
   - A black window will appear (keep it open!)
   - Your web browser will open automatically
   - You'll see the ATI Records dashboard

2. **First Time Only: Complete Setup Wizard**
   - Follow the on-screen instructions
   - Enter your name and email
   - Test your email connection
   - You're ready!

## Daily Use

### To Start the Application
- Double-click `START.bat`
- Wait for your browser to open
- The black window will stay open - don't close it!

### To Stop the Application
- Close the black window
- Or click the X button on the window

## Common Issues

### "Node.js is not installed"
- You need to install Node.js first (see Part 1 above)
- Make sure you restarted your computer after installing

### "Email connection failed"
- Check your email settings in the .env file
- Make sure you're using an App Password (not your regular password)
- Try turning off your firewall temporarily

### "Port 3000 is already in use"
- The application is already running
- Close all black windows and try again
- Or restart your computer

### Browser doesn't open automatically
- Open your browser manually
- Go to: http://localhost:3000

### Can't find the .env file
- Make sure "Show hidden files" is enabled in Windows
- Or right-click in the folder and choose "New" → "Text Document"
- Name it `.env` (including the dot at the beginning)

## Getting Help

If you're stuck:

1. **Check the error message**
   - Read what the black window says
   - It usually tells you what's wrong

2. **Common fixes:**
   - Restart your computer
   - Run SETUP.bat again
   - Make sure your internet is working

3. **Ask for help:**
   - Take a screenshot of the error
   - Note what you were trying to do
   - Contact your IT support

## Video Tutorial

Watch the setup video: [Link to be added]

## Security Notes

- Your email password is stored ONLY on your computer
- Nobody else can see it
- The app only reads emails, it doesn't send any
- Your documents are stored on your computer only

## Backing Up Your Data

Your data is stored in the `data` folder:
- `data/atip.db` - Your requests and tracking info
- `data/documents` - Downloaded documents

To back up:
1. Copy the entire `data` folder
2. Save it somewhere safe (USB drive, cloud storage, etc.)

To restore:
1. Copy your backed-up `data` folder
2. Paste it back into the ATI System folder
3. Replace the existing folder

## Uninstalling

To remove the software:
1. Delete the entire ATI System folder
2. That's it! Everything is self-contained

The software doesn't install anything else on your computer except Node.js (which you might want to keep for other programs).
