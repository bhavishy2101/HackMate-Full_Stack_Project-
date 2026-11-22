@echo off
echo ========================================================
echo Starting HackMate Live Dev Server...
echo ========================================================
echo.
cd /d "%~dp0client"
npm run dev
pause
