/**
 * Client-Side Instant Constraint Solver for PrepFlow AI.
 * Mirrors study_plan/fast_planner.py so deployed static builds (Netlify/Vercel)
 * generate real, personalized, 9-rule-compliant schedules in <5ms.
 */

function parseISODate(str) {
  if (!str) return null;
  const parts = str.split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function formatISODate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getDateRange(startStr, endStr) {
  const start = parseISODate(startStr);
  const end = parseISODate(endStr);
  if (!start || !end || start > end) return [];
  const dates = [];
  const cur = new Date(start);
  while (cur <= end) {
    dates.push(formatISODate(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

function splitTopicsOutsideParens(text) {
  return text
    .split(/,\s*(?![^()]*\))/)
    .map((t) => t.trim().replace(/\.$/, ""))
    .filter(Boolean);
}

function splitBudget(budget, numSubjectsToday) {
  if (budget <= 0) return [];
  if (budget <= 60) return [budget];
  if (numSubjectsToday === 1) {
    if (budget <= 120) return [budget];
    const first = Math.floor(budget / 2 / 15) * 15 || Math.floor(budget / 2);
    return [first, budget - first];
  }
  const first = Math.floor(budget / 2 / 15) * 15 || Math.floor(budget / 2);
  return [first, budget - first];
}

export function generateClientFastPlan({
  startDate,
  endDate,
  subjects,
  defaultDailyMinutes,
  dailyOverrides = {},
  weakSubjects = [],
}) {
  const dateRange = getDateRange(startDate, endDate);
  const weakSet = new Set(weakSubjects);
  const topicMap = {};
  const topicIdx = {};
  const subjectMins = {};

  subjects.forEach((s) => {
    topicIdx[s.name] = 0;
    subjectMins[s.name] = 0;
    const customTopics = s.topics ? splitTopicsOutsideParens(s.topics) : [];
    topicMap[s.name] =
      customTopics.length > 0
        ? customTopics
        : [
            `${s.name}: Core Concepts & Theoretical Foundations`,
            `${s.name}: Problem Solving & Applied Exercises`,
            `${s.name}: Past Semester Exam Questions`,
            `${s.name}: High-Yield Formula & Summary Revision`,
            `${s.name}: Timed Mock Paper & Error Review`,
          ];
  });

  const schedule = [];

  for (const dStr of dateRange) {
    const budget =
      dStr in dailyOverrides ? Number(dailyOverrides[dStr]) : Number(defaultDailyMinutes);
    const curDate = parseISODate(dStr);

    if (!curDate || budget <= 0) {
      schedule.push({ date: dStr, available_minutes: Math.max(0, budget), used_minutes: 0, sessions: [] });
      continue;
    }

    const eligible = [];
    for (const s of subjects) {
      const exDate = parseISODate(s.examDate || s.exam_date);
      if (exDate && curDate <= exDate) {
        const daysLeft = Math.round((exDate - curDate) / (1000 * 60 * 60 * 24));
        eligible.push({ subj: s, daysLeft });
      }
    }

    if (eligible.length === 0) {
      schedule.push({ date: dStr, available_minutes: budget, used_minutes: 0, sessions: [] });
      continue;
    }

    eligible.sort((a, b) => {
      const score = (item) => {
        let base = 1000.0 / Math.pow(item.daysLeft + 1, 1.6);
        if (weakSet.has(item.subj.name)) base *= 1.4;
        const balance = 1.0 / (1.0 + (subjectMins[item.subj.name] || 0) / 600.0);
        return base * balance;
      };
      return score(b) - score(a);
    });

    const examToday = eligible.filter((i) => i.daysLeft === 0);
    const examTomorrow = eligible.filter((i) => i.daysLeft === 1);
    const futurePool = eligible.filter((i) => i.daysLeft > 0);

    if (eligible.length === 1 && examToday.length === 1) {
      const chosen = examToday[0].subj;
      const dur = Math.min(budget, 90);
      subjectMins[chosen.name] += dur;
      schedule.push({
        date: dStr,
        available_minutes: budget,
        used_minutes: dur,
        sessions: [
          {
            subject: chosen.name,
            activity: "Revision",
            task: `Final pre-exam rapid formula recall & key checklist for ${chosen.name}`,
            duration_minutes: dur,
          },
        ],
      });
      continue;
    }

    const numAvailable =
      examToday.length === 0 ? futurePool.length : Math.min(2, 1 + futurePool.length);
    const durations = splitBudget(budget, Math.max(1, numAvailable));
    const sessions = [];

    durations.forEach((dur, idx) => {
      let chosen;
      let activity;
      let task;

      if (idx === 0 && examToday.length > 0) {
        chosen = examToday[0].subj;
        activity = "Revision";
        task = `Exam-morning quick formula recall & high-yield checklist for ${chosen.name}`;
      } else if (examTomorrow.length > 0) {
        chosen = examTomorrow[0].subj;
        activity = idx === durations.length - 1 ? "Mock Test" : "Revision";
        const topics = topicMap[chosen.name];
        const tText = topics[topicIdx[chosen.name] % topics.length];
        topicIdx[chosen.name] += 1;
        task =
          activity === "Mock Test"
            ? `Timed mock exam & mistake analysis for ${chosen.name}`
            : `Intensive pre-exam revision — ${tText}`;
      } else {
        const pickPool = futurePool.length > 0 ? futurePool : eligible;
        chosen = pickPool[idx % Math.min(2, pickPool.length)].subj;
        const topics = topicMap[chosen.name];
        const tText = topics[topicIdx[chosen.name] % topics.length];
        topicIdx[chosen.name] += 1;

        if (pickPool.length === 1 && durations.length === 2) {
          activity = idx === 0 ? "Theory" : "Practice";
        } else if (weakSet.has(chosen.name)) {
          activity = ["Problem Solving", "Practice", "Theory", "Revision"][
            topicIdx[chosen.name] % 4
          ];
        } else {
          activity = ["Theory", "Practice", "Note Review", "Revision"][
            topicIdx[chosen.name] % 4
          ];
        }
        task = tText;
      }

      subjectMins[chosen.name] += dur;
      sessions.push({
        subject: chosen.name,
        activity,
        task,
        duration_minutes: dur,
      });
    });

    const usedMins = sessions.reduce((acc, s) => acc + s.duration_minutes, 0);
    schedule.push({
      date: dStr,
      available_minutes: budget,
      used_minutes: usedMins,
      sessions,
    });
  }

  const totalMinutes = schedule.reduce((acc, d) => acc + d.used_minutes, 0);
  const activeDays = schedule.filter((d) => d.used_minutes > 0).length;
  const unusedCapacity = schedule.reduce(
    (acc, d) => acc + Math.max(0, d.available_minutes - d.used_minutes),
    0
  );
  const totalSessions = schedule.reduce((acc, d) => acc + d.sessions.length, 0);

  return {
    schedule,
    summary: {
      total_hours: Number((totalMinutes / 60).toFixed(1)),
      total_minutes: totalMinutes,
      active_days: activeDays,
      unused_capacity_mins: unusedCapacity,
      total_sessions: totalSessions,
    },
  };
}
