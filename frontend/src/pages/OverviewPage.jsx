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
  CheckCircle2,
  BookOpen,
  Layers,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import overviewBgImg from "../assets/overview-bg.jpg";
import overviewHero3D from "../assets/overview-hero.jpg";
import studyFocus3D from "../assets/study-focus.jpg";

const CORE_CARDS = [
  {
    icon: Zap,
    title: "Instant Constraint Solver",
    desc: "Deterministic Python scheduling builds conflict-free timetables in under 0.1s without slow LLM waits.",
  },
  {
    icon: Target,
    title: "Adaptive Exam Priority Weighting",
    desc: "Allocates deeper practice and revision blocks to weak subjects while keeping strong courses fresh.",
  },
  {
    icon: ShieldCheck,
    title: "8-Rule Academic Validator",
    desc: "Guarantees zero sessions scheduled past exam deadlines, respects rest days, and caps daily overload.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Add Subjects & Exam Dates",
    desc: "Enter your courses, exam deadlines, daily study hours, rest days, and flag weak subjects.",
  },
  {
    step: "02",
    title: "Generate Conflict-Free Plan",
    desc: "The Python constraint solver builds balanced Theory, Practice, Revision, and Mock Test blocks.",
  },
  {
    step: "03",
    title: "Execute, Track & Focus",
    desc: "Check off sessions on your Dashboard, run the Focus Timer, and monitor subject-wise progress.",
  },
];

export default function OverviewPage() {
  const { setCurrentPage, activePlan } = useApp();

  return (
    <div className="space-y-6 pb-10">
      {/* Centered Hero Banner with Study Workspace Background */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 shadow-xs">
        {/* Background Study Image */}
        <img
          src={overviewBgImg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Clean Theme Overlay for crisp readability while letting glass monoliths shine */}
        <div className="absolute inset-0 bg-white/55 dark:bg-[#0D1018]/82" />

        <div className="relative z-10 px-6 py-12 sm:px-10 sm:py-16 text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1E88F5]/12 border border-[#1E88F5]/20 text-[#1E88F5] dark:text-[#60A5FA] text-xs font-semibold mb-5">
            <Sparkles className="w-3.5 h-3.5" />
            Next-Gen Academic Scheduling • Constraint-Verified Engine
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
            Conquer Every Deadline with
            <span className="block mt-1 bg-gradient-to-r from-[#1E88F5] to-[#0EA5E9] bg-clip-text text-transparent">
              Intelligent, Conflict-Free Study Roadmaps
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-5 leading-relaxed max-w-2xl mx-auto">
            Transform strict examination deadlines, difficult syllabi, and
            limited daily hours into a mathematically feasible, zero-overrun
            timetable powered by our instant Python constraint solver.
          </p>

          {/* Centered Action Buttons Row */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => setCurrentPage("create-plan")}
              className="px-5 py-3 rounded-xl bg-[#1E88F5] hover:bg-[#1574D6] text-white font-semibold text-sm transition flex items-center gap-2 shadow-sm cursor-pointer"
            >
              Generate a New Study Plan
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setCurrentPage("dashboard")}
              className="px-4 py-3 rounded-xl bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-700 hover:border-[#1E88F5] text-slate-800 dark:text-slate-100 font-semibold text-sm transition flex items-center gap-2 shadow-xs cursor-pointer"
            >
              <LayoutDashboard className="w-4 h-4 text-[#1E88F5]" />
              Open Dashboard
            </button>

            <button
              onClick={() => setCurrentPage("calendar")}
              className="px-4 py-3 rounded-xl bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-700 hover:border-[#1E88F5] text-slate-800 dark:text-slate-100 font-semibold text-sm transition flex items-center gap-2 shadow-xs cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-[#1E88F5]" />
              Explore Timetable
            </button>

            <button
              onClick={() => setCurrentPage("about")}
              className="px-4 py-3 rounded-xl bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-700 hover:border-[#1E88F5] text-slate-800 dark:text-slate-100 font-semibold text-sm transition flex items-center gap-2 shadow-xs cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#1E88F5]" />
              Read Architecture
            </button>
          </div>

          {activePlan && (
            <div className="mt-7 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 dark:bg-[#131620]/90 border border-slate-200 dark:border-slate-700 text-xs shadow-xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span className="text-slate-500 dark:text-slate-400">Active Plan:</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {activePlan.title}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 3 Core Value Cards (Reference Layout) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {CORE_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs"
            >
              <div className="w-10 h-10 rounded-xl bg-[#1E88F5]/12 text-[#1E88F5] dark:text-[#60A5FA] flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {card.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                {card.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* 3D Visual Showcase Bento Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col sm:flex-row gap-5 items-center">
          <div className="w-full sm:w-44 h-44 rounded-xl overflow-hidden shrink-0 bg-slate-100 dark:bg-[#0B0D13]">
            <img
              src={overviewHero3D}
              alt="3D study planner calendar and textbooks"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#1E88F5]/10 text-[#1E88F5] dark:text-[#60A5FA] text-[11px] font-bold mb-2">
              <Layers className="w-3 h-3" />
              Structured Exam Prep
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Every Subject Scheduled Before Exam Day
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              Automatically rotates Theory, Practice, Revision, and Mock Tests
              across your calendar while respecting rest days and daily limits.
            </p>
            <button
              onClick={() => setCurrentPage("plans")}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#1E88F5] hover:underline cursor-pointer"
            >
              Manage My Study Plans <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col sm:flex-row gap-5 items-center">
          <div className="w-full sm:w-44 h-44 rounded-xl overflow-hidden shrink-0 bg-slate-100 dark:bg-[#0B0D13]">
            <img
              src={studyFocus3D}
              alt="3D study focus laptop and headphones"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#1E88F5]/10 text-[#1E88F5] dark:text-[#60A5FA] text-[11px] font-bold mb-2">
              <TrendingUp className="w-3 h-3" />
              Real-Time Analytics & Focus
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Track Completion & Stay in Focus Mode
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              Monitor subject-wise study hours, daily consistency bars, and
              launch built-in countdown focus timers directly from your schedule.
            </p>
            <button
              onClick={() => setCurrentPage("progress")}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#1E88F5] hover:underline cursor-pointer"
            >
              Open Progress Tracker <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* How It Works Tile Strip */}
      <div className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            How It Works
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            From syllabus input to daily execution in three steps
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {WORKFLOW_STEPS.map((w) => (
            <div
              key={w.step}
              className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B0D13] border border-slate-200/70 dark:border-slate-800"
            >
              <div className="inline-block px-2 py-0.5 rounded-md bg-[#1E88F5]/12 text-[#1E88F5] dark:text-[#60A5FA] text-[11px] font-extrabold mb-2">
                STEP {w.step}
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {w.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {w.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
