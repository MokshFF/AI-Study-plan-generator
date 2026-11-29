import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Sparkles,
  Calendar,
  ArrowRight,
  Check,
  Play,
  Flame,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import OrbitalProgress from "../components/OrbitalProgress";

export default function DashboardPage() {
  const {
    activePlan,
    completedIds,
    toggleSessionComplete,
    setCurrentPage,
    launchFocusMode,
  } = useApp();

  const dashRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(".dash-reveal", {
        y: 14,
        opacity: 0,
        duration: 0.45,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform",
      });
    },
    { scope: dashRef }
  );

  // Greeting & Today's Date
  const now = new Date();
  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const todayFormatted = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const todayISO = now.toISOString().slice(0, 10);

  // Derive real metrics from activePlan
  const schedule = activePlan?.schedule || [];
  const subjects = activePlan?.subjects || [];

  let totalSessions = 0;
  let totalMinutes = 0;
  let totalAvailableMinutes = 0;
  let completedSessions = 0;
  let completedMinutes = 0;
  const allSessions = [];

  schedule.forEach((day) => {
    totalAvailableMinutes += day.available_minutes || 0;
    (day.sessions || []).forEach((s, idx) => {
      totalSessions += 1;
      totalMinutes += s.duration_minutes || 0;
      const id = `${day.date}-${s.subject}-${idx}`;
      const isDone = completedIds.has(id);
      if (isDone) {
        completedSessions += 1;
        completedMinutes += s.duration_minutes || 0;
      }
      allSessions.push({ ...s, date: day.date, id, isDone });
    });
  });

  // Today's planned study hours (matches todayISO if in window, else first active day)
  const todayEntry =
    schedule.find((d) => d.date === todayISO) ||
    schedule.find((d) => (d.sessions || []).length > 0) ||
    null;
  const todayPlannedHours = todayEntry
    ? ((todayEntry.used_minutes || 0) / 60).toFixed(1)
    : "0.0";

  const completionPct =
    totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;
  const utilizationPct =
    totalAvailableMinutes > 0
      ? Math.min(100, Math.round((totalMinutes / totalAvailableMinutes) * 100))
      : 0;

  // Upcoming deadlines sorted chronologically
  const deadlines = subjects
    .map((s) => {
      const exStr = s.examDate || s.exam_date;
      const diff = Math.ceil((new Date(exStr) - now) / (1000 * 60 * 60 * 24));
      return { ...s, examStr: exStr, diffDays: diff };
    })
    .sort((a, b) => a.diffDays - b.diffDays);

  const nextExam = deadlines[0];
  const readinessPct = nextExam
    ? Math.min(100, Math.max(35, 55 + Math.round(completionPct * 0.45)))
    : 0;

  const remainingSessions = allSessions.filter((s) => !s.isDone);
  const weakList = activePlan?.weakSubjects || activePlan?.weak_subjects || [];

  return (
    <div ref={dashRef} className="w-full space-y-6 pb-8">
      {/* Architectural Hero Focal Composition: Greeting + Telemetry + Orbital Focal Centerpiece */}
      <section className="dash-reveal ah-panel p-5 sm:p-7 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Greeting, Today's Overview & Primary Action */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <span className="editorial-label text-[#F5B544]">FOCUS WINDOW</span>
              <span className="font-mono text-xs text-[#9295A3]">{todayFormatted}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#F2F0EA]">
              {greeting}, Architect.
            </h1>
            <p className="text-sm text-[#9295A3] max-w-xl leading-relaxed">
              {activePlan
                ? `Active plan "${activePlan.title}" spans ${schedule.length} days with ${(totalMinutes / 60).toFixed(1)}h of structured preparation.`
                : "No study architecture is currently active. Generate a constraint-verified plan to begin."}
            </p>
          </div>

          {/* Asymmetric Telemetry Strip (NOT 4 identical boxes) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="p-4 rounded-lg bg-[#090A0F] border border-[#252834]">
              <span className="editorial-label block">TODAY&apos;S PLANNED</span>
              <div className="font-display text-2xl font-bold text-[#F5B544] mt-1 tabular-nums">
                {todayPlannedHours}h
              </div>
              <span className="font-mono text-[11px] text-[#9295A3] block mt-0.5">
                {todayEntry ? `${todayEntry.date}` : "No session scheduled"}
              </span>
            </div>

            <div className="p-4 rounded-lg bg-[#090A0F] border border-[#252834]">
              <span className="editorial-label block">COMPLETED SESSIONS</span>
              <div className="font-display text-2xl font-bold text-[#F2F0EA] mt-1 tabular-nums">
                {completedSessions}
                <span className="text-sm text-[#9295A3] font-normal"> / {totalSessions}</span>
              </div>
              <span className="font-mono text-[11px] text-[#9295A3] block mt-0.5">
                {(completedMinutes / 60).toFixed(1)}h logged
              </span>
            </div>

            <div className="p-4 rounded-lg bg-[#090A0F] border border-[#252834]">
              <span className="editorial-label block">REMAINING TASKS</span>
              <div className="font-display text-2xl font-bold text-[#F2F0EA] mt-1 tabular-nums">
                {remainingSessions.length}
              </div>
              <span className="font-mono text-[11px] text-[#9295A3] block mt-0.5">
                {((totalMinutes - completedMinutes) / 60).toFixed(1)}h remaining
              </span>
            </div>
          </div>

          {/* Primary Actions + Constraint-Derived Recommendation */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
            <button
              onClick={() => setCurrentPage("create-plan")}
              className="px-5 py-3 rounded-md bg-[#F5B544] hover:bg-[#F7C266] text-[#090A0F] font-bold text-xs sm:text-sm transition flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Generate My Study Plan
            </button>
            <button
              onClick={() => setCurrentPage("calendar")}
              className="px-5 py-3 rounded-md bg-[#090A0F] hover:bg-[#171A25] border border-[#252834] text-[#F2F0EA] font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-2"
            >
              Open Full Schedule
              <ArrowRight className="w-4 h-4 text-[#9295A3]" />
            </button>
          </div>

          {/* AI / Constraint Recommendation Bar (derived strictly from active plan state) */}
          {activePlan && (
            <div className="p-3.5 rounded-lg bg-[#8B7CFF]/10 border border-[#8B7CFF]/30 flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-[#8B7CFF] mt-0.5 flex-shrink-0" />
              <div className="text-xs text-[#F2F0EA] leading-relaxed">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#8B7CFF] font-semibold mr-2">
                  SOLVER GUIDANCE
                </span>
                {nextExam
                  ? `Prioritize ${nextExam.name} (exam ${nextExam.examStr}). ${
                      weakList.length > 0
                        ? `High-priority boost active for ${weakList.join(", ")}.`
                        : "Balanced allocation active across all subjects."
                    }`
                  : "All scheduled exam dates have concluded."}
              </div>
            </div>
          )}
        </div>

        {/* Right: Large Orbital Progress Focal Point */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center py-2 border-t lg:border-t-0 lg:border-l border-[#252834] pt-6 lg:pt-2 lg:pl-6">
          <OrbitalProgress
            completionPct={completionPct}
            utilizationPct={utilizationPct}
            readinessPct={readinessPct}
            completedCount={completedSessions}
            totalCount={totalSessions}
          />
        </div>
      </section>

      {/* Lower Workspace: Upcoming Deadlines & Next Focus Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upcoming Deadlines (5 cols) */}
        <section className="dash-reveal lg:col-span-5 ah-panel p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#252834]">
            <div>
              <span className="editorial-label block">LEARNING FREQUENCY</span>
              <h2 className="font-display text-base font-semibold text-[#F2F0EA] mt-0.5">
                Upcoming Deadlines
              </h2>
            </div>
            <span className="font-mono text-xs text-[#F5B544]">{deadlines.length} EXAMS</span>
          </div>

          {deadlines.length === 0 ? (
            <div className="py-10 text-center space-y-2 border border-dashed border-[#252834] rounded-lg">
              <AlertTriangle className="w-5 h-5 text-[#9295A3] mx-auto" />
              <p className="text-xs text-[#9295A3]">No examination deadlines registered.</p>
              <button
                onClick={() => setCurrentPage("create-plan")}
                className="text-xs font-semibold text-[#F5B544] hover:underline"
              >
                Configure subjects &rarr;
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {deadlines.map((d, idx) => {
                const isWeak = weakList.includes(d.name) || d.isWeak;
                return (
                  <div
                    key={idx}
                    className="p-3.5 rounded-lg bg-[#090A0F] border border-[#252834] hover:border-[#F5B544]/40 transition flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs sm:text-sm font-semibold text-[#F2F0EA] truncate">
                          {d.name}
                        </span>
                        {isWeak && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-[#F5B544]/15 text-[#F5B544] border border-[#F5B544]/30">
                            <Flame className="w-2.5 h-2.5" /> PRIORITY
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[11px] text-[#9295A3] block mt-0.5">
                        EXAM DATE: {d.examStr}
                      </span>
                    </div>

                    <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded bg-[#161924] border border-[#252834] text-[#F2F0EA] whitespace-nowrap">
                      {d.diffDays > 0 ? `${d.diffDays}D` : d.diffDays === 0 ? "TODAY" : "DONE"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Remaining Study Queue (7 cols) */}
        <section className="dash-reveal lg:col-span-7 ah-panel p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#252834]">
            <div>
              <span className="editorial-label block">NEXT EXECUTION QUEUE</span>
              <h2 className="font-display text-base font-semibold text-[#F2F0EA] mt-0.5">
                Upcoming Study Sessions
              </h2>
            </div>
            <button
              onClick={() => setCurrentPage("tasks")}
              className="font-mono text-[11px] text-[#F5B544] hover:underline flex items-center gap-1"
            >
              VIEW ALL <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {remainingSessions.length === 0 ? (
            <div className="py-10 text-center space-y-3 border border-dashed border-[#252834] rounded-lg">
              <p className="text-xs text-[#9295A3]">
                All scheduled sessions completed or no active plan loaded.
              </p>
              <button
                onClick={() => setCurrentPage("create-plan")}
                className="px-4 py-2 rounded-md bg-[#F5B544] text-[#090A0F] font-semibold text-xs"
              >
                Generate My Study Plan
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {remainingSessions.slice(0, 5).map((s) => (
                <div
                  key={s.id}
                  className="p-3.5 rounded-lg bg-[#090A0F] border border-[#252834] hover:border-[#F5B544]/40 transition flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <button
                      onClick={() => toggleSessionComplete(s.id)}
                      className="mt-0.5 w-5 h-5 rounded border border-[#252834] hover:border-[#F5B544] flex items-center justify-center text-transparent hover:text-[#F5B544] transition flex-shrink-0"
                      aria-label="Complete session"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs sm:text-sm font-semibold text-[#F2F0EA] truncate">
                          {s.subject}
                        </span>
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#161924] text-[#8B7CFF] border border-[#252834]">
                          {s.activity.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-xs text-[#9295A3] truncate mt-0.5">{s.task}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="hidden sm:inline font-mono text-[11px] text-[#9295A3]">
                      {s.date}
                    </span>
                    <span className="font-mono text-xs font-semibold px-2 py-1 rounded bg-[#161924] border border-[#252834] text-[#F5B544] flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {s.duration_minutes}m
                    </span>
                    <button
                      onClick={() => launchFocusMode(s)}
                      className="p-2 rounded-md bg-[#161924] hover:bg-[#F5B544] text-[#9295A3] hover:text-[#090A0F] border border-[#252834] transition"
                      title="Launch Focus Mode"
                    >
                      <Play className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
