import React from "react";
import { Zap, ShieldCheck, Calendar, Layers, Cpu, ArrowRight } from "lucide-react";
import { useApp } from "../context/AppContext";

const HIGHLIGHTS = [
  {
    icon: Zap,
    title: "Instant Constraint Solver (< 0.1s)",
    desc: "Deterministic Python scheduling engine computes conflict-free timetables in milliseconds without slow LLM round-trips.",
  },
  {
    icon: ShieldCheck,
    title: "8-Rule Academic Validator",
    desc: "Guarantees zero sessions scheduled past exam deadlines, respects rest days, and balances daily study capacity.",
  },
  {
    icon: Layers,
    title: "Priority & Weak-Subject Weighting",
    desc: "Allocates deeper practice and revision blocks to weak subjects while keeping strong subjects fresh with spaced recall.",
  },
  {
    icon: Calendar,
    title: "Interactive Timetable & Focus Mode",
    desc: "Track session completion, filter by subject, export CSV/PDF, and launch distraction-free countdown focus blocks.",
  },
];

export default function AboutPage() {
  const { setCurrentPage } = useApp();

  return (
    <div className="space-y-6 pb-8 max-w-4xl">
      <div className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 text-xs font-semibold mb-3">
          <Cpu className="w-3.5 h-3.5" />
          AFTERHOURS — AI Study Plan Generator
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Constraint-Verified Exam Scheduling
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
          AFTERHOURS converts your subjects, exam dates, daily study capacity, and weak areas
          into a structured, realistic timetable. Every generated schedule is validated against
          hard academic constraints so you never miss a deadline or overload a day.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            onClick={() => setCurrentPage("create-plan")}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition flex items-center gap-2 cursor-pointer"
          >
            Create Study Plan <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => setCurrentPage("dashboard")}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            Back to Dashboard
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-3">
                <Icon className="w-4 h-4" />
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

      <div className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
          Architecture & Stack
        </h3>
        <div className="flex flex-wrap gap-2">
          {[
            "React 19",
            "Tailwind CSS v4",
            "FastAPI Backend",
            "Python Constraint Solver",
            "8-Rule Validator",
            "Streamlit Deployment",
          ].map((tech) => (
            <span
              key={tech}
              className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-[#0B0D13] border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
