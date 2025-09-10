@echo off
echo Starting CodePlatform Application...
echo.

echo Step 1: Installing dependencies...
call npm run install-all

echo.
echo Step 2: Starting the application...
echo Backend will run on: http://localhost:5000
echo Frontend will run on: http://localhost:3000
echo.

call npm run dev

pause
