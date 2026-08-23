import React from "react";
import { ShieldCheck, Calendar, Sparkles } from "lucide-react";
import { ProfileAvatar } from "./ProfileAvatar";
import { ProfileStats } from "./ProfileStats";

export const ProfileHeader = ({
  user = {},
  stats = {},
  onAvatarUpload,
  onAvatarDelete,
  uploadingAvatar = false,
}) => {
  const memberSinceFormatted = user?.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "Active Member";

  return (
    <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl bg-white dark:bg-slate-900/90 transition-colors">
      {/* Top Banner Row */}
      <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-6 sm:space-y-0 sm:space-x-6 pb-6 border-b border-slate-200 dark:border-slate-800/80">
        {/* Profile Avatar Interactive Component */}
        <ProfileAvatar
          avatar={user?.avatar || user?.avatar_url}
          name={user?.name || "Habit Master"}
          onUpload={onAvatarUpload}
          onDelete={onAvatarDelete}
          uploading={uploadingAvatar}
        />

        {/* User Info Column */}
        <div className="flex-1 text-center sm:text-left space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight truncate">
              {user?.name || "HabitVerse Explorer"}
            </h2>
            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20 text-[10px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3 h-3" />
              <span>Verified Member</span>
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium truncate">
            {user?.email || "user@habitverse.app"}
          </p>

          {user?.bio && (
            <p className="text-xs text-slate-600 dark:text-slate-300 italic pt-1 max-w-lg leading-relaxed">
              "{user.bio}"
            </p>
          )}

          <div className="flex items-center justify-center sm:justify-start space-x-4 pt-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>Joined {memberSinceFormatted}</span>
            </span>
            <span className="inline-flex items-center space-x-1 text-indigo-600 dark:text-indigo-400 font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Level {stats?.level || user?.level || 1}</span>
            </span>
          </div>
        </div>
      </div>

      {/* 3 Profile Statistics Grid */}
      <ProfileStats stats={stats} />
    </div>
  );
};
