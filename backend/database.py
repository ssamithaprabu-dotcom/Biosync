from sqlalchemy import create_engine, Column, String, Integer, Float, Text, DateTime, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime

SQLALCHEMY_DATABASE_URL = "sqlite:///./biosync.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

class HealthcareWorker(Base):
    __tablename__ = "healthcare_workers"
    id = Column(String, primary_key=True, index=True) # HW-0001
    name = Column(String)
    email = Column(String, unique=True, index=True)
    phone = Column(String)
    role = Column(String, default="Healthcare Worker")
    clinic = Column(String)
    district = Column(String)
    state = Column(String)
    password = Column(String) # For now, storing plain text as requested by "permanent storage" focus, but should be hashed
    joined_date = Column(DateTime, default=datetime.utcnow)
    last_active = Column(DateTime, default=datetime.utcnow)

class Patient(Base):
    __tablename__ = "patients"
    id = Column(String, primary_key=True, index=True) # PT-0001
    worker_id = Column(String, ForeignKey("healthcare_workers.id"))
    name = Column(String)
    age = Column(Integer)
    gender = Column(String)
    phone = Column(String)
    village = Column(String)
    district = Column(String)
    state = Column(String)
    blood_group = Column(String)
    height = Column(Float)
    weight = Column(Float)
    medical_history = Column(Text) # JSON string
    risk = Column(String, default="low")
    status = Column(String, default="followup")
    last_visit = Column(DateTime, default=datetime.utcnow)
    initials = Column(String)
    avatar_color = Column(String, default="pc-blue")

class DiagnosisRecord(Base):
    __tablename__ = "diagnosis_records"
    id = Column(String, primary_key=True, index=True) # DR-0001
    patient_id = Column(String, ForeignKey("patients.id"))
    worker_id = Column(String, ForeignKey("healthcare_workers.id"))
    patient_name = Column(String)
    age = Column(Integer)
    gender = Column(String)
    village = Column(String)
    chief_complaint = Column(String)
    symptoms = Column(Text)
    duration = Column(String)
    severity = Column(String)
    started_date = Column(String)
    vitals = Column(Text) # JSON string
    ai_condition = Column(String)
    risk_level = Column(String)
    confidence = Column(Float)
    recommended_tests = Column(Text)
    care_advice = Column(Text)
    referral = Column(Text)
    image_finding = Column(Text) # New Column
    image_path = Column(String) # New Column for image file path
    worker_notes = Column(Text)
    report_status = Column(String, default="generated")
    created_date = Column(DateTime, default=datetime.utcnow)

class Appointment(Base):
    __tablename__ = "appointments"
    id = Column(String, primary_key=True, index=True) # APT-0001
    patient_id = Column(String, ForeignKey("patients.id"))
    patient_name = Column(String)
    worker_id = Column(String, ForeignKey("healthcare_workers.id"))
    hospital_id = Column(String)
    hospital_name = Column(String)
    doctor_name = Column(String)
    specialization = Column(String)
    date = Column(String)
    time = Column(String)
    reason = Column(String)
    priority = Column(String)
    status = Column(String, default="Booked")

class Reminder(Base):
    __tablename__ = "reminders"
    id = Column(String, primary_key=True, index=True) # REM-0001
    patient_id = Column(String, ForeignKey("patients.id"))
    patient_name = Column(String)
    appointment_id = Column(String, ForeignKey("appointments.id"), nullable=True)
    message = Column(Text)
    date = Column(String)
    time = Column(String)
    status = Column(String, default="Pending")

def init_db():
    Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
