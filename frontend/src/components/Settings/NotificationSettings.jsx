import React from "react";
import { Bell, Clock } from "lucide-react";

export const NotificationSettings = ({
  notificationEnabled = true,
  reminderEnabled = true,
  onChangeNotifications,
  onChangeReminders,
}) => {
  return (
    <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-6">
      <div className="flex items-center space-x-3">
        <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
          <Bell className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Notifications & Alerts</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Control reminder notifications, achievement banners, and sound alerts
          </p>
        </div>
      </div>

      <div className="space-y-3.5">
        {/* In-App Notifications Item */}
        <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/60 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer">
          <div className="pr-4">
            <p className="text-xs font-bold text-slate-900 dark:text-white">In-App Notifications</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Receive badges, achievement popups, and streak celebration alerts
            </p>
          </div>
          <input
            type="checkbox"
            checked={Boolean(notificationEnabled)}
            onChange={(e) => onChangeNotifications(e.target.checked)}
            className="w-5 h-5 accent-blue-600 rounded cursor-pointer shrink-0"
          />
        </label>

        {/* Daily Habit Reminders Item */}
        <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/60 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer">
          <div className="pr-4">
            <p className="text-xs font-bold text-slate-900 dark:text-white">Daily Habit Reminders</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Scheduled notifications for habits configured with reminder times
            </p>
          </div>
          <input
            type="checkbox"
            checked={Boolean(reminderEnabled)}
            onChange={(e) => onChangeReminders(e.target.checked)}
            className="w-5 h-5 accent-blue-600 rounded cursor-pointer shrink-0"
          />
        </label>
      </div>
    </div>
  );
};

export default NotificationSettings;
