import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Orbit, ArrowRight, Sparkles, ShieldCheck, Timer, Compass } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function LandingPage() {
  const { setCurrentPage, engineStatus, activePlan } = useApp();
  const rootRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        ".hero-stagger",
        { y: 12, opacity: 0.4 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.05, ease: "power2.out", clearProps: "all" }
      );
    },
    { scope: rootRef }
  );

  return (
    <div ref={rootRef} className="min-h-[100dvh] flex flex-col justify-between px-5 sm:px-8 lg:px-14 py-6">
      {/* Top Observatory Bar */}
      <header className="hero-stagger flex items-center justify-between border-b border-[#252834] pb-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#11131B] border border-[#252834] flex items-center justify-center">
            <Orbit className="w-4 h-4 text-[#F5B544]" />
          </div>
          <div>
            <span className="font-display text-sm sm:text-base font-bold tracking-[0.14em] text-[#F2F0EA]">
              AFTERHOURS
            </span>
            <span className="hidden sm:inline font-mono text-[10px] text-[#9295A3] ml-3 tracking-[0.14em]">
              // ACADEMIC OBSERVATORY
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#11131B] border border-[#252834] font-mono text-[11px] text-[#9295A3]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F5B544]" />
            <span>{engineStatus.mode === "backend" ? "SOLVER API READY" : "SOLVER READY"}</span>
          </div>
          <button
            onClick={() => setCurrentPage("dashboard")}
            className="px-4 py-2 rounded-md border border-[#252834] hover:border-[#F5B544]/60 bg-[#11131B] text-xs font-semibold text-[#F2F0EA] transition flex items-center gap-2"
          >
            <Compass className="w-3.5 h-3.5 text-[#F5B544]" />
            Open Workspace
          </button>
        </div>
      </header>

      {/* Main Split Observatory Hero */}
      <main className="my-auto py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="hero-stagger inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#11131B] border border-[#252834]">
            <Sparkles className="w-3.5 h-3.5 text-[#8B7CFF]" />
            <span className="editorial-label text-[#F2F0EA]">
              AFTERHOURS · THE ARCHITECTURE OF YOUR NEXT BREAKTHROUGH
            </span>
          </div>

          <h1 className="hero-stagger font-display text-4xl sm:text-5xl xl:text-6xl font-bold text-[#F2F0EA] leading-[1.08] tracking-tight">
            Your ambition deserves a{" "}
            <span className="text-[#F5B544]">better architecture.</span>
          </h1>

          <p className="hero-stagger text-base sm:text-lg text-[#9295A3] max-w-2xl leading-relaxed">
            Turn scattered goals into deliberate progress. Your next breakthrough starts with a plan.
          </p>

          <div className="hero-stagger flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
            <button
              onClick={() => setCurrentPage("create-plan")}
              className="px-6 py-3.5 rounded-md bg-[#F5B544] hover:bg-[#F7C266] text-[#090A0F] font-bold text-sm transition flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Generate My Study Plan
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setCurrentPage("dashboard")}
              className="px-6 py-3.5 rounded-md bg-[#11131B] hover:bg-[#171A25] border border-[#252834] text-[#F2F0EA] font-semibold text-sm transition flex items-center justify-center gap-2"
            >
              Enter Command Center
            </button>
          </div>
        </div>

        {/* Right Architectural System Panel */}
        <div className="hero-stagger lg:col-span-5 ah-panel p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-[#252834]">
            <div>
              <span className="editorial-label block">SYSTEM TELEMETRY</span>
              <span className="font-display text-sm font-semibold text-[#F2F0EA] mt-0.5 block">
                {activePlan ? activePlan.title : "Observatory Ready"}
              </span>
            </div>
            <span className="font-mono text-[11px] px-2.5 py-1 rounded bg-[#8B7CFF]/15 text-[#8B7CFF] border border-[#8B7CFF]/30">
              9-RULE ENGINE
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-md bg-[#090A0F] border border-[#252834] flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-[#8B7CFF] mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs font-semibold text-[#F2F0EA]">AI Constraint Architecture</div>
                <div className="text-xs text-[#9295A3] mt-0.5">
                  Urgency-weighted scheduling with weak-subject boost and exam-eve mock prep.
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-md bg-[#090A0F] border border-[#252834] flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-[#F5B544] mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs font-semibold text-[#F2F0EA]">Zero Budget Overruns</div>
                <div className="text-xs text-[#9295A3] mt-0.5">
                  Pure-Python validator enforces daily minute caps, rest days, and post-exam cutoffs.
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-md bg-[#090A0F] border border-[#252834] flex items-start gap-3">
              <Timer className="w-4 h-4 text-[#F2F0EA] mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs font-semibold text-[#F2F0EA]">Midnight Focus Instrument</div>
                <div className="text-xs text-[#9295A3] mt-0.5">
                  Distraction-free countdown timer linked directly to your scheduled sessions.
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#252834] flex items-center justify-between font-mono text-[11px] text-[#9295A3]">
            <span>LATENCY // &lt; 50MS</span>
            <span className="text-[#F5B544]">STATUS: OPERATIONAL</span>
          </div>
        </div>
      </main>

      {/* Bottom Coordinates */}
      <footer className="hero-stagger pt-4 border-t border-[#252834] flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-[11px] text-[#9295A3]">
        <span>AFTERHOURS // PERSONALIZED ACADEMIC COMMAND SYSTEM</span>
        <span>BACKEND: {engineStatus.engine_name}</span>
      </footer>
    </div>
  );
}
