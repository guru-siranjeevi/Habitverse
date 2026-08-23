import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

export const SettingsError = ({ message, onRetry }) => {
  return (
    <div className="p-6 rounded-3xl bg-red-50/80 dark:bg-red-500/10 border border-red-200 dark:border-red-500/25 text-center space-y-4 max-w-xl mx-auto my-6 animate-fade-in">
      <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto shadow-inner">
        <AlertCircle className="w-6 h-6" />
      </div>
      <div>
        <h3 className="text-sm font-bold text-red-900 dark:text-red-300">
          Preferences Temporarily Unavailable
        </h3>
        <p className="text-xs text-red-700 dark:text-red-400/90 mt-1 max-w-md mx-auto">
          {message || "Unable to retrieve your preferences from the server. Your current configuration is safe."}
        </p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Connection</span>
        </button>
      )}
    </div>
  );
};

export default SettingsError;
