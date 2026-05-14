from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from database import get_db, Patient, DiagnosisRecord
from utils.validation import PatientCreate
from utils.id_generator import generate_patient_id
from typing import Optional, List
import json

router = APIRouter(prefix="/api/patients", tags=["patients"])

@router.post("")
async def create_patient(data: PatientCreate, db: Session = Depends(get_db)):
    patient_id = generate_patient_id()
    new_patient = Patient(
        id=patient_id,
        worker_id=data.created_by_worker_id,
        name=data.name,
        age=data.age,
        gender=data.gender,
        phone=data.phone,
        village=data.village,
        district=data.district,
        state=data.state,
        blood_group=data.bloodGroup,
        height=data.height,
        weight=data.weight,
        medical_history=data.medical_history
    )
    db.add(new_patient)
    db.commit()
    db.refresh(new_patient)
    
    # Return in format expected by frontend
    return {
        "message": "Patient registered successfully", 
        "patient": {
            "patient_id": new_patient.id,
            "id": new_patient.id,
            "name": new_patient.name,
            "age": new_patient.age,
            "gender": new_patient.gender,
            "phone": new_patient.phone,
            "village": new_patient.village,
            "district": new_patient.district,
            "state": new_patient.state,
            "bloodGroup": new_patient.blood_group,
            "height": new_patient.height,
            "weight": new_patient.weight,
            "medical_history": new_patient.medical_history,
            "created_by_worker_id": new_patient.worker_id
        }
    }

@router.get("")
async def get_all_patients(worker_id: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Patient)
    if worker_id:
        query = query.filter(Patient.worker_id == worker_id)
    
    patients = query.all()
    
    results = []
    for p in patients:
        visit_count = db.query(DiagnosisRecord).filter(DiagnosisRecord.patient_id == p.id).count()
        results.append({
            "id": p.id,
            "patient_id": p.id,
            "name": p.name,
            "age": p.age,
            "gender": p.gender,
            "phone": p.phone,
            "village": p.village,
            "district": p.district,
            "state": p.state,
            "bloodGroup": p.blood_group,
            "risk": p.risk,
            "status": p.status,
            "visits": visit_count,
            "lastVisit": p.last_visit.isoformat() if p.last_visit else None,
            "created_by_worker_id": p.worker_id
        })
        
    return {"patients": results}

@router.get("/{patient_id}")
async def get_patient(patient_id: str, db: Session = Depends(get_db)):
    p = db.query(Patient).filter(Patient.id == patient_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    return {
        "id": p.id,
        "patient_id": p.id,
        "name": p.name,
        "age": p.age,
        "gender": p.gender,
        "phone": p.phone,
        "village": p.village,
        "district": p.district,
        "state": p.state,
        "bloodGroup": p.blood_group,
        "height": p.height,
        "weight": p.weight,
        "medical_history": p.medical_history,
        "risk": p.risk,
        "status": p.status,
        "lastVisit": p.last_visit.isoformat() if p.last_visit else None,
        "created_by_worker_id": p.worker_id
    }

@router.delete("/{patient_id}")
async def delete_patient(patient_id: str, db: Session = Depends(get_db)):
    p = db.query(Patient).filter(Patient.id == patient_id).first()
    if p:
        # Delete associated records
        db.query(DiagnosisRecord).filter(DiagnosisRecord.patient_id == patient_id).delete()
        
        db.delete(p)
        db.commit()
        return {"message": "Patient and associated records deleted successfully"}
        
    raise HTTPException(status_code=404, detail="Patient not found")
