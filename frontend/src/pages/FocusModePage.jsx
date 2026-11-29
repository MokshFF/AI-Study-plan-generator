import React, { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Play, Pause, RotateCcw, CheckCircle2, ArrowLeft, Orbit } from "lucide-react";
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

  const scopeRef = useRef(null);

  // Pick next uncompleted session from active plan if none explicitly passed
  const fallbackSession = (() => {
    const schedule = activePlan?.schedule || [];
    for (const day of schedule) {
      for (let i = 0; i < (day.sessions || []).length; i++) {
        const s = day.sessions[i];
        const id = `${day.date}-${s.subject}-${i}`;
        if (!completedIds.has(id)) {
          return { ...s, date: day.date, id };
        }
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

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(".focus-enter", {
        scale: 0.96,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: "power3.out",
      });
    },
    { scope: scopeRef }
  );

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formatted = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  const progressPct =
    initialSeconds > 0
      ? Math.round(((initialSeconds - secondsLeft) / initialSeconds) * 100)
      : 0;

  const r = 132;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ - (progressPct / 100) * circ;

  const handleComplete = () => {
    if (currentSession?.id && !completedIds.has(currentSession.id)) {
      toggleSessionComplete(currentSession.id);
    }
    setIsRunning(false);
    setFocusSession(null);
    setCurrentPage("dashboard");
  };

  return (
    <div
      ref={scopeRef}
      className="min-h-[100dvh] flex flex-col justify-between px-5 sm:px-10 py-6"
    >
      {/* Top Minimal Exit Bar */}
      <header className="focus-enter flex items-center justify-between">
        <button
          onClick={() => {
            setIsRunning(false);
            setCurrentPage("dashboard");
          }}
          className="px-3.5 py-2 rounded-md bg-[#11131B] hover:bg-[#171A25] border border-[#252834] text-xs font-mono text-[#9295A3] hover:text-[#F2F0EA] transition flex items-center gap-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          EXIT FOCUS INSTRUMENT
        </button>

        <div className="flex items-center gap-2 font-mono text-[11px] text-[#9295A3]">
          <Orbit className={`w-4 h-4 text-[#F5B544] ${isRunning ? "animate-spin" : ""}`} />
          <span>{isRunning ? "SESSION ACTIVE" : "STANDBY"}</span>
        </div>
      </header>

      {/* Center Focus Instrument */}
      <main className="my-auto py-8 flex flex-col items-center text-center space-y-8">
        <div className="focus-enter space-y-2 max-w-xl">
          <span className="editorial-label text-[#8B7CFF]">
            {currentSession ? `${currentSession.subject} · ${currentSession.activity}` : "FREE FOCUS BLOCK"}
          </span>
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#F2F0EA]">
            {currentSession ? currentSession.task : "Uninterrupted Deep Study Session"}
          </h1>
          {currentSession?.date && (
            <span className="font-mono text-xs text-[#9295A3] block">
              SCHEDULED DATE // {currentSession.date}
            </span>
          )}
        </div>

        {/* Orbital Countdown Ring */}
        <div className="focus-enter relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
          <svg viewBox="0 0 300 300" className="w-full h-full -rotate-90">
            <circle cx="150" cy="150" r={r} fill="none" stroke="#161924" strokeWidth="8" />
            <circle
              cx="150"
              cy="150"
              r="144"
              fill="none"
              stroke="#252834"
              strokeWidth="1"
              strokeDasharray="2 8"
            />
            <circle
              cx="150"
              cy="150"
              r={r}
              fill="none"
              stroke="#F5B544"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={dashOffset}
              className="transition-all duration-700"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="editorial-label text-[#9295A3]">REMAINING</span>
            <span className="font-mono text-5xl sm:text-6xl font-bold text-[#F2F0EA] tracking-tight tabular-nums mt-1">
              {formatted}
            </span>
            <span className="font-mono text-xs text-[#F5B544] mt-2">
              {progressPct}% ELAPSED
            </span>
          </div>
        </div>

        {/* Instrument Controls */}
        <div className="focus-enter flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className="px-7 py-3.5 rounded-md bg-[#F5B544] hover:bg-[#F7C266] text-[#090A0F] font-bold text-sm transition flex items-center gap-2"
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isRunning ? "Pause Timer" : "Start Focus"}
          </button>

          <button
            onClick={() => {
              setIsRunning(false);
              setSecondsLeft(initialSeconds);
            }}
            className="p-3.5 rounded-md bg-[#11131B] hover:bg-[#171A25] border border-[#252834] text-[#9295A3] hover:text-[#F2F0EA] transition"
            title="Reset Timer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {currentSession && (
            <button
              onClick={handleComplete}
              className="px-5 py-3.5 rounded-md bg-[#11131B] hover:bg-[#171A25] border border-[#252834] hover:border-[#F5B544]/50 text-[#F2F0EA] font-semibold text-sm transition flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-[#F5B544]" />
              Complete Session
            </button>
          )}
        </div>
      </main>

      <footer className="focus-enter text-center font-mono text-[10px] tracking-[0.16em] text-[#9295A3]/60">
        AFTERHOURS FOCUS INSTRUMENT // ZERO DISTRACTION PROTOCOL
      </footer>
    </div>
  );
}
