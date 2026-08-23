import os
from datetime import timedelta
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
# Normalize path for SQLite on Windows (forward slashes)
db_file_path = os.path.join(BASE_DIR, "habit_tracker.db").replace("\\", "/")

class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-habit-tracker-key-2026")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev-jwt-secret-habit-tracker-key-2026")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(days=7)
    
    # Upload Settings (Max 5MB images: JPG, JPEG, PNG, WEBP)
    UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
    MAX_CONTENT_LENGTH = 5 * 1024 * 1024
    ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}
    
    # Database Configuration: MySQL / PostgreSQL / SQLite fallback
    DATABASE_URL = os.getenv("DATABASE_URL")
    MYSQL_HOST = os.getenv("MYSQL_HOST")
    MYSQL_USER = os.getenv("MYSQL_USER")
    MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD")
    MYSQL_DATABASE = os.getenv("MYSQL_DATABASE")
    MYSQL_PORT = os.getenv("MYSQL_PORT", "3306")

    if DATABASE_URL:
        if DATABASE_URL.startswith("sqlite:///"):
            sqlite_rel = DATABASE_URL.replace("sqlite:///", "")
            if not os.path.isabs(sqlite_rel):
                sqlite_abs = os.path.join(BASE_DIR, sqlite_rel).replace("\\", "/")
                os.makedirs(os.path.dirname(sqlite_abs), exist_ok=True)
                DATABASE_URL = f"sqlite:///{sqlite_abs}"
            else:
                os.makedirs(os.path.dirname(sqlite_rel), exist_ok=True)
        elif DATABASE_URL.startswith("postgres://"):
            DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+psycopg://", 1)
        elif DATABASE_URL.startswith("postgresql://") and not DATABASE_URL.startswith("postgresql+"):
            DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg://", 1)
        elif DATABASE_URL.startswith("mysql://"):
            DATABASE_URL = DATABASE_URL.replace("mysql://", "mysql+pymysql://", 1)
        SQLALCHEMY_DATABASE_URI = DATABASE_URL
    elif MYSQL_HOST and MYSQL_USER and MYSQL_DATABASE:
        pwd = f":{MYSQL_PASSWORD}" if MYSQL_PASSWORD else ""
        SQLALCHEMY_DATABASE_URI = f"mysql+pymysql://{MYSQL_USER}{pwd}@{MYSQL_HOST}:{MYSQL_PORT}/{MYSQL_DATABASE}"
    else:
        os.makedirs(os.path.dirname(db_file_path), exist_ok=True)
        SQLALCHEMY_DATABASE_URI = f"sqlite:///{db_file_path}"

    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        "pool_pre_ping": True,
    }
    
    CORS_HEADERS = "Content-Type"
