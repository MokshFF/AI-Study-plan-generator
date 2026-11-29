import React, { useState } from "react";
import { Plus, Trash2, Flame, AlertCircle, Sparkles, RefreshCw, Database } from "lucide-react";
import { useApp } from "../context/AppContext";
import { fetchSection17Fixture, generateStudyPlan } from "../services/api";

export default function CreatePlanPage() {
  const { addPlan, setCurrentPage, activePlan } = useApp();

  const [title, setTitle] = useState(activePlan?.title || "Final Exam Study Plan");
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
    "45-minute focus blocks with breaks. Prioritize weak subjects before exams."
  );

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const start = new Date(startDate);
  const end = new Date(endDate);
  const durationDays =
    isNaN(start) || isNaN(end)
      ? 0
      : Math.max(0, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1);

  const handleLoadExample = async () => {
    setErrorMsg(null);
    const res = await fetchSection17Fixture();
    const d = res.data;
    setTitle(d.title || "Sample Study Plan");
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) return setErrorMsg("Please enter a plan title.");
    if (subjects.some((s) => !s.name.trim())) return setErrorMsg("All subjects need a name.");
    if (start > end) return setErrorMsg("Start date cannot be after end date.");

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

      addPlan({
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
      });

      setCurrentPage("calendar");
    } catch (err) {
      setErrorMsg(err.message || "Could not generate study plan.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Create Study Plan</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Enter your subjects, exam dates, and daily study hours.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadExample}
          className="px-3.5 py-2 rounded-lg bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-700 hover:border-amber-500 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2 self-start sm:self-auto transition"
        >
          <Database className="w-3.5 h-3.5 text-amber-500" />
          Load Example Data
        </button>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Card 1: Dates & Hours */}
        <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-800 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-semibold text-slate-900 dark:text-white">1. Schedule &amp; Daily Hours</h3>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {durationDays} days · {(durationDays * dailyHours).toFixed(1)}h total
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-6">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Plan Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-[#0B0D13] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B0D13] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B0D13] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-5">
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-slate-700 dark:text-slate-300">Daily Study Hours</span>
                <span className="text-amber-600 dark:text-amber-400">{dailyHours} hrs / day</span>
              </div>
              <input
                type="range"
                min="1"
                max="12"
                step="0.5"
                value={dailyHours}
                onChange={(e) => setDailyHours(parseFloat(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Rest Day (Optional)
              </label>
              <input
                type="date"
                value={restDate}
                onChange={(e) => setRestDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B0D13] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Study Preferences
              </label>
              <input
                type="text"
                value={preferences}
                onChange={(e) => setPreferences(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B0D13] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>

        {/* Card 2: Subjects */}
        <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-semibold text-slate-900 dark:text-white">2. Subjects &amp; Exam Dates</h3>
            <button
              type="button"
              onClick={handleAddSubject}
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-200 transition flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add Subject
            </button>
          </div>

          <div className="space-y-3">
            {subjects.map((subj, idx) => (
              <div
                key={subj.id}
                className="p-4 rounded-lg bg-slate-50 dark:bg-[#0B0D13] border border-slate-200/80 dark:border-slate-800 space-y-3"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                  <div className="md:col-span-5">
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">
                      Subject #{idx + 1}
                    </label>
                    <input
                      type="text"
                      value={subj.name}
                      onChange={(e) => handleUpdateSubject(subj.id, "name", e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                      placeholder="Course Name"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <label className="block text-[11px] font-medium text-slate-500 mb-1">
                      Exam Date
                    </label>
                    <input
                      type="date"
                      value={subj.examDate}
                      onChange={(e) => handleUpdateSubject(subj.id, "examDate", e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="md:col-span-3 md:pt-5">
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={subj.isWeak}
                        onChange={(e) => handleUpdateSubject(subj.id, "isWeak", e.target.checked)}
                        className="w-4 h-4 accent-amber-500 rounded"
                      />
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1">
                        <Flame className={`w-3.5 h-3.5 ${subj.isWeak ? "text-amber-500" : "text-slate-400"}`} />
                        Weak / Priority
                      </span>
                    </label>
                  </div>

                  <div className="md:col-span-1 text-right md:pt-5">
                    <button
                      type="button"
                      onClick={() => handleRemoveSubject(subj.id)}
                      disabled={subjects.length <= 1}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 disabled:opacity-30"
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
                  className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-[#131620] border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300"
                  placeholder="Topics to cover (comma-separated)"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto px-7 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Study Plan
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
