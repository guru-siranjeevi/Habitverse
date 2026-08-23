import React from "react";
import { CheckCircle2, Award, Flame, Target } from "lucide-react";

export const ProfileStats = ({ stats = {} }) => {
  const habitsTracked = stats?.habitsTracked ?? stats?.total_habits ?? 0;
  const totalCheckIns = stats?.totalCheckIns ?? stats?.total_completions ?? 0;
  const trophiesEarned = stats?.trophiesEarned ?? stats?.earned_badges ?? 0;

  const statItems = [
    {
      label: "Habits Tracked",
      value: habitsTracked,
      icon: Target,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
    },
    {
      label: "Total Check-Ins",
      value: totalCheckIns,
      icon: CheckCircle2,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
    },
    {
      label: "Trophies Earned",
      value: trophiesEarned,
      icon: Award,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
      {statItems.map((item, idx) => {
        const Icon = item.icon;
        return (
          <div
            key={idx}
            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-center space-x-3.5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
          >
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${item.bg} ${item.color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider block truncate">
                {item.label}
              </span>
              <span className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5 block">
                {item.value}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
