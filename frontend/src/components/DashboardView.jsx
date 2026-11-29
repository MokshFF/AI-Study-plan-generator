import React from "react";
import {
  Clock,
  CheckCircle2,
  TrendingUp,
  Calendar,
  Sparkles,
  ArrowRight,
  Flame,
  BookOpen,
  Check,
  RefreshCw,
  PlusCircle,
  Play,
  Award,
  Zap
} from "lucide-react";
import { SUBJECT_COLORS, ACTIVITY_COLORS } from "../utils/constants";

export default function DashboardView({
  activePlan,
  onNavigate,
  onToggleSessionComplete,
  completedSessionIds = new Set(),
  onLaunchTimer
}) {

  // Compute metrics from active plan
  const schedule = activePlan?.schedule || [];
  const subjects = activePlan?.subjects || [];

  let totalSessions = 0;
  let totalMinutes = 0;
  let completedMinutes = 0;
  let completedCount = 0;

  const allSessions = [];
  schedule.forEach((day) => {
    (day.sessions || []).forEach((session, sIdx) => {
      totalSessions += 1;
      totalMinutes += session.duration_minutes || 0;
      const sId = `${day.date}-${session.subject}-${sIdx}`;
      const isDone = completedSessionIds.has(sId);
      if (isDone) {
        completedCount += 1;
        completedMinutes += session.duration_minutes || 0;
      }
      allSessions.push({ ...session, date: day.date, id: sId, isDone });
    });
  });

  const totalHours = (totalMinutes / 60).toFixed(1);
  const completedHours = (completedMinutes / 60).toFixed(1);
  const remainingHours = ((totalMinutes - completedMinutes) / 60).toFixed(1);
  const progressPercent = totalSessions > 0 ? Math.round((completedCount / totalSessions) * 100) : 0;

  // Upcoming exams calculation
  const today = new Date("2026-11-23");
  const upcomingExams = subjects
    .map((s) => {
      const examD = new Date(s.examDate || s.exam_date);
      const diffDays = Math.ceil((examD - today) / (1000 * 60 * 60 * 24));
      return { ...s, diffDays };
    })
    .sort((a, b) => a.diffDays - b.diffDays);

  const prioritySessions = allSessions.filter((s) => !s.isDone).slice(0, 4);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Student Command Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time tracking of study plans, exam countdowns, and constraint satisfaction.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => window.location.reload()}
            className="px-3.5 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/60 shadow-sm transition flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4 text-slate-500" />
            Refresh
          </button>
          <button
            onClick={() => onNavigate("create-plan")}
            className="px-4 py-2 text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:from-indigo-500 hover:to-purple-500 shadow-md shadow-indigo-500/25 transition transform hover:-translate-y-0.5 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Generate New Plan
          </button>
        </div>
      </div>

      {/* 4 Metric Cards (2x2 on Phone, 4-across on PC) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* TOTAL STUDY HOURS */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition card-3d">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Total Study Hours
            </span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shadow-inner flex-shrink-0">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2.5 sm:mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {activePlan ? `${totalHours}h` : "0h"}
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1">
              {activePlan ? `${totalSessions} scheduled sessions` : "0 scheduled sessions"}
            </p>
          </div>
        </div>

        {/* HOURS COMPLETED */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition card-3d">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Hours Completed
            </span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-inner flex-shrink-0">
              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2.5 sm:mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {activePlan ? `${completedHours}h` : "0h"}
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1">
              {activePlan ? `${remainingHours}h remaining` : "0h remaining"}
            </p>
          </div>
        </div>

        {/* OVERALL PROGRESS */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition card-3d">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Overall Progress
            </span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-inner flex-shrink-0">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2.5 sm:mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {progressPercent}%
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1">
              {activePlan ? `${completedCount} of ${totalSessions} completed` : "0 of 0 completed"}
            </p>
          </div>
        </div>

        {/* UPCOMING EXAMS */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md transition card-3d">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Upcoming Exams
            </span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-inner flex-shrink-0">
              <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2.5 sm:mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {upcomingExams.length}
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1">
              {upcomingExams.length > 0
                ? `Next: ${upcomingExams[0].name.split(" ")[0]} in ${upcomingExams[0].diffDays}d`
                : "No exams tracked"}
            </p>
          </div>
        </div>
      </div>

      {/* Enhanced Active Examination Sprint & Readiness Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 dark:from-slate-900/90 dark:via-indigo-950/80 dark:to-slate-900/90 border border-indigo-500/30 rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden backdrop-blur-xl text-white">
        <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-indigo-500/20 via-purple-500/10 to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Active Examination Sprint
              </span>
              <span className="text-xs text-indigo-200">
                • 14 Calendar Days • 4 Enrolled Courses
              </span>
            </div>

            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white flex items-center gap-2">
              Next Critical Milestone:{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-rose-300 to-indigo-200">
                Data Structures & Algorithms Exam
              </span>
            </h2>

            <p className="text-xs text-indigo-100/80 leading-relaxed">
              Target date: <strong>December 5, 2026</strong> (12 days remaining). Pre-exam formula recall scheduled for exam morning; zero-minute cognitive rest day scheduled for December 6.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-center flex-shrink-0">
            <div className="text-right hidden sm:block">
              <span className="text-[11px] uppercase tracking-wider text-indigo-300 font-bold block">
                Readiness Score
              </span>
              <span className="text-2xl font-black text-white">92%</span>
            </div>
            <button
              onClick={() => onNavigate("timetable")}
              className="px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/40 shadow-lg shadow-indigo-600/30 transition flex items-center gap-2 transform hover:-translate-y-0.5"
            >
              <Calendar className="w-4 h-4" />
              View Today's Agenda
            </button>
          </div>
        </div>

        {/* Course Sprint Quick Badges */}
        <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white/5 border border-white/10 rounded-xl p-2.5">
            <span className="text-[10px] text-indigo-300 font-bold block uppercase truncate">
              DSA
            </span>
            <span className="text-xs font-bold text-white block truncate">
              Dec 5 (12d)
            </span>
            <span className="text-[10px] text-emerald-400 font-medium">
              4.0h revision
            </span>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-2.5">
            <span className="text-[10px] text-indigo-300 font-bold block uppercase truncate">
              DBMS
            </span>
            <span className="text-xs font-bold text-white block truncate">
              Dec 8 (15d)
            </span>
            <span className="text-[10px] text-emerald-400 font-medium">
              4.0h practice
            </span>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-2.5">
            <span className="text-[10px] text-indigo-300 font-bold block uppercase truncate">
              OS
            </span>
            <span className="text-xs font-bold text-white block truncate">
              Dec 11 (18d)
            </span>
            <span className="text-[10px] text-emerald-400 font-medium">
              3.5h theory
            </span>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-2.5">
            <span className="text-[10px] text-indigo-300 font-bold block uppercase truncate">
              NLP
            </span>
            <span className="text-xs font-bold text-white block truncate">
              Dec 14 (21d)
            </span>
            <span className="text-[10px] text-emerald-400 font-medium">
              3.0h review
            </span>
          </div>
        </div>
      </div>

      {/* Two Main Dashboard Panels (Exam Deadlines & Priority Sessions) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Panel: Upcoming Examination Deadlines */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Upcoming Examination Deadlines
                </h3>
              </div>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900">
                {upcomingExams.length} Exams
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {upcomingExams.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-sm text-slate-400 dark:text-slate-500">
                    No upcoming examination dates registered.
                  </p>
                  <button
                    onClick={() => onNavigate("create-plan")}
                    className="text-sm text-indigo-600 dark:text-indigo-400 font-semibold hover:underline mt-2 inline-flex items-center gap-1"
                  >
                    Create a study plan to register exam dates &rarr;
                  </button>
                </div>
              ) : (
                upcomingExams.map((subj, idx) => {
                  const colorCfg = SUBJECT_COLORS[subj.name] || {
                    badge: "bg-slate-100 text-slate-800",
                    bg: "#64748B"
                  };
                  return (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-800/60 bg-slate-50/50 dark:bg-slate-800/40 transition flex items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-800 dark:text-white">
                            {subj.name}
                          </span>
                          {subj.isWeak && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-md font-semibold bg-rose-50 text-rose-600 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900 flex items-center gap-1">
                              <Flame className="w-2.5 h-2.5" /> High Priority
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Exam Date: <strong className="text-slate-700 dark:text-slate-300">{subj.examDate || subj.exam_date}</strong>
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="inline-block px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-200">
                          {subj.diffDays > 0 ? `${subj.diffDays} days left` : "Exam Day"}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {upcomingExams.length > 0 && (
            <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800 text-right">
              <button
                onClick={() => onNavigate("timetable")}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 inline-flex items-center gap-1"
              >
                Inspect All Enrolled Subjects &rarr;
              </button>
            </div>
          )}
        </div>

        {/* Right Panel: Priority Study Sessions */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Priority Study Sessions
                </h3>
              </div>
              <button
                onClick={() => onNavigate("timetable")}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                View Full Timetable &rarr;
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {prioritySessions.length === 0 ? (
                <div className="text-center py-10">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-500 mx-auto flex items-center justify-center mb-3">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    All scheduled sessions completed or no plan active!
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                    Generate an optimal AI-engineered study plan to populate your daily schedule.
                  </p>
                  <button
                    onClick={() => onNavigate("create-plan")}
                    className="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow transition"
                  >
                    Create New Study Plan
                  </button>
                </div>
              ) : (
                prioritySessions.map((session, idx) => {
                  const actColor = ACTIVITY_COLORS[session.activity] || "bg-slate-100 text-slate-800";
                  return (
                    <div
                      key={session.id}
                      className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-slate-200 dark:hover:border-slate-700 transition flex items-center justify-between gap-3 group"
                    >
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <button
                          onClick={() => onToggleSessionComplete(session.id)}
                          className="mt-0.5 w-5 h-5 rounded-md border border-slate-300 dark:border-slate-600 hover:border-emerald-500 flex items-center justify-center text-transparent hover:text-emerald-500 transition"
                          title="Mark Session Completed"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-slate-800 dark:text-white truncate">
                              {session.subject}
                            </span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold ${actColor}`}>
                              {session.activity}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {session.task}
                          </p>
                          <span className="text-[10px] text-slate-400 font-medium">
                            Scheduled on {session.date}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2 py-1 rounded bg-slate-200/60 dark:bg-slate-700 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          {session.duration_minutes}m
                        </span>
                        <button
                          onClick={() => onLaunchTimer(session)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition"
                          title="Start 3D Pomodoro Focus"
                        >
                          <Play className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {prioritySessions.length > 0 && (
            <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                {prioritySessions.length} pending focus session(s)
              </span>
              <button
                onClick={() => onNavigate("timetable")}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 inline-flex items-center gap-1"
              >
                Go to Full Calendar &rarr;
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
