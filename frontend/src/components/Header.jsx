import React from "react";
import { Menu, Zap, User, PlusCircle, Sparkles } from "lucide-react";

const VIEW_TITLES = {
  landing: { title: "Overview", badge: "PrepFlow AI" },
  dashboard: { title: "Command Dashboard", badge: "Live Workspace" },
  "create-plan": { title: "Create Study Plan", badge: "Instant Solver" },
  timetable: { title: "Study Timetable", badge: "9-Rule Verified" },
  "my-plans": { title: "My Study Plans", badge: "Saved Plans" },
  progress: { title: "Progress Tracker", badge: "Focus & Radar" },
  about: { title: "About Project", badge: "Architecture" },
};

export default function Header({ onMenuClick, currentView = "dashboard", onNavigate }) {
  const meta = VIEW_TITLES[currentView] || { title: "PrepFlow AI", badge: "Workspace" };

  return (
    <header className="shrink-0 h-16 sm:h-[72px] min-h-[64px] sm:min-h-[72px] border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl sticky top-0 z-30 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 transition-colors">
      {/* Left: Mobile Menu + Dynamic Page Title & Badge */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 -ml-1 rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          aria-label="Open navigation menu"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight truncate">
            {meta.title}
          </h2>
          <span className="hidden sm:inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800 whitespace-nowrap">
            <Sparkles className="w-3 h-3" />
            {meta.badge}
          </span>
        </div>
      </div>

      {/* Right: Engine Status, Quick Create CTA & Workspace Pill */}
      <div className="flex items-center gap-2.5 sm:gap-3 flex-shrink-0">
        {/* Engine status pill */}
        <div className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 whitespace-nowrap shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <Zap className="w-3.5 h-3.5" />
          <span className="sm:hidden">&lt;0.1s</span>
          <span className="hidden sm:inline">Instant Solver (&lt; 0.1s)</span>
        </div>

        {/* Quick Create Plan CTA */}
        {currentView !== "create-plan" && onNavigate && (
          <button
            onClick={() => onNavigate("create-plan")}
            className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 shadow-sm shadow-indigo-500/25 transition"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            New Plan
          </button>
        )}

        {/* Workspace pill */}
        <div className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-100/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700">
          <div className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/70 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
            <User className="w-3 h-3" />
          </div>
          <span>Student Workspace</span>
        </div>
      </div>
    </header>
  );
}
