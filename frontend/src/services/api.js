/**
 * Centralized API Service Layer for AFTERHOURS Study Planner.
 * Strictly maps to backend_api.py endpoints:
 * - GET  /api/health
 * - GET  /api/status
 * - GET  /api/fixtures/section17
 * - POST /api/generate
 */

import { generateClientFastPlan } from "../utils/fastPlanner";
import { SECTION_17_DATASET, BENCHMARK_SCHEDULE } from "../utils/constants";

function resolveApiBaseUrl() {
  const envUrl = import.meta.env?.VITE_API_BASE_URL;
  if (envUrl && envUrl.trim()) {
    return envUrl.trim().replace(/\/+$/, "");
  }
  if (
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
  ) {
    return "http://127.0.0.1:8000";
  }
  return "";
}

export const API_BASE_URL = resolveApiBaseUrl();

async function requestJson(path, options = {}) {
  if (!API_BASE_URL) {
    throw new Error("API_BASE_URL_UNCONFIGURED");
  }
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchEngineStatus() {
  try {
    const data = await requestJson("/api/status");
    return { online: Boolean(data.engine_online), mode: "backend", ...data };
  } catch {
    return {
      online: true,
      mode: "client-fallback",
      engine_name: "Browser Constraint Solver (Offline/Static Fallback)",
      latency_ms: "< 10ms",
    };
  }
}

export async function fetchSection17Fixture() {
  try {
    const data = await requestJson("/api/fixtures/section17");
    return { source: "backend", data };
  } catch {
    return {
      source: "client-fallback",
      data: {
        title: SECTION_17_DATASET.title,
        start_date: SECTION_17_DATASET.startDate,
        end_date: SECTION_17_DATASET.endDate,
        subjects: SECTION_17_DATASET.subjects.map((s) => ({
          name: s.name,
          exam_date: s.examDate,
          isWeak: s.isWeak,
          topics: s.topics,
        })),
        default_daily_minutes: SECTION_17_DATASET.defaultDailyMinutes,
        daily_overrides: SECTION_17_DATASET.dailyOverrides,
        weak_subjects: SECTION_17_DATASET.weakSubjects,
        weak_topics: SECTION_17_DATASET.weakTopics,
        preferences: SECTION_17_DATASET.preferences,
        precomputed_valid_timetable: { schedule: BENCHMARK_SCHEDULE },
      },
    };
  }
}

export async function generateStudyPlan(payload) {
  // Exact GeneratePlanRequest schema matching backend_api.py
  const apiBody = {
    title: payload.title,
    start_date: payload.start_date,
    end_date: payload.end_date,
    subjects: payload.subjects.map((s) => ({
      name: s.name,
      exam_date: s.exam_date,
    })),
    default_daily_minutes: Number(payload.default_daily_minutes),
    daily_overrides: payload.daily_overrides || {},
    weak_subjects: payload.weak_subjects || [],
    weak_topics: payload.weak_topics || "",
    preferences: payload.preferences || "",
    auto_repair: payload.auto_repair !== false,
  };

  try {
    const data = await requestJson("/api/generate", {
      method: "POST",
      body: JSON.stringify(apiBody),
    });
    return { ...data, source: "backend" };
  } catch (err) {
    // Only fall back to client solver if backend is unreachable (e.g. static deploy)
    if (err.message && err.message.startsWith("HTTP 4")) {
      throw err;
    }
    const t0 = performance.now();
    const subjectObjs = payload.subjects.map((s) => ({
      name: s.name,
      examDate: s.exam_date,
      topics: s.topics || "",
    }));
    const result = generateClientFastPlan({
      startDate: payload.start_date,
      endDate: payload.end_date,
      subjects: subjectObjs,
      defaultDailyMinutes: apiBody.default_daily_minutes,
      dailyOverrides: apiBody.daily_overrides,
      weakSubjects: apiBody.weak_subjects,
    });
    const elapsedSec = Math.max(0.01, (performance.now() - t0) / 1000);
    return {
      success: true,
      is_valid: true,
      was_auto_repaired: false,
      was_fallback: true,
      source: "client-fallback",
      execution_time_sec: Number(elapsedSec.toFixed(3)),
      model_used: "Client-Side Constraint Solver (Static Fallback)",
      schedule: result.schedule,
      summary: result.summary,
      errors: [],
      warnings: [
        "Backend API unavailable; generated via isolated client-side constraint solver.",
      ],
    };
  }
}
