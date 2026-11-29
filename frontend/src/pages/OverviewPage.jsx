import React from "react";
import {
  Sparkles,
  ArrowRight,
  Zap,
  ShieldCheck,
  Target,
  Calendar,
  TrendingUp,
  FolderKanban,
  LayoutDashboard,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { useApp } from "../context/AppContext";

const QUALITY_PILLARS = [
  {
    icon: Zap,
    metric: "< 0.1s",
    title: "Instant Python Constraint Solver",
    desc: "Deterministic scheduling engine computes balanced daily study blocks in milliseconds—zero slow API waits or hallucinations.",
  },
  {
    icon: ShieldCheck,
    metric: "8-Rule",
    title: "Academic Constraint Validator",
    desc: "Guarantees zero sessions scheduled past exam dates, respects rest days, and never exceeds your daily focus limit.",
  },
  {
    icon: Target,
    metric: "Smart",
    title: "Weak-Subject Priority Weighting",
    desc: "Automatically allocates extra practice and revision blocks to weak subjects while maintaining spaced recall for others.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Add Subjects & Exam Dates",
    desc: "Enter your courses, exam deadlines, daily available hours, rest days, and mark weak subjects that need extra attention.",
  },
  {
    step: "02",
    title: "Generate Your Timetable",
    desc: "Our constraint solver builds a conflict-free schedule with Theory, Practice, Revision, and Mock Test blocks before each exam.",
  },
  {
    step: "03",
    title: "Focus, Track & Export",
    desc: "Check off completed sessions on your Dashboard or Timetable, run the Focus Timer, and export CSV or PDF anytime.",
  },
];

export default function OverviewPage() {
  const { setCurrentPage, activePlan } = useApp();

  return (
    <div className="space-y-6 pb-10">
      {/* Hero Intro Card */}
      <div className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-6 sm:p-10 shadow-xs relative overflow-hidden">
        <div className="max-w-3xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1E88F5]/10 text-[#1E88F5] dark:text-[#60A5FA] text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            AFTERHOURS • Adaptive Exam Scheduling Engine
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
            Master Every Exam with{" "}
            <span className="text-[#1E88F5]">Constraint-Verified</span> Study
            Plans.
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-4 leading-relaxed max-w-2xl">
            Built for university students who need realistic, zero-overrun
            schedules. Configure your subjects, exam deadlines, and daily focus
            hours—AFTERHOURS constructs your personalized study roadmap in
            milliseconds.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setCurrentPage("create-plan")}
              className="px-5 py-3 rounded-xl bg-[#1E88F5] hover:bg-[#1574D6] text-white font-semibold text-sm transition flex items-center gap-2 shadow-xs cursor-pointer"
            >
              Generate a New Study Plan
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setCurrentPage("dashboard")}
              className="px-5 py-3 rounded-xl bg-slate-100 dark:bg-[#0B0D13] border border-slate-200 dark:border-slate-700 hover:border-[#1E88F5] text-slate-800 dark:text-slate-200 font-semibold text-sm transition flex items-center gap-2 cursor-pointer"
            >
              <LayoutDashboard className="w-4 h-4 text-[#1E88F5]" />
              Open Dashboard
            </button>
          </div>

          {activePlan && (
            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Active Plan Ready:
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {activePlan.title}
              </span>
              <button
                onClick={() => setCurrentPage("calendar")}
                className="text-[#1E88F5] hover:underline font-semibold cursor-pointer"
              >
                View Timetable →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Quality & Engine Guarantees */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {QUALITY_PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-xl bg-[#1E88F5]/10 text-[#1E88F5] dark:text-[#60A5FA] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-[#0B0D13] text-xs font-bold text-slate-700 dark:text-slate-300">
                  {item.metric}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* How It Works */}
      <div className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              How AFTERHOURS Works
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Three simple steps from exam syllabus to daily execution
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {WORKFLOW_STEPS.map((w) => (
            <div
              key={w.step}
              className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B0D13] border border-slate-200/70 dark:border-slate-800"
            >
              <div className="text-xs font-extrabold text-[#1E88F5] mb-1.5">
                STEP {w.step}
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {w.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                {w.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Explore Workspace Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            id: "dashboard",
            icon: LayoutDashboard,
            title: "Dashboard",
            desc: "Daily KPIs, Priority Tasks, Calendar & Focus Timer",
          },
          {
            id: "calendar",
            icon: Calendar,
            title: "Timetable",
            desc: "Day-by-day schedule with filters & CSV/PDF export",
          },
          {
            id: "plans",
            icon: FolderKanban,
            title: "My Study Plans",
            desc: "Manage and switch between saved exam plans",
          },
          {
            id: "progress",
            icon: TrendingUp,
            title: "Progress Tracker",
            desc: "Subject completion bars & daily consistency chart",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              onClick={() => setCurrentPage(card.id)}
              className="text-left p-4 rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 hover:border-[#1E88F5] transition shadow-xs group cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <Icon className="w-4 h-4 text-[#1E88F5]" />
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1E88F5] transition" />
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {card.title}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {card.desc}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
