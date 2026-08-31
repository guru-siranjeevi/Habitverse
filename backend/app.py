import os
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import JWTManager

try:
    from .config import Config
    from .models import db
    from .routes import register_routes
except ImportError:
    from config import Config
    from models import db
    from routes import register_routes

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Ensure instance and uploads directories exist
    try:
        os.makedirs(os.path.join(os.path.dirname(__file__), "instance"), exist_ok=True)
        upload_base_dir = app.config.get("UPLOAD_FOLDER", os.path.join(os.path.dirname(__file__), "uploads"))
        os.makedirs(os.path.join(upload_base_dir, "avatars"), exist_ok=True)
        os.makedirs(os.path.join(upload_base_dir, "profile"), exist_ok=True)
    except OSError:
        pass

    # Initialize extensions
    db.init_app(app)
    jwt = JWTManager(app)
    CORS(
        app,
        resources={r"/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=True,
    )

    # JWT Error handlers for clean JSON responses
    @jwt.unauthorized_loader
    def unauthorized_callback(callback):
        return jsonify({
            "success": False,
            "message": "Missing or invalid authorization token",
            "error": "unauthorized"
        }), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(callback):
        return jsonify({
            "success": False,
            "message": "Signature verification failed or token is corrupted",
            "error": "invalid_token"
        }), 401

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({
            "success": False,
            "message": "Token has expired. Please log in again",
            "error": "token_expired"
        }), 401

    # Static file serving for uploaded avatars
    @app.route("/uploads/<path:filename>", methods=["GET"])
    @app.route("/api/uploads/<path:filename>", methods=["GET"])
    def serve_uploaded_file(filename):
        upload_folder = app.config.get("UPLOAD_FOLDER", os.path.join(os.path.dirname(__file__), "uploads"))
        return send_from_directory(upload_folder, filename)

    # Register all module REST API routes
    register_routes(app)

    @app.route("/api/health", methods=["GET"])
    def health_check():
        return jsonify({
            "success": True,
            "status": "healthy",
            "message": "Daily Habit Tracker REST API is online"
        }), 200

    # Global error handler
    @app.errorhandler(404)
    def not_found_handler(e):
        return jsonify({
            "success": False,
            "message": "Endpoint or resource not found",
            "error": str(e)
        }), 404

    @app.errorhandler(500)
    def internal_error_handler(e):
        return jsonify({
            "success": False,
            "message": "An internal server error occurred",
            "error": str(e)
        }), 500

    with app.app_context():
        db.create_all()
        # Safely auto-migrate missing columns for existing MySQL/SQLite databases
        try:
            from sqlalchemy import inspect, text
            inspector = inspect(db.engine)
            tables = inspector.get_table_names()
            with db.engine.begin() as conn:
                if "users" in tables:
                    user_cols = {c["name"] for c in inspector.get_columns("users")}
                    if "avatar" not in user_cols:
                        conn.execute(text("ALTER TABLE users ADD COLUMN avatar VARCHAR(500)"))
                    if "avatar_url" not in user_cols:
                        conn.execute(text("ALTER TABLE users ADD COLUMN avatar_url VARCHAR(500)"))
                        if "avatar" in user_cols:
                            conn.execute(text("UPDATE users SET avatar_url = avatar WHERE avatar_url IS NULL"))
                    if "bio" not in user_cols:
                        conn.execute(text("ALTER TABLE users ADD COLUMN bio TEXT"))
                    if "level" not in user_cols:
                        conn.execute(text("ALTER TABLE users ADD COLUMN level INTEGER DEFAULT 1"))
                    if "total_xp" not in user_cols:
                        conn.execute(text("ALTER TABLE users ADD COLUMN total_xp INTEGER DEFAULT 0"))
                    if "updated_at" not in user_cols:
                        conn.execute(text("ALTER TABLE users ADD COLUMN updated_at DATETIME"))

                if "habits" in tables:
                    habit_cols = {c["name"] for c in inspector.get_columns("habits")}
                    if "name" not in habit_cols:
                        conn.execute(text("ALTER TABLE habits ADD COLUMN name VARCHAR(150)"))
                        if "title" in habit_cols:
                            conn.execute(text("UPDATE habits SET name = title WHERE name IS NULL"))
                    if "description" not in habit_cols:
                        conn.execute(text("ALTER TABLE habits ADD COLUMN description TEXT"))
                    if "category" not in habit_cols:
                        conn.execute(text("ALTER TABLE habits ADD COLUMN category VARCHAR(50) DEFAULT 'General'"))
                    if "target" not in habit_cols:
                        conn.execute(text("ALTER TABLE habits ADD COLUMN target INTEGER DEFAULT 1"))
                    if "start_date" not in habit_cols:
                        conn.execute(text("ALTER TABLE habits ADD COLUMN start_date DATE"))
                    if "reminder_time" not in habit_cols:
                        conn.execute(text("ALTER TABLE habits ADD COLUMN reminder_time VARCHAR(10)"))
                    if "priority" not in habit_cols:
                        conn.execute(text("ALTER TABLE habits ADD COLUMN priority VARCHAR(20) DEFAULT 'Medium'"))
                    if "status" not in habit_cols:
                        conn.execute(text("ALTER TABLE habits ADD COLUMN status VARCHAR(20) DEFAULT 'active'"))
                    if "updated_at" not in habit_cols:
                        conn.execute(text("ALTER TABLE habits ADD COLUMN updated_at DATETIME"))
        except Exception as mig_err:
            print(f"[DB] Schema migration check notice: {mig_err}")

        try:
            try:
                from .seed import seed_demo_user
            except ImportError:
                from seed import seed_demo_user
            seed_enabled = os.getenv("ENABLE_DEMO_SEED", "").lower() == "true"
            is_development = os.getenv("FLASK_ENV", "development").lower() != "production"
            if is_development or seed_enabled:
                seed_demo_user(force=False)
        except Exception as seed_err:
            print(f"[SEED] Notice during auto-seed: {seed_err}")

    return app

app = create_app()

if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    print(f"[API] Habit Tracker Flask API running on http://127.0.0.1:{port}")
    debug = os.getenv("FLASK_DEBUG", "false").lower() == "true"
    app.run(host="0.0.0.0", port=port, debug=debug)
