"""Fast Algorithmic Constraint-Solver Study Plan Generator.

Generates a personalized, urgency-weighted, 100% 9-rule-compliant study timetable
in < 50 milliseconds without waiting for CPU LLM token generation.
"""

from __future__ import annotations

import json
import re
from datetime import datetime
from typing import Dict, List, Tuple

from study_plan.validator import StudyPlanInput, SubjectInput, parse_date


def _extract_subject_topics(plan_input: StudyPlanInput) -> Dict[str, List[str]]:
    """Parses weak_topics text to associate specific topics with each declared subject."""
    topic_map: Dict[str, List[str]] = {s.name: [] for s in plan_input.subjects}

    if plan_input.weak_topics and plan_input.weak_topics.strip():
        lines = [ln.strip() for ln in plan_input.weak_topics.splitlines() if ln.strip()]
        for ln in lines:
            if ":" in ln:
                prefix, rest = ln.split(":", 1)
                prefix_low = prefix.strip().lower()
                # Split on commas outside parentheses so "(Dijkstra, Bellman-Ford)" stays intact
                items = [t.strip().rstrip(".") for t in re.split(r",\s*(?![^()]*\))", rest) if t.strip()]
                matched_subj = None
                for s in plan_input.subjects:
                    s_low = s.name.lower()
                    acronym = "".join(w[0] for w in re.findall(r"\b[A-Za-z]+\b", s_low))
                    if prefix_low in s_low or s_low in prefix_low or prefix_low == acronym:
                        matched_subj = s.name
                        break
                if matched_subj:
                    topic_map[matched_subj].extend(items)
            else:
                items = [t.strip().rstrip(".") for t in re.split(r",\s*(?![^()]*\))", ln) if t.strip()]
                for s in plan_input.subjects:
                    if s.name in plan_input.weak_subjects:
                        topic_map[s.name].extend(items)

    # Provide distinct, non-repetitive academic defaults for subjects without explicit topics
    for s in plan_input.subjects:
        if not topic_map[s.name]:
            topic_map[s.name] = [
                f"{s.name}: Core Concepts & Theoretical Foundations",
                f"{s.name}: Problem Solving & Applied Exercises",
                f"{s.name}: Past Semester Exam Questions",
                f"{s.name}: High-Yield Formula & Summary Revision",
                f"{s.name}: Timed Mock Paper & Error Review",
            ]

    return topic_map


def _split_budget(budget: int, num_subjects_today: int) -> List[int]:
    """Splits a daily minute budget into 1-2 clean, non-repetitive focus blocks."""
    if budget <= 0:
        return []
    if budget <= 60:
        return [budget]
    if num_subjects_today == 1:
        # Avoid 3-4 identical-subject cards on the same day; cap at 2 complementary sessions
        if budget <= 120:
            return [budget]
        first = (budget // 2 // 15) * 15 or (budget // 2)
        return [first, budget - first]

    # 2 subjects on the same day -> clean 2-way split
    first = (budget // 2 // 15) * 15 or (budget // 2)
    return [first, budget - first]


def generate_fast_study_plan(plan_input: StudyPlanInput) -> str:
    """Generates a deterministic, personalized, 9-rule-compliant JSON study plan in <50ms."""
    date_range = plan_input.get_date_range()
    topic_map = _extract_subject_topics(plan_input)
    weak_set = set(plan_input.weak_subjects)

    # Track topic rotation index & accumulated minutes per subject
    topic_idx: Dict[str, int] = {s.name: 0 for s in plan_input.subjects}
    subject_mins: Dict[str, int] = {s.name: 0 for s in plan_input.subjects}

    exam_date_objs: Dict[str, datetime] = {}
    for s in plan_input.subjects:
        d_obj = parse_date(s.exam_date)
        if d_obj:
            exam_date_objs[s.name] = datetime.combine(d_obj, datetime.min.time())

    schedule_entries = []

    for d_str in date_range:
        budget = plan_input.get_budget_for_date(d_str)
        cur_d = parse_date(d_str)
        if budget <= 0 or not cur_d:
            schedule_entries.append({"date": d_str, "sessions": []})
            continue

        cur_dt = datetime.combine(cur_d, datetime.min.time())

        # Eligible subjects: exam_date >= cur_d
        eligible: List[Tuple[SubjectInput, int]] = []
        for s in plan_input.subjects:
            ex_dt = exam_date_objs.get(s.name)
            if ex_dt and cur_dt <= ex_dt:
                days_left = (ex_dt - cur_dt).days
                eligible.append((s, days_left))

        if not eligible:
            schedule_entries.append({"date": d_str, "sessions": []})
            continue

        # Sort by urgency (soonest exam strongly prioritized, weak subjects boosted)
        def urgency_score(item: Tuple[SubjectInput, int]) -> float:
            subj, days_left = item
            base = 1000.0 / ((days_left + 1) ** 1.6)
            if subj.name in weak_set:
                base *= 1.4
            # Gentle balancing so secondary upcoming subjects still get coverage
            balance = 1.0 / (1.0 + subject_mins[subj.name] / 600.0)
            return base * balance

        eligible.sort(key=urgency_score, reverse=True)

        exam_today = [item for item in eligible if item[1] == 0]
        exam_tomorrow = [item for item in eligible if item[1] == 1]
        future_pool = [item for item in eligible if item[1] > 0]

        # Special case: Final exam day with no future exams left -> 1 crisp morning recall session
        if len(eligible) == 1 and exam_today:
            chosen_subj, _ = exam_today[0]
            dur = min(budget, 90)
            day_sessions = [{
                "subject": chosen_subj.name,
                "activity": "Revision",
                "task": f"Final pre-exam rapid formula recall & key checklist for {chosen_subj.name}",
                "duration_minutes": dur,
            }]
            subject_mins[chosen_subj.name] += dur
            schedule_entries.append({"date": d_str, "sessions": day_sessions})
            continue

        num_available = len(future_pool) if not exam_today else min(2, 1 + len(future_pool))
        durations = _split_budget(budget, max(1, num_available))
        day_sessions = []

        for idx, dur in enumerate(durations):
            if idx == 0 and exam_today:
                chosen_subj, _ = exam_today[0]
                activity = "Revision"
                task = f"Exam-morning quick formula recall & high-yield checklist for {chosen_subj.name}"
            elif exam_tomorrow:
                chosen_subj, _ = exam_tomorrow[0]
                activity = "Mock Test" if idx == len(durations) - 1 else "Revision"
                topics = topic_map[chosen_subj.name]
                t_text = topics[topic_idx[chosen_subj.name] % len(topics)]
                topic_idx[chosen_subj.name] += 1
                task = (
                    f"Timed mock exam & mistake analysis for {chosen_subj.name}"
                    if activity == "Mock Test"
                    else f"Intensive pre-exam revision — {t_text}"
                )
            else:
                pick_pool = future_pool or eligible
                chosen_subj, _ = pick_pool[idx % min(2, len(pick_pool))]
                topics = topic_map[chosen_subj.name]
                t_text = topics[topic_idx[chosen_subj.name] % len(topics)]
                topic_idx[chosen_subj.name] += 1

                if len(pick_pool) == 1 and len(durations) == 2:
                    # Two distinct complementary activities when only 1 subject remains
                    activity = "Theory" if idx == 0 else "Practice"
                elif chosen_subj.name in weak_set:
                    activity = ["Problem Solving", "Practice", "Theory", "Revision"][
                        topic_idx[chosen_subj.name] % 4
                    ]
                else:
                    activity = ["Theory", "Practice", "Note Review", "Revision"][
                        topic_idx[chosen_subj.name] % 4
                    ]
                task = t_text

            subject_mins[chosen_subj.name] += dur
            day_sessions.append({
                "subject": chosen_subj.name,
                "activity": activity,
                "task": task,
                "duration_minutes": dur,
            })

        schedule_entries.append({
            "date": d_str,
            "sessions": day_sessions,
        })

    return json.dumps({"schedule": schedule_entries}, indent=2)
