import React, { useState, useEffect, useCallback } from "react";
import { Check, Save, AlertCircle, Sparkles, Undo } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { settingsService } from "../services/settingsService";
import { ThemeSettings } from "../components/Settings/ThemeSettings";
import { NotificationSettings } from "../components/Settings/NotificationSettings";
import { LocalizationSettings } from "../components/Settings/LocalizationSettings";
import { SettingsSkeleton } from "../components/Settings/SettingsSkeleton";
import { SettingsError } from "../components/Settings/SettingsError";

export const Settings = () => {
  const { settings: globalSettings, updateUserSettings, setPreviewTheme } = useAuth();

  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saveError, setSaveError] = useState("");

  // Persistent vs working copy states
  const [savedSettings, setSavedSettings] = useState({
    theme: globalSettings?.theme || "dark",
    notification_enabled: globalSettings?.notification_enabled ?? true,
    reminder_enabled: globalSettings?.reminder_enabled ?? true,
    time_format: globalSettings?.time_format || "12h",
    date_format: globalSettings?.date_format || "YYYY-MM-DD",
  });

  const [currentSettings, setCurrentSettings] = useState({
    theme: globalSettings?.theme || "dark",
    notification_enabled: globalSettings?.notification_enabled ?? true,
    reminder_enabled: globalSettings?.reminder_enabled ?? true,
    time_format: globalSettings?.time_format || "12h",
    date_format: globalSettings?.date_format || "YYYY-MM-DD",
  });

  // Fetch real settings from MySQL/backend API on mount
  const loadSettings = useCallback(async () => {
    try {
      setLoading(true);
      setFetchError(null);
      const res = await settingsService.getSettings();
      if (res.data?.success) {
        const loaded = res.data.settings || res.data.data;
        const normalized = {
          theme: loaded.theme || "dark",
          notification_enabled: loaded.in_app_notifications ?? loaded.notification_enabled ?? true,
          reminder_enabled: loaded.daily_habit_reminders ?? loaded.reminder_enabled ?? true,
          time_format: loaded.time_format || "12h",
          date_format: loaded.date_format || "YYYY-MM-DD",
        };
        setSavedSettings(normalized);
        setCurrentSettings(normalized);
      }
    } catch (err) {
      console.warn("Unable to fetch settings from API, using cached state:", err);
      if (globalSettings) {
        const cached = {
          theme: globalSettings.theme || "dark",
          notification_enabled: globalSettings.notification_enabled ?? true,
          reminder_enabled: globalSettings.reminder_enabled ?? true,
          time_format: globalSettings.time_format || "12h",
          date_format: globalSettings.date_format || "YYYY-MM-DD",
        };
        setSavedSettings(cached);
        setCurrentSettings(cached);
      } else {
        setFetchError("Unable to connect to settings service.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  // Handle immediate live theme preview
  const handleThemeChange = (newTheme) => {
    setCurrentSettings((prev) => ({ ...prev, theme: newTheme }));
    if (setPreviewTheme) {
      setPreviewTheme(newTheme);
    }
  };

  // Check for unsaved changes
  const hasUnsavedChanges =
    currentSettings.theme !== savedSettings.theme ||
    currentSettings.notification_enabled !== savedSettings.notification_enabled ||
    currentSettings.reminder_enabled !== savedSettings.reminder_enabled ||
    currentSettings.time_format !== savedSettings.time_format ||
    currentSettings.date_format !== savedSettings.date_format;

  // Handle Save
  const handleSave = async () => {
    try {
      setSaving(true);
      setSavedSuccess(false);
      setSaveError("");

      const payload = {
        theme: currentSettings.theme,
        notification_enabled: currentSettings.notification_enabled,
        in_app_notifications: currentSettings.notification_enabled,
        reminder_enabled: currentSettings.reminder_enabled,
        daily_habit_reminders: currentSettings.reminder_enabled,
        time_format: currentSettings.time_format,
        date_format: currentSettings.date_format,
      };

      const res = await updateUserSettings(payload);
      if (res.success) {
        setSavedSettings({ ...currentSettings });
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3500);
      } else {
        setSaveError(res.message || "Unable to save settings. Please try again.");
      }
    } catch (err) {
      console.error("Failed to save settings:", err);
      setSaveError(err.response?.data?.message || "Unable to save settings. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Handle Reset to Saved
  const handleReset = () => {
    setCurrentSettings({ ...savedSettings });
    if (setPreviewTheme) {
      setPreviewTheme(savedSettings.theme);
    }
    setSaveError("");
  };

  if (loading && !savedSettings) {
    return <SettingsSkeleton />;
  }

  return (
    <div className="space-y-8 animate-fade-in max-w-3xl pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Application Preferences
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
            Customize UI theme, notification reminders, and display formats
          </p>
        </div>

        {hasUnsavedChanges && (
          <div className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold animate-pulse self-start sm:self-auto">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span>Unsaved Changes</span>
          </div>
        )}
      </div>

      {/* Network / Connection Error Banner */}
      {fetchError && (
        <SettingsError message={fetchError} onRetry={loadSettings} />
      )}

      {/* Success Notification */}
      {savedSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center justify-between animate-fade-in shadow-xs">
          <div className="flex items-center space-x-2.5">
            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Preferences saved successfully and persisted to database!</span>
          </div>
        </div>
      )}

      {/* Save Error Notification */}
      {saveError && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/25 text-xs text-red-700 dark:text-red-400 flex items-center space-x-2.5 animate-fade-in">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {/* 1. Interface Theme Card */}
      <ThemeSettings
        theme={currentSettings.theme}
        onChange={handleThemeChange}
      />

      {/* 2. Notifications & Reminders Card */}
      <NotificationSettings
        notificationEnabled={currentSettings.notification_enabled}
        reminderEnabled={currentSettings.reminder_enabled}
        onChangeNotifications={(val) =>
          setCurrentSettings((prev) => ({ ...prev, notification_enabled: val }))
        }
        onChangeReminders={(val) =>
          setCurrentSettings((prev) => ({ ...prev, reminder_enabled: val }))
        }
      />

      {/* 3. Formatting & Localization Card */}
      <LocalizationSettings
        timeFormat={currentSettings.time_format}
        dateFormat={currentSettings.date_format}
        onChangeTimeFormat={(val) =>
          setCurrentSettings((prev) => ({ ...prev, time_format: val }))
        }
        onChangeDateFormat={(val) =>
          setCurrentSettings((prev) => ({ ...prev, date_format: val }))
        }
      />

      {/* 4. Action Buttons */}
      <div className="flex items-center justify-end space-x-3 pt-2">
        {hasUnsavedChanges && (
          <button
            type="button"
            disabled={saving}
            onClick={handleReset}
            className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5"
          >
            <Undo className="w-3.5 h-3.5" />
            <span>Discard</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleSave}
          disabled={saving || !hasUnsavedChanges}
          className={`px-7 py-3 rounded-2xl text-xs sm:text-sm font-bold shadow-xl transition-all flex items-center space-x-2 cursor-pointer ${
            hasUnsavedChanges
              ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-500/25 active:scale-95"
              : "bg-slate-200 dark:bg-slate-800/80 text-slate-400 dark:text-slate-500 cursor-not-allowed shadow-none"
          }`}
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "Saving Preferences..." : "Save All Settings"}</span>
        </button>
      </div>
    </div>
  );
};

export default Settings;
