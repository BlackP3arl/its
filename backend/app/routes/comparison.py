from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID
from typing import List
from app.database import get_db
from app.models.its import ITSDocument, ITSLineItem
from app.models.quotation import QuotationDocument, QuotationLineItem
from app.models.comparison import ComparisonSession
from app.services.comparison_generator import generate_html_table, generate_comparison_data
from app.schemas.schemas import ComparisonGenerateRequest

router = APIRouter(prefix="/api/comparison", tags=["comparison"])

@router.post("/generate")
async def generate_comparison(request: ComparisonGenerateRequest, db: Session = Depends(get_db)):
    """Generate new comparison session"""
    its_doc = db.query(ITSDocument).filter(ITSDocument.id == request.its_id).first()
    if not its_doc:
        raise HTTPException(status_code=404, detail="ITS document not found")

    try:
        # Create comparison session
        session = ComparisonSession(its_id=request.its_id, status="pending")
        db.add(session)

        # Associate quotations
        for q_id in request.quotation_ids:
            quote_doc = db.query(QuotationDocument).filter(QuotationDocument.id == q_id).first()
            if quote_doc:
                session.quotation_documents.append(quote_doc)

        db.commit()
        db.refresh(session)

        return {
            "comparison_session_id": session.id,
            "status": "created",
            "message": "Comparison session created successfully"
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{comparison_session_id}")
async def get_comparison(comparison_session_id: UUID, db: Session = Depends(get_db)):
    """Get comparison data"""
    session = db.query(ComparisonSession).filter(ComparisonSession.id == comparison_session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Comparison session not found")

    try:
        its_doc = session.its_document
        its_items = [
            {
                'id': item.id,
                'item_name': item.item_name,
                'specification': item.specification,
                'price': item.price,
                'quality': item.quality,
                'delivery_period': item.delivery_period,
                'warranty': item.warranty
            }
            for item in its_doc.line_items
        ]

        quotations = []
        for q_doc in session.quotation_documents:
            quote_items = [
                {
                    'id': item.id,
                    'item_name': item.item_name,
                    'specification': item.specification,
                    'price': item.price,
                    'quality': item.quality,
                    'delivery_period': item.delivery_period,
                    'warranty': item.warranty
                }
                for item in q_doc.line_items
            ]
            quotations.append({
                'id': q_doc.id,
                'supplier_name': q_doc.supplier_name,
                'line_items': quote_items
            })

        # Generate HTML table
        html_table = generate_html_table(its_items, quotations)

        return {
            "comparison_session_id": comparison_session_id,
            "its_id": session.its_id,
            "its_items": its_items,
            "quotations": quotations,
            "html_table": html_table,
            "status": session.status
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{comparison_session_id}/html")
async def get_comparison_html(comparison_session_id: UUID, db: Session = Depends(get_db)):
    """Get comparison as HTML"""
    session = db.query(ComparisonSession).filter(ComparisonSession.id == comparison_session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Comparison session not found")

    try:
        its_doc = session.its_document
        its_items = [
            {
                'id': item.id,
                'item_name': item.item_name,
                'specification': item.specification,
                'price': item.price,
                'quality': item.quality,
                'delivery_period': item.delivery_period,
                'warranty': item.warranty
            }
            for item in its_doc.line_items
        ]

        quotations = []
        for q_doc in session.quotation_documents:
            quotations.append({
                'id': q_doc.id,
                'supplier_name': q_doc.supplier_name,
                'line_items': [
                    {
                        'id': item.id,
                        'item_name': item.item_name,
                        'specification': item.specification,
                        'price': item.price,
                        'quality': item.quality,
                        'delivery_period': item.delivery_period,
                        'warranty': item.warranty
                    }
                    for item in q_doc.line_items
                ]
            })

        html_table = generate_html_table(its_items, quotations)

        return {
            "html": html_table,
            "content_type": "text/html"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{comparison_session_id}/confirm")
async def confirm_comparison(comparison_session_id: UUID, db: Session = Depends(get_db)):
    """Confirm comparison and update status"""
    session = db.query(ComparisonSession).filter(ComparisonSession.id == comparison_session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Comparison session not found")

    try:
        session.status = "completed"
        db.commit()
        db.refresh(session)

        return {
            "comparison_session_id": session.id,
            "status": session.status,
            "message": "Comparison confirmed"
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
