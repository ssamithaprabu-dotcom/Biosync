import sqlite3

def migrate():
    conn = sqlite3.connect('biosync.db')
    cursor = conn.cursor()
    try:
        cursor.execute("ALTER TABLE diagnosis_records ADD COLUMN image_path TEXT")
        print("Migration: Added image_path column to diagnosis_records")
    except sqlite3.OperationalError as e:
        print(f"Migration Note: {e}")
    
    conn.commit()
    conn.close()

if __name__ == "__main__":
    migrate()
