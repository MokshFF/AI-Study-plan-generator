# Technical Report: PrepFlow — AI-Powered Personalized Study Plan Generator Using Prompt Engineering

**Course**: Prompt Engineering Mini-Project (B.Tech CSE - 5th Semester)  
**Institution**: School of Computer Science Engineering & Technology, Bennett University  
**Project Title**: PrepFlow — AI-Powered Personalized Study Plan Generator Using Prompt Engineering  
**Problem ID**: C20  
**Submission Edition**: Final Production Technical Report (v3.0)

---

## Metadata & Team Contributions

| Attribute | Project Details |
| :--- | :--- |
| **Problem ID** | **C20** (AI-Powered Personalized Study Plan Generator) |
| **Team ID** | **PE-B13-06** (**Team Mavericks**) |
| **Team Roster & Contributions** | 1. **Moksh Varshney** (`S24CSEU619`) — Team Leader, Lead Prompt Engineer, Full-Stack & Gemini Architect (30%)<br/>2. **Sidharth Kumar** (`S24CSEU546`) — Prompt Drafting & Guardrail Support (15%)<br/>3. **Sourav Dash** (`S24CSEU0557`) — Experiment Logging & Evaluation (15%)<br/>4. **Sonu Satra** (`S24CSEU0555`) — Cross-Device UI Testing (15%)<br/>5. **Arnav Thakur** (`S24CSEU0699`) — Frontend Bento UI Developer (15%)<br/>6. **Jatin Kumar Yadav** (`S24CSEU0688`) — Documentation & Verification Support (10%) |
| **Target User Base** | University undergraduate students preparing simultaneously for multiple end-term examinations |
| **Primary LLM Engine** | Google Gemini (`gemini-3.5-flash-lite`) via `google-genai` Interactions API (Structured JSON Output) |
| **Resiliency & Fallback** | Automatic multi-model fallback chain on `429` / `503`: `gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `gemini-4-argon` → `gemini-4-hydrogen` |
| **Frontend Architecture** | React 19 + Vite + Tailwind CSS v4 + GSAP (Light & Dark Themes, Desktop & Mobile Responsive) |
| **Backend & Hosting** | FastAPI (`backend_api.py`) + Streamlit Cloud Host (`app.py`) |
| **Automated Verification** | 29 / 29 pytest unit tests passed; live Gemini API verified (14 days, 27 sessions, 0 errors); Desktop (1280×800) & Mobile (390×844) verified |

---

## Executive Summary

Preparing for end-semester university examinations across disparate computer science subjects (Data Structures & Algorithms, Database Management Systems, Operating Systems, Natural Language Processing) requires balancing competing priorities, subject proficiencies, rest days, and strict exam deadlines. Conventional study planners rely on static spreadsheets, while naive generative AI wrappers frequently hallucinate unrealistic schedules, allocate sessions *after* exams have concluded, or ignore designated rest days.

**PrepFlow** solves **Problem C20** through a decoupled full-stack architecture combining:
1. **Google Gemini Structured Generation (`study_plan/gemini_planner.py`)** powered by the `google-genai` Interactions API and JSON Schema `response_format` enforcement.
2. **Iterative Prompt Engineering (`v1` → `v2` → `v3`)** with per-date eligible subject grounding and explicit negative guardrails.
3. **An Independent 9-Rule Pure-Python Validator & Auto-Repair Engine (`study_plan/validator.py`)** guaranteeing 100% schedule compliance prior to UI rendering or export.
4. **A Modern Bento UI (`frontend/`)** built in React 19 + Tailwind CSS v4 + GSAP, served seamlessly through **FastAPI** and **Streamlit** with full Light/Dark theme support and mobile responsiveness.

---

## Chapter 1: Introduction & Problem Statement

### 1.1 Context & Background
University engineering students routinely face 10-to-15-day examination clusters where multiple technical courses are tested in close succession. Effective preparation requires:
1. **Dynamic Prioritization**: Allocating deeper practice and problem-solving blocks to weak subjects (e.g., Dynamic Programming in DSA, Virtual Memory in OS).
2. **Temporal Validity**: Immediately halting study sessions for any subject once its exam date has passed.
3. **Pacing & Burnout Prevention**: Enforcing zero-minute rest days and capping daily study minutes within realistic student limits.
4. **Actionable Granularity**: Assigning concrete academic activities (`Theory`, `Practice`, `Revision`, `Mock Test`, `Problem Solving`, `Note Review`) and specific topic tasks.

### 1.2 Engineering Objectives
- Collect structured student constraints: planning window (`start_date`, `end_date`), enrolled subjects with exam dates, daily minute budgets, custom daily overrides, rest days, and weak subjects.
- Formulate an optimized single-turn prompt (`v3`) paired with strict JSON Schema decoding in Google Gemini.
- Verify every generated timetable deterministically against 9 academic scheduling rules in Python before displaying or exporting.
- Deploy securely with zero exposed API keys using `.env` locally and `st.secrets` on Streamlit Community Cloud.

---

## Chapter 2: System Architecture

```mermaid
flowchart LR
    User(["Student / Evaluator"]) -->|"Configures Subjects & Constraints"| UI["PrepFlow Bento UI<br/>(React 19 + Tailwind v4 + GSAP)"]
    ST["Streamlit Host (app.py)"] -->|"Inlines dist/ & Enables Scroll"| UI
    UI -->|"POST /api/generate"| API["FastAPI Backend (backend_api.py)"]
    API -->|"Validates Form"| InVal["Python Input Validator"]
    InVal -->|"Builds V3 Guardrail Prompt"| PE["Prompt Engine (prompt_template.py)"]
    PE -->|"Structured JSON Schema"| GEM["Google Gemini Interactions API<br/>(gemini-3.5-flash-lite + 429/503 Fallback)"]
    GEM -->|"Raw JSON Schedule"| OutVal["9-Rule Validator & Auto-Repair"]
    OutVal -->|"Valid Schedule + Summary"| API
    OutVal -->|"Logs Run"| ExpLog["Experiment Logger (JSON & MD)"]
```

### 2.1 Layered Separation of Concerns
1. **Presentation Layer (`frontend/` + `app.py`)**:
   - **Dashboard**: Landing hero banner, 4 Bento KPI cards (`Sessions Completed`, `Completion Rate`, `Study Hours Planned`, `Remaining Tasks`), Priority Tasks, Week Workload distribution chart, interactive 7-day Calendar strip, live Focus Mode countdown widget, and Upcoming Exams.
   - **Create Plan**: 2-card planning form with Section 17 benchmark dataset loader (`GET /api/fixtures/section17`) and live Gemini generation (`POST /api/generate`).
   - **Timetable**: Day-by-day cards with completion checkboxes, search/subject filtering, CSV export, and Print/PDF support.
   - **My Study Plans**: Save, switch, inspect, and delete study plans persisted in `localStorage`.
   - **Progress Tracker**: Subject-wise completion bars and a 14-day Daily Study Consistency bar chart.
   - **About Project & Focus Mode**: Architecture summary and distraction-free countdown timer.
2. **API & Orchestration Layer (`backend_api.py`)**:
   - Exposes `/api/health`, `/api/status`, `/api/fixtures/section17`, and `/api/generate` with CORS enabled.
3. **Gemini LLM Integration (`study_plan/gemini_planner.py`)**:
   - Uses `google-genai >= 3.2.0` (`client.interactions.create`) with strict `response_format` (`application/json` + JSON Schema) and automatic `429`/`503` model fallback across `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, `gemini-4-argon`, and `gemini-4-hydrogen`.
4. **Independent Verification Layer (`study_plan/validator.py`)**:
   - Pure-Python 9-rule validator and auto-repair engine with zero LLM dependencies.
5. **Experiment Logging (`study_plan/experiment_logger.py`)**:
   - Appends completed runs to `experiments/experiment_log.json` and `experiments/experiment_log.md`.

---

## Chapter 3: Prompt Engineering Methodology & Iteration

Three prompt iterations were engineered and evaluated against the Section 17 14-day benchmark profile (`DSA`, `DBMS`, `OS`, `NLP`):

| Version | Strategy | Strengths | Observed Failure Modes |
| :--- | :--- | :--- | :--- |
| **`v1` Baseline** | Zero-shot unconstrained | Simple natural-language request | Missed dates, omitted subjects, over-generalized rest days across all dates, and scheduled post-exam revision. |
| **`v2` Few-Shot** | Schema-guided prompt | Improved JSON structure and included exam dates | Lacked negative guardrails; violated rest-day zero-minute rules and daily capacity bounds. |
| **`v3` Production** | Grounded guardrail template | Per-date eligible subjects, negative guardrails, and strict JSON Schema | **100% compliant** when paired with the 9-rule Python validator & auto-repair. |

---

## Chapter 4: Final Prompt Sheet (In Simple Human Language)

To make the prompt design transparent for viva evaluation and non-technical stakeholders, below is the complete **V3 Production Prompt** expressed in plain human language:

1. **Who the AI Is (Role)**:
   > *"Act as a careful academic study planner who helps university students prepare for multiple exams without burning out."*
2. **What Information We Give It (Inputs)**:
   > *Start date, end date, every subject and its exact exam date, daily study minutes, any rest days (`0` minutes), weak subjects needing extra practice, and student preferences.*
3. **Daily Subject Grounding**:
   > *For each calendar date, we explicitly list which subjects still have upcoming exams on or after that date so the AI never guesses or schedules expired subjects.*
4. **Clear Rules the AI Must Never Break**:
   - Never schedule a subject after its exam date has passed.
   - Keep rest days completely free (`0` minutes, empty session list).
   - Match the student's daily study budget — never overload a day.
   - Use only recognized activities: `Theory`, `Practice`, `Revision`, `Mock Test`, `Problem Solving`, or `Note Review`.
   - Give weak subjects extra `Practice` and `Problem Solving` blocks before their exams.
5. **Exact Answer Format**:
   > *Return only a clean JSON object with `schedule` containing each `date`, `available_minutes`, `used_minutes`, and `sessions` (`subject`, `activity`, `task`, `duration_minutes`).*

---

## Chapter 5: 9-Rule Academic Constraint Validator & Auto-Repair

Every Gemini response passes through `validate_plan_output(raw_resp, plan_input, auto_repair=True)` in `study_plan/validator.py`:

| Rule # | Constraint | Enforcement |
| :--- | :--- | :--- |
| **1** | Valid JSON Structure | Parses and verifies top-level `schedule` array schema. |
| **2** | Chronological Completeness | Ensures every date in `[start_date, end_date]` is present without gaps or duplicates. |
| **3** | Budget Alignment | Verifies `available_minutes` matches the student's configured daily or override budget. |
| **4** | Zero-Minute Rest Days | Enforces `used_minutes == 0` and `sessions == []` on designated rest days. |
| **5** | Daily Capacity Bound | Prohibits `used_minutes > available_minutes`. |
| **6** | Subject Whitelisting | Rejects hallucinated subject names not in the student's enrolled list. |
| **7** | Post-Exam Prohibition | Blocks any session for a subject scheduled strictly after its `exam_date`. |
| **8** | Activity Whitelisting | Restricts `activity` to the 6 recognized academic modes. |
| **9** | Session Duration Positivity | Ensures every session has `duration_minutes > 0` and a non-empty `task` description. |

---

## Chapter 6: Testing, Cross-Device Verification & Results

### 6.1 Automated Backend Test Suite
- Command: `python -m pytest tests/test_study_plan.py`
- Result: **29 / 29 unit tests passed** (`0.54s`), covering input validation, date-range generation, budget overrides, post-exam violation detection, rest-day enforcement, and auto-repair.

### 6.2 Live Google Gemini API Verification
- Endpoint: `POST http://127.0.0.1:8000/api/generate` (Section 17 Benchmark Dataset)
- Model Used: `Google Gemini (gemini-3.5-flash-lite)`
- Result: `SUCCESS: True`, `VALID: True`, `DAYS: 14`, `SESSIONS: 27`, `ERRORS: 0`.
- Rate-Limit Resiliency: Verified automatic fallback across `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, `gemini-4-argon`, and `gemini-4-hydrogen` on `429` / `503` responses.

### 6.3 Frontend Build & Streamlit Cross-Device Verification
- Production Bundle: `npm run build` compiled cleanly (`index.html`, `index--J83xzWk.css`, `index-CsKTpF0j.js`).
- **Desktop (`1280×800`) on Streamlit (`http://localhost:8501`)**: Verified **PrepFlow** branding, all 6 sidebar sections, **Gemini AI Engine** status pill, smooth vertical scrolling inside `st.iframe`, and live `Create Plan` → `Timetable` generation.
- **Mobile (`390×844`) on Streamlit**: Verified responsive stacking, 2×2 KPI grid, zero horizontal overflow, and zero console errors.

---

## Chapter 7: Conclusion

**PrepFlow** demonstrates that pairing **structured Prompt Engineering (`v3`)** and **Google Gemini (`gemini-3.5-flash-lite`)** with an independent **9-Rule Pure-Python Validator** eliminates LLM scheduling hallucinations while delivering a fast, mobile-ready, and production-deployed student experience on **FastAPI** and **Streamlit**.
