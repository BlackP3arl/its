from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.its import ITSDocument
from app.models.quotation import QuotationDocument
from app.schemas.schemas import UploadResponse
from app.utils.file_handler import save_upload_file
import os

router = APIRouter(prefix="/api/upload", tags=["upload"])

@router.post("/its", response_model=UploadResponse)
async def upload_its(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """Upload ITS document"""
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    try:
        content = await file.read()
        file_path = save_upload_file(content, file.filename, "its")

        # Save to database
        its_doc = ITSDocument(filename=file.filename)
        db.add(its_doc)
        db.commit()
        db.refresh(its_doc)

        return UploadResponse(
            its_id=its_doc.id,
            filename=file.filename,
            message="ITS document uploaded successfully"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/quotation", response_model=UploadResponse)
async def upload_quotation(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """Upload quotation document"""
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    try:
        content = await file.read()
        file_path = save_upload_file(content, file.filename, "quotations")

        # Generate supplier name based on existing quotations
        quotation_count = db.query(QuotationDocument).count()
        supplier_name = f"Supplier {chr(65 + quotation_count)}"  # A, B, C, etc.

        # Save to database
        quote_doc = QuotationDocument(supplier_name=supplier_name, filename=file.filename)
        db.add(quote_doc)
        db.commit()
        db.refresh(quote_doc)

        return UploadResponse(
            quotation_id=quote_doc.id,
            supplier_name=supplier_name,
            filename=file.filename,
            message="Quotation document uploaded successfully"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/status")
async def get_upload_status(db: Session = Depends(get_db)):
    """Get status of current uploads"""
    its_docs = db.query(ITSDocument).all()
    quotation_docs = db.query(QuotationDocument).all()

    return {
        "its": [{"id": doc.id, "filename": doc.filename} for doc in its_docs],
        "quotations": [
            {"id": doc.id, "supplier_name": doc.supplier_name, "filename": doc.filename}
            for doc in quotation_docs
        ]
    }
