from pydantic import BaseModel
from typing import List, Optional, Any

class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    phone: Optional[str] = None
    clinic: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    role: Optional[str] = "healthcare_worker"

class LoginRequest(BaseModel):
    email: str
    password: str

class ProfileUpdateRequest(BaseModel):
    name: str
    phone: Optional[str] = None
    email: str
    role: Optional[str] = None
    clinic: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None

class PatientCreate(BaseModel):
    name: str
    age: int
    gender: str
    phone: Optional[str] = None
    village: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    bloodGroup: str
    height: int
    weight: int
    medical_history: Optional[str] = None
    created_by_worker_id: Optional[str] = None

class DiagnosisRequestNew(BaseModel):
    symptoms: str
    chief_complaint: Optional[str] = ""
    severity: str
    duration: str
    started_date: str
    vitals: Optional[dict] = {}
    history: Optional[str] = ""
    notes: Optional[str] = ""
    image_path: Optional[str] = None

class DiagnosisSaveRequest(BaseModel):
    worker_id: str
    patient_id: Optional[str] = None # Optional for new patients, provided for existing
    patient_data: Optional[PatientCreate] = None # Provided for new patients
    diagnosis_data: dict # The AI result report
    visit_data: dict # chief_complaint, vitals, symptoms, etc.
    image_path: Optional[str] = None

class DiagnosisRequestExisting(BaseModel):
    symptoms: str
    chief_complaint: Optional[str] = ""
    severity: str
    duration: str
    started_date: str
    vitals: Optional[dict] = {}
    history: Optional[str] = ""
    notes: Optional[str] = ""
    image_path: Optional[str] = None

class AppointmentCreate(BaseModel):
    patientId: str
    patientName: str
    worker_id: str
    hospitalId: str
    hospitalName: str
    doctorName: str
    specialization: Optional[str] = ""
    date: str
    time: str
    reason: Optional[str] = ""
    priority: Optional[str] = "Low"
