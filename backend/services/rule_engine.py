"""
Rule-based diagnosis engine — stub kept for backward compat.
Real logic lives in utils/rule_engine.py which is imported by ai_service.py.
"""
from utils.rule_engine import get_rule_based_diagnosis

def evaluate_rules(patient_data: dict, symptoms: str) -> dict:
    chief_complaint = patient_data.get("chief_complaint", "")
    severity = patient_data.get("severity", "")
    duration = patient_data.get("duration", "")
    vitals = patient_data.get("vitals", {})
    history = patient_data.get("history", "")
    return get_rule_based_diagnosis(symptoms, chief_complaint, severity, duration, vitals, history)
