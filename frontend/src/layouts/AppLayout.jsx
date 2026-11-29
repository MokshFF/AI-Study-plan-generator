import React, { useState, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Compass,
  Sparkles,
  Calendar,
  Layers,
  Timer,
  BarChart3,
  Menu,
  X,
  ArrowUpRight,
  Orbit,
  Radio,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import ObservatoryBackdrop from "../components/ObservatoryBackdrop";

const NAV_ITEMS = [
  { id: "dashboard", label: "Command Center", code: "01", icon: Compass },
  { id: "create-plan", label: "AI Study Plan", code: "02", icon: Sparkles, isAI: true },
  { id: "calendar", label: "Schedule & Calendar", code: "03", icon: Calendar },
  { id: "tasks", label: "Tasks & Subjects", code: "04", icon: Layers },
  { id: "focus", label: "Focus Mode", code: "05", icon: Timer },
  { id: "analytics", label: "Analytics & Progress", code: "06", icon: BarChart3 },
];

const PAGE_TELEMETRY = {
  dashboard: { label: "COMMAND CENTER", sub: "Observatory Overview" },
  "create-plan": { label: "AI ARCHITECTURE", sub: "Constraint-Solved Plan Builder" },
  calendar: { label: "TIME-BLOCK MATRIX", sub: "Weekly & Daily Schedule" },
  tasks: { label: "CURRICULUM & TASKS", sub: "Subject Mastery Tracker" },
  focus: { label: "FOCUS INSTRUMENT", sub: "Distraction-Free Session" },
  analytics: { label: "LEARNING TELEMETRY", sub: "Velocity & Distribution" },
};

export default function AppLayout({ children }) {
  const { currentPage, setCurrentPage, activePlan, engineStatus } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const mainRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        ".page-enter",
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out", clearProps: "transform" }
      );
    },
    { scope: mainRef, dependencies: [currentPage] }
  );

  // Landing and Focus Mode render full-viewport without workspace sidebar chrome
  if (currentPage === "landing" || currentPage === "focus") {
    return (
      <div className="min-h-[100dvh] observatory-grid text-[#F2F0EA] relative overflow-x-hidden">
        <ObservatoryBackdrop />
        <div ref={mainRef} className="relative z-10 min-h-[100dvh]">
          <div key={currentPage} className="page-enter min-h-[100dvh]">
            {children}
          </div>
        </div>
      </div>
    );
  }

  const telemetry = PAGE_TELEMETRY[currentPage] || { label: "WORKSPACE", sub: "AFTERHOURS" };
  const todayStr = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const handleNav = (id) => {
    setCurrentPage(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-[100dvh] flex observatory-grid text-[#F2F0EA] relative overflow-x-hidden">
      <ObservatoryBackdrop />

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-black/70 backdrop-blur-xs z-40 md:hidden"
        />
      )}

      {/* Architectural Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 md:w-64 md:static flex-shrink-0 bg-[#11131B]/95 backdrop-blur-md border-r border-[#252834] flex flex-col justify-between h-[100dvh] md:sticky md:top-0 transition-transform duration-300 ease-out ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="overflow-y-auto">
          {/* Brand Mark */}
          <div className="h-[72px] px-5 border-b border-[#252834] flex items-center justify-between">
            <button
              onClick={() => handleNav("landing")}
              className="flex items-center gap-3 text-left group"
            >
              <div className="w-9 h-9 rounded-lg bg-[#090A0F] border border-[#252834] group-hover:border-[#F5B544]/60 flex items-center justify-center transition">
                <Orbit className="w-4 h-4 text-[#F5B544]" />
              </div>
              <div>
                <span className="font-display text-sm font-bold tracking-[0.12em] text-[#F2F0EA] block">
                  AFTERHOURS
                </span>
                <span className="font-mono text-[9px] tracking-[0.16em] text-[#9295A3] uppercase block">
                  Observatory v3.0
                </span>
              </div>
            </button>

            <button
              onClick={() => setMobileOpen(false)}
              className="md:hidden p-1.5 rounded-md text-[#9295A3] hover:text-[#F2F0EA] hover:bg-[#1A1D28]"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Nav Links */}
          <div className="px-3 pt-5 pb-2">
            <div className="px-3 pb-2 editorial-label">NAVIGATION MATRIX</div>
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition relative ${
                      active
                        ? "bg-[#171A25] text-[#F2F0EA] border border-[#252834]"
                        : "text-[#9295A3] hover:text-[#F2F0EA] hover:bg-[#141720] border border-transparent"
                    }`}
                  >
                    {active && (
                      <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-[#F5B544]" />
                    )}
                    <div className="flex items-center gap-3">
                      <Icon
                        className={`w-4 h-4 ${
                          active
                            ? item.isAI
                              ? "text-[#8B7CFF]"
                              : "text-[#F5B544]"
                            : "text-[#9295A3]"
                        }`}
                      />
                      <span className={active ? "font-semibold" : ""}>{item.label}</span>
                    </div>
                    <span
                      className={`font-mono text-[10px] ${
                        item.isAI
                          ? "text-[#8B7CFF]"
                          : active
                          ? "text-[#F5B544]"
                          : "text-[#9295A3]/60"
                      }`}
                    >
                      {item.isAI ? "AI" : item.code}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Sidebar Footer: Active Plan Telemetry */}
        <div className="p-4 border-t border-[#252834] space-y-3">
          <div className="p-3 rounded-lg bg-[#090A0F] border border-[#252834]">
            <div className="flex items-center justify-between">
              <span className="editorial-label">MISSION STATUS</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#F5B544]" />
            </div>
            <div className="text-xs font-semibold text-[#F2F0EA] mt-1.5 truncate">
              {activePlan ? activePlan.title : "No Active Architecture"}
            </div>
            {activePlan && (
              <div className="font-mono text-[10px] text-[#9295A3] mt-1">
                {activePlan.startDate || activePlan.start_date} &rarr;{" "}
                {activePlan.endDate || activePlan.end_date}
              </div>
            )}
          </div>

          <button
            onClick={() => handleNav("landing")}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-[11px] font-mono text-[#9295A3] hover:text-[#F5B544] hover:bg-[#141720] transition"
          >
            <span>OBSERVATORY ENTRY</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0 min-h-[100dvh] lg:h-screen lg:overflow-y-auto relative z-10">
        {/* Top Telemetry Bar */}
        <header className="shrink-0 h-16 sm:h-[72px] min-h-[64px] sm:min-h-[72px] border-b border-[#252834] bg-[#090A0F]/85 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 -ml-1 rounded-lg border border-[#252834] text-[#9295A3] hover:text-[#F2F0EA] hover:border-[#F5B544]/50 transition"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="editorial-label text-[#F5B544]">{telemetry.label}</span>
                <span className="hidden sm:inline font-mono text-[10px] text-[#9295A3]/60">
                  // {todayStr.toUpperCase()}
                </span>
              </div>
              <div className="font-display text-sm sm:text-base font-semibold text-[#F2F0EA] truncate">
                {telemetry.sub}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 flex-shrink-0">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#11131B] border border-[#252834] font-mono text-[11px] text-[#9295A3]">
              <Radio
                className={`w-3.5 h-3.5 ${
                  engineStatus.mode === "backend" ? "text-[#F5B544]" : "text-[#8B7CFF]"
                }`}
              />
              <span>
                {engineStatus.mode === "backend" ? "API ONLINE" : "CLIENT SOLVER"}
              </span>
            </div>

            {currentPage !== "create-plan" && (
              <button
                onClick={() => setCurrentPage("create-plan")}
                className="px-3.5 py-2 rounded-md bg-[#F5B544] hover:bg-[#F7C266] text-[#090A0F] font-semibold text-xs transition flex items-center gap-1.5 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Generate My Study Plan</span>
                <span className="sm:hidden">New Plan</span>
              </button>
            )}
          </div>
        </header>

        {/* Page Body */}
        <main ref={mainRef} className="flex-1 w-full p-4 sm:p-6 lg:p-8">
          <div key={currentPage} className="page-enter w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
