# AFTERHOURS — AI Study Plan Generator

**Problem ID**: C20 — AI-Powered Personalized Study Plan Generator Using Prompt Engineering  
**Academic Context**: Bennett University — Prompt Engineering Mini-Project  
**Target Users**: University students preparing for multiple concurrent semester examinations  
**LLM Engine**: Google Gemini (`gemini-4-hydrogen` with automatic fallback to `gemini-4-argon` and `gemini-3.5-flash-lite`) via `google-genai`  
**Frontend**: React 19 + Vite + Tailwind CSS v4 + GSAP (Light & Dark Themes)  
**Deployment**: FastAPI (`backend_api.py`) + Streamlit (`app.py`)

---

## 1. Project Overview

**AFTERHOURS** converts strict examination deadlines, difficult syllabi, rest days, and daily study budgets into a conflict-free, constraint-verified study timetable.

Key capabilities:
1. **Google Gemini LLM Generation (`study_plan/gemini_planner.py`)**: Uses the `google-genai` Interactions API with strict `response_format` JSON schema enforcement and automatic model fallback on transient `503` demand spikes.
2. **Three Preserved Prompt Engineering Iterations (`study_plan/prompt_template.py`)**: Preserves Prompt v1 (zero-shot baseline), Prompt v2 (few-shot schema), and Prompt v3 (production guardrail template with per-date grounding and negative constraints).
3. **Pure-Python Academic Validator & Auto-Repair (`study_plan/validator.py`)**: Enforces chronological completeness, daily budget bounds, zero-minute rest days, subject whitelisting, activity whitelisting, and post-exam prohibition.
4. **Modern Bento Frontend (`frontend/`)**:
   - **Dashboard**: Landing hero banner, 4 Bento KPI cards, Priority Tasks, Week Workload chart, interactive Calendar strip, Focus Mode countdown widget, and Upcoming Exams.
   - **Create Plan**: Subject, exam date, weak-area, daily budget, and rest-day configuration with Section 17 sample preset.
   - **Timetable**: Day-by-day schedule with completion checkboxes, search/subject filtering, CSV export, and Print/PDF support.
   - **My Study Plans**: Save, switch, inspect, or delete study plans.
   - **Progress Tracker**: Subject-wise progress bars and 14-day Daily Study Consistency chart.
   - **About Project**: Architecture and constraint-engine overview.
5. **Experiment Logging (`experiments/`)**: Tracks completed runs in `experiments/experiment_log.json` and `experiments/experiment_log.md`.

---

## 2. Repository Structure

```text
STUDY PLAN GENERATOR/
├── app.py                        # Streamlit host serving compiled frontend/dist
├── backend_api.py                # FastAPI server (/api/health, /api/status, /api/generate)
├── requirements.txt              # Python dependencies (streamlit, fastapi, uvicorn, google-genai, pytest)
├── README.md                     # Project documentation & setup guide
├── .gitignore                    # Excludes .env, .streamlit/secrets.toml, caches, node_modules
│
├── study_plan/                   # Core Python backend package
│   ├── __init__.py
│   ├── gemini_planner.py         # Google Gemini Interactions API client + 503 fallback chain
│   ├── prompt_template.py        # Prompt Engineering iterations (v1, v2, v3)
│   ├── validator.py              # Pure-Python constraint validator & auto-repair engine
│   ├── fast_planner.py           # Deterministic constraint solver
│   ├── experiment_logger.py      # Run logger (JSON & Markdown)
│   └── fixtures.py               # Section 17 standard test dataset
│
├── frontend/                     # React + Vite + Tailwind CSS v4 frontend
│   ├── src/
│   │   ├── layouts/AppLayout.jsx # Sticky sidebar, theme toggle, header
│   │   ├── context/AppContext.jsx
│   │   ├── services/api.js
│   │   └── pages/                # Dashboard, CreatePlan, Calendar, Plans, Progress, About, FocusMode
│   └── dist/                     # Pre-built production bundle inlined by app.py
│
└── tests/
    └── test_study_plan.py        # 29 unit tests (pytest)
```

---

## 3. Quickstart (Local Development)

### Step 1: Install Python Dependencies
```powershell
pip install -r requirements.txt
```

### Step 2: Configure Gemini API Key
Create a `.env` file in the project root (or `.streamlit/secrets.toml` for Streamlit):
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### Step 3: Run FastAPI Backend
```powershell
python -m uvicorn backend_api:app --host 127.0.0.1 --port 8000
```

### Step 4: Run Frontend or Streamlit
- **Vite Dev Server**:
  ```powershell
  cd frontend
  npm install
  npm run dev -- --host 127.0.0.1 --port 3000
  ```
- **Streamlit App**:
  ```powershell
  streamlit run app.py --server.port 8501
  ```

---

## 4. Streamlit Community Cloud Deployment

1. Push the repository (including `frontend/dist/`) to GitHub.
2. Connect the repo on [share.streamlit.io](https://share.streamlit.io) with main file `app.py`.
3. Add your API key in **App Settings → Secrets**:
   ```toml
   GEMINI_API_KEY = "your_gemini_api_key_here"
   ```

---

## 5. Verification

Run the unit test suite:
```powershell
python -m pytest tests/test_study_plan.py
```
All **29** backend unit tests pass.
