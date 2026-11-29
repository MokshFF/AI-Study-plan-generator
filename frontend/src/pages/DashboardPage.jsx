import React from "react";
import { Calendar, Check, Clock, Play, PlusCircle, ArrowRight, Flame } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function DashboardPage() {
  const {
    activePlan,
    completedIds,
    toggleSessionComplete,
    setCurrentPage,
    launchFocusMode,
  } = useApp();

  const now = new Date();
  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const todayStr = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const schedule = activePlan?.schedule || [];
  const subjects = activePlan?.subjects || [];
  const weakSet = new Set(activePlan?.weakSubjects || activePlan?.weak_subjects || []);

  let totalSessions = 0;
  let totalMinutes = 0;
  let completedSessions = 0;
  let completedMinutes = 0;
  const pendingSessions = [];

  schedule.forEach((day) => {
    (day.sessions || []).forEach((s, idx) => {
      totalSessions += 1;
      totalMinutes += s.duration_minutes || 0;
      const id = `${day.date}-${s.subject}-${idx}`;
      if (completedIds.has(id)) {
        completedSessions += 1;
        completedMinutes += s.duration_minutes || 0;
      } else {
        pendingSessions.push({ ...s, date: day.date, id });
      }
    });
  });

  const progressPct =
    totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;

  const deadlines = subjects
    .map((s) => {
      const exStr = s.examDate || s.exam_date;
      const diff = Math.ceil((new Date(exStr) - now) / (1000 * 60 * 60 * 24));
      return { ...s, examStr: exStr, diffDays: diff };
    })
    .sort((a, b) => a.diffDays - b.diffDays);

  return (
    <div className="space-y-6 pb-8">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{todayStr}</p>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            {greeting}! Ready to study?
          </h2>
        </div>

        <button
          onClick={() => setCurrentPage("create-plan")}
          className="px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition flex items-center justify-center gap-2 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          Generate Study Plan
        </button>
      </div>

      {/* 4 Clean Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Planned</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {(totalMinutes / 60).toFixed(1)}h
          </div>
          <div className="text-xs text-slate-400 mt-1">{totalSessions} sessions</div>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Completed</div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {(completedMinutes / 60).toFixed(1)}h
          </div>
          <div className="text-xs text-slate-400 mt-1">{completedSessions} done</div>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Progress</div>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
            {progressPct}%
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-amber-500 transition-all" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Upcoming Exams</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {deadlines.length}
          </div>
          <div className="text-xs text-slate-400 mt-1 truncate">
            {deadlines[0] ? `Next: ${deadlines[0].examStr}` : "None"}
          </div>
        </div>
      </div>

      {/* Main Content: Upcoming Exams & Next Sessions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upcoming Exams */}
        <div className="lg:col-span-5 p-5 rounded-xl bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-500" />
              Upcoming Exams
            </h3>
          </div>

          {deadlines.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No exams added yet.</p>
          ) : (
            <div className="space-y-2.5">
              {deadlines.map((d, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-slate-50 dark:bg-[#0B0D13] border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                      <span className="truncate">{d.name}</span>
                      {(weakSet.has(d.name) || d.isWeak) && (
                        <Flame className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                      )}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{d.examStr}</div>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 whitespace-nowrap">
                    {d.diffDays > 0 ? `${d.diffDays}d left` : d.diffDays === 0 ? "Today" : "Done"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Next Study Sessions */}
        <div className="lg:col-span-7 p-5 rounded-xl bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-semibold text-slate-900 dark:text-white">Next Study Sessions</h3>
            <button
              onClick={() => setCurrentPage("calendar")}
              className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
            >
              Full Timetable <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {pendingSessions.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                All sessions completed or no plan active.
              </p>
              <button
                onClick={() => setCurrentPage("create-plan")}
                className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 font-semibold text-xs"
              >
                Create New Plan
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {pendingSessions.slice(0, 5).map((s) => (
                <div
                  key={s.id}
                  className="p-3 rounded-lg bg-slate-50 dark:bg-[#0B0D13] border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <button
                      onClick={() => toggleSessionComplete(s.id)}
                      className="mt-0.5 w-5 h-5 rounded border border-slate-300 dark:border-slate-600 hover:border-amber-500 flex items-center justify-center text-transparent hover:text-amber-500 transition flex-shrink-0"
                      aria-label="Mark completed"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          {s.subject}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                          {s.activity}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {s.task}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      {s.duration_minutes}m
                    </span>
                    <button
                      onClick={() => launchFocusMode(s)}
                      className="p-1.5 rounded-lg bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-amber-500 transition"
                      title="Start Focus Timer"
                    >
                      <Play className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
