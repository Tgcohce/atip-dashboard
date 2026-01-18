@echo off
echo ====================================
echo  Starting ATI Records System
echo ====================================
echo.

REM Check if setup was run
if not exist "node_modules" (
    echo ERROR: Please run SETUP.bat first!
    echo.
    pause
    exit /b 1
)

if not exist ".env" (
    echo ERROR: Configuration file missing!
    echo Please run SETUP.bat first.
    echo.
    pause
    exit /b 1
)

echo Starting server...
echo.
echo The application will open in your browser automatically.
echo Keep this window open while using the application.
echo.
echo To stop the application, close this window.
echo.
echo ====================================
echo.

REM Start the server and open browser
start http://localhost:3000
call npm run dev

pause
