import React from "react";
import { FolderCheck, Calendar, Clock, Trash2, CheckCircle2, ArrowRight } from "lucide-react";

export default function MyPlansView({ savedPlans = [], activePlanId, onSelectPlan, onDeletePlan, onResetPlans, onNavigate }) {
  return (
    <div className="space-y-6 w-full pb-12 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            📁 My Study Plans
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Access, switch, or manage your generated examination timetables.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {savedPlans.length > 1 && onResetPlans && (
            <button
              onClick={onResetPlans}
              className="px-3.5 py-2 text-xs font-bold rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 hover:bg-rose-100 transition"
            >
              Reset to 1 Test Plan
            </button>
          )}
          <button
            onClick={() => onNavigate("create-plan")}
            className="px-4 py-2 text-xs font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-500 shadow transition"
          >
            + New Plan
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {savedPlans.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-12 text-center shadow-sm">
            <FolderCheck className="w-12 h-12 text-indigo-400 mx-auto mb-3" />
            <p className="text-base font-bold text-slate-800 dark:text-white">
              No saved study plans found
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Create your first AI-engineered plan to start tracking your exams.
            </p>
            <button
              onClick={() => onNavigate("create-plan")}
              className="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white"
            >
              Generate Study Plan
            </button>
          </div>
        ) : (
          savedPlans.map((plan) => {
            const isActive = plan.id === activePlanId;
            return (
              <div
                key={plan.id}
                className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 sm:p-5 shadow-sm transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 card-3d ${
                  isActive
                    ? "border-indigo-500/80 ring-1 ring-indigo-500/40"
                    : "border-slate-100 dark:border-slate-800 hover:border-slate-200"
                }`}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                      {plan.title}
                    </h3>
                    {isActive && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Active Plan
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {plan.startDate || plan.start_date} &rarr; {plan.endDate || plan.end_date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {plan.summary?.total_hours || "19.5"} hrs scheduled
                    </span>
                    <span>
                      {plan.subjects?.length || 4} Subjects
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {!isActive && (
                    <button
                      onClick={() => onSelectPlan(plan.id)}
                      className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 hover:text-indigo-600 transition"
                    >
                      Set Active
                    </button>
                  )}
                  <button
                    onClick={() => {
                      onSelectPlan(plan.id);
                      onNavigate("timetable");
                    }}
                    className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition flex items-center gap-1"
                  >
                    View Timetable <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  {savedPlans.length > 1 && (
                    <button
                      onClick={() => onDeletePlan(plan.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                      title="Delete Plan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
