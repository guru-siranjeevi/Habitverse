# HabitVerse

HabitVerse is a full-stack daily habit tracker with habit planning, progress analytics, streaks, goals, achievements, profile management, notifications, and persistent user settings.

## Features

- Registration and JWT authentication
- Dashboard and habit CRUD
- Daily tracking, streaks, and records
- Calendar history
- Progress and analytics visualizations
- Goals, achievements, badges, and XP
- Behavioral insights
- Profile editing and avatar uploads
- Settings, theme persistence, localization, and notifications

## Technology Stack

- Frontend: React 18, Vite 5, JavaScript, Tailwind CSS, Recharts, Lucide React
- Backend: Python 3.10+, Flask 3.0.3, Flask-SQLAlchemy 3.1.1
- API: Flask REST API with JWT authentication and Flask-CORS
- Database: MySQL 8+ through PyMySQL

## Prerequisites

Install these before setup:

- Git
- Node.js 18 or newer and npm
- Python 3.10 or newer
- MySQL 8 or newer

## Installation

Clone the repository and enter its directory:

```powershell
git clone <repository-url>
cd habit-tracker
```

Run `SETUP_HABITVERSE.bat` from the project root. It creates `backend\\.venv`, installs the locked Python and npm dependencies, and creates local environment files from the safe examples without overwriting an existing `.env`.

To set up manually:

```powershell
cd backend
python -m venv .venv
.venv\\Scripts\\activate
python -m pip install -r requirements.txt

cd ..\\frontend
npm install
```

## Database Setup

1. Start MySQL and open MySQL Workbench or the MySQL command line.
2. Run the complete [database/schema.sql](database/schema.sql) script. It creates the `habitverse` database and all tables with `IF NOT EXISTS`; it does not delete existing databases or insert personal data.
3. Copy `backend\\.env.example` to `backend\\.env` if setup did not create it.
4. Set `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER`, and `MYSQL_PASSWORD` to the local MySQL account values. Set local `SECRET_KEY` and `JWT_SECRET_KEY` values too.

The backend also supports the existing `DATABASE_URL` architecture when it uses a MySQL URL such as `mysql://user:password@localhost:3306/habitverse`. If `DATABASE_URL` is set, it takes precedence over the `MYSQL_*` settings. The backend requires MySQL configuration and does not fall back to SQLite.

## Environment Variables

Backend variables belong in `backend\\.env`; frontend variables belong in `frontend\\.env`.

```text
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_DATABASE=habitverse
MYSQL_USER=your_mysql_username
MYSQL_PASSWORD=your_mysql_password
SECRET_KEY=replace-with-a-local-secret
JWT_SECRET_KEY=replace-with-a-different-local-secret
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

The frontend API default is `http://localhost:5000/api`. To override it, set `VITE_API_URL` in `frontend\\.env`. Never commit `backend\\.env`, `frontend\\.env`, passwords, or secret values.

## Running the Project

The easiest Windows option is:

```text
START_HABITVERSE.bat
```

It opens separate backend and frontend terminals and keeps them open. The URLs are:

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Health check: http://localhost:5000/api/health

Manual startup uses two terminals:

```powershell
cd backend
.venv\\Scripts\\python.exe app.py
```

```powershell
cd frontend
npm run dev
```

The health endpoint should return HTTP 200 with a healthy status.

## Troubleshooting

- `npm install` errors: use Node.js 18 or newer, remove only an incomplete `frontend\\node_modules` directory, and run `npm install` again from `frontend`.
- Python dependency errors: activate `backend\\.venv` and run `python -m pip install -r requirements.txt`.
- MySQL connection errors: confirm MySQL is running, verify the credentials in `backend\\.env`, and check that port 3306 is available.
- Database not found: run `database\\schema.sql` and confirm `MYSQL_DATABASE=habitverse`.
- Missing `.env`: copy the relevant `.env.example` file; do not copy secrets from another computer.
- Port 5173 in use: stop the other Vite process or change the Vite port and update `CORS_ORIGINS`.
- Port 5000 in use: stop the other Flask process or set `PORT` to another port and update `VITE_API_URL` and `CORS_ORIGINS`.
- CORS errors: make sure the browser URL is listed in `CORS_ORIGINS` and restart Flask after changing `.env`.
- Backend not running: start `backend\\app.py` first and check `http://localhost:5000/api/health`.

## Verification

```powershell
cd frontend
npm run build

cd ..\\backend
python -m unittest discover tests
```

The repository includes automated backend tests. Full MySQL behavior, login, avatar uploads, theme persistence, and every interactive module require a configured MySQL instance and browser session on the new computer.
