import React, { useState, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Home,
  LayoutDashboard,
  PlusCircle,
  Calendar,
  FolderKanban,
  TrendingUp,
  Info,
  Menu,
  X,
  Sun,
  Moon,
  Sparkles,
} from "lucide-react";
import { useApp } from "../context/AppContext";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: Home },
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "create-plan", label: "Create Plan", icon: PlusCircle },
  { id: "calendar", label: "Timetable", icon: Calendar },
  { id: "plans", label: "My Study Plans", icon: FolderKanban },
  { id: "progress", label: "Progress Tracker", icon: TrendingUp },
  { id: "about", label: "About Project", icon: Info },
];

const PAGE_TITLES = {
  overview: "Overview",
  dashboard: "Dashboard",
  "create-plan": "Create Study Plan",
  calendar: "Timetable",
  plans: "My Study Plans",
  progress: "Progress Tracker",
  about: "About Project",
  focus: "Focus Mode",
};

export default function AppLayout({ children }) {
  const { currentPage, setCurrentPage, theme, toggleTheme, activePlan } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const mainRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        ".page-enter",
        { y: 6 },
        { y: 0, duration: 0.2, ease: "power2.out", clearProps: "all" }
      );
    },
    { scope: mainRef, dependencies: [currentPage] }
  );

  const handleNav = (id) => {
    setCurrentPage(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-[100dvh] flex bg-[#F3F4F6] dark:bg-[#0B0D13] text-slate-900 dark:text-slate-100 overflow-x-clip">
      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 md:hidden"
        />
      )}

      {/* Clean Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 md:static flex-shrink-0 bg-white dark:bg-[#131620] border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between h-[100dvh] md:sticky md:top-0 transition-transform duration-200 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div>
          {/* Brand */}
          <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#1E88F5] text-white flex items-center justify-center font-bold">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-bold tracking-tight text-base text-slate-900 dark:text-white">
                AFTERHOURS
              </span>
            </div>
            <button
              onClick={() => setMobileOpen(false)}
              className="md:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 4 Essential Nav Links */}
          <nav className="p-3 space-y-1 mt-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                    active
                      ? "bg-[#1E88F5]/12 text-[#1E88F5] dark:text-[#60A5FA] font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer: Active Plan + Theme Toggle */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          {activePlan && (
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#0B0D13] border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-400">Active Plan</div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate mt-0.5">
                {activePlan.title}
              </div>
            </div>
          )}

          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0D13] hover:bg-slate-100 dark:hover:bg-slate-800/70 text-xs font-semibold text-slate-700 dark:text-slate-200 transition"
          >
            <span className="flex items-center gap-2">
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-600" />
              )}
              {theme === "dark" ? "Light Theme" : "Dark Theme"}
            </span>
            <span className="text-[11px] text-slate-400">Switch</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 min-h-[100dvh]">
        {/* Simple Header */}
        <header className="shrink-0 h-16 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#131620]/90 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 -ml-1 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">
              {PAGE_TITLES[currentPage] || "AFTERHOURS"}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleTheme}
              className="md:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {currentPage !== "create-plan" && (
              <button
                onClick={() => setCurrentPage("create-plan")}
                className="px-3.5 py-2 rounded-lg bg-[#1E88F5] hover:bg-[#1574D6] text-white font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Create Plan</span>
              </button>
            )}
          </div>
        </header>

        <main ref={mainRef} className="flex-1 w-full p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          <div key={currentPage} className="page-enter w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
