from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID
from app.database import get_db
from app.models.its import ITSDocument, ITSLineItem
from app.models.quotation import QuotationDocument, QuotationLineItem
from app.schemas.schemas import ExtractionResponse, LineItemBase, ExtractAllRequest
from app.services.pdf_extractor import extract_line_items
from app.utils.file_handler import get_file_path
from pathlib import Path

router = APIRouter(prefix="/api/extract", tags=["extraction"])

@router.post("/its", response_model=ExtractionResponse)
async def extract_its(its_id: UUID, db: Session = Depends(get_db)):
    """Extract line items from ITS document"""
    its_doc = db.query(ITSDocument).filter(ITSDocument.id == its_id).first()
    if not its_doc:
        raise HTTPException(status_code=404, detail="ITS document not found")

    try:
        file_path = get_file_path(its_doc.filename, "its")

        # Check if file exists
        if not Path(file_path).exists():
            raise HTTPException(status_code=404, detail="File not found on disk")

        # Extract line items
        extracted_items = extract_line_items(file_path)

        # Save to database
        for idx, item in enumerate(extracted_items, 1):
            line_item = ITSLineItem(
                its_id=its_id,
                item_name=item.get('item_name', ''),
                specification=item.get('specification', ''),
                price=item.get('price'),
                quality=item.get('quality'),
                delivery_period=item.get('delivery_period'),
                warranty=item.get('warranty'),
                line_number=idx
            )
            db.add(line_item)

        db.commit()

        return ExtractionResponse(
            its_id=its_id,
            line_items=[LineItemBase(**item) for item in extracted_items],
            extraction_status="success"
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Extraction failed: {str(e)}")

@router.post("/quotation", response_model=ExtractionResponse)
async def extract_quotation(quotation_id: UUID, db: Session = Depends(get_db)):
    """Extract line items from quotation document"""
    quote_doc = db.query(QuotationDocument).filter(QuotationDocument.id == quotation_id).first()
    if not quote_doc:
        raise HTTPException(status_code=404, detail="Quotation document not found")

    try:
        file_path = get_file_path(quote_doc.filename, "quotations")

        if not Path(file_path).exists():
            raise HTTPException(status_code=404, detail="File not found on disk")

        # Extract line items
        extracted_items = extract_line_items(file_path)

        # Save to database
        for idx, item in enumerate(extracted_items, 1):
            line_item = QuotationLineItem(
                quotation_id=quotation_id,
                item_name=item.get('item_name', ''),
                specification=item.get('specification', ''),
                price=item.get('price'),
                quality=item.get('quality'),
                delivery_period=item.get('delivery_period'),
                warranty=item.get('warranty'),
                line_number=idx
            )
            db.add(line_item)

        db.commit()

        return ExtractionResponse(
            quotation_id=quotation_id,
            supplier_name=quote_doc.supplier_name,
            line_items=[LineItemBase(**item) for item in extracted_items],
            extraction_status="success"
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Extraction failed: {str(e)}")

@router.post("/all")
async def extract_all(request: ExtractAllRequest, db: Session = Depends(get_db)):
    """Extract from ITS and all specified quotations"""
    results = {"its": None, "quotations": []}

    # Extract ITS
    its_doc = db.query(ITSDocument).filter(ITSDocument.id == request.its_id).first()
    if its_doc:
        file_path = get_file_path(its_doc.filename, "its")
        if Path(file_path).exists():
            try:
                extracted = extract_line_items(file_path)
                results["its"] = {
                    "its_id": request.its_id,
                    "line_items": extracted,
                    "status": "success"
                }
            except Exception as e:
                results["its"] = {"status": "failed", "error": str(e)}

    # Extract quotations
    for q_id in request.quotation_ids:
        quote_doc = db.query(QuotationDocument).filter(QuotationDocument.id == q_id).first()
        if quote_doc:
            file_path = get_file_path(quote_doc.filename, "quotations")
            if Path(file_path).exists():
                try:
                    extracted = extract_line_items(file_path)
                    results["quotations"].append({
                        "quotation_id": q_id,
                        "supplier_name": quote_doc.supplier_name,
                        "line_items": extracted,
                        "status": "success"
                    })
                except Exception as e:
                    results["quotations"].append({
                        "quotation_id": q_id,
                        "status": "failed",
                        "error": str(e)
                    })

    return results
