<div align="center">

# PrepFlow — AI Study Plan Generator

**Constraint-Verified Personalized Exam Scheduling Powered by Google Gemini & Prompt Engineering**

![Python](https://img.shields.io/badge/Python-3.13%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google%20Gemini-3.5%20Flash%20Lite-1E88F5?style=for-the-badge&logo=googlegemini&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Streamlit](https://img.shields.io/badge/Streamlit-Cloud%20Ready-FF4B4B?style=for-the-badge&logo=streamlit&logoColor=white)
![Tests](https://img.shields.io/badge/Pytest-29%20Passed-10B981?style=for-the-badge)

</div>

---

## Overview

**PrepFlow** (Bennett University — Problem ID: **C20**) is a full-stack, constraint-verified AI study planner designed for university students juggling multiple concurrent examinations, tight daily focus budgets, rest days, and weak subjects.

Unlike naive LLM chat prompts that hallucinate dates, exceed daily study limits, or schedule revision *after* an exam has already occurred, **PrepFlow** combines **Google Gemini structured JSON generation**, **three-stage prompt engineering guardrails**, and an independent **pure-Python 9-rule academic validator & auto-repair engine** wrapped inside a responsive Light/Dark Bento UI.

---

## System Architecture

```mermaid
flowchart LR
    UI["PrepFlow Frontend<br/>(React 19 + Tailwind v4 + GSAP)"] -->|"REST JSON"| API["FastAPI Backend<br/>(backend_api.py)"]
    ST["Streamlit Host<br/>(app.py)"] -->|"Inlines dist/"| UI
    API -->|"Prompt v3 Guardrails"| GEM["Google Gemini Interactions API<br/>(gemini-3.5-flash-lite + 429/503 Fallback)"]
    GEM -->|"Structured JSON"| VAL["9-Rule Academic Validator<br/>& Auto-Repair Engine"]
    VAL -->|"Valid Schedule"| API
    VAL -->|"Completed Runs"| LOG["Experiment Logger<br/>(JSON & Markdown)"]
```

---

## Core Engineering Highlights

### 1. Google Gemini LLM with Automatic Rate-Limit & Outage Fallback
Implemented in [`study_plan/gemini_planner.py`](study_plan/gemini_planner.py) using the official `google-genai` SDK (`Interactions API`) and strict JSON Schema `response_format` enforcement:
- **Primary Model**: `gemini-3.5-flash-lite` (fast response latency and generous Free-tier quotas)
- **Automatic Multi-Model Fallback Chain** on `429` (quota/rate limit) and `503` (service unavailable) errors:
  1. `gemini-3.5-flash-lite`
  2. `gemini-3.1-flash-lite`
  3. `gemini-4-argon`
  4. `gemini-4-hydrogen`
- **Zero Secret Exposure**: Reads `GEMINI_API_KEY` securely from `.env`, environment variables, or Streamlit Secrets (`st.secrets["GEMINI_API_KEY"]`).

### 2. Prompt Engineering Progression (`v1` → `v2` → `v3`)
Preserved in [`study_plan/prompt_template.py`](study_plan/prompt_template.py) to benchmark prompt quality systematically:

| Version | Strategy | Key Characteristics |
| :--- | :--- | :--- |
| **`v1` Baseline** | Zero-shot unconstrained | Minimal prompt; prone to missing dates, invalid activities, and budget overruns. |
| **`v2` Few-Shot** | Schema-guided prompt | Adds JSON structure and exam dates, but lacks explicit negative guardrails. |
| **`v3` Production** | Guardrailed & grounded | Injects per-date eligible subjects, zero-minute rest-day enforcement, post-exam prohibition, and strict JSON grammar. |

### 3. Pure-Python 9-Rule Academic Validator & Auto-Repair
Implemented in [`study_plan/validator.py`](study_plan/validator.py) with zero LLM dependency:
- Enforces chronological date completeness across `[start_date, end_date]`
- Enforces exact daily minute budgets and `0`-minute scheduled rest days
- Whitelists valid subjects and recognized academic activities (`Theory`, `Practice`, `Revision`, `Mock Test`, `Problem Solving`, `Note Review`)
- Prohibits scheduling sessions for a subject *after* its exam date
- Repairs minor schema or budget discrepancies deterministically when `auto_repair=True`

---

## Frontend Modules (PrepFlow Bento UI)

Built in [`frontend/`](frontend/) with **React 19**, **Vite**, **Tailwind CSS v4**, **Lucide Icons**, and **GSAP** animations (respecting `prefers-reduced-motion`), with instant **Light & Dark** theme switching:

| Section | File | Capabilities |
| :--- | :--- | :--- |
| **Dashboard** | `DashboardPage.jsx` | Landing hero banner, 4 Bento KPI cards (`Sessions Completed`, `Completion Rate`, `Study Hours Planned`, `Remaining Tasks`), Priority Tasks, Week Workload bar chart, interactive 7-day Calendar strip, live Focus Mode countdown widget, and Upcoming Exams. |
| **Create Plan** | `CreatePlanPage.jsx` | Configure plan dates, daily focus hours, rest days, subjects, exam deadlines, weak-subject flags, and load the Section 17 preset dataset. |
| **Timetable** | `CalendarPage.jsx` | Day-by-day study cards with completion checkboxes, search and subject filters, CSV export, and Print/PDF support. |
| **My Study Plans** | `PlansPage.jsx` | Manage saved timetables, switch active plans, inspect completion progress, or delete plans. |
| **Progress Tracker** | `ProgressPage.jsx` | Subject-wise progress bars and a 14-day Daily Study Consistency bar chart. |
| **About Project** | `AboutPage.jsx` | Architecture summary and constraint-validation overview. |
| **Focus Mode** | `FocusModePage.jsx` | Distraction-free countdown timer (`Start` / `Pause`, `Reset`, `Mark Done`) launched from any session. |

---

## FastAPI Reference

Exposed by [`backend_api.py`](backend_api.py):

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check returning engine name, Gemini key configuration status, and timestamp. |
| `GET` | `/api/status` | Reports active Gemini engine online status and expected latency. |
| `GET` | `/api/fixtures/section17` | Returns the Section 17 4-subject benchmark dataset (`DSA`, `DBMS`, `OS`, `NLP`). |
| `POST` | `/api/generate` | Generates a structured study plan via Gemini, validates & auto-repairs it, logs the run, and returns schedule + summary metrics. |

---

## Repository Structure

```text
STUDY PLAN GENERATOR/
├── app.py                         # Streamlit host inlining compiled frontend/dist/
├── backend_api.py                 # FastAPI REST backend
├── requirements.txt               # Python dependencies
├── README.md                      # Project documentation
├── .gitignore                     # Excludes .env, .streamlit/secrets.toml, caches, node_modules
│
├── study_plan/
│   ├── __init__.py
│   ├── gemini_planner.py          # Google Gemini Interactions API + 429/503 fallback chain
│   ├── prompt_template.py         # Prompt v1, v2, v3 templates
│   ├── validator.py               # Input & output 9-rule validator + auto-repair
│   ├── fast_planner.py            # Deterministic constraint solver
│   ├── experiment_logger.py       # JSON & Markdown experiment logger
│   └── fixtures.py                # Section 17 standard dataset
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   ├── layouts/AppLayout.jsx  # Sticky animated sidebar, theme toggle, header
│   │   ├── context/AppContext.jsx
│   │   ├── services/api.js
│   │   ├── utils/
│   │   └── pages/                 # Dashboard, CreatePlan, Calendar, Plans, Progress, About, FocusMode
│   └── dist/                      # Production bundle served by Streamlit
│
├── experiments/
│   ├── experiment_log.json
│   ├── experiment_log.md
│   └── ...
│
└── tests/
    └── test_study_plan.py         # 29 unit tests (pytest)
```

---

## Local Quickstart

### 1. Install Dependencies
```powershell
pip install -r requirements.txt
```

### 2. Configure Your Gemini API Key
Create a `.env` file in the project root (or `.streamlit/secrets.toml` for Streamlit):
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Start the FastAPI Backend
```powershell
python -m uvicorn backend_api:app --host 127.0.0.1 --port 8000
```

### 4. Start the Frontend or Streamlit App
- **Option A — Vite Dev Server (PC & Mobile Testing):**
  ```powershell
  cd frontend
  npm install
  npm run dev -- --host 127.0.0.1 --port 3000
  ```
- **Option B — Streamlit App:**
  ```powershell
  streamlit run app.py --server.port 8501
  ```

---

## Streamlit Community Cloud Deployment

1. Push your repository (including `frontend/dist/`) to GitHub.
2. Connect the repository on [share.streamlit.io](https://share.streamlit.io) with main file `app.py`.
3. Add your Gemini API key under **App Settings → Secrets**:
   ```toml
   GEMINI_API_KEY = "your_gemini_api_key_here"
   ```

---

## Testing & Verification

Run the automated backend test suite:
```powershell
python -m pytest tests/test_study_plan.py
```
Build the production frontend bundle:
```powershell
cd frontend
npm run build
```
