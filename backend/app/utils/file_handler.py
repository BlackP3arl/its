import os
import shutil
from pathlib import Path

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

def save_upload_file(file_content: bytes, filename: str, category: str) -> str:
    """Save uploaded file and return the file path"""
    category_dir = UPLOAD_DIR / category
    category_dir.mkdir(exist_ok=True)

    file_path = category_dir / filename
    with open(file_path, "wb") as f:
        f.write(file_content)

    return str(file_path)

def get_file_path(filename: str, category: str) -> str:
    """Get the full path to an uploaded file"""
    return str(UPLOAD_DIR / category / filename)

def delete_file(file_path: str) -> bool:
    """Delete a file if it exists"""
    try:
        if os.path.exists(file_path):
            os.remove(file_path)
            return True
    except Exception:
        pass
    return False
