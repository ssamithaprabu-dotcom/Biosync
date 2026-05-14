from fastapi import APIRouter

router = APIRouter(prefix="/api/hospitals", tags=["hospitals"])

hospitals = [
    {
        "id": "H-001",
        "name": "Ramanathapuram Govt. Medical College",
        "type": "Government",
        "location": "Collectorate Road, Ramanathapuram",
        "distance": "2.4 km",
        "travelTime": "8 min",
        "rating": "4.2",
        "availableSlots": 12,
        "verifiedDoctors": 45,
        "specialties": ["General Medicine", "Emergency Care", "Pediatrics", "Pulmonology"],
        "emergency": True,
        "phone": "+91 4567 230 000",
        "doctors": [
            {"name": "Dr. Ramesh Babu", "specialty": "Pulmonology", "available": True},
            {"name": "Dr. Sarah Khan", "specialty": "General Physician", "available": False, "nextSlot": "Tomorrow 10:00 AM"}
        ]
    },
    {
        "id": "H-002",
        "name": "Paramakudi District Hospital",
        "type": "Government",
        "location": "Hospital Road, Paramakudi",
        "distance": "12.8 km",
        "travelTime": "25 min",
        "rating": "3.9",
        "availableSlots": 8,
        "verifiedDoctors": 28,
        "specialties": ["General Medicine", "Maternity", "Pulmonology"],
        "emergency": True,
        "phone": "+91 4564 220 011",
        "doctors": [
            {"name": "Dr. Anbarasan", "specialty": "Internal Medicine", "available": True}
        ]
    },
    {
        "id": "H-003",
        "name": "LifeCare Multispeciality Hospital",
        "type": "Private",
        "location": "Near Bus Stand, Ramanathapuram",
        "distance": "1.5 km",
        "travelTime": "5 min",
        "rating": "4.6",
        "availableSlots": 5,
        "verifiedDoctors": 18,
        "specialties": ["Cardiology", "Diagnostics", "Dermatology"],
        "emergency": False,
        "phone": "+91 98400 12345",
        "doctors": [
            {"name": "Dr. Priya Venkatesh", "specialty": "Dermatologist", "available": True}
        ]
    }
]

@router.get("")
async def get_hospitals():
    return {"hospitals": hospitals}
