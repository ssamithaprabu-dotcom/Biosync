import json
import os

WORKERS_FILE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "data", "workers.json"))

def load_workers():
    if not os.path.exists(WORKERS_FILE):
        return {}
    try:
        with open(WORKERS_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except (json.JSONDecodeError, IOError):
        return {}

def save_workers(workers):
    os.makedirs(os.path.dirname(WORKERS_FILE), exist_ok=True)
    with open(WORKERS_FILE, "w", encoding="utf-8") as f:
        json.dump(workers, f, indent=4, ensure_ascii=False)
