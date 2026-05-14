from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from database import get_db, HealthcareWorker
from utils.validation import RegisterRequest, LoginRequest, ProfileUpdateRequest
from utils.id_generator import generate_worker_id
from datetime import datetime

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.get("/next-worker-id")
async def get_next_worker_id(db: Session = Depends(get_db)):
    # In a real app we'd query the max ID from the DB
    return {"worker_id": generate_worker_id()}

@router.post("/register")
async def register(data: RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(HealthcareWorker).filter(HealthcareWorker.email == data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    worker_id = generate_worker_id()
    new_worker = HealthcareWorker(
        id=worker_id,
        name=data.name,
        email=data.email,
        password=data.password, # Note: Should be hashed in production
        phone=data.phone,
        clinic=data.clinic,
        district=data.district,
        state=data.state,
        role=data.role
    )
    db.add(new_worker)
    db.commit()
    db.refresh(new_worker)
    
    return {"message": "Registration successful", "worker_id": worker_id}

@router.post("/login")
async def login(data: LoginRequest, db: Session = Depends(get_db)):
    # Try finding user by email or worker_id
    user = db.query(HealthcareWorker).filter(
        (HealthcareWorker.email == data.email) | (HealthcareWorker.id == data.email)
    ).first()
                
    if not user or user.password != data.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Update last active
    user.last_active = datetime.utcnow()
    db.commit()

    return {
        "message": "Login successful",
        "id": user.id,
        "worker_id": user.id,
        "name": user.name,
        "email": user.email,
        "phone": user.phone,
        "clinic": user.clinic,
        "district": user.district,
        "state": user.state,
        "role": user.role,
        "joinedDate": user.joined_date.isoformat(),
        "lastActive": user.last_active.isoformat()
    }

@router.put("/profile")
async def update_profile(data: ProfileUpdateRequest, db: Session = Depends(get_db)):
    worker = db.query(HealthcareWorker).filter(HealthcareWorker.email == data.email).first()
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")
    
    worker.name = data.name
    worker.phone = data.phone
    worker.role = data.role
    worker.clinic = data.clinic
    worker.district = data.district
    worker.state = data.state
    
    db.commit()
    db.refresh(worker)
        
    return {
        "message": "Profile updated successfully",
        "id": worker.id,
        "worker_id": worker.id,
        "name": worker.name,
        "email": worker.email,
        "phone": worker.phone,
        "clinic": worker.clinic,
        "district": worker.district,
        "state": worker.state,
        "role": worker.role,
        "joinedDate": worker.joined_date.isoformat(),
        "lastActive": worker.last_active.isoformat()
    }
