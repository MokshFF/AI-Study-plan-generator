import React, { useState, useEffect } from "react";
import { Play, Pause, RotateCcw, CheckCircle2 } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function FocusModePage() {
  const {
    activePlan,
    focusSession,
    setFocusSession,
    completedIds,
    toggleSessionComplete,
    setCurrentPage,
  } = useApp();

  const fallbackSession = (() => {
    const schedule = activePlan?.schedule || [];
    for (const day of schedule) {
      for (let i = 0; i < (day.sessions || []).length; i++) {
        const s = day.sessions[i];
        const id = `${day.date}-${s.subject}-${i}`;
        if (!completedIds.has(id)) return { ...s, date: day.date, id };
      }
    }
    return null;
  })();

  const currentSession = focusSession || fallbackSession;
  const initialSeconds = (currentSession?.duration_minutes || 45) * 60;

  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    setSecondsLeft((currentSession?.duration_minutes || 45) * 60);
    setIsRunning(false);
  }, [currentSession?.id, currentSession?.duration_minutes]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formatted = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  const handleComplete = () => {
    if (currentSession?.id && !completedIds.has(currentSession.id)) {
      toggleSessionComplete(currentSession.id);
    }
    setIsRunning(false);
    setFocusSession(null);
    setCurrentPage("dashboard");
  };

  return (
    <div className="max-w-xl mx-auto py-8">
      <div className="p-8 rounded-2xl bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-800 text-center space-y-6">
        <div className="space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            {currentSession ? `${currentSession.subject} · ${currentSession.activity}` : "Focus Session"}
          </span>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {currentSession ? currentSession.task : "Deep Study Block"}
          </h2>
        </div>

        <div className="py-6">
          <div className="text-6xl sm:text-7xl font-extrabold text-slate-900 dark:text-white tabular-nums tracking-tight">
            {formatted}
          </div>
          <p className="text-xs text-slate-400 mt-2">
            {isRunning ? "Session running..." : "Paused"}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className="px-6 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition flex items-center gap-2"
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isRunning ? "Pause" : "Start"}
          </button>

          <button
            onClick={() => {
              setIsRunning(false);
              setSecondsLeft(initialSeconds);
            }}
            className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {currentSession && (
            <button
              onClick={handleComplete}
              className="px-5 py-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-amber-500 text-sm font-semibold text-slate-700 dark:text-slate-200 transition flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Mark Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
