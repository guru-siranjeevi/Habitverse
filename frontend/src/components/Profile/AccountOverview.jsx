import React from "react";
import { Sparkles, Flame, Zap, Award, Trophy, TrendingUp } from "lucide-react";
import { ProgressBar } from "../ProgressBar";

export const AccountOverview = ({ stats = {} }) => {
  const level = stats?.level || 1;
  const totalXP = stats?.totalXP || 0;
  const xpInCurrentLevel = stats?.xpInCurrentLevel ?? (totalXP % 200);
  const xpToNextLevel = stats?.xpToNextLevel ?? (200 - xpInCurrentLevel);
  const nextLevelXP = stats?.nextLevelXP || 200;
  const currentStreak = stats?.currentStreak || 0;
  const longestStreak = stats?.longestStreak || 0;
  const trophiesEarned = stats?.trophiesEarned || 0;

  const levelProgressPercentage = Math.min(
    100,
    Math.round((xpInCurrentLevel / nextLevelXP) * 100)
  );

  return (
    <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl bg-white dark:bg-slate-900/90 space-y-6">
      <div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
          <TrendingUp className="w-4 h-4 text-blue-500" />
          <span>Account Mastery & XP Progression</span>
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Real-time streak benchmarks, level milestones, and experience rewards
        </p>
      </div>

      {/* Level & XP Gauge Card */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-900/20 via-indigo-900/20 to-purple-900/20 border border-blue-500/20 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 text-white font-black text-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
              {level}
            </div>
            <div>
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider block">
                Rank Level {level}
              </span>
              <span className="text-sm font-extrabold text-slate-900 dark:text-white block">
                Habit Discipline Tier
              </span>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block uppercase">
              Total XP Earned
            </span>
            <span className="text-xl font-black text-indigo-600 dark:text-indigo-400 block">
              {totalXP.toLocaleString()} XP
            </span>
          </div>
        </div>

        {/* XP Progress Bar */}
        <div className="space-y-1.5 pt-2">
          <div className="flex justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            <span>
              {xpInCurrentLevel} / {nextLevelXP} XP in Level {level}
            </span>
            <span>{xpToNextLevel} XP to Level {level + 1}</span>
          </div>
          <ProgressBar
            percentage={levelProgressPercentage}
            height={8}
            color="#3B82F6"
          />
        </div>
      </div>

      {/* 2 Streaks Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0 border border-orange-500/20">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider block">
              Active Streak
            </span>
            <div className="flex items-baseline space-x-1.5 mt-0.5">
              <span className="text-xl font-extrabold text-slate-900 dark:text-white">
                {currentStreak}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {currentStreak === 1 ? "day" : "days"}
              </span>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 border border-amber-500/20">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold tracking-wider block">
              Longest Lifetime Streak
            </span>
            <div className="flex items-baseline space-x-1.5 mt-0.5">
              <span className="text-xl font-extrabold text-slate-900 dark:text-white">
                {longestStreak}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {longestStreak === 1 ? "day" : "days"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
