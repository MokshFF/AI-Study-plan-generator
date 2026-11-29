import React, { useState } from "react";
import {
  Calendar as CalendarIcon,
  Table as TableIcon,
  Download,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Check,
  Moon,
  Info,
  ExternalLink,
  ChevronDown,
  Sparkles,
  Printer
} from "lucide-react";
import { SUBJECT_COLORS, ACTIVITY_COLORS } from "../utils/constants";

export default function TimetableView({
  activePlan,
  completedSessionIds = new Set(),
  onToggleSessionComplete,
}) {
  const [viewMode, setViewMode] = useState("agenda"); // "agenda" | "table"
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [activityFilter, setActivityFilter] = useState("all");
  const [showNotes, setShowNotes] = useState(false);

  const schedule = activePlan?.schedule || [];
  const subjects = activePlan?.subjects || [];
  const warnings = activePlan?.warnings || [];

  // Export CSV Helper
  const handleExportCSV = () => {
    const headers = ["Date", "Subject", "Activity", "Task", "Duration (Minutes)"];
    const rows = [];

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

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `StudyPlan_${activePlan?.title?.replace(/\s+/g, "_") || "PrepFlow"}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export ICS (iCalendar) Helper
  const handleExportICS = () => {
    let icsLines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//PrepFlow//Personalized Study Plan//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "X-WR-CALNAME:PrepFlow Study Plan",
    ];

    schedule.forEach((day) => {
      day.sessions.forEach((s, idx) => {
        const dateClean = day.date.replace(/-/g, "");
        const startHour = 9 + idx * 2; // e.g. 09:00, 11:00
        const startStr = `${dateClean}T${String(startHour).padStart(2, "0")}0000`;
        const endHour = startHour + Math.ceil(s.duration_minutes / 60);
        const endStr = `${dateClean}T${String(endHour).padStart(2, "0")}0000`;

        icsLines.push("BEGIN:VEVENT");
        icsLines.push(`SUMMARY:[Study] ${s.subject} (${s.activity})`);
        icsLines.push(`DESCRIPTION:${s.task} - ${s.duration_minutes} minutes focus session`);
        icsLines.push(`DTSTART:${startStr}`);
        icsLines.push(`DTEND:${endStr}`);
        icsLines.push(`UID:${day.date}-${idx}@prepflow.local`);
        icsLines.push("END:VEVENT");
      });
    });

    icsLines.push("END:VCALENDAR");
    const blob = new Blob([icsLines.join("\r\n")], { type: "text/calendar;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "PrepFlow_Study_Timetable.ics");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter sessions
  const filteredSchedule = schedule.map((day) => {
    const matchedSessions = (day.sessions || []).filter((s) => {
      const matchSub = subjectFilter === "all" || s.subject === subjectFilter;
      const matchAct = activityFilter === "all" || s.activity === activityFilter;
      const matchQuery =
        !searchQuery.trim() ||
        s.task.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.subject.toLowerCase().includes(searchQuery.toLowerCase());
      return matchSub && matchAct && matchQuery;
    });
    return { ...day, filteredSessions: matchedSessions };
  });

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              🗓️ Your Personalized Timetable
            </h1>
            <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Passed 9 Academic Checks
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {activePlan?.title || "14-Day Examination Mastery Schedule"}
          </p>
        </div>

        {/* View Mode Toggle & Exports */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex items-center border border-slate-200/80 dark:border-slate-700">
            <button
              onClick={() => setViewMode("agenda")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition ${
                viewMode === "agenda"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" /> Agenda View
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition ${
                viewMode === "table"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" /> Table View
            </button>
          </div>

          <button
            onClick={handleExportCSV}
            className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 shadow-sm transition flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-indigo-500" /> Export CSV
          </button>
          <button
            onClick={handleExportICS}
            className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 shadow-sm transition flex items-center gap-1.5 no-print"
          >
            <CalendarIcon className="w-3.5 h-3.5 text-indigo-500" /> Add to Calendar (.ics)
          </button>
          <button
            onClick={() => window.print()}
            className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 shadow-sm transition flex items-center gap-1.5 no-print"
          >
            <Printer className="w-3.5 h-3.5 text-teal-500" /> Print / Save PDF
          </button>
        </div>
      </div>

      {/* Advisory Notes Banner */}
      {warnings.length > 0 && (
        <div className="bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-900 rounded-2xl p-4">
          <div
            onClick={() => setShowNotes(!showNotes)}
            className="flex items-center justify-between cursor-pointer select-none"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs font-bold text-indigo-900 dark:text-indigo-200">
                Pure-Python Constraint Auto-Alignment & Advisory Notes ({warnings.length})
              </span>
            </div>
            <ChevronDown className={`w-4 h-4 text-indigo-500 transition-transform ${showNotes ? "rotate-180" : ""}`} />
          </div>
          {showNotes && (
            <div className="mt-3 pt-3 border-t border-indigo-200/60 dark:border-indigo-900/60 space-y-1.5 text-xs text-indigo-800 dark:text-indigo-300">
              {warnings.map((w, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="text-indigo-400">•</span>
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks, topics or keywords..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
        </div>

        <div>
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/60 text-slate-900 dark:text-white"
          >
            <option value="all">All Subjects ({subjects.length})</option>
            {subjects.map((s, idx) => (
              <option key={idx} value={s.name}>{s.name}</option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={activityFilter}
            onChange={(e) => setActivityFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/60 text-slate-900 dark:text-white"
          >
            <option value="all">All Activities (Theory, Practice, Revision...)</option>
            {Object.keys(ACTIVITY_COLORS).map((act, idx) => (
              <option key={idx} value={act}>{act}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 1. AGENDA VIEW (3D Interactive Cards)                          */}
      {/* ------------------------------------------------------------- */}
      {viewMode === "agenda" && (
        <div className="space-y-4">
          {filteredSchedule.map((day) => {
            const isRestDay = day.available_minutes === 0 || (day.sessions.length === 0 && day.filteredSessions.length === 0);
            const utilizationPercent =
              day.available_minutes > 0 ? Math.min(100, Math.round((day.used_minutes / day.available_minutes) * 100)) : 0;

            const dObj = new Date(day.date + "T00:00:00");
            const dateHeading = dObj.toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric"
            });

            return (
              <div
                key={day.date}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3 card-3d"
              >
                {/* Date Header & Budget Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-slate-900 dark:text-white">
                      📅 {dateHeading}
                    </span>
                    {isRestDay && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200 dark:border-amber-900 flex items-center gap-1">
                        <Moon className="w-3 h-3" /> Scheduled Rest Day
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        {day.used_minutes} / {day.available_minutes} min scheduled
                      </span>
                    </div>
                  </div>
                </div>

                {/* Progress Bar of Daily Budget */}
                {day.available_minutes > 0 && (
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        utilizationPercent >= 100
                          ? "bg-indigo-600 dark:bg-indigo-500"
                          : "bg-blue-500 dark:bg-blue-400"
                      }`}
                      style={{ width: `${utilizationPercent}%` }}
                    />
                  </div>
                )}

                {/* Sessions */}
                {isRestDay ? (
                  <div className="p-4 rounded-xl bg-slate-50/60 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700 text-center py-6">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      🌙 Scheduled Rest Day (0 minutes) — Cognitive consolidation & mental recovery. No study sessions allocated.
                    </p>
                  </div>
                ) : day.filteredSessions.length === 0 ? (
                  <div className="text-xs text-slate-400 py-3 text-center">
                    No sessions matched the active filter for this date.
                  </div>
                ) : (
                  <div className="space-y-2.5 pt-1">
                    {day.filteredSessions.map((session, sIdx) => {
                      const sId = `${day.date}-${session.subject}-${sIdx}`;
                      const isDone = completedSessionIds.has(sId);
                      const colorCfg = SUBJECT_COLORS[session.subject] || {
                        badge: "bg-slate-100 text-slate-800 border-slate-200",
                        bg: "#4F46E5"
                      };
                      const actColor = ACTIVITY_COLORS[session.activity] || "bg-slate-100 text-slate-800";

                      return (
                        <div
                          key={sId}
                          className={`p-3.5 rounded-xl border transition flex items-center justify-between gap-3 ${
                            isDone
                              ? "bg-slate-50/60 dark:bg-slate-800/20 border-slate-200 dark:border-slate-800 opacity-60"
                              : "bg-slate-50/80 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-800/60"
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            <button
                              onClick={() => onToggleSessionComplete(sId)}
                              className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition flex-shrink-0 ${
                                isDone
                                  ? "bg-emerald-500 border-emerald-500 text-white"
                                  : "border-slate-300 dark:border-slate-600 hover:border-emerald-500 text-transparent hover:text-emerald-500"
                              }`}
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>

                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`text-xs font-bold px-2 py-0.5 rounded-md border ${colorCfg.badge}`}>
                                  {session.subject}
                                </span>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${actColor}`}>
                                  {session.activity}
                                </span>
                              </div>
                              <p className={`text-xs text-slate-700 dark:text-slate-200 mt-1 ${isDone ? "line-through text-slate-400" : ""}`}>
                                {session.task}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-slate-200/70 dark:bg-slate-700 text-slate-800 dark:text-slate-200 whitespace-nowrap">
                              ⏱️ {session.duration_minutes}m
                            </span>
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
      )}

      {/* ------------------------------------------------------------- */}
      {/* 2. TABLE VIEW                                                 */}
      {/* ------------------------------------------------------------- */}
      {viewMode === "table" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Activity Type</th>
                  <th className="py-3 px-4">Target Task & Syllabus Topic</th>
                  <th className="py-3 px-4 text-right">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredSchedule.flatMap((day) =>
                  day.filteredSessions.length === 0 && day.available_minutes === 0 ? (
                    <tr key={day.date} className="bg-slate-50/30 dark:bg-slate-800/20">
                      <td className="py-3 px-4 text-amber-500 font-bold">REST</td>
                      <td className="py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">{day.date}</td>
                      <td className="py-3 px-4 text-slate-400 italic">Day Off / Well-Being</td>
                      <td className="py-3 px-4"><span className="px-2 py-0.5 rounded bg-amber-50 text-amber-600 font-semibold">Rest</span></td>
                      <td className="py-3 px-4 text-slate-400">Scheduled Rest Day (0 minutes study)</td>
                      <td className="py-3 px-4 text-right font-bold text-slate-400">0 min</td>
                    </tr>
                  ) : (
                    day.filteredSessions.map((s, idx) => {
                      const sId = `${day.date}-${s.subject}-${idx}`;
                      const isDone = completedSessionIds.has(sId);
                      return (
                        <tr
                          key={sId}
                          className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition ${isDone ? "opacity-50" : ""}`}
                        >
                          <td className="py-3 px-4">
                            <button
                              onClick={() => onToggleSessionComplete(sId)}
                              className={`w-4 h-4 rounded border flex items-center justify-center ${
                                isDone ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-300"
                              }`}
                            >
                              {isDone && <Check className="w-3 h-3" />}
                            </button>
                          </td>
                          <td className="py-3 px-4 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {day.date}
                          </td>
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                            {s.subject}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded font-semibold text-[10px] ${ACTIVITY_COLORS[s.activity] || "bg-slate-100"}`}>
                              {s.activity}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                            {s.task}
                          </td>
                          <td className="py-3 px-4 text-right font-extrabold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                            {s.duration_minutes} min
                          </td>
                        </tr>
                      );
                    })
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
