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
  FileDown,
  Layers,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import overviewHeroImg from "../assets/overview-hero.jpg";
import studyFocusImg from "../assets/study-focus.jpg";

const QUALITY_TILES = [
  {
    icon: Zap,
    metric: "< 0.1s",
    label: "Solver Speed",
    desc: "Instant deterministic timetable generation",
  },
  {
    icon: ShieldCheck,
    metric: "8-Rule",
    label: "Zero Overruns",
    desc: "Never schedules past exam deadlines",
  },
  {
    icon: Target,
    metric: "Smart",
    label: "Priority Boost",
    desc: "Extra focus for weak subjects",
  },
  {
    icon: FileDown,
    metric: "CSV / PDF",
    label: "Export Ready",
    desc: "Download or print any schedule",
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
    <div className="space-y-5 pb-10">
      {/* Split Bento Hero Tile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1E88F5]/10 text-[#1E88F5] dark:text-[#60A5FA] text-xs font-semibold mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              AFTERHOURS • Precision Academic Study Architect
            </div>

            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
              Turn Exam Chaos into{" "}
              <span className="text-[#1E88F5]">Precision Mastery.</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-4 leading-relaxed max-w-xl">
              An intelligent, constraint-verified study planner built for serious
              students. Input your subjects, exam deadlines, and daily focus
              hours—AFTERHOURS architects a conflict-free roadmap in
              milliseconds.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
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
          </div>

          {activePlan && (
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="text-slate-500 dark:text-slate-400">Active:</span>
                <span className="font-semibold text-slate-900 dark:text-white truncate">
                  {activePlan.title}
                </span>
              </div>
              <button
                onClick={() => setCurrentPage("calendar")}
                className="text-[#1E88F5] hover:underline font-semibold shrink-0 cursor-pointer"
              >
                Open Timetable →
              </button>
            </div>
          )}
        </div>

        {/* Hero Visual Tile */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-3 shadow-xs flex flex-col">
          <div className="relative flex-1 min-h-[240px] rounded-xl overflow-hidden bg-slate-900">
            <img
              src={overviewHeroImg}
              alt="AFTERHOURS organized study workspace illustration"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
              <div className="px-3 py-1.5 rounded-lg bg-slate-950/75 backdrop-blur-md border border-white/15 text-white">
                <div className="text-[10px] uppercase tracking-wider text-blue-300 font-semibold">
                  Constraint Engine
                </div>
                <div className="text-xs font-bold">Zero-Overrun Exam Schedules</div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-[#1E88F5] text-white text-xs font-bold shadow-sm">
                &lt; 0.1s
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Bento Row: Study Focus Photo Tile + 4 Quality Mini-Tiles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Study Focus Visual Feature Tile */}
        <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col sm:flex-row gap-5 items-center">
          <div className="w-full sm:w-48 h-44 sm:h-full rounded-xl overflow-hidden shrink-0 bg-slate-100 dark:bg-[#0B0D13]">
            <img
              src={studyFocusImg}
              alt="Focused student study setup with progress analytics"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#1E88F5]/10 text-[#1E88F5] dark:text-[#60A5FA] text-[11px] font-bold mb-2">
              <Layers className="w-3 h-3" />
              Engineered for Deep Work
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Balanced Sessions, Every Single Day
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              Instead of cramming one subject endlessly, AFTERHOURS rotates
              Theory, Practice, Revision, and Mock Tests across your available
              hours—automatically respecting rest days and exam proximity.
            </p>
            <button
              onClick={() => setCurrentPage("progress")}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#1E88F5] hover:underline cursor-pointer"
            >
              Explore Progress Tracker <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 4 Quality Bento Tiles */}
        <div className="lg:col-span-6 grid grid-cols-2 gap-4">
          {QUALITY_TILES.map((tile) => {
            const Icon = tile.icon;
            return (
              <div
                key={tile.label}
                className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-[#1E88F5]/10 text-[#1E88F5] dark:text-[#60A5FA] flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-extrabold text-[#1E88F5] dark:text-[#60A5FA]">
                    {tile.metric}
                  </span>
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {tile.label}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {tile.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* How It Works Tile Strip */}
      <div className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              How It Works
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              From syllabus input to daily execution in three steps
            </p>
          </div>
          <button
            onClick={() => setCurrentPage("about")}
            className="text-xs font-semibold text-[#1E88F5] hover:underline cursor-pointer"
          >
            Architecture Details →
          </button>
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

      {/* Quick Explore Workspace Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            id: "dashboard",
            icon: LayoutDashboard,
            title: "Dashboard",
            desc: "Bento KPIs, Priority Tasks, Calendar & Focus Timer",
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
                <div className="w-8 h-8 rounded-lg bg-[#1E88F5]/10 text-[#1E88F5] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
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
