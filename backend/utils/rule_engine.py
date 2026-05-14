"""
Symptom-based rule engine for BioSync AI.
Returns different diagnoses based on the combination of symptoms and chief complaints.
"""

def get_rule_based_diagnosis(
    symptoms: str,
    chief_complaint: str = "",
    severity: str = "",
    duration: str = "",
    vitals: dict = None,
    history: str = "",
    notes: str = ""
) -> dict:
    if vitals is None:
        vitals = {}

    # Combine all text inputs for comprehensive matching
    combined = (str(symptoms) + " " + str(chief_complaint) + " " + str(notes)).lower()

    # ── Skin Allergy / Dermatitis ──────────────────────────────
    if any(k in combined for k in ["allergy", "rash", "itching", "skin problem", "dermatitis", "hives"]):
        # But if it has fever + joint pain, it might be Dengue (check below)
        if not ("fever" in combined and "joint pain" in combined):
            return {
                "possible_conditions": ["Skin Allergy / Allergic Dermatitis"],
                "risk_level": "Low",
                "confidence_score": 0.85,
                "explanation": (
                    f"The patient reports symptoms of {symptoms} on the skin. "
                    "This pattern is highly suggestive of an allergic reaction or localized dermatitis. "
                    f"Reported severity: {severity or 'mild'}."
                ),
                "recommended_tests": ["Skin Prick Test", "Serum IgE Levels", "Patch Test"],
                "care_advice": "Apply calamine lotion or prescribed topical steroid. Avoid known allergens. Antihistamines for itching.",
                "referral_suggestion": "Dermatologist if symptoms persist or spread.",
                "image_finding": "No image provided."
            }

    # ── Dengue Fever ──────────────────────────────────────────
    if ("fever" in combined and ("rash" in combined or "joint pain" in combined)) or \
       ("dengue" in combined):
        risk = "Critical" if severity.lower() in ("severe", "critical") else "High"
        return {
            "possible_conditions": ["Possible Dengue Fever"],
            "risk_level": risk,
            "confidence_score": 0.87,
            "explanation": (
                "Fever combined with skin rash or intense joint pain ('breakbone fever') are classic hallmarks of Dengue. "
                f"Severity reported as '{severity}'. Immediate platelet monitoring is essential."
            ),
            "recommended_tests": ["Complete Blood Count (CBC)", "Dengue NS1 Antigen Test", "Dengue IgM/IgG Serology"],
            "care_advice": "Monitor platelet count daily. Ensure aggressive oral rehydration. Avoid NSAIDs (aspirin/ibuprofen). Paracetamol for fever.",
            "referral_suggestion": "Infectious Disease Specialist / District Hospital if platelets < 100K",
            "image_finding": "No image provided."
        }

    # ── Tuberculosis ──────────────────────────────────────────
    if (("cough" in combined or "sputum" in combined) and ("night sweats" in combined or "weight loss" in combined)) or \
       ("tuberculosis" in combined) or ("tb " in combined):
        risk = "Critical" if severity.lower() in ("severe", "critical") else "High"
        return {
            "possible_conditions": ["Possible Tuberculosis (Pulmonary)"],
            "risk_level": risk,
            "confidence_score": 0.90,
            "explanation": (
                "Persistent cough combined with constitutional symptoms like night sweats and weight loss strongly suggests active Tuberculosis. "
                f"Duration: {duration or 'prolonged'}. Patient should be isolated."
            ),
            "recommended_tests": ["Sputum AFB Stain (x3)", "Chest X-Ray PA View", "CBNAAT / GeneXpert Test", "Mantoux Test"],
            "care_advice": "Isolate patient to prevent community spread. Provide N95 mask. Maintain high-protein nutrition.",
            "referral_suggestion": "Pulmonologist / District RNTCP Centre (DOTS Provider)",
            "image_finding": "No image provided."
        }

    # ── Cardiac / Emergency ───────────────────────────────────
    if (("chest pain" in combined or "heaviness" in combined) and ("breathlessness" in combined or "shortness of breath" in combined)) or \
       ("heart attack" in combined) or ("cardiac" in combined) or ("angina" in combined):
        return {
            "possible_conditions": ["EMERGENCY: Possible Cardiac Event / ACS"],
            "risk_level": "Critical",
            "confidence_score": 0.95,
            "explanation": (
                "Chest pain associated with breathlessness is a top-tier medical emergency. "
                "Immediate intervention required to rule out Myocardial Infarction (Heart Attack)."
            ),
            "recommended_tests": ["12-Lead ECG (STAT)", "Troponin I/T Test", "Chest X-Ray", "Echocardiogram"],
            "care_advice": "Call emergency services immediately. Keep patient seated. Administer 325mg Aspirin if no allergies.",
            "referral_suggestion": "EMERGENCY — Tertiary Cardiac Centre / ICU NOW",
            "image_finding": "No image provided."
        }

    # ── Gastroenteritis / Diarrhoea ───────────────────────────
    if ("vomiting" in combined or "nausea" in combined) and \
       ("diarrhoea" in combined or "loose stools" in combined or "stomach pain" in combined):
        return {
            "possible_conditions": ["Acute Gastroenteritis / Food Poisoning"],
            "risk_level": "Moderate",
            "confidence_score": 0.82,
            "explanation": (
                "Combination of vomiting and diarrhoea suggests acute inflammation of the GI tract. "
                "Main risk is dehydration, especially in endemic areas."
            ),
            "recommended_tests": ["Stool Routine & Culture", "Serum Electrolytes", "CBC"],
            "care_advice": "Oral Rehydration Solution (ORS) is critical. Zinc supplementation. Bland diet (BRAT).",
            "referral_suggestion": "General Physician / PHC if dehydration is severe.",
            "image_finding": "No image provided."
        }

    # ── Diabetes (suspected) ──────────────────────────────────
    if ("frequent urination" in combined or "polyuria" in combined or "excessive thirst" in combined) and \
       ("fatigue" in combined or "weakness" in combined or "weight loss" in combined):
        return {
            "possible_conditions": ["Possible Diabetes Mellitus (Type 2)"],
            "risk_level": "Moderate",
            "confidence_score": 0.84,
            "explanation": (
                "Classical symptoms of hyperglycemia (high blood sugar) detected. "
                "Requires definitive laboratory confirmation via blood glucose testing."
            ),
            "recommended_tests": ["Fasting Blood Sugar (FBS)", "HbA1c", "Urine Glucose", "Random Blood Sugar"],
            "care_advice": "Avoid refined sugars. Increase physical activity. Monitor for foot wounds or vision changes.",
            "referral_suggestion": "General Physician / Diabetologist",
            "image_finding": "No image provided."
        }

    # ── Pneumonia / RTI ───────────────────────────────────────
    if "cough" in combined and "fever" in combined and \
       ("breathlessness" in combined or "chest pain" in combined or "rapid breathing" in combined):
        return {
            "possible_conditions": ["Possible Pneumonia / Severe RTI"],
            "risk_level": "High",
            "confidence_score": 0.81,
            "explanation": (
                "Cough with fever and respiratory distress suggests lower respiratory tract involvement. "
                f"SpO2 should be monitored closely. Severity: {severity}."
            ),
            "recommended_tests": ["Chest X-Ray", "CBC", "Pulse Oximetry", "Sputum Culture"],
            "care_advice": "Monitor oxygen saturation. Hydration. Start antibiotics if bacterial infection suspected.",
            "referral_suggestion": "District Hospital if SpO2 < 94% or RR > 30/min",
            "image_finding": "No image provided."
        }

    # ── Default / Undifferentiated ────────────────────────────
    symptom_list = [s.strip() for s in str(symptoms).split(",") if s.strip()] if symptoms else []
    chief = chief_complaint or "General discomfort"

    return {
        "possible_conditions": ["General Infection / Undifferentiated Symptoms"],
        "risk_level": "Moderate" if severity.lower() in ("moderate", "severe", "critical") else "Low",
        "confidence_score": 0.55,
        "explanation": (
            f"Chief complaint: {chief}. "
            f"Symptoms: {', '.join(symptom_list) if symptom_list else 'not specified'}. "
            f"Duration: {duration or 'not specified'}. Severity: {severity or 'mild'}. "
            "No specific high-risk clinical pattern matched. Suggest basic screening."
        ),
        "recommended_tests": ["Complete Blood Count (CBC)", "Urine Routine", "Basic Metabolic Panel"],
        "care_advice": "Rest and adequate hydration. Monitor symptoms for 48 hours. Return if new symptoms develop.",
        "referral_suggestion": "General Physician",
        "image_finding": "No image provided."
    }
