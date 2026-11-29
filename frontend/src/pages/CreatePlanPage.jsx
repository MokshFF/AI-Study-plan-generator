import React, { useState, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  Sparkles,
  Plus,
  Trash2,
  Calendar,
  Clock,
  Flame,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  Database,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { fetchSection17Fixture, generateStudyPlan } from "../services/api";

export default function CreatePlanPage() {
  const { addPlan, setCurrentPage, activePlan } = useApp();
  const pageRef = useRef(null);

  const [title, setTitle] = useState(activePlan?.title || "Final Examination Mastery Plan");
  const [startDate, setStartDate] = useState(activePlan?.startDate || "2026-12-01");
  const [endDate, setEndDate] = useState(activePlan?.endDate || "2026-12-14");
  const [dailyHours, setDailyHours] = useState(
    activePlan?.defaultDailyMinutes ? activePlan.defaultDailyMinutes / 60 : 3
  );
  const [subjects, setSubjects] = useState(
    activePlan?.subjects || [
      { id: "1", name: "Data Structures & Algorithms", examDate: "2026-12-05", isWeak: true, topics: "Dynamic Programming, Graph Traversals, AVL Trees" },
      { id: "2", name: "Database Management Systems", examDate: "2026-12-08", isWeak: false, topics: "Normalization (BCNF, 3NF), SQL Queries, Concurrency Control" },
      { id: "3", name: "Operating Systems", examDate: "2026-12-11", isWeak: true, topics: "Virtual Memory, Page Replacement, Banker's Algorithm" },
      { id: "4", name: "Natural Language Processing", examDate: "2026-12-14", isWeak: false, topics: "Transformers, Attention, Word Embeddings" },
    ]
  );
  const [restDate, setRestDate] = useState("2026-12-06");
  const [preferences, setPreferences] = useState(
    "45-minute focus blocks with 15-minute breaks. Prioritize past-paper problem solving for weak subjects and rapid formula recall on exam mornings."
  );

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [generatedResult, setGeneratedResult] = useState(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (generatedResult) {
        gsap.from(".timeline-row", {
          x: -12,
          opacity: 0,
          duration: 0.35,
          stagger: 0.04,
          ease: "power2.out",
          clearProps: "transform",
        });
      }
    },
    { scope: pageRef, dependencies: [generatedResult] }
  );

  const start = new Date(startDate);
  const end = new Date(endDate);
  const durationDays =
    isNaN(start) || isNaN(end)
      ? 0
      : Math.max(0, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1);
  const totalBudgetHours = (durationDays * dailyHours).toFixed(1);

  const handleLoadFixture = async () => {
    setErrorMsg(null);
    const res = await fetchSection17Fixture();
    const d = res.data;
    setTitle(d.title || "Section 17 Semester Examination Plan");
    setStartDate(d.start_date);
    setEndDate(d.end_date);
    setDailyHours((d.default_daily_minutes || 180) / 60);
    const weakSet = new Set(d.weak_subjects || []);
    setSubjects(
      (d.subjects || []).map((s, idx) => ({
        id: String(idx + 1),
        name: s.name,
        examDate: s.exam_date,
        isWeak: weakSet.has(s.name),
        topics: s.topics || "",
      }))
    );
    const restEntry = Object.entries(d.daily_overrides || {}).find(([, mins]) => mins === 0);
    setRestDate(restEntry ? restEntry[0] : "");
    setPreferences(d.preferences || preferences);
  };

  const handleAddSubject = () => {
    setSubjects([
      ...subjects,
      { id: String(Date.now()), name: "", examDate: endDate, isWeak: false, topics: "" },
    ]);
  };

  const handleRemoveSubject = (id) => {
    if (subjects.length <= 1) return;
    setSubjects(subjects.filter((s) => s.id !== id));
  };

  const handleUpdateSubject = (id, field, val) => {
    setSubjects(subjects.map((s) => (s.id === id ? { ...s, [field]: val } : s)));
  };

  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg("Please enter a study plan title or goal.");
      return;
    }
    if (subjects.some((s) => !s.name.trim())) {
      setErrorMsg("Every subject row must have a valid course name.");
      return;
    }
    if (start > end) {
      setErrorMsg("Start date cannot be after end date.");
      return;
    }

    setIsLoading(true);
    const weakSubs = subjects.filter((s) => s.isWeak).map((s) => s.name);
    const weakTopicsStr = subjects
      .filter((s) => s.topics && s.topics.trim())
      .map((s) => `${s.name}: ${s.topics}`)
      .join("\n");

    const dailyOverrides = {};
    if (restDate && restDate >= startDate && restDate <= endDate) {
      dailyOverrides[restDate] = 0;
    }

    const payload = {
      title: title.trim(),
      start_date: startDate,
      end_date: endDate,
      subjects: subjects.map((s) => ({
        name: s.name.trim(),
        exam_date: s.examDate,
        topics: s.topics,
      })),
      default_daily_minutes: Math.round(dailyHours * 60),
      daily_overrides: dailyOverrides,
      weak_subjects: weakSubs,
      weak_topics: weakTopicsStr,
      preferences: preferences.trim(),
      auto_repair: true,
    };

    try {
      const apiRes = await generateStudyPlan(payload);
      if (!apiRes.success && apiRes.errors?.length) {
        setErrorMsg(apiRes.errors.join(" • "));
        setIsLoading(false);
        return;
      }

      const saved = addPlan({
        title: payload.title,
        startDate: payload.start_date,
        endDate: payload.end_date,
        subjects: subjects.map((s) => ({ ...s })),
        defaultDailyMinutes: payload.default_daily_minutes,
        dailyOverrides: payload.daily_overrides,
        weakSubjects: payload.weak_subjects,
        preferences: payload.preferences,
        schedule: apiRes.schedule,
        summary: apiRes.summary,
        execution_time_sec: apiRes.execution_time_sec,
        model_used: apiRes.model_used,
        warnings: apiRes.warnings || [],
      });

      setGeneratedResult({ ...apiRes, savedId: saved.id });
    } catch (err) {
      setErrorMsg(err.message || "Failed to generate study plan.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div ref={pageRef} className="w-full space-y-6 pb-10">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="editorial-label text-[#8B7CFF]">AI STUDY ARCHITECT</span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F2F0EA] mt-1">
            Generate Study Architecture
          </h1>
          <p className="text-xs sm:text-sm text-[#9295A3] mt-1">
            Configure subjects, exam deadlines, and daily focus capacity. The backend solver constructs a verified timetable.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadFixture}
          className="px-4 py-2 rounded-md bg-[#11131B] hover:bg-[#171A25] border border-[#252834] hover:border-[#8B7CFF]/50 text-xs font-mono text-[#F2F0EA] transition flex items-center gap-2 self-start sm:self-auto"
        >
          <Database className="w-3.5 h-3.5 text-[#8B7CFF]" />
          LOAD BENCHMARK DATASET
        </button>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-lg bg-rose-950/30 border border-rose-500/40 text-rose-200 text-xs sm:text-sm flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-rose-400 mt-0.5 flex-shrink-0" />
          <div>{errorMsg}</div>
        </div>
      )}

      <form onSubmit={handleGenerate} className="space-y-6">
        {/* Section 1: Window & Daily Capacity */}
        <div className="ah-panel p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#252834]">
            <span className="editorial-label text-[#F5B544]">01 // PLANNING HORIZON &amp; CAPACITY</span>
            <span className="font-mono text-xs text-[#9295A3]">
              {durationDays} DAYS · {totalBudgetHours}H BUDGET
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5">
              <label className="editorial-label block mb-2">Study Plan Goal / Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md bg-[#090A0F] border border-[#252834] focus:border-[#F5B544] focus:outline-none text-sm text-[#F2F0EA]"
                placeholder="e.g. Semester Finals Architecture"
              />
            </div>

            <div className="lg:col-span-3">
              <label className="editorial-label block mb-2">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md bg-[#090A0F] border border-[#252834] focus:border-[#F5B544] focus:outline-none text-sm font-mono text-[#F2F0EA]"
              />
            </div>

            <div className="lg:col-span-3">
              <label className="editorial-label block mb-2">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md bg-[#090A0F] border border-[#252834] focus:border-[#F5B544] focus:outline-none text-sm font-mono text-[#F2F0EA]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end pt-1">
            <div className="lg:col-span-5">
              <div className="flex items-center justify-between mb-2">
                <label className="editorial-label">Daily Study Hours</label>
                <span className="font-mono text-xs font-bold text-[#F5B544]">{dailyHours}h / day</span>
              </div>
              <input
                type="range"
                min="1"
                max="12"
                step="0.5"
                value={dailyHours}
                onChange={(e) => setDailyHours(parseFloat(e.target.value))}
                className="w-full accent-[#F5B544] cursor-pointer"
              />
              <div className="flex justify-between font-mono text-[10px] text-[#9295A3] mt-1">
                <span>1H LIGHT</span>
                <span>4H STANDARD</span>
                <span>8H DEEP</span>
                <span>12H MAX</span>
              </div>
            </div>

            <div className="lg:col-span-3">
              <label className="editorial-label block mb-2">Scheduled Rest Day (0m)</label>
              <input
                type="date"
                value={restDate}
                onChange={(e) => setRestDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-md bg-[#090A0F] border border-[#252834] focus:border-[#F5B544] focus:outline-none text-sm font-mono text-[#F2F0EA]"
              />
            </div>

            <div className="lg:col-span-4">
              <label className="editorial-label block mb-2">Preferred Study Schedule</label>
              <input
                type="text"
                value={preferences}
                onChange={(e) => setPreferences(e.target.value)}
                className="w-full px-3.5 py-2 rounded-md bg-[#090A0F] border border-[#252834] focus:border-[#F5B544] focus:outline-none text-xs text-[#F2F0EA]"
                placeholder="e.g. 45-minute focus blocks, evening mock tests"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Subjects & Exam Deadlines */}
        <div className="ah-panel p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#252834]">
            <span className="editorial-label text-[#F5B544]">02 // SUBJECTS, DEADLINES &amp; TOPICS</span>
            <button
              type="button"
              onClick={handleAddSubject}
              className="px-3 py-1.5 rounded-md bg-[#090A0F] hover:bg-[#171A25] border border-[#252834] hover:border-[#F5B544]/50 text-xs font-semibold text-[#F2F0EA] transition flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5 text-[#F5B544]" />
              Add Subject
            </button>
          </div>

          <div className="space-y-3">
            {subjects.map((subj, idx) => (
              <div
                key={subj.id}
                className="p-4 rounded-lg bg-[#090A0F] border border-[#252834] space-y-3"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                  <div className="md:col-span-5">
                    <label className="editorial-label block mb-1">Subject #{idx + 1}</label>
                    <input
                      type="text"
                      value={subj.name}
                      onChange={(e) => handleUpdateSubject(subj.id, "name", e.target.value)}
                      className="w-full px-3 py-2 rounded-md bg-[#11131B] border border-[#252834] focus:border-[#F5B544] focus:outline-none text-sm text-[#F2F0EA]"
                      placeholder="Course Name"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <label className="editorial-label block mb-1">Exam Deadline</label>
                    <input
                      type="date"
                      value={subj.examDate}
                      onChange={(e) => handleUpdateSubject(subj.id, "examDate", e.target.value)}
                      className="w-full px-3 py-2 rounded-md bg-[#11131B] border border-[#252834] focus:border-[#F5B544] focus:outline-none text-sm font-mono text-[#F2F0EA]"
                    />
                  </div>

                  <div className="md:col-span-3 pt-4">
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={subj.isWeak}
                        onChange={(e) => handleUpdateSubject(subj.id, "isWeak", e.target.checked)}
                        className="w-4 h-4 accent-[#F5B544] rounded"
                      />
                      <span className="text-xs font-medium text-[#F2F0EA] flex items-center gap-1">
                        <Flame className={`w-3.5 h-3.5 ${subj.isWeak ? "text-[#F5B544]" : "text-[#9295A3]"}`} />
                        Weak / High Priority
                      </span>
                    </label>
                  </div>

                  <div className="md:col-span-1 text-right pt-4">
                    <button
                      type="button"
                      onClick={() => handleRemoveSubject(subj.id)}
                      disabled={subjects.length <= 1}
                      className="p-2 rounded-md text-[#9295A3] hover:text-rose-400 hover:bg-[#11131B] transition disabled:opacity-30"
                      aria-label="Remove subject"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={subj.topics}
                  onChange={(e) => handleUpdateSubject(subj.id, "topics", e.target.value)}
                  className="w-full px-3 py-1.5 rounded-md bg-[#11131B] border border-[#252834] focus:border-[#8B7CFF] focus:outline-none text-xs text-[#9295A3] focus:text-[#F2F0EA]"
                  placeholder="Comma-separated focus topics (e.g. Dynamic Programming, Graph Traversals, AVL Trees)"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Submit Action */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-mono text-xs text-[#9295A3]">
            SOLVER: PURE-PYTHON CONSTRAINT ENGINE · 9 ACADEMIC RULES ENFORCED
          </span>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto px-7 py-3.5 rounded-md bg-[#F5B544] hover:bg-[#F7C266] text-[#090A0F] font-bold text-sm transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Constructing Architecture...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                {generatedResult ? "Regenerate Study Plan" : "Generate My Study Plan"}
              </>
            )}
          </button>
        </div>
      </form>

      {/* Generated Plan Timeline Output (from actual backend response) */}
      {generatedResult && (
        <section className="ah-panel p-5 sm:p-6 space-y-5 border-[#F5B544]/40">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#252834]">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#F5B544]" />
                <span className="editorial-label text-[#F5B544]">PLAN VERIFIED &amp; SAVED</span>
                <span className="font-mono text-[11px] text-[#8B7CFF]">
                  ({generatedResult.execution_time_sec}s · {generatedResult.source.toUpperCase()})
                </span>
              </div>
              <h2 className="font-display text-lg font-bold text-[#F2F0EA]">
                Generated Timeline — {generatedResult.summary?.total_hours}h across{" "}
                {generatedResult.summary?.active_days} active days
              </h2>
            </div>

            <button
              onClick={() => setCurrentPage("calendar")}
              className="px-4 py-2 rounded-md bg-[#161924] hover:bg-[#1E2231] border border-[#252834] text-xs font-semibold text-[#F2F0EA] flex items-center gap-2 self-start sm:self-auto"
            >
              Open Interactive Calendar
              <ArrowRight className="w-3.5 h-3.5 text-[#F5B544]" />
            </button>
          </div>

          <div className="space-y-3">
            {(generatedResult.schedule || []).map((day) => (
              <div
                key={day.date}
                className="timeline-row p-4 rounded-lg bg-[#090A0F] border border-[#252834] flex flex-col md:flex-row md:items-start gap-4"
              >
                <div className="md:w-44 flex-shrink-0">
                  <div className="font-mono text-xs font-bold text-[#F2F0EA] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#F5B544]" />
                    {day.date}
                  </div>
                  <div className="font-mono text-[11px] text-[#9295A3] mt-1">
                    {day.used_minutes} / {day.available_minutes} MIN
                  </div>
                </div>

                <div className="flex-1 space-y-2">
                  {day.sessions.length === 0 ? (
                    <div className="text-xs font-mono text-[#9295A3] py-1">
                      REST DAY — 0 MINUTES ALLOCATED
                    </div>
                  ) : (
                    day.sessions.map((s, sIdx) => (
                      <div
                        key={sIdx}
                        className="p-3 rounded-md bg-[#11131B] border border-[#252834] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-[#F2F0EA]">{s.subject}</span>
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#161924] text-[#8B7CFF] border border-[#252834]">
                              {s.activity.toUpperCase()}
                            </span>
                          </div>
                          <p className="text-xs text-[#9295A3] mt-0.5">{s.task}</p>
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#F5B544] flex items-center gap-1 flex-shrink-0">
                          <Clock className="w-3 h-3" /> {s.duration_minutes}m
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
