import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

export default function OrbitalProgress({
  completionPct = 0,
  utilizationPct = 0,
  readinessPct = 0,
  completedCount = 0,
  totalCount = 0,
}) {
  const scopeRef = useRef(null);

  const outerR = 112;
  const midR = 88;
  const innerR = 64;

  const outerCirc = 2 * Math.PI * outerR;
  const midCirc = 2 * Math.PI * midR;
  const innerCirc = 2 * Math.PI * innerR;

  const outerTarget = outerCirc - (Math.min(100, Math.max(0, completionPct)) / 100) * outerCirc;
  const midTarget = midCirc - (Math.min(100, Math.max(0, utilizationPct)) / 100) * midCirc;
  const innerTarget = innerCirc - (Math.min(100, Math.max(0, readinessPct)) / 100) * innerCirc;

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const dur = reduced ? 0 : 1.1;

      gsap.fromTo(
        ".orb-arc-outer",
        { strokeDashoffset: outerCirc },
        { strokeDashoffset: outerTarget, duration: dur, ease: "power3.out" }
      );
      gsap.fromTo(
        ".orb-arc-mid",
        { strokeDashoffset: midCirc },
        { strokeDashoffset: midTarget, duration: dur, delay: 0.1, ease: "power3.out" }
      );
      gsap.fromTo(
        ".orb-arc-inner",
        { strokeDashoffset: innerCirc },
        { strokeDashoffset: innerTarget, duration: dur, delay: 0.2, ease: "power3.out" }
      );
    },
    { scope: scopeRef, dependencies: [completionPct, utilizationPct, readinessPct] }
  );

  return (
    <div ref={scopeRef} className="relative flex flex-col items-center justify-center">
      <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
        <svg viewBox="0 0 260 260" className="w-full h-full -rotate-90">
          {/* Track Rings */}
          <circle cx="130" cy="130" r={outerR} fill="none" stroke="#1D202B" strokeWidth="10" />
          <circle cx="130" cy="130" r={midR} fill="none" stroke="#1D202B" strokeWidth="8" />
          <circle cx="130" cy="130" r={innerR} fill="none" stroke="#1D202B" strokeWidth="6" />

          {/* Subtle Orbital Tick Marks */}
          <circle
            cx="130"
            cy="130"
            r="124"
            fill="none"
            stroke="#252834"
            strokeWidth="1"
            strokeDasharray="2 10"
          />

          {/* Outer Arc: Completion (Amber) */}
          <circle
            className="orb-arc-outer"
            cx="130"
            cy="130"
            r={outerR}
            fill="none"
            stroke="#F5B544"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={outerCirc}
            strokeDashoffset={outerTarget}
          />

          {/* Middle Arc: Schedule Utilization (Violet - AI) */}
          <circle
            className="orb-arc-mid"
            cx="130"
            cy="130"
            r={midR}
            fill="none"
            stroke="#8B7CFF"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={midCirc}
            strokeDashoffset={midTarget}
          />

          {/* Inner Arc: Exam Readiness (Off-White) */}
          <circle
            className="orb-arc-inner"
            cx="130"
            cy="130"
            r={innerR}
            fill="none"
            stroke="#F2F0EA"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={innerCirc}
            strokeDashoffset={innerTarget}
          />
        </svg>

        {/* Center Telemetry Readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="editorial-label text-[#9295A3]">MISSION PROGRESS</span>
          <span className="font-display text-4xl sm:text-5xl font-bold text-[#F2F0EA] mt-1 tabular-nums">
            {completionPct}%
          </span>
          <span className="font-mono text-[11px] text-[#F5B544] mt-1">
            {completedCount}/{totalCount} SESSIONS
          </span>
        </div>
      </div>

      {/* Orbital Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 mt-3 text-[11px] font-mono text-[#9295A3]">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#F5B544]" /> Mastery ({completionPct}%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#8B7CFF]" /> Allocation ({utilizationPct}%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#F2F0EA]" /> Readiness ({readinessPct}%)
        </span>
      </div>
    </div>
  );
}
