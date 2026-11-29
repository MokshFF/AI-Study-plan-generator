import React, { useState, useEffect, useMemo } from "react";
import {
  Calendar as CalendarIcon,
  Check,
  Play,
  Pause,
  PlusCircle,
  ArrowUpRight,
  ArrowDownRight,
  Maximize2,
  Clock,
  BookOpen,
  Sparkles,
  ArrowRight,
} from "lucide-react";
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

function getSubjectColor(subjectName, index = 0) {
  if (SUBJECT_COLORS[subjectName]?.bg) return SUBJECT_COLORS[subjectName].bg;
  return FALLBACK_PALETTE[index % FALLBACK_PALETTE.length];
}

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

  // Map each subject to a consistent color
  const subjectColorMap = useMemo(() => {
    const map = {};
    subjects.forEach((s, idx) => {
      map[s.name] = getSubjectColor(s.name, idx);
    });
    return map;
  }, [subjects]);

  // Compute real metrics from activePlan
  const {
    totalSessions,
    totalMinutes,
    completedSessions,
    completedMinutes,
    pendingSessions,
    dayStats,
  } = useMemo(() => {
    let totalS = 0;
    let totalM = 0;
    let compS = 0;
    let compM = 0;
    const pending = [];
    const days = [];

    schedule.forEach((day) => {
      let dayPlanned = 0;
      let dayDone = 0;
      (day.sessions || []).forEach((s, idx) => {
        totalS += 1;
        const mins = s.duration_minutes || 0;
        totalM += mins;
        dayPlanned += mins;
        const id = `${day.date}-${s.subject}-${idx}`;
        if (completedIds.has(id)) {
          compS += 1;
          compM += mins;
          dayDone += mins;
        } else {
          pending.push({
            ...s,
            date: day.date,
            id,
            isWeak: weakSet.has(s.subject),
          });
        }
      });
      days.push({
        date: day.date,
        planned: dayPlanned,
        done: dayDone,
        sessions: day.sessions || [],
      });
    });

    return {
      totalSessions: totalS,
      totalMinutes: totalM,
      completedSessions: compS,
      completedMinutes: compM,
      pendingSessions: pending,
      dayStats: days,
    };
  }, [schedule, completedIds, weakSet]);

  const progressPct =
    totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;

  // Prioritize weak subjects first in Priority Tasks
  const priorityTasks = useMemo(() => {
    return [...pendingSessions]
      .sort((a, b) => Number(b.isWeak) - Number(a.isWeak))
      .slice(0, 3);
  }, [pendingSessions]);

  // Calendar week strip (first 7 days or current window)
  const calendarDays = schedule.slice(0, 7);
  const [selectedDayDate, setSelectedDayDate] = useState(
    () => calendarDays[0]?.date || ""
  );

  useEffect(() => {
    if (calendarDays.length > 0 && !calendarDays.some((d) => d.date === selectedDayDate)) {
      setSelectedDayDate(calendarDays[0].date);
    }
  }, [activePlan?.id, calendarDays, selectedDayDate]);

  const selectedDayObj =
    calendarDays.find((d) => d.date === selectedDayDate) || calendarDays[0] || null;

  // Upcoming exams
  const deadlines = useMemo(() => {
    return subjects
      .map((s) => {
        const exStr = s.examDate || s.exam_date;
        const diff = Math.ceil((new Date(exStr) - now) / (1000 * 60 * 60 * 24));
        return { ...s, examStr: exStr, diffDays: diff };
      })
      .sort((a, b) => a.diffDays - b.diffDays);
  }, [subjects]);

  // Mini Focus Mode Widget State
  const nextFocusTask = priorityTasks[0] || null;
  const defaultFocusSecs = (nextFocusTask?.duration_minutes || 25) * 60;
  const [miniSeconds, setMiniSeconds] = useState(defaultFocusSecs);
  const [miniRunning, setMiniRunning] = useState(false);

  useEffect(() => {
    setMiniRunning(false);
    setMiniSeconds((nextFocusTask?.duration_minutes || 25) * 60);
  }, [nextFocusTask?.id]);

  useEffect(() => {
    if (!miniRunning) return;
    const timer = setInterval(() => {
      setMiniSeconds((prev) => {
        if (prev <= 1) {
          setMiniRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [miniRunning]);

  const minsDisplay = String(Math.floor(miniSeconds / 60)).padStart(2, "0");
  const secsDisplay = String(miniSeconds % 60).padStart(2, "0");
  const focusProgress =
    defaultFocusSecs > 0 ? (defaultFocusSecs - miniSeconds) / defaultFocusSecs : 0;
  const ringCircumference = 2 * Math.PI * 44;

  // Mini bar chart values (first 5 active days)
  const kpiBars = dayStats.slice(0, 5);
  const maxBarMins = Math.max(...kpiBars.map((d) => d.planned), 60);

  // Arc gauge math for Planned Hours card
  const arcTotal = 126;
  const arcOffset = arcTotal - (arcTotal * Math.min(progressPct, 100)) / 100;

  return (
    <div className="space-y-5 pb-8">
      {/* Landing Hero Title Banner (No background images) */}
      <div className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-4 sm:p-7 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1E88F5]/10 text-[#1E88F5] dark:text-[#60A5FA] text-[11px] sm:text-xs font-semibold mb-2.5 max-w-full">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{todayStr} {activePlan ? `• ${activePlan.title}` : ""}</span>
            </div>
            <h2 className="text-xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.18]">
              Conquer Every Deadline with{" "}
              <span className="text-[#1E88F5]">
                Smart, Conflict-Free Study Plans
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
              {greeting}! Turn strict exam deadlines, tough subjects, and daily
              focus hours into a balanced, zero-overrun timetable in
              milliseconds.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <button
              onClick={() => setCurrentPage("create-plan")}
              className="px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-[#1E88F5] hover:bg-[#1574D6] text-white font-semibold text-sm transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              Generate a New Study Plan
            </button>
            <button
              onClick={() => setCurrentPage("calendar")}
              className="px-4 py-2.5 sm:py-3 rounded-xl bg-slate-100 dark:bg-[#0B0D13] border border-slate-200 dark:border-slate-700 hover:border-[#1E88F5] text-slate-800 dark:text-slate-200 font-semibold text-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              Timetable <ArrowRight className="w-4 h-4 text-[#1E88F5]" />
            </button>
          </div>
        </div>
      </div>

      {/* Top Row: 4 Bento KPI Cards (2-col on mobile, 4-col on desktop) */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Sessions Completed */}
        <div className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex items-end justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Sessions Completed
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                {completedSessions}
              </span>
              <ArrowUpRight className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              of {totalSessions} planned
            </div>
          </div>
          {/* Mini Vertical Bars */}
          <div className="flex items-end gap-1.5 h-12">
            {(kpiBars.length > 0 ? kpiBars : [{ planned: 60 }, { planned: 120 }, { planned: 90 }, { planned: 150 }, { planned: 80 }]).map(
              (d, i) => {
                const h = Math.max(18, Math.round((d.planned / maxBarMins) * 44));
                const isPeak = i === 2;
                return (
                  <div
                    key={i}
                    style={{ height: `${h}px` }}
                    className={`w-2.5 rounded-t-md transition-all ${
                      isPeak
                        ? "bg-emerald-500"
                        : "bg-slate-100 dark:bg-slate-800"
                    }`}
                  />
                );
              }
            )}
          </div>
        </div>

        {/* Card 2: Completion Rate */}
        <div className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex items-end justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Completion Rate
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                {progressPct}%
              </span>
              <ArrowUpRight className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              {(completedMinutes / 60).toFixed(1)}h completed
            </div>
          </div>
          {/* Mini Sparkline SVG */}
          <svg viewBox="0 0 80 40" className="w-20 h-11 overflow-visible">
            <defs>
              <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0 34 C15 34, 24 28, 36 18 C48 8, 58 6, 80 14 L80 40 L0 40 Z"
              fill="url(#sparkFill)"
            />
            <path
              d="M0 34 C15 34, 24 28, 36 18 C48 8, 58 6, 80 14"
              fill="none"
              stroke="#10B981"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="56" cy="9" r="3" fill="#10B981" />
          </svg>
        </div>

        {/* Card 3: Study Hours Planned */}
        <div className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex items-end justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Study Hours Planned
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                {(totalMinutes / 60).toFixed(1)}h
              </span>
              <ArrowUpRight className="w-4 h-4 text-sky-500" />
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              {schedule.length} scheduled days
            </div>
          </div>
          {/* Semicircular Arc Gauge */}
          <svg viewBox="0 0 100 56" className="w-20 h-12">
            <path
              d="M 10 50 A 40 40 0 0 1 90 50"
              fill="none"
              stroke="currentColor"
              className="text-slate-100 dark:text-slate-800"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M 10 50 A 40 40 0 0 1 90 50"
              fill="none"
              stroke="#0EA5E9"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={arcTotal}
              strokeDashoffset={arcOffset}
            />
          </svg>
        </div>

        {/* Card 4: Remaining Tasks */}
        <div className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex items-end justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Remaining Tasks
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                {pendingSessions.length}
              </span>
              {pendingSessions.length > 0 ? (
                <ArrowDownRight className="w-4 h-4 text-rose-500" />
              ) : (
                <Check className="w-4 h-4 text-emerald-500" />
              )}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              {subjects.length} active subjects
            </div>
          </div>
          <div className="flex items-end gap-1.5 h-12">
            <div className="w-5 h-7 rounded-md bg-slate-100 dark:bg-slate-800" />
            <div className="w-5 h-9 rounded-md bg-slate-100 dark:bg-slate-800" />
            <div className="w-5 h-6 rounded-md bg-rose-500/80" />
          </div>
        </div>
      </div>

      {/* Main Bento Grid (3 Columns on Desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Priority Tasks + Week Workload */}
        <div className="lg:col-span-4 space-y-5">
          {/* Priority Tasks */}
          <div className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Priority Tasks
              </h3>
              <button
                onClick={() => setCurrentPage("calendar")}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                See All
              </button>
            </div>

            {priorityTasks.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                All planned tasks are completed!
              </div>
            ) : (
              <div className="space-y-3">
                {priorityTasks.map((task) => {
                  const color = subjectColorMap[task.subject] || "#F59E0B";
                  return (
                    <div
                      key={task.id}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0B0D13] border border-slate-200/70 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span
                          style={{ backgroundColor: color }}
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold text-white truncate max-w-[170px]"
                        >
                          {task.subject}
                        </span>
                        <span className="text-[11px] font-medium text-slate-400 shrink-0">
                          {task.duration_minutes}m
                        </span>
                      </div>

                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {task.topic || task.activity_type || "Study Session"}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {task.date} • {task.activity_type || "Focus"}
                          </div>
                        </div>

                        <button
                          onClick={() => toggleSessionComplete(task.id)}
                          title="Mark completed"
                          className="w-6 h-6 rounded-md border border-slate-300 dark:border-slate-600 hover:border-emerald-500 hover:bg-emerald-500/10 flex items-center justify-center shrink-0 mt-0.5 transition cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5 text-slate-400 hover:text-emerald-500" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Week Workload */}
          <div className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
              Week Workload
            </h3>

            {schedule.length === 0 ? (
              <div className="text-xs text-slate-400 py-4 text-center">
                No workload data yet.
              </div>
            ) : (
              <>
                <div className="flex items-end justify-between gap-1.5 h-24 pt-2">
                  {schedule.slice(0, 14).map((day, idx) => {
                    const mins = day.used_minutes || 0;
                    const maxDayMins = Math.max(
                      ...schedule.map((d) => d.used_minutes || 0),
                      180
                    );
                    const pctHeight = mins > 0 ? Math.max(18, Math.round((mins / maxDayMins) * 100)) : 8;
                    const primarySubj = day.sessions?.[0]?.subject;
                    const barColor =
                      mins > 0
                        ? subjectColorMap[primarySubj] || FALLBACK_PALETTE[idx % FALLBACK_PALETTE.length]
                        : "#CBD5E1";

                    return (
                      <div
                        key={day.date}
                        title={`${day.date}: ${mins} mins`}
                        className="flex-1 flex flex-col items-center justify-end h-full"
                      >
                        <div
                          style={{
                            height: `${pctHeight}%`,
                            backgroundColor: barColor,
                          }}
                          className="w-full max-w-[10px] rounded-full transition-all opacity-90 hover:opacity-100"
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Subject Color Legend */}
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                  {subjects.map((s) => (
                    <div key={s.id || s.name} className="flex items-center gap-1.5">
                      <span
                        style={{ backgroundColor: subjectColorMap[s.name] }}
                        className="w-2 h-2 rounded-xs shrink-0"
                      />
                      <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400 truncate max-w-[130px]">
                        {s.name}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* CENTER COLUMN: Interactive Calendar & Time-Slots */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Calendar
              </h3>
            </div>
            <button
              onClick={() => setCurrentPage("calendar")}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              Full Timetable
            </button>
          </div>

          {calendarDays.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-slate-400 mb-3">No schedule generated yet.</p>
              <button
                onClick={() => setCurrentPage("create-plan")}
                className="px-4 py-2 rounded-lg bg-[#1E88F5] hover:bg-[#1574D6] text-white font-semibold text-xs cursor-pointer"
              >
                Create Plan
              </button>
            </div>
          ) : (
            <>
              {/* 7-Day Interactive Strip */}
              <div className="grid grid-cols-7 gap-1.5 pb-4 border-b border-slate-100 dark:border-slate-800">
                {calendarDays.map((day) => {
                  const dObj = new Date(`${day.date}T00:00:00`);
                  const dayNum = dObj.getDate();
                  const dayWord = dObj.toLocaleDateString("en-US", { weekday: "short" });
                  const isSelected = selectedDayObj?.date === day.date;

                  return (
                    <button
                      key={day.date}
                      onClick={() => setSelectedDayDate(day.date)}
                      className={`py-2 px-1 rounded-xl flex flex-col items-center justify-center transition cursor-pointer ${
                        isSelected
                          ? "bg-[#1E88F5] text-white shadow-sm"
                          : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      <span className="text-sm font-bold leading-tight">{dayNum}</span>
                      <span
                        className={`text-[10px] font-medium mt-0.5 ${
                          isSelected ? "text-blue-100" : "text-slate-400"
                        }`}
                      >
                        {dayWord}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Day Time-Slotted Blocks */}
              <div className="mt-4 space-y-2.5">
                {selectedDayObj?.sessions?.length ? (
                  selectedDayObj.sessions.map((s, idx) => {
                    const id = `${selectedDayObj.date}-${s.subject}-${idx}`;
                    const done = completedIds.has(id);
                    const color = subjectColorMap[s.subject] || "#3B82F6";

                    return (
                      <div
                        key={id}
                        style={{ borderLeftColor: color }}
                        className={`p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-800 border-l-4 bg-slate-50/70 dark:bg-[#0B0D13] flex items-center justify-between gap-3 transition ${
                          done ? "opacity-55" : ""
                        }`}
                      >
                        <div className="min-w-0">
                          <div
                            className={`text-sm font-semibold text-slate-900 dark:text-white truncate ${
                              done ? "line-through" : ""
                            }`}
                          >
                            {s.subject}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {s.topic || s.activity_type} • {s.duration_minutes} min
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => launchFocusMode({ ...s, date: selectedDayObj.date })}
                            className="px-2.5 py-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 hover:bg-[#1E88F5] hover:text-white text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
                          >
                            Focus
                          </button>
                          <button
                            onClick={() => toggleSessionComplete(id)}
                            className={`w-6 h-6 rounded-md border flex items-center justify-center transition cursor-pointer ${
                              done
                                ? "bg-emerald-500 border-emerald-500 text-white"
                                : "border-slate-300 dark:border-slate-600 text-transparent hover:border-emerald-500"
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-100/60 dark:bg-slate-800/30 text-center">
                    <div className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                      Scheduled Rest Day
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      No study blocks assigned for {selectedDayObj?.date}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* RIGHT COLUMN: Focus Mode Widget + Upcoming Exams */}
        <div className="lg:col-span-3 space-y-5">
          {/* Focus Mode Accent Card (Reference 1 inspired) */}
          <div className="rounded-2xl bg-gradient-to-br from-[#1E88F5] to-[#0B6FE0] text-white p-5 shadow-md flex flex-col items-center text-center">
            <div className="w-full flex items-center justify-between">
              <span className="text-sm font-bold">Focus Mode</span>
              <button
                onClick={() =>
                  launchFocusMode(
                    nextFocusTask || {
                      subject: "Study Session",
                      topic: "Deep Focus",
                      duration_minutes: 25,
                    }
                  )
                }
                title="Open Full Focus Mode"
                className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 transition cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs text-blue-100 truncate max-w-full mt-0.5">
              {nextFocusTask ? nextFocusTask.subject : "Deep Focus Session"}
            </p>

            {/* Circular Timer Ring */}
            <div className="relative w-32 h-32 my-4 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="6"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringCircumference * (1 - focusProgress)}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute text-2xl font-bold tracking-tight tabular-nums">
                {minsDisplay}:{secsDisplay}
              </div>
            </div>

            <button
              onClick={() => setMiniRunning((r) => !r)}
              className="w-full py-2.5 rounded-xl bg-white text-[#0B6FE0] hover:bg-blue-50 font-bold text-sm transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              {miniRunning ? (
                <>
                  <Pause className="w-4 h-4" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" /> Start
                </>
              )}
            </button>
          </div>

          {/* Upcoming Exams Card */}
          <div className="rounded-2xl bg-white dark:bg-[#131620] border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3">
              Upcoming Exams
            </h3>

            {deadlines.length === 0 ? (
              <div className="py-4 text-center">
                <BookOpen className="w-6 h-6 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  No Upcoming Exams
                </div>
                <button
                  onClick={() => setCurrentPage("create-plan")}
                  className="mt-3 w-full py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  Schedule a Study Plan
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {deadlines.slice(0, 4).map((d, idx) => (
                  <div
                    key={d.id || idx}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-[#0B0D13] border border-slate-200/60 dark:border-slate-800"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {d.name}
                      </div>
                      <div className="text-[11px] text-slate-400">{d.examStr}</div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-bold shrink-0 ${
                        d.diffDays <= 3
                          ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                          : "bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {d.diffDays > 0 ? `${d.diffDays}d` : d.diffDays === 0 ? "Today" : "Done"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
