import React, { useMemo } from "react";
import { TrendingUp, CheckCircle2, Clock, BookOpen, PlusCircle } from "lucide-react";
import { useApp } from "../context/AppContext";
import { SUBJECT_COLORS } from "../utils/constants";

const FALLBACK_PALETTE = [
  "#F59E0B",
  "#3B82F6",
  "#10B981",
  "#8B5CF6",
  "#EC4899",
  "#06B6D4",
];

export default function ProgressPage() {
  const { activePlan, completedIds, setCurrentPage } = useApp();

  const schedule = activePlan?.schedule || [];
  const subjects = activePlan?.subjects || [];

  const stats = useMemo(() => {
    let totalSessions = 0;
    let doneSessions = 0;
    let totalMinutes = 0;
    let doneMinutes = 0;
    const bySubject = {};
    const dailyData = [];

    subjects.forEach((s, idx) => {
      bySubject[s.name] = {
        name: s.name,
        examDate: s.examDate || s.exam_date,
        plannedMins: 0,
        doneMins: 0,
        totalSessions: 0,
        doneSessions: 0,
        color: SUBJECT_COLORS[s.name]?.bg || FALLBACK_PALETTE[idx % FALLBACK_PALETTE.length],
      };
    });

    schedule.forEach((day) => {
      let dayPlanned = 0;
      let dayDone = 0;

      (day.sessions || []).forEach((s, idx) => {
        const mins = s.duration_minutes || 0;
        const id = `${day.date}-${s.subject}-${idx}`;
        const isDone = completedIds.has(id);

        totalSessions += 1;
        totalMinutes += mins;
        dayPlanned += mins;

        if (!bySubject[s.subject]) {
          bySubject[s.subject] = {
            name: s.subject,
            examDate: "",
            plannedMins: 0,
            doneMins: 0,
            totalSessions: 0,
            doneSessions: 0,
            color: FALLBACK_PALETTE[Object.keys(bySubject).length % FALLBACK_PALETTE.length],
          };
        }

        bySubject[s.subject].plannedMins += mins;
        bySubject[s.subject].totalSessions += 1;

        if (isDone) {
          doneSessions += 1;
          doneMinutes += mins;
          dayDone += mins;
          bySubject[s.subject].doneMins += mins;
          bySubject[s.subject].doneSessions += 1;
        }
      });

      dailyData.push({
        date: day.date,
        planned: dayPlanned,
        done: dayDone,
      });
    });

    return {
      totalSessions,
      doneSessions,
      totalMinutes,
      doneMinutes,
      subjectList: Object.values(bySubject),
      dailyData,
    };
  }, [schedule, subjects, completedIds]);

  const pct =
    stats.totalSessions > 0
      ? Math.round((stats.doneSessions / stats.totalSessions) * 100)
      : 0;
  const maxDailyMins = Math.max(...stats.dailyData.map((d) => d.planned), 60);

  if (!activePlan) {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-800 p-12 text-center">
        <TrendingUp className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          No Active Plan to Track
        </h3>
        <button
          onClick={() => setCurrentPage("create-plan")}
          className="mt-4 px-4 py-2 rounded-xl bg-[#1E88F5] hover:bg-[#1574D6] text-white font-semibold text-xs cursor-pointer inline-flex items-center gap-1.5"
        >
          <PlusCircle className="w-4 h-4" /> Create Study Plan
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Progress Tracker
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Real-time completion analytics for <span className="font-semibold">{activePlan.title}</span>
        </p>
      </div>

      {/* Top 3 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Overall Completion
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
            {pct}%
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {stats.doneSessions} of {stats.totalSessions} sessions completed
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Hours Studied
            </span>
            <Clock className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
            {(stats.doneMinutes / 60).toFixed(1)}h
          </div>
          <div className="text-xs text-slate-400 mt-1">
            of {(stats.totalMinutes / 60).toFixed(1)}h total planned
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Subjects Covered
            </span>
            <BookOpen className="w-4 h-4 text-[#1E88F5]" />
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
            {stats.subjectList.length}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            Across {stats.dailyData.length} scheduled days
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Subject-wise Breakdown */}
        <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
            Subject Progress
          </h3>

          <div className="space-y-4">
            {stats.subjectList.map((subj) => {
              const sPct =
                subj.plannedMins > 0
                  ? Math.round((subj.doneMins / subj.plannedMins) * 100)
                  : 0;
              return (
                <div key={subj.name}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        style={{ backgroundColor: subj.color }}
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                      />
                      <span className="font-semibold text-slate-900 dark:text-white truncate">
                        {subj.name}
                      </span>
                    </div>
                    <span className="text-slate-500 dark:text-slate-400 shrink-0 ml-2">
                      {(subj.doneMins / 60).toFixed(1)}h / {(subj.plannedMins / 60).toFixed(1)}h ({sPct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      style={{ width: `${sPct}%`, backgroundColor: subj.color }}
                      className="h-full rounded-full transition-all"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Daily Study Consistency Chart */}
        <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Daily Study Consistency
            </h3>
            <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-slate-200 dark:bg-slate-700" />
                Planned
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-emerald-500" />
                Completed
              </span>
            </div>
          </div>

          <div className="flex items-end gap-1.5 sm:gap-2 pt-2">
            {stats.dailyData.map((d) => {
              const plannedH =
                d.planned > 0 ? Math.max(12, Math.round((d.planned / maxDailyMins) * 100)) : 6;
              const doneH =
                d.done > 0 ? Math.max(8, Math.round((d.done / maxDailyMins) * 100)) : 0;
              const label = d.date.slice(5).replace("-", "/");

              return (
                <div
                  key={d.date}
                  title={`${d.date}: ${d.done}/${d.planned} mins`}
                  className="flex-1 flex flex-col items-center gap-1.5 min-w-0"
                >
                  <div className="w-full max-w-[20px] h-36 flex items-end justify-center">
                    <div
                      style={{ height: `${plannedH}%` }}
                      className="w-full rounded-t-md bg-slate-200 dark:bg-slate-800 relative overflow-hidden"
                    >
                      {doneH > 0 && (
                        <div
                          style={{ height: `${Math.min(100, Math.round((doneH / plannedH) * 100))}%` }}
                          className="w-full bg-emerald-500 absolute bottom-0 left-0 rounded-t-md transition-all"
                        />
                      )}
                    </div>
                  </div>
                  <span className="text-[9px] sm:text-[10px] text-slate-400 tabular-nums whitespace-nowrap">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
