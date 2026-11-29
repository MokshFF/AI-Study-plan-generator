import React, { useState, useEffect } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Flame,
  CheckCircle2,
  Clock,
  Sparkles,
  BarChart2,
  Award
} from "lucide-react";
import { SUBJECT_COLORS } from "../utils/constants";
import RadarChart from "./RadarChart";

export default function ProgressTrackerView({
  activePlan,
  completedSessionIds = new Set(),
  activeFocusSession,
  onSessionDone,
}) {
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [timerMode, setTimerMode] = useState("pomodoro"); // pomodoro | shortBreak | longBreak
  const [selectedSubject, setSelectedSubject] = useState(
    activeFocusSession?.subject || activePlan?.subjects?.[0]?.name || "Data Structures & Algorithms"
  );

  useEffect(() => {
    let interval = null;
    if (isRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && isRunning) {
      setIsRunning(false);
      alert("🎉 Focus session completed! Great work!");
      if (activeFocusSession && onSessionDone) {
        onSessionDone(activeFocusSession.id);
      }
    }
    return () => clearInterval(interval);
  }, [isRunning, timerSeconds, activeFocusSession, onSessionDone]);

  const setMode = (mode, mins) => {
    setTimerMode(mode);
    setIsRunning(false);
    setTimerSeconds(mins * 60);
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const schedule = activePlan?.schedule || [];
  const subjects = activePlan?.subjects || [];

  // Calculate subject-wise minutes and completion
  const subjectStats = {};
  subjects.forEach((s) => {
    subjectStats[s.name] = { totalMins: 0, completedMins: 0, sessionsCount: 0 };
  });

  schedule.forEach((day) => {
    (day.sessions || []).forEach((s, idx) => {
      if (!subjectStats[s.subject]) {
        subjectStats[s.subject] = { totalMins: 0, completedMins: 0, sessionsCount: 0 };
      }
      subjectStats[s.subject].totalMins += s.duration_minutes || 0;
      subjectStats[s.subject].sessionsCount += 1;
      const sId = `${day.date}-${s.subject}-${idx}`;
      if (completedSessionIds.has(sId)) {
        subjectStats[s.subject].completedMins += s.duration_minutes || 0;
      }
    });
  });

  const totalAllMins = Object.values(subjectStats).reduce((acc, v) => acc + v.totalMins, 0);

  return (
    <div className="space-y-6 w-full pb-12 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          📈 Progress Tracker & 3D Focus Station
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Monitor your study velocity, streak milestones, and initiate focused Pomodoro study blocks.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: 3D Interactive Pomodoro Focus Sphere */}
        <div className="lg:col-span-6 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-center flex flex-col justify-between relative overflow-hidden card-3d">
          <div className="absolute top-0 right-0 p-8 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> 3D Pomodoro Focus Station
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {selectedSubject}
              </span>
            </div>

            {/* Timer Mode Pills */}
            <div className="flex justify-center gap-2 mt-4">
              <button
                onClick={() => setMode("pomodoro", 25)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
                  timerMode === "pomodoro" ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                25m Focus
              </button>
              <button
                onClick={() => setMode("shortBreak", 5)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
                  timerMode === "shortBreak" ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                5m Break
              </button>
              <button
                onClick={() => setMode("longBreak", 15)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition ${
                  timerMode === "longBreak" ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                15m Deep Break
              </button>
            </div>

            {/* Glowing Circular Timer Ring */}
            <div className="relative w-48 h-48 mx-auto my-6 flex items-center justify-center">
              <div
                className={`absolute inset-0 rounded-full border-4 border-indigo-500/20 transition-all duration-1000 ${
                  isRunning ? "scale-105 border-indigo-500/60 shadow-lg shadow-indigo-500/30" : ""
                }`}
              />
              <div className="text-center">
                <span className="text-4xl font-extrabold text-white tracking-wider font-mono">
                  {formatTime(timerSeconds)}
                </span>
                <span className="block text-xs font-semibold text-indigo-300 mt-1 uppercase tracking-wider">
                  {isRunning ? "Deep Focus Active" : "Paused"}
                </span>
              </div>
            </div>

            {/* Subject Selector */}
            <div className="max-w-xs mx-auto mb-4">
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 border border-slate-700"
              >
                {subjects.map((s, idx) => (
                  <option key={idx} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => setIsRunning(!isRunning)}
              className="px-6 py-2.5 rounded-xl font-extrabold text-sm text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/40 transition flex items-center gap-2"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isRunning ? "Pause" : "Start Focus"}
            </button>
            <button
              onClick={() => {
                setIsRunning(false);
                setTimerSeconds(timerMode === "pomodoro" ? 25 * 60 : timerMode === "shortBreak" ? 5 * 60 : 15 * 60);
              }}
              className="p-2.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700 transition"
              title="Reset Timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Study Velocity & Subject Time Allocation */}
        <div className="lg:col-span-6 space-y-5">
          {/* Streak Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 flex items-center justify-center shadow-inner">
                <Flame className="w-6 h-6 fill-amber-500" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Study Consistency Streak
                </span>
                <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  5-Day Streak 🔥
                </span>
              </div>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900">
              Active Daily Goal Met
            </span>
          </div>

          {/* Subject Allocation Breakdown */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <BarChart2 className="w-4 h-4 text-indigo-500" /> Subject Workload Distribution
              </span>
              <span className="text-xs font-bold text-slate-500">
                {totalAllMins > 0 ? `${(totalAllMins / 60).toFixed(1)}h total` : "0h"}
              </span>
            </div>

            <div className="space-y-3 pt-1">
              {Object.entries(subjectStats).map(([sName, data], idx) => {
                const pct = totalAllMins > 0 ? Math.round((data.totalMins / totalAllMins) * 100) : 0;
                const hours = (data.totalMins / 60).toFixed(1);
                const compHours = (data.completedMins / 60).toFixed(1);

                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-800 dark:text-slate-200">{sName}</span>
                      <span className="text-slate-500">
                        {compHours}h / {hours}h ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Subject Mastery Radar Chart */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm card-3d">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-teal-500" /> Subject Readiness & Focus Balance Radar
          </span>
          <span className="text-xs text-slate-400">Balanced allocation across all enrolled courses</span>
        </div>
        <div className="pt-4">
          <RadarChart
            data={Object.entries(subjectStats).map(([sName, data]) => ({
              label: sName,
              value: totalAllMins > 0 ? Math.min(100, Math.round((data.totalMins / totalAllMins) * 260)) : 50,
            }))}
          />
        </div>
      </div>
    </div>
  );
}
