# Troubleshooting Guide

## Common Problems and Solutions

### Installation Issues

#### "Node.js is not installed"

**Problem:** SETUP.bat says Node.js is not found

**Solution:**
1. Download Node.js from https://nodejs.org
2. Install it (click Next through all screens)
3. **Restart your computer** (important!)
4. Run SETUP.bat again

#### "npm install failed"

**Problem:** Setup stops with errors during npm install

**Solution:**
1. Check your internet connection
2. Try running SETUP.bat again
3. If it still fails:
   - Open the folder in File Explorer
   - Type `cmd` in the address bar and press Enter
   - Type: `npm install --verbose` to see detailed errors

### Email Connection Issues

#### "Email connection failed"

**Problem:** Can't connect to email during setup

**Gmail Users:**
1. Make sure you created an **App Password** (not your regular password)
2. Go to: https://myaccount.google.com/apppasswords
3. Create a new app password
4. Copy the 16-character password (no spaces)
5. Use that in the setup wizard

**Outlook Users:**
1. Use your regular email password
2. Make sure IMAP is enabled:
   - Go to Outlook settings
   - Search for "IMAP"
   - Turn it on

**Yahoo Users:**
1. You MUST use an App Password
2. Go to: https://login.yahoo.com/account/security
3. Generate app password
4. Use that password in setup

**Firewall Issues:**
1. Your firewall might be blocking the connection
2. Temporarily disable your firewall
3. Try the setup again
4. If it works, add an exception for Node.js in your firewall

#### "Authentication failed"

**Problem:** Email and password are correct but still fails

**Solution:**
1. Double-check the email address (no typos)
2. Make sure you're using the app password, not your regular password
3. Try generating a new app password
4. Check if your email provider has 2FA enabled (it should be)

### Application Won't Start

#### "Port 3000 is already in use"

**Problem:** START.bat says port is in use

**Solution:**
1. Close all black windows
2. Open Task Manager (Ctrl+Shift+Esc)
3. Look for "Node.js" processes
4. End all Node.js processes
5. Try START.bat again

If that doesn't work:
1. Restart your computer
2. Try again

#### Browser doesn't open automatically

**Problem:** START.bat runs but browser doesn't open

**Solution:**
1. Open your browser manually
2. Go to: `http://localhost:3000`
3. You should see the dashboard

#### "Cannot find module" errors

**Problem:** Errors about missing modules

**Solution:**
1. Run SETUP.bat again
2. If that doesn't work:
   - Delete the `node_modules` folder
   - Run SETUP.bat again

### Using the Application

#### Can't create a request

**Problem:** Form validation errors or request won't save

**Solution:**
1. Make sure all required fields (*) are filled
2. Check that email address is valid format
3. Department name should not have special characters

#### Form auto-fill doesn't work

**Problem:** "Fill Form" button doesn't do anything

**Solution:**
1. Make sure you configured the form URL in the request
2. The form configuration might not exist for your department yet
3. You may need to manually configure the form selectors
4. See: src/services/form-filler.ts

#### Email monitoring not working

**Problem:** New emails aren't being detected

**Solution:**
1. Click "Start Email Monitor" in the dashboard
2. Check your email configuration in .env file
3. Make sure the email account can receive emails (test by sending one)
4. Look at the black window for error messages

#### Documents not showing up

**Problem:** Email received but no documents extracted

**Solution:**
1. Check if the email actually had attachments
2. Look in data/documents folder - files might be there but not linked
3. Check the black window for extraction errors
4. Some attachment types might not be supported

### Database Issues

#### "Database locked"

**Problem:** Operations fail with "database is locked"

**Solution:**
1. Close all instances of the application
2. Close Drizzle Studio if it's open
3. Restart the application

#### "Database corrupted"

**Problem:** Database errors on startup

**Solution:**
**WARNING: This will delete all your data**

1. Stop the application
2. Make a backup of the `data` folder
3. Delete `data/atip.db`
4. Run: `npm run db:migrate`
5. Restart the application

To restore from backup:
1. Copy your backup `data/atip.db` back
2. Restart

### Performance Issues

#### Application is slow

**Solution:**
1. Check how many documents you have (thousands can slow things down)
2. Close other programs using lots of memory
3. Restart your computer
4. Consider archiving old requests

#### Browser uses too much memory

**Solution:**
1. Close browser tabs you're not using
2. Restart your browser
3. Consider using Chrome instead of other browsers

### Windows-Specific Issues

#### Can't run .bat files

**Problem:** Double-clicking .bat files doesn't work

**Solution:**
1. Right-click the .bat file
2. Choose "Run as Administrator"
3. If that doesn't work, your antivirus might be blocking it
4. Add an exception in your antivirus

#### Can't see .env file

**Problem:** The .env file is invisible

**Solution:**
1. Open File Explorer
2. Click "View" menu
3. Check "Hidden items"
4. You should now see .env file

#### Permission errors

**Problem:** "Access denied" or permission errors

**Solution:**
1. Make sure you're not running the app from a network drive
2. Move the folder to your Desktop
3. Try running START.bat as Administrator (right-click → Run as Administrator)

### Getting More Help

#### View detailed errors

1. Look at the black window that opens with START.bat
2. Errors will be shown there in red
3. Take a screenshot of any error messages

#### Check logs

1. Errors are printed to the console (black window)
2. You can redirect output to a file:
   - Edit START.bat
   - Change last line to: `call npm run dev > logs.txt 2>&1`
   - Errors will be saved to logs.txt

#### Reset everything

**WARNING: This deletes all your data**

1. Stop the application
2. Delete these folders:
   - `node_modules`
   - `data`
3. Delete `.env` file
4. Run SETUP.bat again
5. Start fresh

### Still Stuck?

If none of these solutions work:

1. Take screenshots of:
   - The error message
   - The black window
   - What you were trying to do

2. Note down:
   - What step you're on
   - What you clicked
   - What happened

3. Check:
   - Are you using Windows?
   - Did you restart after installing Node.js?
   - Is your internet working?

4. Contact support with all the above information

## Prevention Tips

1. **Always run SETUP.bat before first use**
2. **Keep the black window open** while using the app
3. **Don't move files** while the app is running
4. **Back up your data folder** regularly
5. **Use app passwords** for email (not regular passwords)
6. **Restart your computer** if weird things happen
