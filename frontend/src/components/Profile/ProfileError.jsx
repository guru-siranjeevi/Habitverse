import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

export const ProfileError = ({ message = "Unable to load profile.", onRetry }) => {
  return (
    <div className="max-w-4xl py-12">
      <div className="glass-card rounded-3xl p-8 border border-red-200 dark:border-red-500/20 bg-red-50/50 dark:bg-red-500/5 text-center space-y-4 shadow-xl">
        <div className="w-14 h-14 rounded-2xl bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
          <AlertCircle className="w-7 h-7" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Profile Temporarily Unavailable
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
            {message} Don't worry, your other HabitVerse modules remain fully operational.
          </p>
        </div>
        {onRetry && (
          <div className="pt-2">
            <button
              onClick={onRetry}
              className="inline-flex items-center space-x-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-500/25 transition-all active:scale-95"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry Loading Profile</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
