import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { fetchEngineStatus } from "../services/api";
import { SECTION_17_DATASET, BENCHMARK_SCHEDULE } from "../utils/constants";

const AppContext = createContext(null);

const INITIAL_TEST_PLAN = {
  id: "sample-test-timetable",
  title: "Sample Test Timetable (14 Days)",
  startDate: SECTION_17_DATASET.startDate,
  endDate: SECTION_17_DATASET.endDate,
  subjects: SECTION_17_DATASET.subjects,
  defaultDailyMinutes: SECTION_17_DATASET.defaultDailyMinutes,
  dailyOverrides: SECTION_17_DATASET.dailyOverrides,
  weakSubjects: SECTION_17_DATASET.weakSubjects,
  preferences: SECTION_17_DATASET.preferences,
  schedule: BENCHMARK_SCHEDULE,
  summary: {
    total_hours: 19.5,
    total_minutes: 1170,
    active_days: 13,
    unused_capacity_mins: 1320,
    total_sessions: 26,
  },
  execution_time_sec: 0.01,
  model_used: "Python Instant Constraint Solver (< 0.05s)",
  warnings: ["Single pre-generated test timetable (100% 9-rule compliant)."],
};

export function AppProvider({ children }) {
  const [currentPage, setCurrentPage] = useState("landing");
  const [engineStatus, setEngineStatus] = useState({
    online: true,
    mode: "checking",
    engine_name: "Connecting...",
  });
  const [focusSession, setFocusSession] = useState(null);

  const [plans, setPlans] = useState(() => {
    try {
      const stored = localStorage.getItem("afterhours_plans_v1");
      return stored ? JSON.parse(stored) : [INITIAL_TEST_PLAN];
    } catch {
      return [INITIAL_TEST_PLAN];
    }
  });

  const [activePlanId, setActivePlanId] = useState(() => {
    return plans[0]?.id || INITIAL_TEST_PLAN.id;
  });

  const activePlan = plans.find((p) => p.id === activePlanId) || plans[0] || null;

  const [completedIds, setCompletedIds] = useState(() => {
    try {
      const stored = localStorage.getItem("afterhours_completed_v1");
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("afterhours_plans_v1", JSON.stringify(plans));
    } catch (e) {
      console.error(e);
    }
  }, [plans]);

  useEffect(() => {
    try {
      localStorage.setItem("afterhours_completed_v1", JSON.stringify(Array.from(completedIds)));
    } catch (e) {
      console.error(e);
    }
  }, [completedIds]);

  useEffect(() => {
    fetchEngineStatus().then(setEngineStatus);
  }, []);

  const addPlan = useCallback((planData) => {
    const newPlan = { id: `ah-plan-${Date.now()}`, ...planData };
    setPlans((prev) => [newPlan, ...prev]);
    setActivePlanId(newPlan.id);
    return newPlan;
  }, []);

  const deletePlan = useCallback((id) => {
    setPlans((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (activePlanId === id) {
        setActivePlanId(next[0]?.id || null);
      }
      return next;
    });
  }, [activePlanId]);

  const resetToSingleTestPlan = useCallback(() => {
    setPlans([INITIAL_TEST_PLAN]);
    setActivePlanId(INITIAL_TEST_PLAN.id);
    setCompletedIds(new Set());
  }, []);

  const toggleSessionComplete = useCallback((sessionId) => {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(sessionId)) next.delete(sessionId);
      else next.add(sessionId);
      return next;
    });
  }, []);

  const launchFocusMode = useCallback((sessionObj) => {
    setFocusSession(sessionObj);
    setCurrentPage("focus");
  }, []);

  return (
    <AppContext.Provider
      value={{
        currentPage,
        setCurrentPage,
        engineStatus,
        plans,
        activePlan,
        activePlanId,
        setActivePlanId,
        addPlan,
        deletePlan,
        resetToSingleTestPlan,
        completedIds,
        toggleSessionComplete,
        focusSession,
        setFocusSession,
        launchFocusMode,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
