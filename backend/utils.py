import shutil
import os
from fastapi import UploadFile
from datetime import datetime

UPLOAD_DIR = "/Users/edgardarevalo/Proyectos/cumplimiento/uploads"

if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

def save_upload_file(upload_file: UploadFile) -> str:
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    filename = f"{timestamp}_{upload_file.filename}"
    file_path = os.path.join(UPLOAD_DIR, filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(upload_file.file, buffer)
        
    return filename # Return relative filename or absolute string? Let's return filename and construct path when serving.
