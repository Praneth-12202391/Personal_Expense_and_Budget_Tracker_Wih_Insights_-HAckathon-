@echo off
echo ===================================================
echo   Starting Clarity Expense Tracker (Backend + Frontend)
echo ===================================================
echo.
echo Starting Backend Server on http://localhost:4000 ...
start "Clarity Backend Server (Port 4000)" cmd /k "cd /d %~dp0backend && npm run dev"

echo Starting Frontend Server on http://localhost:5173 ...
start "Clarity Frontend Server (Port 5173)" cmd /k "cd /d %~dp0expense-tracker && npm run dev"

echo.
echo ===================================================
echo   Both servers launched successfully!
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:4000
echo ===================================================
timeout /t 3
start http://localhost:5173
