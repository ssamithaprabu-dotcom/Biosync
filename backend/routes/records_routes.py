from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db, DiagnosisRecord, Patient
from typing import Optional
import json
import datetime
from utils.validation import DiagnosisSaveRequest
from utils.id_generator import generate_patient_id, generate_report_id

router = APIRouter(prefix="/api/records", tags=["records"])

@router.get("")
async def get_all_records(worker_id: Optional[str] = None, db: Session = Depends(get_db)):
    # Fetch records. Join is still useful for any patient-specific info not in record
    query = db.query(DiagnosisRecord)
    if worker_id:
        query = query.filter(DiagnosisRecord.worker_id == worker_id)
    
    results = query.order_by(DiagnosisRecord.created_date.desc()).all()
    print(f"DEBUG: Fetched {len(results)} records for worker {worker_id}")
    
    records_list = []
    for rec in results:
        records_list.append({
            "report_id": rec.id,
            "id": rec.id,
            "patient_id": rec.patient_id,
            "worker_id": rec.worker_id,
            "patient_name": rec.patient_name or "Unknown Patient",
            "patient_age": rec.age or 0,
            "patient_gender": rec.gender or "Unknown",
            "patient_village": rec.village or "Unknown",
            "chief_complaint": rec.chief_complaint,
            "symptoms": rec.symptoms,
            "duration": rec.duration,
            "severity": rec.severity,
            "started_date": rec.started_date,
            "vitals": json.loads(rec.vitals) if rec.vitals else {},
            "diagnosis": {
                "possible_conditions": rec.ai_condition.split(", ") if rec.ai_condition else [],
                "risk_level": rec.risk_level,
                "confidence_score": rec.confidence,
                "recommended_tests": rec.recommended_tests.split(", ") if rec.recommended_tests else [],
                "care_advice": rec.care_advice,
                "referral_suggestion": rec.referral,
                "image_finding": rec.image_finding or "",
                "image_path": rec.image_path or "",
                "explanation": ""
            },
            "risk": rec.risk_level,
            "status": rec.report_status,
            "created_date": rec.created_date.isoformat(),
            "notes": rec.worker_notes
        })
        
    return {"records": records_list}

@router.get("/patient/{patient_id}")
async def get_records_by_patient(patient_id: str, db: Session = Depends(get_db)):
    """Return all diagnosis records (visits) for a specific patient, newest first."""
    recs = db.query(DiagnosisRecord).filter(DiagnosisRecord.patient_id == patient_id)\
              .order_by(DiagnosisRecord.created_date.desc()).all()
    
    records_list = []
    total = len(recs)
    for idx, rec in enumerate(recs):
        records_list.append({
            "report_id": rec.id,
            "id": rec.id,
            "patient_id": rec.patient_id,
            "worker_id": rec.worker_id,
            "patient_name": rec.patient_name or "Unknown Patient",
            "patient_age": rec.age or 0,
            "patient_gender": rec.gender or "Unknown",
            "patient_village": rec.village or "Unknown",
            "chief_complaint": rec.chief_complaint,
            "symptoms": rec.symptoms,
            "duration": rec.duration,
            "severity": rec.severity,
            "started_date": rec.started_date,
            "vitals": json.loads(rec.vitals) if rec.vitals else {},
            "diagnosis": {
                "possible_conditions": rec.ai_condition.split(", ") if rec.ai_condition else [],
                "risk_level": rec.risk_level,
                "confidence_score": rec.confidence,
                "recommended_tests": rec.recommended_tests.split(", ") if rec.recommended_tests else [],
                "care_advice": rec.care_advice,
                "referral_suggestion": rec.referral,
                "image_finding": rec.image_finding or "",
                "image_path": rec.image_path or "",
                "explanation": ""
            },
            "risk": rec.risk_level,
            "status": rec.report_status,
            "created_date": rec.created_date.isoformat(),
            "notes": rec.worker_notes,
            "visit_number": total - idx  # oldest visit = 1
        })
    return {"records": records_list, "total_visits": total}

@router.get("/{record_id}")
async def get_record_by_id(record_id: str, db: Session = Depends(get_db)):
    rec = db.query(DiagnosisRecord).filter(DiagnosisRecord.id == record_id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Record not found")
    
    return {
        "record": {
            "report_id": rec.id,
            "id": rec.id,
            "patient_id": rec.patient_id,
            "worker_id": rec.worker_id,
            "patient_name": rec.patient_name or "Unknown Patient",
            "patient_age": rec.age or 0,
            "patient_gender": rec.gender or "Unknown",
            "patient_village": rec.village or "Unknown",
            "chief_complaint": rec.chief_complaint,
            "symptoms": rec.symptoms,
            "duration": rec.duration,
            "severity": rec.severity,
            "started_date": rec.started_date,
            "vitals": json.loads(rec.vitals) if rec.vitals else {},
            "diagnosis": {
                "possible_conditions": rec.ai_condition.split(", ") if rec.ai_condition else [],
                "risk_level": rec.risk_level,
                "confidence_score": rec.confidence,
                "recommended_tests": rec.recommended_tests.split(", ") if rec.recommended_tests else [],
                "care_advice": rec.care_advice,
                "referral_suggestion": rec.referral,
                "image_finding": rec.image_finding or "",
                "image_path": rec.image_path or ""
            },
            "risk": rec.risk_level,
            "status": rec.report_status,
            "created_date": rec.created_date.isoformat(),
            "notes": rec.worker_notes
        }
    }

@router.post("/save")
async def save_record(data: DiagnosisSaveRequest, db: Session = Depends(get_db)):
    print(f"BACKEND: Saving record for worker {data.worker_id}")
    
    # 1. Handle Patient
    patient_id = data.patient_id
    if not patient_id:
        if not data.patient_data:
            raise HTTPException(status_code=400, detail="Patient data required for new patient")
        
        patient_id = generate_patient_id()
        new_patient = Patient(
            id=patient_id,
            worker_id=data.worker_id,
            name=data.patient_data.name,
            age=data.patient_data.age,
            gender=data.patient_data.gender,
            phone=data.patient_data.phone,
            village=data.patient_data.village,
            district=data.patient_data.district,
            state=data.patient_data.state,
            blood_group=data.patient_data.bloodGroup,
            height=data.patient_data.height,
            weight=data.patient_data.weight,
            medical_history=data.patient_data.medical_history,
            last_visit=datetime.datetime.utcnow()
        )
        db.add(new_patient)
    else:
        new_patient = db.query(Patient).filter(Patient.id == patient_id).first()
        if not new_patient:
             raise HTTPException(status_code=404, detail="Patient not found")
        new_patient.last_visit = datetime.datetime.utcnow()

    # 2. Update Risk and Status
    diag_res = data.diagnosis_data
    rl = diag_res.get("risk_level", "low").lower()
    if "high" in rl or "critical" in rl:
        new_patient.risk = "high"
    elif "moderate" in rl or "medium" in rl:
        new_patient.risk = "medium"
    else:
        new_patient.risk = "low"
    
    new_patient.status = "generated"

    # 3. Create Diagnosis Record
    report_id = generate_report_id()
    new_record = DiagnosisRecord(
        id=report_id,
        patient_id=patient_id,
        worker_id=data.worker_id,
        patient_name=new_patient.name,
        age=new_patient.age,
        gender=new_patient.gender,
        village=new_patient.village,
        chief_complaint=data.visit_data.get("chief_complaint", ""),
        symptoms=data.visit_data.get("symptoms", ""),
        duration=data.visit_data.get("duration", ""),
        severity=data.visit_data.get("severity", ""),
        started_date=data.visit_data.get("started_date", ""),
        vitals=json.dumps(data.visit_data.get("vitals", {})),
        ai_condition=", ".join(diag_res.get("possible_conditions", ["Unknown"])),
        risk_level=new_patient.risk,
        confidence=diag_res.get("confidence_score", 0.0),
        recommended_tests=", ".join(diag_res.get("recommended_tests", [])),
        care_advice=diag_res.get("care_advice", ""),
        referral=diag_res.get("referral_suggestion", ""),
        image_finding=diag_res.get("image_finding", ""),
        image_path=data.image_path or diag_res.get("image_path"),
        worker_notes=data.visit_data.get("notes", ""),
        report_status="generated",
        created_date=datetime.datetime.utcnow()
    )
    db.add(new_record)
    db.commit()
    
    return {"message": "Record saved successfully", "report_id": report_id, "patient_id": patient_id}

@router.delete("/{record_id}")
async def delete_record(record_id: str, db: Session = Depends(get_db)):
    rec = db.query(DiagnosisRecord).filter(DiagnosisRecord.id == record_id).first()
    if rec:
        db.delete(rec)
        db.commit()
        return {"message": "Record deleted successfully"}
    raise HTTPException(status_code=404, detail="Record not found")

@router.get("/stats")
async def get_stats(worker_id: Optional[str] = None, db: Session = Depends(get_db)):
    """Return counts for dashboard."""
    rec_query = db.query(DiagnosisRecord)
    pat_query = db.query(Patient)
    
    if worker_id:
        rec_query = rec_query.filter(DiagnosisRecord.worker_id == worker_id)
        pat_query = pat_query.filter(Patient.worker_id == worker_id)
        
    total_records = rec_query.count()
    total_patients = pat_query.count()
    
    high_risk = rec_query.filter(DiagnosisRecord.risk_level == "high").count()
    
    # We can also get follow-ups from patients
    followup = pat_query.filter(Patient.status == "followup").count()
    generated = pat_query.filter(Patient.status == "generated").count()
    
    return {
        "total_records":  total_records,
        "total_patients": total_patients,
        "high_risk":      high_risk,
        "followup":       followup,
        "generated":      generated,
    }
