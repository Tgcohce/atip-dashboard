@echo off
echo ====================================
echo  ATI Records System - Easy Setup
echo ====================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed!
    echo.
    echo Please install Node.js first:
    echo 1. Go to: https://nodejs.org
    echo 2. Download and install the LTS version
    echo 3. Run this setup again
    echo.
    pause
    exit /b 1
)

echo [1/6] Node.js found! Version:
node --version
echo.

echo [2/6] Installing dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)
echo Dependencies installed successfully!
echo.

echo [3/6] Installing browser automation...
call npx playwright install chromium
if %ERRORLEVEL% NEQ 0 (
    echo WARNING: Browser install had issues, but continuing...
)
echo.

echo [4/6] Creating required folders...
if not exist "data" mkdir data
if not exist "data\documents" mkdir data\documents
if not exist "data\screenshots" mkdir data\screenshots
echo Folders created!
echo.

echo [5/6] Setting up database...
call npm run db:generate
call npm run db:migrate
echo Database ready!
echo.

echo [6/6] Creating configuration file...
if not exist ".env" (
    copy .env.example .env
    echo Configuration file created: .env
    echo IMPORTANT: You need to edit .env with your email settings!
) else (
    echo Configuration file already exists.
)
echo.

echo ====================================
echo  Setup Complete!
echo ====================================
echo.
echo NEXT STEPS:
echo.
echo 1. Edit the .env file with your email settings
echo    (Right-click .env and open with Notepad)
echo.
echo 2. Run START.bat to launch the application
echo.
echo Need help? Check SETUP-GUIDE.md
echo.
pause
