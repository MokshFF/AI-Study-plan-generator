import React, { useState } from "react";
import {
  Calendar as CalendarIcon,
  Clock,
  Check,
  Play,
  Download,
  Printer,
  ChevronLeft,
  ChevronRight,
  Moon,
  Trash2,
} from "lucide-react";
import { useApp } from "../context/AppContext";

const SUBJECT_ACCENTS = [
  "#F5B544", // Amber
  "#8B7CFF", // Violet
  "#38BDF8", // Sky
  "#34D399", // Emerald
  "#FB7185", // Rose
];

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

  const schedule = activePlan?.schedule || [];
  const subjects = activePlan?.subjects || [];
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState(null);

  const getSubjectColor = (subName) => {
    const idx = subjects.findIndex((s) => s.name === subName);
    return SUBJECT_ACCENTS[(idx >= 0 ? idx : 0) % SUBJECT_ACCENTS.length];
  };

  // Chunk schedule into 7-day weeks
  const weeks = [];
  for (let i = 0; i < schedule.length; i += 7) {
    weeks.push(schedule.slice(i, i + 7));
  }
  const currentWeek = weeks[Math.min(weekOffset, Math.max(0, weeks.length - 1))] || [];
  const visibleDays = selectedDate
    ? schedule.filter((d) => d.date === selectedDate)
    : currentWeek;

  // Format sequential afterhours time-blocks starting at 18:00
  const getTimeSlot = (sessions, index) => {
    let startMin = 18 * 60;
    for (let i = 0; i < index; i++) {
      startMin += (sessions[i].duration_minutes || 45) + 15; // 15m break
    }
    const endMin = startMin + (sessions[index].duration_minutes || 45);
    const fmt = (m) => {
      const hh = Math.floor(m / 60) % 24;
      const mm = m % 60;
      return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
    };
    return `${fmt(startMin)} – ${fmt(endMin)}`;
  };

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
    a.download = `AFTERHOURS_${(activePlan?.title || "Plan").replace(/\s+/g, "_")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!activePlan || schedule.length === 0) {
    return (
      <div className="ah-panel p-12 text-center space-y-4">
        <CalendarIcon className="w-8 h-8 text-[#F5B544] mx-auto" />
        <h2 className="font-display text-xl font-bold text-[#F2F0EA]">
          No Study Schedule Active
        </h2>
        <p className="text-xs text-[#9295A3] max-w-md mx-auto">
          Generate a constraint-verified study plan to populate your weekly calendar and time-blocked daily schedule.
        </p>
        <button
          onClick={() => setCurrentPage("create-plan")}
          className="px-5 py-2.5 rounded-md bg-[#F5B544] text-[#090A0F] font-bold text-xs"
        >
          Generate My Study Plan
        </button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 pb-10">
      {/* Top Toolbar: Plan Switcher + Exports */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="editorial-label text-[#F5B544]">SCHEDULE &amp; CALENDAR</span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F2F0EA] mt-1">
            {activePlan.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          {plans.length > 1 && (
            <select
              value={activePlanId}
              onChange={(e) => {
                setActivePlanId(e.target.value);
                setSelectedDate(null);
                setWeekOffset(0);
              }}
              className="px-3 py-2 rounded-md bg-[#11131B] border border-[#252834] text-xs font-medium text-[#F2F0EA]"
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
            className="px-3 py-2 rounded-md bg-[#11131B] hover:bg-[#171A25] border border-[#252834] text-xs font-medium text-[#F2F0EA] flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-[#F5B544]" />
            Export CSV
          </button>

          <button
            onClick={() => window.print()}
            className="px-3 py-2 rounded-md bg-[#11131B] hover:bg-[#171A25] border border-[#252834] text-xs font-medium text-[#F2F0EA] flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5 text-[#8B7CFF]" />
            Print / PDF
          </button>

          {plans.length > 1 && (
            <button
              onClick={() => deletePlan(activePlan.id)}
              className="p-2 rounded-md bg-[#11131B] hover:bg-rose-950/40 border border-[#252834] hover:border-rose-500/40 text-[#9295A3] hover:text-rose-400 transition"
              title="Delete active plan"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Weekly Calendar Strip */}
      <section className="ah-panel p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="editorial-label text-[#F5B544]">
              WEEK {weekOffset + 1} OF {Math.max(1, weeks.length)}
            </span>
            {selectedDate && (
              <button
                onClick={() => setSelectedDate(null)}
                className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#161924] border border-[#252834] text-[#8B7CFF] hover:text-[#F2F0EA]"
              >
                SHOW FULL WEEK
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 no-print">
            <button
              onClick={() => {
                setWeekOffset((w) => Math.max(0, w - 1));
                setSelectedDate(null);
              }}
              disabled={weekOffset === 0}
              className="p-1.5 rounded-md bg-[#090A0F] border border-[#252834] text-[#9295A3] hover:text-[#F2F0EA] disabled:opacity-30"
              aria-label="Previous week"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setWeekOffset((w) => Math.min(weeks.length - 1, w + 1));
                setSelectedDate(null);
              }}
              disabled={weekOffset >= weeks.length - 1}
              className="p-1.5 rounded-md bg-[#090A0F] border border-[#252834] text-[#9295A3] hover:text-[#F2F0EA] disabled:opacity-30"
              aria-label="Next week"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {currentWeek.map((day) => {
            const dObj = new Date(day.date + "T00:00:00");
            const weekday = dObj.toLocaleDateString("en-US", { weekday: "short" });
            const dayNum = dObj.getDate();
            const isSelected = selectedDate === day.date;
            const isRest = day.available_minutes === 0 || day.sessions.length === 0;

            return (
              <button
                key={day.date}
                onClick={() => setSelectedDate(isSelected ? null : day.date)}
                className={`p-3 rounded-lg border text-left transition ${
                  isSelected
                    ? "bg-[#171A25] border-[#F5B544]"
                    : "bg-[#090A0F] border-[#252834] hover:border-[#9295A3]/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase text-[#9295A3]">{weekday}</span>
                  <span className="font-display text-base font-bold text-[#F2F0EA]">{dayNum}</span>
                </div>

                <div className="mt-2.5 flex items-center gap-1 flex-wrap min-h-[10px]">
                  {isRest ? (
                    <span className="font-mono text-[9px] text-[#9295A3]">REST</span>
                  ) : (
                    day.sessions.map((s, idx) => (
                      <span
                        key={idx}
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: getSubjectColor(s.subject) }}
                        title={s.subject}
                      />
                    ))
                  )}
                </div>

                <div className="font-mono text-[10px] text-[#9295A3] mt-2">
                  {day.used_minutes}m / {day.available_minutes}m
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Time-Blocked Daily Schedule Timeline */}
      <section className="space-y-4">
        {visibleDays.map((day) => {
          const dObj = new Date(day.date + "T00:00:00");
          const heading = dObj.toLocaleDateString("en-US", {
            weekday: "long",
            month: "short",
            day: "numeric",
          });
          const utilPct =
            day.available_minutes > 0
              ? Math.min(100, Math.round((day.used_minutes / day.available_minutes) * 100))
              : 0;

          return (
            <div key={day.date} className="ah-panel p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#252834]">
                <div className="flex items-center gap-3">
                  <span className="font-display text-base font-semibold text-[#F2F0EA]">
                    {heading}
                  </span>
                  <span className="font-mono text-xs text-[#9295A3]">{day.date}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-28 h-1.5 rounded-full bg-[#090A0F] border border-[#252834] overflow-hidden">
                    <div
                      className="h-full bg-[#F5B544]"
                      style={{ width: `${utilPct}%` }}
                    />
                  </div>
                  <span className="font-mono text-xs text-[#F5B544]">
                    {day.used_minutes} / {day.available_minutes}m
                  </span>
                </div>
              </div>

              {day.sessions.length === 0 ? (
                <div className="p-4 rounded-lg bg-[#090A0F] border border-dashed border-[#252834] flex items-center gap-3 text-xs text-[#9295A3]">
                  <Moon className="w-4 h-4 text-[#F5B544]" />
                  <span>Scheduled Rest Day — 0 study minutes allocated for cognitive recovery.</span>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {day.sessions.map((s, sIdx) => {
                    const sId = `${day.date}-${s.subject}-${sIdx}`;
                    const isDone = completedIds.has(sId);
                    const accent = getSubjectColor(s.subject);

                    return (
                      <div
                        key={sId}
                        className={`p-3.5 rounded-lg bg-[#090A0F] border border-[#252834] flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                          isDone ? "opacity-55" : "hover:border-[#F5B544]/40"
                        }`}
                        style={{ borderLeftWidth: "3px", borderLeftColor: accent }}
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <button
                            onClick={() => toggleSessionComplete(sId)}
                            className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center transition flex-shrink-0 ${
                              isDone
                                ? "bg-[#F5B544] border-[#F5B544] text-[#090A0F]"
                                : "border-[#252834] hover:border-[#F5B544] text-transparent"
                            }`}
                            aria-label="Toggle session completion"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <span className="font-mono text-[11px] text-[#9295A3]">
                                {getTimeSlot(day.sessions, sIdx)}
                              </span>
                              <span className="text-xs sm:text-sm font-semibold text-[#F2F0EA]">
                                {s.subject}
                              </span>
                              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#161924] text-[#8B7CFF] border border-[#252834]">
                                {s.activity.toUpperCase()}
                              </span>
                            </div>
                            <p
                              className={`text-xs text-[#9295A3] mt-1 ${
                                isDone ? "line-through" : ""
                              }`}
                            >
                              {s.task}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
                          <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded bg-[#161924] border border-[#252834] text-[#F5B544] flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {s.duration_minutes}m
                          </span>
                          <button
                            onClick={() => launchFocusMode({ ...s, date: day.date, id: sId })}
                            className="p-2 rounded-md bg-[#161924] hover:bg-[#F5B544] text-[#9295A3] hover:text-[#090A0F] border border-[#252834] transition no-print"
                            title="Enter Focus Mode"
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
      </section>
    </div>
  );
}
