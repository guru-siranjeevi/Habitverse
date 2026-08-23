import React from "react";
import { Clock, Calendar } from "lucide-react";
import { formatTime } from "../../utils/timeFormatter";
import { formatDate } from "../../utils/dateFormatter";

export const LocalizationSettings = ({
  timeFormat = "12h",
  dateFormat = "YYYY-MM-DD",
  onChangeTimeFormat,
  onChangeDateFormat,
}) => {
  const sampleDate = new Date();
  const sampleTime = "20:30";

  return (
    <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-6">
      <div className="flex items-center space-x-3">
        <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
          <Clock className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Format & Localization</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Choose preferred representations for time and date across all views
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        {/* Time Format */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Time Format
          </label>
          <div className="relative">
            <select
              value={timeFormat}
              onChange={(e) => onChangeTimeFormat(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50/80 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-800 rounded-2xl text-xs sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer"
            >
              <option value="12h">12-Hour Format (e.g. 08:30 PM)</option>
              <option value="24h">24-Hour Format (e.g. 20:30)</option>
            </select>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Preview: <span className="font-semibold text-slate-800 dark:text-slate-200">{formatTime(sampleTime, timeFormat)}</span>
          </p>
        </div>

        {/* Date Format */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Date Format
          </label>
          <div className="relative">
            <select
              value={dateFormat}
              onChange={(e) => onChangeDateFormat(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50/80 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-800 rounded-2xl text-xs sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer"
            >
              <option value="YYYY-MM-DD">YYYY-MM-DD (e.g. 2026-08-23)</option>
              <option value="DD-MM-YYYY">DD-MM-YYYY (e.g. 23-08-2026)</option>
              <option value="MM-DD-YYYY">MM-DD-YYYY (e.g. 08-23-2026)</option>
              <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 23/08/2026)</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 08/23/2026)</option>
            </select>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Preview: <span className="font-semibold text-slate-800 dark:text-slate-200">{formatDate(sampleDate, dateFormat)}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LocalizationSettings;
