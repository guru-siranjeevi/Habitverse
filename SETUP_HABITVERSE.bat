@echo off
setlocal
cd /d "%~dp0"

where python >nul 2>&1 || (
  echo Python is required. Install Python 3.10 or newer and run this again.
  pause
  exit /b 1
)
where npm >nul 2>&1 || (
  echo Node.js and npm are required. Install Node.js 18 or newer and run this again.
  pause
  exit /b 1
)
if not exist "backend\requirements.txt" (
  echo backend\requirements.txt was not found. Run this script from the project root.
  pause
  exit /b 1
)
if not exist "frontend\package.json" (
  echo frontend\package.json was not found. Run this script from the project root.
  pause
  exit /b 1
)

if not exist "backend\.venv\Scripts\python.exe" (
  echo Creating the backend virtual environment...
  python -m venv backend\.venv || exit /b 1
)
echo Installing Python dependencies...
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt || exit /b 1

if not exist "frontend\node_modules" (
  echo Installing frontend dependencies...
  pushd frontend
  call npm install
  if errorlevel 1 (popd & exit /b 1)
  popd
)

if not exist "backend\.env" (
  copy /Y "backend\.env.example" "backend\.env" >nul
  echo Created backend\.env from the example. Update its MySQL values before starting.
)
if not exist "frontend\.env" copy /Y "frontend\.env.example" "frontend\.env" >nul

echo Setup complete. Import database\schema.sql into MySQL, review backend\.env, then run START_HABITVERSE.bat.
pause