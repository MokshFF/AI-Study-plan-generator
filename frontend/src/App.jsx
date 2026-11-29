import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import LandingView from "./components/LandingView";
import DashboardView from "./components/DashboardView";
import CreatePlanView from "./components/CreatePlanView";
import TimetableView from "./components/TimetableView";
import MyPlansView from "./components/MyPlansView";
import ProgressTrackerView from "./components/ProgressTrackerView";
import AboutProjectView from "./components/AboutProjectView";
import { SECTION_17_DATASET, BENCHMARK_SCHEDULE } from "./utils/constants";

export default function App() {
  const [currentView, setCurrentView] = useState("dashboard");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeFocusSession, setActiveFocusSession] = useState(null);

  // Single pre-generated timetable kept for testing
  const defaultTestPlan = {
    id: "sample-test-timetable",
    title: "Sample Test Timetable (14 Days)",
    startDate: SECTION_17_DATASET.startDate,
    endDate: SECTION_17_DATASET.endDate,
    subjects: SECTION_17_DATASET.subjects,
    defaultDailyMinutes: SECTION_17_DATASET.defaultDailyMinutes,
    dailyOverrides: SECTION_17_DATASET.dailyOverrides,
    schedule: BENCHMARK_SCHEDULE,
    summary: {
      total_hours: 19.5,
      total_minutes: 1170,
      active_days: 13,
      unused_capacity_mins: 1320,
      total_sessions: 26,
    },
    was_auto_repaired: false,
    warnings: [
      "Single pre-generated test timetable (100% 9-rule compliant)."
    ],
  };

  const [savedPlans, setSavedPlans] = useState(() => {
    try {
      // Remove legacy accumulated plans from browser storage
      localStorage.removeItem("studygen_plans");
      localStorage.removeItem("studygen_completed_sessions");
      const stored = localStorage.getItem("prepflow_plans_v2");
      return stored ? JSON.parse(stored) : [defaultTestPlan];
    } catch {
      return [defaultTestPlan];
    }
  });

  const [activePlanId, setActivePlanId] = useState(() => {
    return savedPlans[0]?.id || "sample-test-timetable";
  });

  const activePlan = savedPlans.find((p) => p.id === activePlanId) || savedPlans[0] || defaultTestPlan;

  const [completedSessionIds, setCompletedSessionIds] = useState(() => {
    try {
      const stored = localStorage.getItem("prepflow_completed_v2");
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("prepflow_plans_v2", JSON.stringify(savedPlans));
    } catch (e) {
      console.error(e);
    }
  }, [savedPlans]);

  useEffect(() => {
    try {
      localStorage.setItem(
        "prepflow_completed_v2",
        JSON.stringify(Array.from(completedSessionIds))
      );
    } catch (e) {
      console.error(e);
    }
  }, [completedSessionIds]);

  // Dark mode effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  const handlePlanGenerated = (newPlanData) => {
    const newId = `plan-${Date.now()}`;
    const newPlan = {
      id: newId,
      ...newPlanData,
    };
    setSavedPlans([newPlan, ...savedPlans]);
    setActivePlanId(newId);
    setCurrentView("timetable");
  };

  const handleToggleSessionComplete = (sessionId) => {
    const updated = new Set(completedSessionIds);
    if (updated.has(sessionId)) {
      updated.delete(sessionId);
    } else {
      updated.add(sessionId);
    }
    setCompletedSessionIds(updated);
  };

  const handleLaunchTimer = (session) => {
    setActiveFocusSession(session);
    setCurrentView("progress");
  };

  const handleDeletePlan = (planId) => {
    const filtered = savedPlans.filter((p) => p.id !== planId);
    setSavedPlans(filtered);
    if (activePlanId === planId && filtered.length > 0) {
      setActivePlanId(filtered[0].id);
    }
  };

  const handleResetToTestPlan = () => {
    setSavedPlans([defaultTestPlan]);
    setActivePlanId(defaultTestPlan.id);
    setCompletedSessionIds(new Set());
  };

  return (
    <div className={`min-h-[100dvh] flex overflow-x-hidden ${isDarkMode ? "dark app-bg-dark text-slate-100" : "app-bg-light text-slate-900"}`}>
      {/* Sidebar Navigation (Drawer on Phone/Tablet, Fixed on Desktop) */}
      <Sidebar
        currentView={currentView}
        onNavigate={setCurrentView}
        activePlan={activePlan}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      {/* Main App Container */}
      <div className="flex-1 flex flex-col min-w-0 min-h-[100dvh] lg:h-screen lg:overflow-y-auto">
        <Header
          onMenuClick={() => setIsMobileMenuOpen(true)}
          currentView={currentView}
          onNavigate={setCurrentView}
        />

        <main className="p-4 sm:p-6 lg:p-8 flex-1 w-full">
          {currentView === "landing" && <LandingView onNavigate={setCurrentView} />}

          {currentView === "dashboard" && (
            <DashboardView
              activePlan={activePlan}
              onNavigate={setCurrentView}
              onToggleSessionComplete={handleToggleSessionComplete}
              completedSessionIds={completedSessionIds}
              onLaunchTimer={handleLaunchTimer}
            />
          )}

          {currentView === "create-plan" && (
            <CreatePlanView
              onPlanGenerated={handlePlanGenerated}
              isGenerating={isGenerating}
              setIsGenerating={setIsGenerating}
            />
          )}

          {currentView === "timetable" && (
            <TimetableView
              activePlan={activePlan}
              completedSessionIds={completedSessionIds}
              onToggleSessionComplete={handleToggleSessionComplete}
            />
          )}

          {currentView === "my-plans" && (
            <MyPlansView
              savedPlans={savedPlans}
              activePlanId={activePlanId}
              onSelectPlan={setActivePlanId}
              onDeletePlan={handleDeletePlan}
              onResetPlans={handleResetToTestPlan}
              onNavigate={setCurrentView}
            />
          )}

          {currentView === "progress" && (
            <ProgressTrackerView
              activePlan={activePlan}
              completedSessionIds={completedSessionIds}
              activeFocusSession={activeFocusSession}
              onSessionDone={handleToggleSessionComplete}
            />
          )}

          {currentView === "about" && <AboutProjectView />}
        </main>

        {/* Footer with Netlify indicator matching screenshot */}
        <footer className="px-4 sm:px-8 py-3 border-t border-slate-200/60 dark:border-slate-800 text-[11px] sm:text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-1 text-center sm:text-left">
          <span>PrepFlow AI • Smart Academic Study Architect (C20)</span>
          <span className="font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            ⚡ Pure-Python Instant Constraint Solver
          </span>
        </footer>
      </div>
    </div>
  );
}
