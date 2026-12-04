# PrepFlow — Concise Technical & Prompt Engineering Report

**Project**: PrepFlow — AI Study Plan Generator (Problem ID: **C20**)  
**Team**: PE-B13-06 (**Team Mavericks** — Moksh Varshney, Sidharth Kumar, Sourav Dash, Sonu Satra, Arnav Thakur, Jatin Kumar Yadav)  
**Institution**: Bennett University (B.Tech CSE, 5th Semester)

---

## 1. Project Snapshot (Other Key Things)

**PrepFlow** builds conflict-free exam study timetables from student inputs (dates, subjects, exam deadlines, daily study minutes, rest days, and weak topics).

| Component | Technology & Purpose |
| :--- | :--- |
| **LLM Engine** | **Google Gemini** (`gemini-3.5-flash-lite` primary) via `google-genai` Interactions API with JSON Schema `response_format` |
| **Resiliency** | Automatic `429` / `503` fallback chain: `gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `gemini-4-argon` → `gemini-4-hydrogen` |
| **Safety Layer** | Pure-Python **9-Rule Validator & Auto-Repair** (`study_plan/validator.py`) guaranteeing zero post-exam or rest-day violations |
| **Backend API** | **FastAPI** (`backend_api.py`) exposing `/api/health`, `/api/status`, `/api/fixtures/section17`, and `/api/generate` |
| **Frontend UI** | **React 19 + Tailwind CSS v4 + GSAP** Bento UI (Light & Dark themes, PC & Mobile responsive, CSV/PDF export) |
| **Cloud Host** | **Streamlit** (`app.py`) serving `frontend/dist/` with smooth iframe scrolling and `st.secrets` API key protection |

---

## 2. The Prompts Used (`v1` → `v2` → `v3`)

All three prompt versions are preserved in `study_plan/prompt_template.py` so we could test and compare how prompt design changes LLM accuracy on the same 14-day student dataset (`DSA`, `DBMS`, `OS`, `NLP`):

| Version | Prompt Name | What Was Inside the Prompt | What Happened (Result) |
| :--- | :--- | :--- | :--- |
| **v1** | **Zero-Shot Baseline** (`build_prompt_v1_baseline`) | Plain 6-line request: *"Make a study timetable... provide a daily schedule in JSON."* No exam dates or rules. | **Failed**: Missed calendar dates, ignored daily time limits, and scheduled subjects after their exams. |
| **v2** | **Few-Shot with Schema** (`build_prompt_v2_fewshot_schema`) | Added subject exam dates, total day count, and a sample JSON structure. | **Partial**: JSON structure improved, but it still ignored zero-minute rest days and occasionally broke daily minute limits. |
| **v3** | **Production Guardrail Template** (`build_prompt_v3_optimized_guardrails`) | Added Persona/Role, Per-Date Allowed Subjects, Session Math Hints, 7 Negative Guardrails, and Strict JSON Schema. | **100% Valid**: Consistently returns clean, balanced schedules verified by our Python validator. |

---

## 3. Inside Our Final Prompt (`v3`) — What We Tell Gemini

Rather than letting the AI guess rules, Prompt `v3` structures every request into **4 clear parts**:

1. **Role & Goal**:
   > *"You are an expert University Academic Advisor and Personalized Study Planner. Generate a day-by-day personalized exam study plan."*
2. **Per-Date Grounding & Math Hints** (computed automatically in Python before calling Gemini):
   - For a **rest day** (`budget == 0`), the prompt tells Gemini explicitly: `Allowed subjects: NONE. "sessions" MUST BE strictly empty []`.
   - For a **study day**, Python filters out already-finished exams (`d <= s.exam_date`) so Gemini only sees valid subjects for that date, along with arithmetic hints (e.g., for 180 min: `2 sessions of 90m` or `3 sessions of 60m`).
3. **7 Academic Guardrails ("Rules to Never Break")**:
   - Cover every date from `start_date` to `end_date` with no duplicates or missing days.
   - Keep `0`-minute rest days empty (`[]`) without dropping the date.
   - Keep `sum(duration_minutes) <= daily budget` (zero overruns).
   - Never schedule a subject *after* its `exam_date` (study on exam day itself is allowed for quick morning revision).
   - Use exact subject names and strictly pick `activity` from `Theory`, `Practice`, `Revision`, `Mock Test`, `Problem Solving`, or `Note Review`.
   - Write concrete, topic-specific `task` descriptions and prioritize `weak_subjects` before their exams.
4. **JSON-Only Output & Schema Lock**:
   - Paired with Gemini's `response_format={"type": "text", "mime_type": "application/json", "schema": STUDY_PLAN_JSON_SCHEMA}` so Gemini cannot add conversational chatter outside the JSON object.

---

## 4. Verification Summary

- **Backend Unit Tests**: `python -m pytest tests/test_study_plan.py` → **29 / 29 passed** (`0.54s`).
- **Live Gemini API Test**: `POST /api/generate` on the Section 17 benchmark returned `VALID: True`, `14` days, `27` sessions, `0` errors using `gemini-3.5-flash-lite`.
- **UI & Streamlit Check**: Verified `PrepFlow` across Desktop (`1280×800`) and Mobile (`390×844`) with Light/Dark themes, iframe scrolling, and zero console errors.
