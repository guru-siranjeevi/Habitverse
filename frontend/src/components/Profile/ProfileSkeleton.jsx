import React from "react";

export const ProfileSkeleton = () => {
  return (
    <div className="space-y-8 animate-pulse max-w-4xl">
      {/* Title Skeleton */}
      <div className="space-y-2">
        <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="h-4 w-72 bg-slate-200 dark:bg-slate-800/60 rounded-lg" />
      </div>

      {/* Header Card Skeleton */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="w-24 h-24 rounded-3xl bg-slate-200 dark:bg-slate-800" />
          <div className="space-y-2.5 text-center sm:text-left flex-1">
            <div className="h-6 w-40 bg-slate-200 dark:bg-slate-800 rounded-lg mx-auto sm:mx-0" />
            <div className="h-4 w-56 bg-slate-200 dark:bg-slate-800/60 rounded-lg mx-auto sm:mx-0" />
            <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800/40 rounded-md mx-auto sm:mx-0" />
          </div>
        </div>

        {/* 3 Stats Grid Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="h-20 bg-slate-100 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800" />
          <div className="h-20 bg-slate-100 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800" />
          <div className="h-20 bg-slate-100 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800" />
        </div>
      </div>

      {/* Forms Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 h-80" />
        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 h-80" />
      </div>
    </div>
  );
};
