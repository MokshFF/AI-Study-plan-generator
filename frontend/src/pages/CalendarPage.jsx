import React, { useState } from "react";
import {
  Calendar as CalendarIcon,
  Clock,
  Check,
  Play,
  Download,
  Printer,
  Moon,
  Trash2,
  Search,
} from "lucide-react";
import { useApp } from "../context/AppContext";

export default function CalendarPage() {
  const {
    plans,
    activePlan,
    activePlanId,
    setActivePlanId,
    deletePlan,
    completedIds,
    toggleSessionComplete,
    launchFocusMode,
    setCurrentPage,
  } = useApp();

  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");

  const schedule = activePlan?.schedule || [];
  const subjects = activePlan?.subjects || [];

  const handleExportCSV = () => {
    const rows = [["Date", "Subject", "Activity", "Task", "Duration_Minutes"]];
    schedule.forEach((day) => {
      if (day.sessions.length === 0) {
        rows.push([day.date, "REST DAY", "Rest", "Scheduled Rest Day", "0"]);
      } else {
        day.sessions.forEach((s) => {
          rows.push([
            day.date,
            `"${s.subject.replace(/"/g, '""')}"`,
            s.activity,
            `"${s.task.replace(/"/g, '""')}"`,
            String(s.duration_minutes),
          ]);
        });
      }
    });
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(activePlan?.title || "Study_Plan").replace(/\s+/g, "_")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!activePlan || schedule.length === 0) {
    return (
      <div className="p-10 rounded-xl bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-800 text-center space-y-3">
        <CalendarIcon className="w-8 h-8 text-[#1E88F5] mx-auto" />
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Timetable Yet</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Create a study plan to view your daily schedule.
        </p>
        <button
          onClick={() => setCurrentPage("create-plan")}
          className="px-4 py-2 rounded-lg bg-[#1E88F5] hover:bg-[#1574D6] text-white font-semibold text-sm"
        >
          Create Plan
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{activePlan.title}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {activePlan.startDate || activePlan.start_date} &rarr;{" "}
            {activePlan.endDate || activePlan.end_date}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          {plans.length > 1 && (
            <select
              value={activePlanId}
              onChange={(e) => setActivePlanId(e.target.value)}
              className="px-3 py-2 rounded-lg bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          )}

          <button
            onClick={handleExportCSV}
            className="px-3 py-2 rounded-lg bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-700 hover:border-[#1E88F5] text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-[#1E88F5]" />
            Export CSV
          </button>

          <button
            onClick={() => window.print()}
            className="px-3 py-2 rounded-lg bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-700 hover:border-[#1E88F5] text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / PDF
          </button>

          {plans.length > 1 && (
            <button
              onClick={() => deletePlan(activePlan.id)}
              className="p-2 rounded-lg bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-500"
              title="Delete plan"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Simple Filter Bar */}
      <div className="p-3.5 rounded-xl bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3 no-print">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0B0D13] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#1E88F5]"
          />
        </div>

        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0B0D13] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
        >
          <option value="all">All Subjects ({subjects.length})</option>
          {subjects.map((s, i) => (
            <option key={i} value={s.name}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Daily Cards */}
      <div className="space-y-4">
        {schedule.map((day) => {
          const filtered = (day.sessions || []).filter((s) => {
            const matchSub = subjectFilter === "all" || s.subject === subjectFilter;
            const matchQ =
              !search.trim() ||
              s.task.toLowerCase().includes(search.toLowerCase()) ||
              s.subject.toLowerCase().includes(search.toLowerCase());
            return matchSub && matchQ;
          });

          const dObj = new Date(day.date + "T00:00:00");
          const heading = dObj.toLocaleDateString("en-US", {
            weekday: "long",
            month: "short",
            day: "numeric",
          });

          return (
            <div
              key={day.date}
              className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                <span className="font-semibold text-slate-900 dark:text-white text-sm sm:text-base">
                  {heading}
                </span>
                <span className="text-xs font-semibold text-[#1E88F5] dark:text-[#60A5FA]">
                  {day.used_minutes} / {day.available_minutes} min
                </span>
              </div>

              {day.sessions.length === 0 ? (
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#0B0D13] text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <Moon className="w-4 h-4 text-[#1E88F5]" />
                  Scheduled Rest Day (0 min)
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-xs text-slate-400 py-2">No sessions match your filter.</div>
              ) : (
                <div className="space-y-2">
                  {filtered.map((s, idx) => {
                    const sId = `${day.date}-${s.subject}-${idx}`;
                    const isDone = completedIds.has(sId);
                    return (
                      <div
                        key={sId}
                        className={`p-3 rounded-lg bg-slate-50 dark:bg-[#0B0D13] border border-slate-200/70 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                          isDone ? "opacity-55" : ""
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <button
                            onClick={() => toggleSessionComplete(sId)}
                            className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 transition ${
                              isDone
                                ? "bg-[#1E88F5] border-[#1E88F5] text-white"
                                : "border-slate-300 dark:border-slate-600 hover:border-[#1E88F5] text-transparent"
                            }`}
                            aria-label="Toggle completed"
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
                            <p
                              className={`text-xs text-slate-500 dark:text-slate-400 mt-0.5 ${
                                isDone ? "line-through" : ""
                              }`}
                            >
                              {s.task}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#1E88F5]" />
                            {s.duration_minutes}m
                          </span>
                          <button
                            onClick={() => launchFocusMode({ ...s, date: day.date, id: sId })}
                            className="p-1.5 rounded-lg bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-[#1E88F5] no-print"
                            title="Start Focus Timer"
                          >
                            <Play className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
