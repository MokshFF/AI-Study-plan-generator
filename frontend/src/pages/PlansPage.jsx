import React from "react";
import {
  FolderKanban,
  PlusCircle,
  Calendar,
  Clock,
  CheckCircle2,
  Trash2,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import { useApp } from "../context/AppContext";

export default function PlansPage() {
  const {
    plans,
    activePlan,
    setActivePlanId,
    deletePlan,
    completedIds,
    setCurrentPage,
  } = useApp();

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            My Study Plans
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Switch active timetables, inspect subject coverage, or create a new schedule.
          </p>
        </div>

        <button
          onClick={() => setCurrentPage("create-plan")}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          New Study Plan
        </button>
      </div>

      {plans.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-800 p-12 text-center">
          <FolderKanban className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            No study plans saved yet
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
            Generate your first constraint-verified timetable in under a second.
          </p>
          <button
            onClick={() => setCurrentPage("create-plan")}
            className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-semibold text-xs cursor-pointer"
          >
            Create Study Plan
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {plans.map((plan) => {
            const isActive = activePlan?.id === plan.id;
            const schedule = plan.schedule || [];
            let totalSessions = 0;
            let doneSessions = 0;
            let totalMins = 0;

            schedule.forEach((day) => {
              (day.sessions || []).forEach((s, idx) => {
                totalSessions += 1;
                totalMins += s.duration_minutes || 0;
                if (completedIds.has(`${day.date}-${s.subject}-${idx}`)) {
                  doneSessions += 1;
                }
              });
            });

            const pct =
              totalSessions > 0 ? Math.round((doneSessions / totalSessions) * 100) : 0;

            return (
              <div
                key={plan.id}
                className={`rounded-2xl bg-white dark:bg-[#131620] border p-5 shadow-xs flex flex-col justify-between transition ${
                  isActive
                    ? "border-amber-500 ring-1 ring-amber-500/30"
                    : "border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        isActive
                          ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {isActive ? "Active Plan" : "Saved Plan"}
                    </span>

                    <button
                      onClick={() => deletePlan(plan.id)}
                      title="Delete plan"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-2">
                    {plan.title}
                  </h3>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {plan.startDate || plan.start_date} → {plan.endDate || plan.end_date}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                      <span>{(plan.subjects || []).length} subjects</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {(totalMins / 60).toFixed(1)}h ({totalSessions} sessions)
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[11px] font-medium mb-1">
                      <span className="text-slate-500 dark:text-slate-400">
                        Progress
                      </span>
                      <span className="text-slate-900 dark:text-white font-semibold">
                        {pct}% ({doneSessions}/{totalSessions})
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-full bg-emerald-500 transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  {!isActive ? (
                    <button
                      onClick={() => {
                        setActivePlanId(plan.id);
                        setCurrentPage("dashboard");
                      }}
                      className="flex-1 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-slate-950 font-semibold text-xs transition cursor-pointer"
                    >
                      Set Active
                    </button>
                  ) : (
                    <button
                      onClick={() => setCurrentPage("calendar")}
                      className="flex-1 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Open Timetable
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setActivePlanId(plan.id);
                      setCurrentPage("progress");
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition flex items-center gap-1 cursor-pointer"
                  >
                    Stats <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
