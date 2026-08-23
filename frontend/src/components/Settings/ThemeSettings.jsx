import React from "react";
import { Moon, Sun, CheckCircle2 } from "lucide-react";

export const ThemeSettings = ({ theme = "dark", onChange }) => {
  return (
    <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-4">
      <div className="flex items-center space-x-3">
        <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
          <Moon className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Interface Theme</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Choose between dark OLED aesthetic or crisp daylight mode
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
        {/* Dark Theme Option */}
        <button
          type="button"
          onClick={() => onChange("dark")}
          className={`p-4 rounded-2xl border flex items-center justify-between transition-all cursor-pointer text-left ${
            theme === "dark"
              ? "bg-blue-50/80 dark:bg-blue-600/15 border-blue-500 text-slate-900 dark:text-white font-bold ring-2 ring-blue-500 shadow-sm"
              : "bg-slate-50/60 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700"
          }`}
        >
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 text-blue-400 flex items-center justify-center shadow-inner">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm block font-bold text-slate-900 dark:text-white">Dark Theme</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">OLED midnight mode</span>
            </div>
          </div>
          {theme === "dark" && (
            <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
          )}
        </button>

        {/* Light Theme Option */}
        <button
          type="button"
          onClick={() => onChange("light")}
          className={`p-4 rounded-2xl border flex items-center justify-between transition-all cursor-pointer text-left ${
            theme === "light"
              ? "bg-blue-50/80 dark:bg-blue-600/15 border-blue-500 text-slate-900 dark:text-white font-bold ring-2 ring-blue-500 shadow-sm"
              : "bg-slate-50/60 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700"
          }`}
        >
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-500 flex items-center justify-center shadow-inner">
              <Sun className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm block font-bold text-slate-900 dark:text-white">Light Theme</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">Clean crisp daylight</span>
            </div>
          </div>
          {theme === "light" && (
            <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
          )}
        </button>
      </div>
    </div>
  );
};

export default ThemeSettings;
