# ATI Records System - Quick Reference Card

## Installation (One-Time)
1. Install Node.js from https://nodejs.org → Restart computer
2. Extract ATI folder to Desktop
3. Double-click **SETUP.bat** → Wait 5 minutes
4. Double-click **START.bat** → Follow setup wizard

## Daily Use
**Start:** Double-click **START.bat** (keep black window open!)
**Stop:** Close the black window

## Main Tasks

### Create Request
Requests tab → Create New Request → Fill form → Create

### Auto-Fill Form  
Requests tab → Find request → Fill Form button

### Check Emails
Emails tab → Refresh button

### Download Document
Documents tab → Find document → Download button

### Import IJF Records
IJF Records tab → Run Scraper → Wait 2-5 minutes

## Important Notes
- **Never close the black window** while using the app
- Use **app passwords** for Gmail/Yahoo (not regular password)
- Back up the **data folder** regularly
- Keep **reference numbers** from submitted requests

## Supported Email Providers
- Gmail (requires app password)
- Outlook/Hotmail (regular password)
- Yahoo (requires app password)

## Pre-Configured Departments
- Health Canada / PHAC
- RCMP
- IRCC
- CRA
- Transport Canada
- ECCC
- Federal Standard (most departments)

## Common Fixes
| Problem | Solution |
|---------|----------|
| Node.js not installed | Install from nodejs.org, restart computer |
| Email won't connect | Use app password, enable 2FA |
| Port already in use | Close all black windows, restart |
| Browser won't open | Go to localhost:3000 manually |
| Form won't auto-fill | Check Form URL, department might not be configured |

## File Locations
- Application: Your ATI folder
- Database: `data/atip.db`
- Documents: `data/documents`
- Screenshots: `data/screenshots`
- Config: `.env`

## Dashboard Stats
- **Total Requests**: ATI requests created
- **Total Emails**: Responses received
- **Total Documents**: Files downloaded
- **Unmatched Emails**: Emails without matched request

## Email Setup (Gmail)
1. Enable 2-Step Verification at: https://myaccount.google.com/security
2. Get App Password at: https://myaccount.google.com/apppasswords
3. Choose Mail → Windows Computer → Generate
4. Copy 16-character password (no spaces)
5. Use in setup wizard

## Troubleshooting

**Application won't start:**
- Restart computer
- Run SETUP.bat again
- Check if Node.js is installed: Open Command Prompt, type `node --version`

**Email not working:**
- Verify app password (not regular password)
- Check internet connection
- Try creating new app password

**Need to reset everything:**
1. Stop application
2. Delete: `node_modules`, `data`, `.env`
3. Run SETUP.bat again

## Need Help?
- USER-GUIDE.md - Complete instructions
- TROUBLESHOOTING.md - Detailed solutions
- SETUP-GUIDE.md - Installation help
- README.md - Technical documentation

## Contact
Take screenshots of errors and contact IT support

---

**Remember: Keep the black window open!**
