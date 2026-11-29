import React from "react";
import { Award, Users, BookOpen, ShieldCheck, CheckCircle2, GitBranch } from "lucide-react";

export default function AboutProjectView() {
  const teamMembers = [
    {
      name: "Moksh Varshney",
      enrollment: "S24CSEU619",
      role: "Team Leader, Lead Prompt Engineer & Full Prototype Developer",
      tasks: "Overall system architecture, designed V3 context-grounded prompt, implemented pure-Python 9-rule validator, 32 pytest checks, and full Ollama backend integration",
      evidence: "study_plan/validator.py, study_plan/prompt_template.py, app.py, 18 commits",
      contribution: 40,
    },
    {
      name: "Arnav Thakur",
      enrollment: "S24CSEU0699",
      role: "Frontend and UI Developer",
      tasks: "Developed Next-Gen 3D React dashboard, Agenda & Table views, budget utilization bars, and recorded video reel demonstration",
      evidence: "frontend/src/*, app.py, docs/Video_Reel_Script.md, 6 commits",
      contribution: 16,
    },
    {
      name: "Sidharth Kumar",
      enrollment: "S24CSEU546",
      role: "Prompt Drafting Assistance",
      tasks: "Assisted in initial prompt draft writing and gathered university exam activity keywords",
      evidence: "study_plan/prompt_template.py, 4 commits",
      contribution: 11,
    },
    {
      name: "Sourav Dash",
      enrollment: "S24CSEU0557",
      role: "Output Logging & Iteration Documentation",
      tasks: "Maintained experiment log across Ollama CPU runs and recorded iteration table",
      evidence: "experiments/experiment_log.json, 4 commits",
      contribution: 11,
    },
    {
      name: "Sonu Satra",
      enrollment: "S24CSEU0555",
      role: "UI Responsive Testing & Cross-Device Validation",
      tasks: "Conducted basic UI testing, tested form responsiveness, and edge inputs",
      evidence: "tests/test_study_plan.py, 3 commits",
      contribution: 11,
    },
    {
      name: "Jatin Kumar Yadav",
      enrollment: "S24CSEU0688",
      role: "Report Proofreading & Slide Presentation",
      tasks: "Proofread final Milestone 2 PDF reports, verified rubric alignment, formatted presentation slides",
      evidence: "docs/Milestone2_Main_Report.md, 3 commits",
      contribution: 11,
    },
  ];

  return (
    <div className="space-y-8 w-full pb-12 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          ℹ️ About Project & Prompt Engineering Specifications
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Bennett University SCSE4041 Prompt Engineering Mini-Project — Problem ID: C20.
        </p>
      </div>

      {/* Team Contribution Table (Exact Section 7 Rubric Format) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-slate-800">
          <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Official Team Contribution Table (Milestone 2 Rubric)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-3">Member Name</th>
                <th className="py-3 px-3">Enrollment No.</th>
                <th className="py-3 px-3">Role</th>
                <th className="py-3 px-4">Tasks Done in Milestone 2</th>
                <th className="py-3 px-3">Evidence</th>
                <th className="py-3 px-2 text-right">Contribution (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {teamMembers.map((m, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition">
                  <td className="py-3 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                    {m.name}
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-600 dark:text-slate-300">
                    {m.enrollment}
                  </td>
                  <td className="py-3 px-3 font-semibold text-indigo-600 dark:text-indigo-400">
                    {m.role}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                    {m.tasks}
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] text-slate-500">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                      {m.evidence}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-right font-extrabold text-indigo-600 dark:text-indigo-400">
                    {m.contribution}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Prompt Iterations (v1 vs v2 vs v3) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-slate-800">
          <GitBranch className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Prompt Engineering Evolution: v1 &rarr; v2 &rarr; v3
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-2">
            <span className="text-xs font-bold text-rose-500 uppercase tracking-wider block">
              Version 1 (V1 Baseline)
            </span>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Unconstrained zero-shot prompt requesting a Markdown study table. Lacked JSON schema, causing format incompatibility in automated software pipelines.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-2">
            <span className="text-xs font-bold text-amber-500 uppercase tracking-wider block">
              Version 2 (V2 Few-Shot)
            </span>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Added JSON schema and exam dates, but lacked negative guardrails. Small models hallucinated post-exam sessions and study on zero-minute rest days.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/40 dark:bg-indigo-950/30 space-y-2 ring-1 ring-indigo-500/30">
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block">
              Version 3 (V3 Production)
            </span>
            <p className="text-xs text-slate-700 dark:text-slate-200 font-medium">
              Production guardrailed template with dynamic context grounding, candidate subject pre-filtering per date, strict negative rest-day rules, and auto-repair alignment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
