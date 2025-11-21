from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID
from typing import Optional
from app.database import get_db
from app.models.its import ITSLineItem
from app.models.quotation import QuotationLineItem
from app.models.comparison import ComparisonSession
from app.schemas.schemas import ITSLineItemUpdate, QuotationLineItemUpdate

router = APIRouter(prefix="/api/review", tags=["review"])

@router.get("/{comparison_session_id}")
async def get_review_data(comparison_session_id: UUID, db: Session = Depends(get_db)):
    """Get extracted data for review"""
    session = db.query(ComparisonSession).filter(ComparisonSession.id == comparison_session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Comparison session not found")

    try:
        its_items = [
            {
                'id': item.id,
                'item_name': item.item_name,
                'specification': item.specification,
                'price': item.price,
                'quality': item.quality,
                'delivery_period': item.delivery_period,
                'warranty': item.warranty,
                'line_number': item.line_number
            }
            for item in session.its_document.line_items
        ]

        quotation_items = []
        for q_doc in session.quotation_documents:
            quotation_items.append({
                'quotation_id': q_doc.id,
                'supplier_name': q_doc.supplier_name,
                'line_items': [
                    {
                        'id': item.id,
                        'item_name': item.item_name,
                        'specification': item.specification,
                        'price': item.price,
                        'quality': item.quality,
                        'delivery_period': item.delivery_period,
                        'warranty': item.warranty,
                        'line_number': item.line_number
                    }
                    for item in q_doc.line_items
                ]
            })

        return {
            "comparison_session_id": comparison_session_id,
            "its_line_items": its_items,
            "quotation_line_items": quotation_items,
            "status": session.status
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{comparison_session_id}/its/{line_item_id}")
async def update_its_line_item(
    comparison_session_id: UUID,
    line_item_id: UUID,
    update_data: ITSLineItemUpdate,
    db: Session = Depends(get_db)
):
    """Update extracted ITS line item data"""
    line_item = db.query(ITSLineItem).filter(ITSLineItem.id == line_item_id).first()
    if not line_item:
        raise HTTPException(status_code=404, detail="Line item not found")

    try:
        update_dict = update_data.dict(exclude_unset=True)
        for key, value in update_dict.items():
            setattr(line_item, key, value)

        db.commit()
        db.refresh(line_item)

        return {
            "id": line_item.id,
            "item_name": line_item.item_name,
            "specification": line_item.specification,
            "price": line_item.price,
            "quality": line_item.quality,
            "delivery_period": line_item.delivery_period,
            "warranty": line_item.warranty,
            "message": "Line item updated successfully"
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{comparison_session_id}/quotation/{line_item_id}")
async def update_quotation_line_item(
    comparison_session_id: UUID,
    line_item_id: UUID,
    update_data: QuotationLineItemUpdate,
    db: Session = Depends(get_db)
):
    """Update extracted quotation line item data"""
    line_item = db.query(QuotationLineItem).filter(QuotationLineItem.id == line_item_id).first()
    if not line_item:
        raise HTTPException(status_code=404, detail="Line item not found")

    try:
        update_dict = update_data.dict(exclude_unset=True)
        for key, value in update_dict.items():
            setattr(line_item, key, value)

        db.commit()
        db.refresh(line_item)

        return {
            "id": line_item.id,
            "item_name": line_item.item_name,
            "specification": line_item.specification,
            "price": line_item.price,
            "quality": line_item.quality,
            "delivery_period": line_item.delivery_period,
            "warranty": line_item.warranty,
            "message": "Line item updated successfully"
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{comparison_session_id}/acknowledge")
async def acknowledge_non_compliant(
    comparison_session_id: UUID,
    spec_id: UUID,
    acknowledged: bool = True,
    db: Session = Depends(get_db)
):
    """User acknowledges lower specifications"""
    from app.models.validation import SpecValidation

    validation = db.query(SpecValidation).filter(SpecValidation.id == spec_id).first()
    if not validation:
        raise HTTPException(status_code=404, detail="Validation record not found")

    try:
        validation.user_acknowledged = acknowledged
        db.commit()
        db.refresh(validation)

        return {
            "spec_validation_id": validation.id,
            "acknowledged": validation.user_acknowledged,
            "message": "Acknowledgment recorded"
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{comparison_session_id}/confirm")
async def confirm_all_data(comparison_session_id: UUID, db: Session = Depends(get_db)):
    """User confirms all data and comparison can be generated"""
    session = db.query(ComparisonSession).filter(ComparisonSession.id == comparison_session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Comparison session not found")

    try:
        session.status = "in_review"
        db.commit()
        db.refresh(session)

        return {
            "comparison_session_id": session.id,
            "status": session.status,
            "message": "Data confirmed and ready for comparison"
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
