from datetime import datetime
from models import db

class UserSettings(db.Model):
    __tablename__ = "user_settings"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)

    theme = db.Column(db.String(20), default="dark", nullable=False)
    notification_enabled = db.Column(db.Boolean, default=True, nullable=False)
    reminder_enabled = db.Column(db.Boolean, default=True, nullable=False)
    time_format = db.Column(db.String(20), default="12h", nullable=False)
    date_format = db.Column(db.String(30), default="YYYY-MM-DD", nullable=False)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def __init__(self, **kwargs):
        if "in_app_notifications" in kwargs and "notification_enabled" not in kwargs:
            kwargs["notification_enabled"] = kwargs["in_app_notifications"]
        if "daily_habit_reminders" in kwargs and "reminder_enabled" not in kwargs:
            kwargs["reminder_enabled"] = kwargs["daily_habit_reminders"]
        super().__init__(**kwargs)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "theme": self.theme or "dark",
            "notification_enabled": self.notification_enabled,
            "in_app_notifications": self.notification_enabled,
            "reminder_enabled": self.reminder_enabled,
            "daily_habit_reminders": self.reminder_enabled,
            "time_format": self.time_format or "12h",
            "date_format": self.date_format or "YYYY-MM-DD",
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
