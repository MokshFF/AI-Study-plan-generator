"""AI-Powered Personalized Study Plan Generator with Python Instant Constraint Solver.
Problem ID: C20 - Bennett University Prompt Engineering Mini-Project
"""

from study_plan.fast_planner import generate_fast_study_plan
from study_plan.fixtures import get_sample_input
from study_plan.prompt_template import PROMPT_VERSIONS, build_study_plan_prompt
from study_plan.validator import StudyPlanInput, SubjectInput, validate_inputs, validate_plan_output

__version__ = "3.0.0"
