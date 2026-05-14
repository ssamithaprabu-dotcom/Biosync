from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import uvicorn
import os

from core.config import settings
from routes import auth_routes, patient_routes, diagnosis_routes, records_routes, hospital_routes, appointment_routes, reminder_routes
from services.upload_service import save_upload_image

from database import init_db
init_db()

app = FastAPI(title="BioSync AI Backend", description="Backend for BioSync AI Healthcare Platform")

# CORS setup for localhost:3000
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded images
if not os.path.exists("uploads"):
    os.makedirs("uploads")
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Include all the routers required
app.include_router(auth_routes.router)
app.include_router(patient_routes.router)
app.include_router(diagnosis_routes.router)
app.include_router(records_routes.router)
app.include_router(hospital_routes.router)
app.include_router(appointment_routes.router)
app.include_router(reminder_routes.router)

@app.post("/api/upload-image")
async def upload_image(file: UploadFile = File(...)):
    file_path = await save_upload_image(file)
    return {"message": "Image uploaded successfully", "file_path": file_path}

@app.get("/")
async def root():
    return {"message": "Welcome to BioSync AI Backend API"}

@app.get("/api/test-hf")
async def test_hf():
    import requests
    from services.ai_service import HF_MODEL_URL, _load_token
    token = _load_token()
    if not token:
        return {"error": "HUGGING_FACE_TOKEN not found in .env"}
    
    try:
        response = requests.post(
            HF_MODEL_URL,
            headers={"Authorization": f"Bearer {token}"},
            json={"inputs": "Test connection. What is the capital of France?"},
            timeout=10
        )
        return {
            "status_code": response.status_code,
            "url": HF_MODEL_URL,
            "response": response.json() if response.status_code == 200 else response.text
        }
    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    # Instructions to run: uvicorn main:app --reload
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
