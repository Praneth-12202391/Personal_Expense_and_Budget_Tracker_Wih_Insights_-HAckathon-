@echo off
echo ===================================================
echo             CLARITY DATABASE VIEWER
echo ===================================================
echo.
cd /d %~dp0backend
npm run db:view
echo.
pause
