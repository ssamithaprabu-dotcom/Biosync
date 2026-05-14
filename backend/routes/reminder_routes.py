from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db, Reminder
from typing import Optional

router = APIRouter(prefix="/api/reminders", tags=["reminders"])

@router.get("")
async def get_reminders(worker_id: Optional[str] = None, db: Session = Depends(get_db)):
    # In this simplified model, we might just return all reminders 
    # or link them to patients which are linked to workers
    query = db.query(Reminder)
    
    # If we want to filter by worker, we'd join with Patient
    # but for now let's keep it simple or join if worker_id provided
    if worker_id:
        from database import Patient
        query = query.join(Patient, Reminder.patient_id == Patient.id).filter(Patient.worker_id == worker_id)
        
    rems = query.all()
    
    results = []
    for r in rems:
        results.append({
            "id": r.id,
            "patient_id": r.patient_id,
            "patientName": r.patient_name,
            "appointmentId": r.appointment_id,
            "message": r.message,
            "date": r.date,
            "time": r.time,
            "status": r.status
        })
        
    return {"reminders": results}

@router.delete("/{reminder_id}")
async def delete_reminder(reminder_id: str, db: Session = Depends(get_db)):
    rem = db.query(Reminder).filter(Reminder.id == reminder_id).first()
    if rem:
        db.delete(rem)
        db.commit()
        return {"message": "Reminder deleted successfully"}
    raise HTTPException(status_code=404, detail="Reminder not found")
