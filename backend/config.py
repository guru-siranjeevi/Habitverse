import os
import secrets
from datetime import timedelta
from dotenv import load_dotenv
from urllib.parse import quote_plus

load_dotenv()

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
class Config:
    SECRET_KEY = os.getenv("SECRET_KEY") or secrets.token_hex(32)
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY") or secrets.token_hex(32)
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(days=7)
    
    # Upload Settings (Max 5MB images: JPG, JPEG, PNG, WEBP)
    UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
    MAX_CONTENT_LENGTH = 5 * 1024 * 1024
    ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}
    
    # Database Configuration: MySQL is required for the shared application.
    DATABASE_URL = os.getenv("DATABASE_URL")
    MYSQL_HOST = os.getenv("MYSQL_HOST")
    MYSQL_USER = os.getenv("MYSQL_USER")
    MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD")
    MYSQL_DATABASE = os.getenv("MYSQL_DATABASE")
    MYSQL_PORT = os.getenv("MYSQL_PORT", "3306")

    if DATABASE_URL and DATABASE_URL.startswith("mysql://"):
        SQLALCHEMY_DATABASE_URI = DATABASE_URL.replace("mysql://", "mysql+pymysql://", 1)
    elif DATABASE_URL and DATABASE_URL.startswith("mysql+pymysql://"):
        SQLALCHEMY_DATABASE_URI = DATABASE_URL
    elif MYSQL_HOST and MYSQL_USER and MYSQL_DATABASE:
        user = quote_plus(MYSQL_USER)
        password = quote_plus(MYSQL_PASSWORD or "")
        SQLALCHEMY_DATABASE_URI = f"mysql+pymysql://{user}:{password}@{MYSQL_HOST}:{MYSQL_PORT}/{MYSQL_DATABASE}"
    else:
        raise RuntimeError(
            "MySQL configuration is required. Set MYSQL_HOST, MYSQL_USER, "
            "MYSQL_DATABASE, and MYSQL_PASSWORD in backend/.env."
        )

    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        "pool_pre_ping": True,
    }
    CORS_ORIGINS = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173",
        ).split(",")
        if origin.strip()
    ]
    CORS_HEADERS = "Content-Type"
