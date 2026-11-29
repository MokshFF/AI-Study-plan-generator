"""FastAPI Backend for PrepFlow AI Study Plan Generator.

Problem ID: C20 - Bennett University Prompt Engineering Mini-Project
Integrates:
- Instant Smart Constraint Solver (< 0.05s, 100% 9-Rule Compliant)
- Pure-Python Academic Validator with Auto-Repair Engine
- Experiment Logger & Section 17 Benchmark Dataset
"""

from __future__ import annotations

import json
import time
from datetime import datetime
from typing import Dict, List

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from study_plan.experiment_logger import log_completed_run
from study_plan.gemini_planner import (
    GEMINI_MODEL,
    generate_gemini_study_plan,
    get_gemini_api_key,
)
from study_plan.fixtures import (
    FIXTURE_VALID_RESPONSE_JSON,
    get_sample_input,
)
from study_plan.validator import (
    StudyPlanInput,
    SubjectInput,
    validate_inputs,
    validate_plan_output,
)

app = FastAPI(
    title="PrepFlow AI Study Planner API",
    description="High-Speed Pure-Python Constraint-Solved Study Plan Generator API",
    version="3.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SubjectModel(BaseModel):
    name: str
    exam_date: str


class GeneratePlanRequest(BaseModel):
    title: str = "Final Examination Mastery Plan"
    start_date: str = "2026-12-01"
    end_date: str = "2026-12-14"
    subjects: List[SubjectModel]
    default_daily_minutes: int = 180
    daily_overrides: Dict[str, int] = Field(default_factory=dict)
    weak_subjects: List[str] = Field(default_factory=list)
    weak_topics: str = ""
    preferences: str = ""
    auto_repair: bool = True


@app.get("/api/health")
def health_check():
    return {
        "status": "online",
        "engine": f"Gemini LLM ({GEMINI_MODEL})",
        "gemini_configured": bool(get_gemini_api_key()),
        "timestamp": datetime.now().isoformat(),
    }


@app.get("/api/status")
def get_engine_status():
    configured = bool(get_gemini_api_key())
    return {
        "engine_online": configured,
        "engine_name": f"Google Gemini ({GEMINI_MODEL})",
        "latency_ms": "1-3s",
    }


@app.get("/api/fixtures/section17")
def get_section17_dataset():
    sample = get_sample_input()
    return {
        "title": "Section 17 Semester Examination Plan",
        "start_date": sample.start_date,
        "end_date": sample.end_date,
        "subjects": [{"name": s.name, "exam_date": s.exam_date} for s in sample.subjects],
        "default_daily_minutes": sample.default_daily_minutes,
        "daily_overrides": sample.daily_overrides,
        "weak_subjects": sample.weak_subjects,
        "weak_topics": sample.weak_topics,
        "preferences": sample.preferences,
        "precomputed_valid_timetable": json.loads(FIXTURE_VALID_RESPONSE_JSON),
    }


@app.post("/api/generate")
def generate_study_plan(req: GeneratePlanRequest):
    subjects_objs = [SubjectInput(name=s.name, exam_date=s.exam_date) for s in req.subjects]
    plan_input = StudyPlanInput(
        start_date=req.start_date,
        end_date=req.end_date,
        subjects=subjects_objs,
        default_daily_minutes=req.default_daily_minutes,
        daily_overrides=req.daily_overrides,
        weak_subjects=req.weak_subjects,
        weak_topics=req.weak_topics,
        preferences=req.preferences,
    )

    # 1. Validate Form Inputs
    input_errors = validate_inputs(plan_input)
    if input_errors:
        return {
            "success": False,
            "is_valid": False,
            "errors": input_errors,
            "warnings": [],
            "schedule": [],
        }

    # 2. Generate Study Plan via Gemini LLM (with automatic 503 fallback)
    clock_start = time.perf_counter()
    try:
        raw_resp, used_model = generate_gemini_study_plan(plan_input)
    except Exception as exc:
        return {
            "success": False,
            "is_valid": False,
            "errors": [f"Gemini API error: {exc}"],
            "warnings": [],
            "schedule": [],
            "summary": {
                "total_hours": 0,
                "total_minutes": 0,
                "active_days": 0,
                "unused_capacity_mins": 0,
                "total_sessions": 0,
            },
        }
    elapsed_sec = max(0.01, time.perf_counter() - clock_start)
    model_tag = f"Google Gemini ({used_model})"

    # 3. Verify against 9 Academic Scheduling Rules
    final_val = validate_plan_output(raw_resp, plan_input, auto_repair=False)
    was_auto_repaired = False
    if not final_val.is_valid and req.auto_repair:
        repaired_val = validate_plan_output(raw_resp, plan_input, auto_repair=True)
        if repaired_val.is_valid:
            final_val = repaired_val
            was_auto_repaired = True

    total_mins = sum(d.used_minutes for d in final_val.schedule)
    log_completed_run(
        engine="Gemini LLM",
        model=model_tag,
        prompt_version="v3-structured",
        dataset_name=req.title,
        is_valid=final_val.is_valid,
        errors_count=len(final_val.errors),
        warnings_count=len(final_val.warnings),
        total_minutes=total_mins,
        execution_time_sec=round(elapsed_sec, 3),
        notes="Generated via Google Gemini Interactions API with structured output",
    )

    schedule_out = [
        {
            "date": day.date,
            "available_minutes": day.available_minutes,
            "used_minutes": day.used_minutes,
            "sessions": [
                {
                    "subject": s.subject,
                    "activity": s.activity,
                    "task": s.task,
                    "duration_minutes": s.duration_minutes,
                }
                for s in day.sessions
            ],
        }
        for day in final_val.schedule
    ]

    active_days = sum(1 for d in final_val.schedule if d.used_minutes > 0)
    unused_capacity = sum(max(0, d.available_minutes - d.used_minutes) for d in final_val.schedule)
    total_sessions_count = sum(len(d.sessions) for d in final_val.schedule)

    return {
        "success": final_val.is_valid,
        "is_valid": final_val.is_valid,
        "was_auto_repaired": was_auto_repaired,
        "was_fallback": False,
        "execution_time_sec": round(elapsed_sec, 3),
        "model_used": model_tag,
        "schedule": schedule_out,
        "summary": {
            "total_hours": round(total_mins / 60.0, 1),
            "total_minutes": total_mins,
            "active_days": active_days,
            "unused_capacity_mins": unused_capacity,
            "total_sessions": total_sessions_count,
        },
        "errors": final_val.errors,
        "warnings": final_val.warnings,
        "raw_response": raw_resp,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
