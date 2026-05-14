import os
import shutil
from fastapi import UploadFile
from core.config import settings

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

async def save_upload_image(file: UploadFile) -> str:
    file_location = os.path.join(settings.UPLOAD_DIR, file.filename)
    with open(file_location, "wb+") as file_object:
        shutil.copyfileobj(file.file, file_object)
    return file_location
