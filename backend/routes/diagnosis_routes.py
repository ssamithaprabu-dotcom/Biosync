from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from database import get_db, Patient, DiagnosisRecord
from utils.validation import DiagnosisRequestNew, DiagnosisRequestExisting
from utils.id_generator import generate_patient_id, generate_report_id
from services.ai_service import generate_diagnosis
import datetime
import json

router = APIRouter(prefix="/api/diagnosis", tags=["diagnosis"])

@router.post("/new")
async def new_diagnosis(data: DiagnosisRequestNew, db: Session = Depends(get_db)):
    print(f"BACKEND: Received new diagnosis request")
    
    # Generate AI Result
    diagnosis_input = {
        "symptoms":        data.symptoms,
        "chief_complaint": data.chief_complaint,
        "severity":        data.severity,
        "duration":        data.duration,
        "vitals":          data.vitals or {},
        "history":         data.history,
        "notes":           data.notes,
    }
    diagnosis_result = generate_diagnosis(diagnosis_input, data.image_path)
    
    return {"message": "AI analysis complete", "diagnosis": diagnosis_result}

@router.post("/existing/{patient_id}")
async def existing_diagnosis(patient_id: str, data: DiagnosisRequestExisting, db: Session = Depends(get_db)):
    print(f"BACKEND: Received existing diagnosis request for patient {patient_id}")
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    # AI result
    diagnosis_input = {
        "symptoms":        data.symptoms,
        "chief_complaint": data.chief_complaint,
        "severity":        data.severity,
        "duration":        data.duration,
        "vitals":          data.vitals or {},
        "history":         patient.medical_history,
        "notes":           data.notes,
    }
    diagnosis_result = generate_diagnosis(diagnosis_input, data.image_path)
    
    return {"message": "AI analysis complete", "diagnosis": diagnosis_result}
