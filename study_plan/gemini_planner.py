"""Gemini LLM Study Plan Generator using Google GenAI SDK (Interactions API).

Uses `gemini-4-hydrogen` with structured JSON output (`response_format`)
and the v3 guardrail prompt template, then pairs with the academic validator.
"""

from __future__ import annotations

import os
from pathlib import Path
from typing import Optional

from google import genai

from study_plan.prompt_template import build_prompt_v3_optimized_guardrails
from study_plan.validator import ALLOWED_ACTIVITIES, StudyPlanInput

GEMINI_MODEL = "gemini-3.5-flash-lite"
GEMINI_FALLBACK_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-4-argon",
    "gemini-4-hydrogen",
]

STUDY_PLAN_JSON_SCHEMA = {
    "type": "object",
    "properties": {
        "schedule": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "date": {"type": "string"},
                    "available_minutes": {"type": "integer"},
                    "used_minutes": {"type": "integer"},
                    "sessions": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "properties": {
                                "subject": {"type": "string"},
                                "activity": {
                                    "type": "string",
                                    "enum": sorted(ALLOWED_ACTIVITIES),
                                },
                                "task": {"type": "string"},
                                "duration_minutes": {"type": "integer"},
                            },
                            "required": [
                                "subject",
                                "activity",
                                "task",
                                "duration_minutes",
                            ],
                        },
                    },
                },
                "required": [
                    "date",
                    "available_minutes",
                    "used_minutes",
                    "sessions",
                ],
            },
        }
    },
    "required": ["schedule"],
}


def _load_dotenv_key() -> Optional[str]:
    """Reads GEMINI_API_KEY from local .env without requiring python-dotenv."""
    env_path = Path(__file__).resolve().parent.parent / ".env"
    if not env_path.exists():
        return None
    for line in env_path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in stripped:
            continue
        k, v = stripped.split("=", 1)
        if k.strip() == "GEMINI_API_KEY":
            return v.strip().strip('"').strip("'")
    return None


def get_gemini_api_key() -> Optional[str]:
    """Resolves GEMINI_API_KEY from environment, .env, or Streamlit secrets."""
    key = os.getenv("GEMINI_API_KEY") or _load_dotenv_key()
    if key:
        return key
    try:
        import streamlit as st

        if "GEMINI_API_KEY" in st.secrets:
            return str(st.secrets["GEMINI_API_KEY"])
    except Exception:
        pass
    return None


def generate_gemini_study_plan(plan_input: StudyPlanInput) -> tuple[str, str]:
    """Calls Gemini with automatic model fallback on transient 503 demand spikes.

    Returns (raw_json_text, model_used).
    """
    api_key = get_gemini_api_key()
    if not api_key:
        raise RuntimeError(
            "GEMINI_API_KEY is not configured. Set it in .env or Streamlit Secrets."
        )

    prompt = build_prompt_v3_optimized_guardrails(plan_input)
    client = genai.Client(api_key=api_key)
    last_error: Optional[Exception] = None

    for model_name in GEMINI_FALLBACK_MODELS:
        try:
            interaction = client.interactions.create(
                model=model_name,
                input=prompt,
                response_format={
                    "type": "text",
                    "mime_type": "application/json",
                    "schema": STUDY_PLAN_JSON_SCHEMA,
                },
                store=False,
            )
            output = interaction.output_text
            if output:
                return output, model_name
        except Exception as exc:
            last_error = exc
            err_msg = str(exc).lower()
            is_retryable = any(
                token in err_msg
                for token in (
                    "503",
                    "429",
                    "unavailable",
                    "overloaded",
                    "quota",
                    "rate",
                    "resource_exhausted",
                    "limit",
                )
            )
            if is_retryable:
                continue
            raise

    raise RuntimeError(f"All Gemini models are temporarily unavailable: {last_error}")
