from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db, Appointment
from utils.validation import AppointmentCreate
from utils.id_generator import generate_appointment_id
from typing import Optional

router = APIRouter(prefix="/api/appointments", tags=["appointments"])

@router.post("")
async def create_appointment(data: AppointmentCreate, db: Session = Depends(get_db)):
    appointment_id = generate_appointment_id()
    new_appt = Appointment(
        id=appointment_id,
        patient_id=data.patientId,
        patient_name=data.patientName,
        worker_id=getattr(data, 'worker_id', None), # If available in model
        hospital_id=data.hospitalId,
        hospital_name=data.hospitalName,
        doctor_name=data.doctorName,
        specialization=data.specialization,
        date=data.date,
        time=data.time,
        reason=data.reason,
        priority=data.priority,
        status="Booked"
    )
    db.add(new_appt)
    db.commit()
    db.refresh(new_appt)
    
    return {
        "message": "Appointment scheduled", 
        "appointment": {
            "id": new_appt.id,
            "appointment_id": new_appt.id,
            "patientId": new_appt.patient_id,
            "patientName": new_appt.patient_name,
            "hospitalId": new_appt.hospital_id,
            "hospitalName": new_appt.hospital_name,
            "doctorName": new_appt.doctor_name,
            "specialization": new_appt.specialization,
            "date": new_appt.date,
            "time": new_appt.time,
            "reason": new_appt.reason,
            "priority": new_appt.priority,
            "status": new_appt.status
        }
    }

@router.get("")
async def get_appointments(worker_id: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Appointment)
    if worker_id:
        query = query.filter(Appointment.worker_id == worker_id)
    
    appts = query.all()
    
    results = []
    for a in appts:
        results.append({
            "id": a.id,
            "appointment_id": a.id,
            "patientId": a.patient_id,
            "patientName": a.patient_name,
            "hospitalId": a.hospital_id,
            "hospitalName": a.hospital_name,
            "doctorName": a.doctor_name,
            "specialization": a.specialization,
            "date": a.date,
            "time": a.time,
            "reason": a.reason,
            "priority": a.priority,
            "status": a.status
        })
        
    return {"appointments": results}

@router.delete("/{appointment_id}")
async def delete_appointment(appointment_id: str, db: Session = Depends(get_db)):
    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if appt:
        db.delete(appt)
        db.commit()
        return {"message": "Appointment deleted successfully"}
    raise HTTPException(status_code=404, detail="Appointment not found")
