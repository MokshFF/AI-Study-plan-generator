import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { BarChart3 } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function AnalyticsPage() {
  const { activePlan, completedIds, setCurrentPage } = useApp();
  const chartRef = useRef(null);

  const schedule = activePlan?.schedule || [];
  const subjects = activePlan?.subjects || [];

  let totalMinutes = 0;
  let completedMinutes = 0;
  let totalSessions = 0;
  let completedSessions = 0;
  let activeDaysCompleted = 0;

  const subjectTotals = {};
  subjects.forEach((s) => {
    subjectTotals[s.name] = { planned: 0, completed: 0 };
  });

  const dailySeries = schedule.map((day) => {
    let dayCompletedMins = 0;
    let dayCompletedCount = 0;
    (day.sessions || []).forEach((s, idx) => {
      totalSessions += 1;
      totalMinutes += s.duration_minutes || 0;
      if (!subjectTotals[s.subject]) {
        subjectTotals[s.subject] = { planned: 0, completed: 0 };
      }
      subjectTotals[s.subject].planned += s.duration_minutes || 0;

      const id = `${day.date}-${s.subject}-${idx}`;
      if (completedIds.has(id)) {
        completedSessions += 1;
        completedMinutes += s.duration_minutes || 0;
        dayCompletedMins += s.duration_minutes || 0;
        dayCompletedCount += 1;
        subjectTotals[s.subject].completed += s.duration_minutes || 0;
      }
    });
    if (dayCompletedCount > 0) activeDaysCompleted += 1;
    return {
      date: day.date,
      label: day.date.slice(5),
      plannedHours: Number(((day.used_minutes || 0) / 60).toFixed(2)),
      completedHours: Number((dayCompletedMins / 60).toFixed(2)),
    };
  });

  const maxDailyHours = Math.max(1, ...dailySeries.map((d) => d.plannedHours));
  const completionRate =
    totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(".chart-bar-anim", {
        scaleY: 0,
        transformOrigin: "bottom center",
        duration: 0.6,
        stagger: 0.03,
        ease: "power2.out",
      });
    },
    { scope: chartRef, dependencies: [activePlan?.id] }
  );

  if (!activePlan || schedule.length === 0) {
    return (
      <div className="ah-panel p-12 text-center space-y-4">
        <BarChart3 className="w-8 h-8 text-[#F5B544] mx-auto" />
        <h2 className="font-display text-xl font-bold text-[#F2F0EA]">
          No Telemetry Available
        </h2>
        <p className="text-xs text-[#9295A3]">
          Generate a study plan to inspect real-time hours, completion rates, and subject distribution.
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
    <div ref={chartRef} className="w-full space-y-6 pb-10">
      <div>
        <span className="editorial-label text-[#F5B544]">LEARNING TELEMETRY</span>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F2F0EA] mt-1">
          Analytics &amp; Progress
        </h1>
      </div>

      {/* Real-Data Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="ah-panel p-5">
          <span className="editorial-label block">GOAL PROGRESS</span>
          <div className="font-display text-3xl font-bold text-[#F5B544] mt-1 tabular-nums">
            {(completedMinutes / 60).toFixed(1)}h
            <span className="text-base text-[#9295A3] font-normal">
              {" "}
              / {(totalMinutes / 60).toFixed(1)}h
            </span>
          </div>
          <span className="font-mono text-[11px] text-[#9295A3] mt-1 block">
            HOURS COMPLETED VS TARGET
          </span>
        </div>

        <div className="ah-panel p-5">
          <span className="editorial-label block">TASK COMPLETION RATE</span>
          <div className="font-display text-3xl font-bold text-[#F2F0EA] mt-1 tabular-nums">
            {completionRate}%
          </div>
          <span className="font-mono text-[11px] text-[#9295A3] mt-1 block">
            {completedSessions} OF {totalSessions} SESSIONS COMPLETED
          </span>
        </div>

        <div className="ah-panel p-5">
          <span className="editorial-label block">ACTIVE STUDY DAYS LOGGED</span>
          <div className="font-display text-3xl font-bold text-[#8B7CFF] mt-1 tabular-nums">
            {activeDaysCompleted}
            <span className="text-base text-[#9295A3] font-normal">
              {" "}
              / {schedule.filter((d) => d.used_minutes > 0).length} days
            </span>
          </div>
          <span className="font-mono text-[11px] text-[#9295A3] mt-1 block">
            CONSISTENCY TRACKER
          </span>
        </div>
      </div>

      {/* Daily Study Hours Over Time Chart */}
      <section className="ah-panel p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#252834]">
          <div>
            <span className="editorial-label block">DAILY &amp; WEEKLY VELOCITY</span>
            <h2 className="font-display text-base font-semibold text-[#F2F0EA] mt-0.5">
              Study Hours Over Time
            </h2>
          </div>
          <div className="flex items-center gap-4 font-mono text-[11px] text-[#9295A3]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#252834] border border-[#9295A3]/40" /> Planned
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#F5B544]" /> Completed
            </span>
          </div>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="min-w-[560px] h-52 flex items-end gap-2 pt-6 px-2 border-b border-[#252834]">
            {dailySeries.map((d) => {
              const plannedPct = Math.round((d.plannedHours / maxDailyHours) * 100);
              const completedPct = Math.round((d.completedHours / maxDailyHours) * 100);
              return (
                <div key={d.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <div className="w-full max-w-[32px] h-40 flex items-end justify-center relative">
                    {/* Planned Bar */}
                    <div
                      className="chart-bar-anim w-full rounded-t bg-[#1E2230] border border-[#252834] relative overflow-hidden"
                      style={{ height: `${Math.max(4, plannedPct)}%` }}
                      title={`${d.date}: ${d.plannedHours}h planned, ${d.completedHours}h completed`}
                    >
                      {/* Completed Overlay */}
                      <div
                        className="absolute bottom-0 left-0 right-0 bg-[#F5B544] transition-all duration-500"
                        style={{
                          height:
                            d.plannedHours > 0
                              ? `${Math.min(100, Math.round((completedPct / plannedPct) * 100))}%`
                              : "0%",
                        }}
                      />
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-[#9295A3]">{d.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Subject-Wise Study Distribution */}
      <section className="ah-panel p-5 sm:p-6 space-y-4">
        <div className="pb-3 border-b border-[#252834]">
          <span className="editorial-label block">WORKLOAD ALLOCATION</span>
          <h2 className="font-display text-base font-semibold text-[#F2F0EA] mt-0.5">
            Subject-Wise Study Distribution
          </h2>
        </div>

        <div className="space-y-4">
          {Object.entries(subjectTotals).map(([name, vals]) => {
            const sharePct =
              totalMinutes > 0 ? Math.round((vals.planned / totalMinutes) * 100) : 0;
            const donePct =
              vals.planned > 0 ? Math.round((vals.completed / vals.planned) * 100) : 0;

            return (
              <div key={name} className="space-y-1.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                  <span className="font-semibold text-[#F2F0EA]">{name}</span>
                  <span className="font-mono text-[11px] text-[#9295A3]">
                    {(vals.completed / 60).toFixed(1)}h / {(vals.planned / 60).toFixed(1)}h ({sharePct}% OF PLAN · {donePct}% DONE)
                  </span>
                </div>
                <div className="w-full h-2.5 rounded bg-[#090A0F] border border-[#252834] overflow-hidden relative">
                  <div
                    className="h-full bg-[#8B7CFF]/35"
                    style={{ width: `${sharePct}%` }}
                  />
                  <div
                    className="absolute top-0 left-0 h-full bg-[#F5B544] transition-all duration-500"
                    style={{ width: `${Math.round((sharePct * donePct) / 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
