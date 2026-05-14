import datetime
from sqlalchemy import func
from database import SessionLocal, HealthcareWorker, Patient, DiagnosisRecord, Appointment

def generate_worker_id() -> str:
    db = SessionLocal()
    try:
        # Get count or max ID from DB
        count = db.query(HealthcareWorker).count()
        new_id_num = count + 1
        return f"HW-{new_id_num:04d}"
    finally:
        db.close()

def generate_patient_id() -> str:
    db = SessionLocal()
    try:
        count = db.query(Patient).count()
        new_id_num = count + 1
        return f"PT-{new_id_num:04d}"
    finally:
        db.close()

def generate_report_id() -> str:
    db = SessionLocal()
    try:
        count = db.query(DiagnosisRecord).count()
        new_id_num = count + 1
        return f"RP-{new_id_num:04d}"
    finally:
        db.close()

def generate_appointment_id() -> str:
    db = SessionLocal()
    try:
        count = db.query(Appointment).count()
        new_id_num = count + 1
        year = datetime.datetime.now().year
        return f"APT-{year}-{new_id_num:04d}"
    finally:
        db.close()
