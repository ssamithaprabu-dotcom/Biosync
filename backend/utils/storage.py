import json
import os

DB_FILE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "data.json"))

def load_data():
    if not os.path.exists(DB_FILE):
        return {"patients": {}, "records": {}, "counters": {"patient": 0, "report": 0, "worker": 0, "appointment": 0}}
    with open(DB_FILE, "r", encoding="utf-8") as f:
        data = json.load(f)
    # Ensure counters key exists
    if "counters" not in data:
        data["counters"] = {"patient": 0, "report": 0, "worker": 0, "appointment": 0}
    return data

def save_data(data):
    with open(DB_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=4, ensure_ascii=False)

_db = load_data()
patients_db: dict = _db.get("patients", {})
records_db: dict  = _db.get("records", {})
_counters: dict   = _db.get("counters", {"patient": 0, "report": 0, "worker": 0, "appointment": 0})

def sync_db():
    save_data({"patients": patients_db, "records": records_db, "counters": _counters})

def get_counters():
    return _counters
