import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    HUGGING_FACE_TOKEN: str = os.getenv("HUGGING_FACE_TOKEN", "")
    CORS_ORIGINS: list = ["*"]
    UPLOAD_DIR: str = "uploads/images"

settings = Settings()
