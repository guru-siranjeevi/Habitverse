import React from "react";

export const SettingsSkeleton = () => {
  return (
    <div className="space-y-8 animate-pulse max-w-3xl">
      {/* Header skeleton */}
      <div className="space-y-2">
        <div className="h-8 w-64 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="h-4 w-96 bg-slate-200 dark:bg-slate-800 rounded-lg" />
      </div>

      {/* Card 1: Theme */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="space-y-1.5 flex-1">
            <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-3 w-56 bg-slate-200 dark:bg-slate-800 rounded" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="h-20 bg-slate-200 dark:bg-slate-800/60 rounded-2xl" />
          <div className="h-20 bg-slate-200 dark:bg-slate-800/60 rounded-2xl" />
        </div>
      </div>

      {/* Card 2: Notifications */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="space-y-1.5 flex-1">
            <div className="h-4 w-40 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-3 w-64 bg-slate-200 dark:bg-slate-800 rounded" />
          </div>
        </div>
        <div className="space-y-3">
          <div className="h-16 bg-slate-200 dark:bg-slate-800/60 rounded-2xl" />
          <div className="h-16 bg-slate-200 dark:bg-slate-800/60 rounded-2xl" />
        </div>
      </div>

      {/* Card 3: Formats */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="space-y-1.5 flex-1">
            <div className="h-4 w-44 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-3 w-56 bg-slate-200 dark:bg-slate-800 rounded" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="h-12 bg-slate-200 dark:bg-slate-800/60 rounded-xl" />
          <div className="h-12 bg-slate-200 dark:bg-slate-800/60 rounded-xl" />
        </div>
      </div>
    </div>
  );
};

export default SettingsSkeleton;
