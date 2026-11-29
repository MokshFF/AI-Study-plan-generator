import React, { useState } from "react";
import { Search, Check, Play, Flame, Clock, Layers } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function TasksSubjectsPage() {
  const {
    activePlan,
    completedIds,
    toggleSessionComplete,
    launchFocusMode,
    setCurrentPage,
  } = useApp();

  const [query, setQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const schedule = activePlan?.schedule || [];
  const subjects = activePlan?.subjects || [];
  const weakSet = new Set(activePlan?.weakSubjects || activePlan?.weak_subjects || []);

  // Build subject stats & flat task list from real schedule
  const subjectStats = {};
  subjects.forEach((s) => {
    subjectStats[s.name] = {
      name: s.name,
      examDate: s.examDate || s.exam_date,
      isWeak: weakSet.has(s.name) || Boolean(s.isWeak),
      totalMins: 0,
      completedMins: 0,
      totalTasks: 0,
      completedTasks: 0,
    };
  });

  const tasks = [];
  schedule.forEach((day) => {
    (day.sessions || []).forEach((s, idx) => {
      const id = `${day.date}-${s.subject}-${idx}`;
      const isDone = completedIds.has(id);
      if (!subjectStats[s.subject]) {
        subjectStats[s.subject] = {
          name: s.subject,
          examDate: "—",
          isWeak: weakSet.has(s.subject),
          totalMins: 0,
          completedMins: 0,
          totalTasks: 0,
          completedTasks: 0,
        };
      }
      subjectStats[s.subject].totalMins += s.duration_minutes || 0;
      subjectStats[s.subject].totalTasks += 1;
      if (isDone) {
        subjectStats[s.subject].completedMins += s.duration_minutes || 0;
        subjectStats[s.subject].completedTasks += 1;
      }

      const isHighPriority =
        weakSet.has(s.subject) || s.activity === "Mock Test" || s.activity === "Revision";

      tasks.push({
        id,
        date: day.date,
        subject: s.subject,
        activity: s.activity,
        task: s.task,
        duration_minutes: s.duration_minutes,
        priority: isHighPriority ? "HIGH" : "STANDARD",
        isDone,
      });
    });
  });

  const filteredTasks = tasks.filter((t) => {
    const matchSub = subjectFilter === "all" || t.subject === subjectFilter;
    const matchStatus =
      statusFilter === "all" ||
      (statusFilter === "pending" && !t.isDone) ||
      (statusFilter === "completed" && t.isDone);
    const matchQuery =
      !query.trim() ||
      t.task.toLowerCase().includes(query.toLowerCase()) ||
      t.subject.toLowerCase().includes(query.toLowerCase());
    return matchSub && matchStatus && matchQuery;
  });

  if (!activePlan) {
    return (
      <div className="ah-panel p-12 text-center space-y-4">
        <Layers className="w-8 h-8 text-[#F5B544] mx-auto" />
        <h2 className="font-display text-xl font-bold text-[#F2F0EA]">No Active Curriculum</h2>
        <p className="text-xs text-[#9295A3]">
          Generate a study plan to inspect subject progress and tasks.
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
    <div className="w-full space-y-6 pb-10">
      <div>
        <span className="editorial-label text-[#F5B544]">CURRICULUM TELEMETRY</span>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F2F0EA] mt-1">
          Tasks &amp; Subjects
        </h1>
      </div>

      {/* Subject Mastery Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Object.values(subjectStats).map((sub) => {
          const pct =
            sub.totalTasks > 0 ? Math.round((sub.completedTasks / sub.totalTasks) * 100) : 0;
          return (
            <button
              key={sub.name}
              onClick={() =>
                setSubjectFilter(subjectFilter === sub.name ? "all" : sub.name)
              }
              className={`ah-panel p-5 text-left space-y-3 transition ${
                subjectFilter === sub.name ? "border-[#F5B544]" : "ah-panel-interactive"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-display text-sm font-semibold text-[#F2F0EA] leading-snug">
                  {sub.name}
                </span>
                {sub.isWeak && (
                  <Flame className="w-4 h-4 text-[#F5B544] flex-shrink-0" title="Priority Focus" />
                )}
              </div>

              <div className="font-mono text-[11px] text-[#9295A3]">
                EXAM // {sub.examDate}
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-[#9295A3]">
                    {sub.completedTasks}/{sub.totalTasks} TASKS
                  </span>
                  <span className="text-[#F5B544] font-semibold">{pct}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#090A0F] border border-[#252834] overflow-hidden">
                  <div className="h-full bg-[#F5B544] transition-all" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Filter Toolbar */}
      <div className="ah-panel p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#9295A3] absolute left-3 top-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tasks or topics..."
            className="w-full pl-9 pr-3 py-2 rounded-md bg-[#090A0F] border border-[#252834] focus:border-[#F5B544] focus:outline-none text-xs text-[#F2F0EA]"
          />
        </div>

        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="px-3 py-2 rounded-md bg-[#090A0F] border border-[#252834] text-xs text-[#F2F0EA]"
        >
          <option value="all">All Subjects ({Object.keys(subjectStats).length})</option>
          {Object.keys(subjectStats).map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-md bg-[#090A0F] border border-[#252834] text-xs text-[#F2F0EA]"
        >
          <option value="all">All Statuses ({tasks.length})</option>
          <option value="pending">Pending Only</option>
          <option value="completed">Completed Only</option>
        </select>
      </div>

      {/* Task Index List */}
      <div className="ah-panel divide-y divide-[#252834]">
        {filteredTasks.length === 0 ? (
          <div className="p-10 text-center text-xs font-mono text-[#9295A3]">
            NO MATCHING STUDY TASKS IN CURRENT FILTER.
          </div>
        ) : (
          filteredTasks.map((t) => (
            <div
              key={t.id}
              className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                t.isDone ? "opacity-50" : "hover:bg-[#151822]"
              }`}
            >
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <button
                  onClick={() => toggleSessionComplete(t.id)}
                  className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center transition flex-shrink-0 ${
                    t.isDone
                      ? "bg-[#F5B544] border-[#F5B544] text-[#090A0F]"
                      : "border-[#252834] hover:border-[#F5B544] text-transparent"
                  }`}
                  aria-label="Toggle task completion"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs sm:text-sm font-semibold text-[#F2F0EA]">
                      {t.subject}
                    </span>
                    <span
                      className={`font-mono text-[10px] px-1.5 py-0.5 rounded border ${
                        t.priority === "HIGH"
                          ? "bg-[#F5B544]/15 text-[#F5B544] border-[#F5B544]/30"
                          : "bg-[#161924] text-[#9295A3] border-[#252834]"
                      }`}
                    >
                      {t.priority}
                    </span>
                    <span className="font-mono text-[10px] text-[#8B7CFF]">
                      {t.activity.toUpperCase()}
                    </span>
                  </div>
                  <p className={`text-xs text-[#9295A3] mt-1 ${t.isDone ? "line-through" : ""}`}>
                    {t.task}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 self-end sm:self-center flex-shrink-0">
                <span className="font-mono text-[11px] text-[#9295A3]">{t.date}</span>
                <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded bg-[#090A0F] border border-[#252834] text-[#F5B544] flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {t.duration_minutes}m
                </span>
                <button
                  onClick={() => launchFocusMode(t)}
                  className="p-2 rounded-md bg-[#090A0F] hover:bg-[#F5B544] text-[#9295A3] hover:text-[#090A0F] border border-[#252834] transition"
                  title="Focus on this task"
                >
                  <Play className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
