@echo off
setlocal
cd /d "%~dp0"

where python >nul 2>&1 || (
  echo Python is required. Install Python 3.10 or newer.
  pause
  exit /b 1
)
where npm >nul 2>&1 || (
  echo Node.js and npm are required. Install Node.js 18 or newer.
  pause
  exit /b 1
)
if not exist "backend\app.py" (
  echo backend\app.py was not found. Run this script from the project root.
  pause
  exit /b 1
)
if not exist "frontend\package.json" (
  echo frontend\package.json was not found. Run this script from the project root.
  pause
  exit /b 1
)
if not exist "frontend\node_modules" (
  echo Frontend dependencies are missing. Run SETUP_HABITVERSE.bat first.
  pause
  exit /b 1
)
if not exist "backend\.venv\Scripts\python.exe" (
  echo Backend virtual environment is missing. Run SETUP_HABITVERSE.bat first.
  pause
  exit /b 1
)
if not exist "backend\.env" echo Warning: backend\.env is missing; the backend will use its SQLite fallback.

start "HabitVerse Backend" /D "%~dp0backend" cmd /k "..\.venv\Scripts\python.exe app.py"
start "HabitVerse Frontend" /D "%~dp0frontend" cmd /k "npm run dev"

echo.
echo HabitVerse is starting in two new terminal windows.
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:5000
echo Health:   http://localhost:5000/api/health
echo.
pause