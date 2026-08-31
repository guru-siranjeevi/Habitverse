import os
import uuid
from flask import Blueprint, request, current_app, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename

from models import db, User, UserSettings, Habit, HabitRecord, Achievement, Goal
from services.streak_service import StreakService
from utils.helpers import success_response, error_response
from utils.validators import validate_email, validate_password

profile_bp = Blueprint("profile", __name__, url_prefix="/api")

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB

def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS

def valid_image_content(file):
    """Confirm the uploaded bytes match one of the supported image formats."""
    header = file.stream.read(12)
    file.stream.seek(0)
    return (
        header.startswith(b"\xff\xd8\xff")
        or header.startswith(b"\x89PNG\r\n\x1a\n")
        or (header[:4] == b"RIFF" and header[8:12] == b"WEBP")
    )

@profile_bp.route("/profile", methods=["GET"])
@jwt_required()
def get_profile():
    """Return current logged-in user profile with core stats."""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return error_response("User not found", status_code=404)

    total_habits = Habit.query.filter_by(user_id=user_id).count()
    active_habits = Habit.query.filter_by(user_id=user_id, status="active").count()
    
    habit_ids = [h.id for h in Habit.query.filter_by(user_id=user_id).all()]
    total_completions = HabitRecord.query.filter(
        HabitRecord.habit_id.in_(habit_ids),
        HabitRecord.completed == True
    ).count() if habit_ids else 0

    total_achievements = Achievement.query.filter_by(user_id=user_id).count()
    streak_data = StreakService.calculate_user_streaks(user_id)

    return success_response(
        data={
            "user": user.to_dict(),
            "stats": {
                "total_habits": total_habits,
                "active_habits": active_habits,
                "total_completions": total_completions,
                "earned_badges": total_achievements,
                "current_streak": streak_data.get("max_current_streak", 0),
                "longest_streak": streak_data.get("max_longest_streak", 0),
            }
        },
        message="Profile retrieved successfully",
    )

@profile_bp.route("/profile", methods=["PUT"])
@jwt_required()
def update_profile():
    """Update profile details (name, email, bio, optional avatar url)."""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return error_response("User not found", status_code=404)

    data = request.get_json() or {}
    
    if "name" in data:
        name = str(data["name"]).strip()
        if not name:
            return error_response("Full name cannot be empty", status_code=400)
        user.name = name

    if "email" in data:
        email = str(data["email"]).strip().lower()
        if not validate_email(email):
            return error_response("Please enter a valid email address", status_code=400)
        existing = User.query.filter(User.email == email, User.id != user_id).first()
        if existing:
            return error_response("Email address is already in use", status_code=409)
        user.email = email

    if "bio" in data:
        user.bio = str(data["bio"]).strip() if data["bio"] else ""

    if "avatar" in data:
        avatar_val = str(data["avatar"]).strip() if data["avatar"] else None
        user.avatar = avatar_val

    try:
        db.session.commit()
        return success_response(
            data=user.to_dict(),
            message="Profile updated successfully"
        )
    except Exception as e:
        db.session.rollback()
        return error_response("Unable to update profile. Please try again.", status_code=500)

@profile_bp.route("/profile/avatar", methods=["POST", "PUT"])
@jwt_required()
def upload_avatar():
    """Upload and change profile avatar image safely."""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return error_response("User not found", status_code=404)

    # Check for file in request
    file = None
    for field_name in ["avatar", "image", "file", "photo"]:
        if field_name in request.files:
            file = request.files[field_name]
            break

    if not file or file.filename == "":
        return error_response("No image file selected. Please choose a JPG, PNG, or WEBP image under 5 MB.", status_code=400)

    if not allowed_file(file.filename):
        return error_response("Please upload JPG, PNG, or WEBP image under 5 MB.", status_code=400)

    # Verify file size (max 5MB)
    file.seek(0, os.SEEK_END)
    file_length = file.tell()
    file.seek(0)
    if file_length > MAX_FILE_SIZE:
        return error_response("Image file size exceeds the 5 MB limit.", status_code=400)
    if not valid_image_content(file):
        return error_response("The uploaded file is not a valid JPG, PNG, or WEBP image.", status_code=400)

    # Generate secure unique filename with timestamp & uuid to prevent collisions & caching issues
    import time
    ext = file.filename.rsplit(".", 1)[1].lower()
    unique_name = f"user_{user_id}_{int(time.time())}_{uuid.uuid4().hex[:8]}.{ext}"
    safe_name = secure_filename(unique_name)

    upload_folder = current_app.config.get(
        "UPLOAD_FOLDER",
        os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
    )
    avatar_upload_dir = os.path.join(upload_folder, "avatars")
    os.makedirs(avatar_upload_dir, exist_ok=True)

    target_path = os.path.join(avatar_upload_dir, safe_name)

    try:
        # Save new image file
        file.save(target_path)

        # Safely remove previous local avatar if it exists
        old_avatar = user.avatar_url or user.avatar
        if old_avatar and (old_avatar.startswith("/uploads/avatars/") or old_avatar.startswith("/uploads/profile/")):
            old_filename = os.path.basename(old_avatar)
            for sub_dir in ["avatars", "profile"]:
                old_filepath = os.path.join(upload_folder, sub_dir, old_filename)
                if os.path.exists(old_filepath) and os.path.isfile(old_filepath):
                    try:
                        os.remove(old_filepath)
                    except OSError:
                        pass

        # Update database with clean relative path on both columns
        new_avatar_path = f"/uploads/avatars/{safe_name}"
        user.avatar = new_avatar_path
        user.avatar_url = new_avatar_path
        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Profile photo updated successfully",
            "avatar_url": new_avatar_path,
            "data": {
                "user": user.to_dict(),
                "avatar_url": new_avatar_path
            }
        }), 200
    except Exception as e:
        db.session.rollback()
        # Clean up target file if save failed
        if os.path.exists(target_path):
            try:
                os.remove(target_path)
            except OSError:
                pass
        return error_response("Unable to save uploaded image. Please try again.", status_code=500)

@profile_bp.route("/profile/avatar", methods=["DELETE"])
@jwt_required()
def delete_avatar():
    """Remove profile image and restore default avatar."""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return error_response("User not found", status_code=404)

    try:
        old_avatar = user.avatar_url or user.avatar
        if old_avatar and (old_avatar.startswith("/uploads/avatars/") or old_avatar.startswith("/uploads/profile/")):
            upload_folder = current_app.config.get(
                "UPLOAD_FOLDER",
                os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
            )
            old_filename = os.path.basename(old_avatar)
            for sub_dir in ["avatars", "profile"]:
                old_filepath = os.path.join(upload_folder, sub_dir, old_filename)
                if os.path.exists(old_filepath) and os.path.isfile(old_filepath):
                    try:
                        os.remove(old_filepath)
                    except OSError:
                        pass

        user.avatar = None
        user.avatar_url = None
        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Profile photo removed successfully",
            "avatar_url": None,
            "data": {
                "user": user.to_dict(),
                "avatar_url": None
            }
        }), 200
    except Exception as e:
        db.session.rollback()
        return error_response("Unable to remove profile image", status_code=500)

@profile_bp.route("/profile/password", methods=["PUT"])
@jwt_required()
def change_password():
    """Change password securely with verification."""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return error_response("User not found", status_code=404)

    data = request.get_json() or {}
    current_password = data.get("current_password", "").strip()
    new_password = data.get("new_password", "").strip()
    confirm_password = data.get("confirm_password", "").strip()

    if not current_password:
        return error_response("Current password is required", status_code=400)

    if not user.check_password(current_password):
        return error_response("Current password is incorrect", status_code=400)

    if not new_password:
        return error_response("New password cannot be empty", status_code=400)

    if new_password != confirm_password:
        return error_response("New password and confirm password do not match", status_code=400)

    if len(new_password) < 6:
        return error_response("New password must be at least 6 characters long", status_code=400)

    try:
        user.set_password(new_password)
        db.session.commit()
        return success_response(message="Password changed successfully")
    except Exception as e:
        db.session.rollback()
        return error_response("Unable to change password. Please try again.", status_code=500)

@profile_bp.route("/profile/statistics", methods=["GET"])
@jwt_required()
def get_profile_statistics():
    """Return calculated profile and lifetime statistics calculated directly from DB."""
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return error_response("User not found", status_code=404)

    try:
        habits = Habit.query.filter_by(user_id=user_id).all()
        habits_tracked = len(habits)
        habit_ids = [h.id for h in habits]

        total_check_ins = 0
        if habit_ids:
            total_check_ins = HabitRecord.query.filter(
                HabitRecord.habit_id.in_(habit_ids),
                HabitRecord.completed == True
            ).count()

        trophies_earned = Achievement.query.filter_by(user_id=user_id).count()
        completed_goals = Goal.query.filter_by(user_id=user_id, status="completed").count()
        streak_data = StreakService.calculate_user_streaks(user_id)

        current_streak = streak_data.get("max_current_streak", 0)
        longest_streak = streak_data.get("max_longest_streak", 0)

        # Dynamic XP & Level calculation
        # 20 XP per check-in + 50 XP per achievement + 100 XP per completed goal + 10 XP per max streak day
        total_xp = (total_check_ins * 20) + (trophies_earned * 50) + (completed_goals * 100) + (longest_streak * 10)
        level = max(1, 1 + (total_xp // 200))
        xp_in_current_level = total_xp % 200
        xp_to_next_level = 200 - xp_in_current_level
        next_level_xp = 200

        # Persist level & XP on user record if changed
        if user.total_xp != total_xp or user.level != level:
            user.total_xp = total_xp
            user.level = level
            db.session.commit()

        return success_response(
            data={
                "habitsTracked": habits_tracked,
                "totalCheckIns": total_check_ins,
                "trophiesEarned": trophies_earned,
                "currentStreak": current_streak,
                "longestStreak": longest_streak,
                "level": level,
                "totalXP": total_xp,
                "xpInCurrentLevel": xp_in_current_level,
                "xpToNextLevel": xp_to_next_level,
                "nextLevelXP": next_level_xp,
                "completedGoals": completed_goals,
                "memberSince": user.created_at.isoformat() if user.created_at else None,
            },
            message="Profile statistics retrieved successfully"
        )
    except Exception as e:
        return error_response("Unable to calculate profile statistics", status_code=500)

@profile_bp.route("/settings", methods=["GET"])
@jwt_required()
def get_settings():
    """Retrieve user settings."""
    user_id = int(get_jwt_identity())
    settings = UserSettings.query.filter_by(user_id=user_id).first()
    if not settings:
        settings = UserSettings(user_id=user_id)
        db.session.add(settings)
        db.session.commit()

    settings_dict = settings.to_dict()
    return jsonify({
        "success": True,
        "message": "Settings retrieved successfully",
        "settings": settings_dict,
        "data": settings_dict
    }), 200

@profile_bp.route("/settings", methods=["PUT"])
@jwt_required()
def update_settings():
    """Update user preferences."""
    user_id = int(get_jwt_identity())
    settings = UserSettings.query.filter_by(user_id=user_id).first()
    if not settings:
        settings = UserSettings(user_id=user_id)
        db.session.add(settings)

    data = request.get_json() or {}

    # Validate and update theme
    if "theme" in data:
        theme_val = str(data["theme"]).strip().lower()
        if theme_val not in ["dark", "light", "system"]:
            return error_response("Invalid theme. Allowed values: 'dark', 'light'", status_code=400)
        settings.theme = theme_val

    # Validate and update notifications
    if "in_app_notifications" in data:
        settings.notification_enabled = bool(data["in_app_notifications"])
    elif "notification_enabled" in data:
        settings.notification_enabled = bool(data["notification_enabled"])

    # Validate and update daily habit reminders
    if "daily_habit_reminders" in data:
        settings.reminder_enabled = bool(data["daily_habit_reminders"])
    elif "reminder_enabled" in data:
        settings.reminder_enabled = bool(data["reminder_enabled"])

    # Validate and update time format
    if "time_format" in data:
        tf_val = str(data["time_format"]).strip().lower()
        if tf_val not in ["12h", "24h", "12-hour", "24-hour"]:
            return error_response("Invalid time format. Allowed values: '12h', '24h', '12-hour', '24-hour'", status_code=400)
        settings.time_format = "12h" if tf_val in ["12h", "12-hour"] else "24h"

    # Validate and update date format
    if "date_format" in data:
        df_val = str(data["date_format"]).strip()
        allowed_date_formats = ["YYYY-MM-DD", "DD-MM-YYYY", "MM-DD-YYYY", "DD/MM/YYYY", "MM/DD/YYYY"]
        if df_val and df_val not in allowed_date_formats:
            return error_response(f"Invalid date format. Allowed values: {', '.join(allowed_date_formats)}", status_code=400)
        if df_val:
            settings.date_format = df_val

    db.session.commit()
    settings_dict = settings.to_dict()
    return jsonify({
        "success": True,
        "message": "Settings updated successfully",
        "settings": settings_dict,
        "data": settings_dict
    }), 200
