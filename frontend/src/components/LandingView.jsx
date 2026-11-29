import React from "react";
import {
  Sparkles,
  Zap,
  ShieldCheck,
  Calendar,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  Clock
} from "lucide-react";

export default function LandingView({ onNavigate }) {
  const highlights = [
    {
      icon: Zap,
      color: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
      title: "Instant <0.1s Constraint Solver",
      desc: "Generate a complete multi-week personalized exam timetable in milliseconds with deterministic urgency weighting and zero waiting."
    },
    {
      icon: ShieldCheck,
      color: "bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400",
      title: "9-Rule Academic Validator",
      desc: "Every timetable is verified against rest-day rules, post-exam prohibitions, valid activity types, and strict daily minute budgets."
    },
    {
      icon: TrendingUp,
      color: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
      title: "Adaptive Exam Readiness",
      desc: "Weak subjects receive automatic 1.4x urgency weighting, exam-eve mock tests, and exam-morning rapid formula recall blocks."
    }
  ];

  const previewSessions = [
    { day: "Dec 01", subject: "Data Structures & Algorithms", act: "Practice", dur: "90m", color: "border-l-blue-500" },
    { day: "Dec 04", subject: "DSA — Timed Mock Exam", act: "Mock Test", dur: "120m", color: "border-l-rose-500" },
    { day: "Dec 06", subject: "Scheduled Cognitive Rest Day", act: "Rest Day", dur: "0m", color: "border-l-amber-400" },
    { day: "Dec 07", subject: "Database Management Systems", act: "Revision", dur: "120m", color: "border-l-emerald-500" },
  ];

  return (
    <div className="w-full space-y-6 animate-fade-in pb-8">
      {/* 2-Column Balanced Hero Banner */}
      <div className="bg-white/95 dark:bg-slate-900/85 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 lg:p-10 card-3d relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Headline & Actions */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200/80 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              PrepFlow AI • Adaptive Exam Scheduling Engine
            </div>

            <h1 className="text-2xl sm:text-4xl xl:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.15]">
              Master Every Exam with{" "}
              <span className="text-gradient">Constraint-Verified</span>{" "}
              Study Plans.
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Built for students who need realistic, zero-overrun schedules. Configure your subjects, exam deadlines, rest days, and daily focus hours—PrepFlow AI constructs your personalized roadmap in milliseconds.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                onClick={() => onNavigate("create-plan")}
                className="px-6 py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-500 hover:from-indigo-500 hover:to-teal-400 shadow-lg shadow-indigo-500/25 transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Build My Study Plan
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onNavigate("dashboard")}
                className="px-5 py-3 rounded-xl font-bold text-sm bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition flex items-center justify-center gap-2"
              >
                Open Command Dashboard
              </button>
            </div>
          </div>

          {/* Right Column: Live Schedule Preview Card */}
          <div className="lg:col-span-5 bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3 shadow-inner">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/70 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-500" /> Live Schedule Preview
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> 9 / 9 Rules Passed
              </span>
            </div>

            <div className="space-y-2">
              {previewSessions.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 border-l-4 ${item.color} flex items-center justify-between gap-2 shadow-2xs`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800 dark:text-white truncate">
                      {item.subject}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {item.day} • {item.act}
                    </div>
                  </div>
                  <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-1 flex-shrink-0">
                    <Clock className="w-3 h-3 text-indigo-500" /> {item.dur}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3D Elevated Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {highlights.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="bg-white/95 dark:bg-slate-900/85 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 sm:p-6 card-3d space-y-3"
            >
              <div className={`w-11 h-11 rounded-xl ${item.color} flex items-center justify-center`}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* Live System Metrics Strip */}
      <div className="bg-white/95 dark:bg-slate-900/85 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 sm:p-6 card-3d grid grid-cols-2 lg:grid-cols-4 gap-4 text-center">
        <div>
          <div className="text-2xl sm:text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">0.01s</div>
          <div className="text-xs font-semibold text-slate-500 mt-0.5">Smart Solver Latency</div>
        </div>
        <div>
          <div className="text-2xl sm:text-3xl font-extrabold text-teal-600 dark:text-teal-400">9 / 9</div>
          <div className="text-xs font-semibold text-slate-500 mt-0.5">Academic Rules Enforced</div>
        </div>
        <div>
          <div className="text-2xl sm:text-3xl font-extrabold text-blue-600 dark:text-blue-400">100%</div>
          <div className="text-xs font-semibold text-slate-500 mt-0.5">Zero Budget Overruns</div>
        </div>
        <div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-600 dark:text-amber-400">CSV &amp; ICS</div>
          <div className="text-xs font-semibold text-slate-500 mt-0.5">Calendar &amp; PDF Export</div>
        </div>
      </div>
    </div>
  );
}
