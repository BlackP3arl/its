from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID
from typing import List
from app.database import get_db
from app.models.its import ITSDocument, ITSLineItem
from app.models.quotation import QuotationDocument, QuotationLineItem
from app.models.matches import ItemMatch
from app.schemas.schemas import MatchResponse, ITSLineItemResponse, QuotationLineItemResponse, ItemMatchResponse
from app.services.matcher import match_items

router = APIRouter(prefix="/api/match", tags=["matching"])

@router.post("/items", response_model=MatchResponse)
async def match_items_endpoint(its_id: UUID, quotation_ids: List[UUID], db: Session = Depends(get_db)):
    """Match quotation items to ITS items"""
    its_doc = db.query(ITSDocument).filter(ITSDocument.id == its_id).first()
    if not its_doc:
        raise HTTPException(status_code=404, detail="ITS document not found")

    try:
        its_items = db.query(ITSLineItem).filter(ITSLineItem.its_id == its_id).all()

        matches = []
        unmatched_its = []
        unmatched_quotations = []

        for q_id in quotation_ids:
            quote_doc = db.query(QuotationDocument).filter(QuotationDocument.id == q_id).first()
            if not quote_doc:
                continue

            quote_items = db.query(QuotationLineItem).filter(QuotationLineItem.quotation_id == q_id).all()

            # Convert to dicts for matching
            its_items_dict = [
                {
                    'id': str(item.id),
                    'item_name': item.item_name,
                    'specification': item.specification,
                    'price': item.price,
                    'quality': item.quality,
                    'delivery_period': item.delivery_period,
                    'warranty': item.warranty
                }
                for item in its_items
            ]

            quote_items_dict = [
                {
                    'id': str(item.id),
                    'item_name': item.item_name,
                    'specification': item.specification,
                    'price': item.price,
                    'quality': item.quality,
                    'delivery_period': item.delivery_period,
                    'warranty': item.warranty
                }
                for item in quote_items
            ]

            # Perform matching
            matched, unmatched_its_list, unmatched_quotes_list = match_items(
                its_items_dict, quote_items_dict
            )

            # Save matches to database
            for match in matched:
                db_match = ItemMatch(
                    its_line_item_id=UUID(match['its_item']['id']),
                    quotation_line_item_id=UUID(match['quote_item']['id']),
                    match_score=match['match_score'],
                    match_type=match['match_type']
                )
                db.add(db_match)
                matches.append(match)

            unmatched_its.extend(unmatched_its_list)
            unmatched_quotations.extend(unmatched_quotes_list)

        db.commit()

        # Convert to response format
        return MatchResponse(
            matches=[
                ItemMatchResponse(
                    id=UUID(str(m['its_item']['id']) + '-' + str(m['quote_item']['id']))[:36],
                    its_line_item_id=UUID(m['its_item']['id']),
                    quotation_line_item_id=UUID(m['quote_item']['id']),
                    match_score=m['match_score'],
                    match_type=m['match_type'],
                    created_at=None
                )
                for m in matches
            ],
            unmatched_its_items=[
                ITSLineItemResponse(
                    id=UUID(item['id']),
                    its_id=its_id,
                    item_name=item['item_name'],
                    specification=item['specification'],
                    price=item.get('price'),
                    quality=item.get('quality'),
                    delivery_period=item.get('delivery_period'),
                    warranty=item.get('warranty'),
                    line_number=0,
                    created_at=None
                )
                for item in unmatched_its
            ],
            unmatched_quotation_items=[
                QuotationLineItemResponse(
                    id=UUID(item['id']),
                    quotation_id=quotation_ids[0] if quotation_ids else UUID(int=0),
                    item_name=item['item_name'],
                    specification=item['specification'],
                    price=item.get('price'),
                    quality=item.get('quality'),
                    delivery_period=item.get('delivery_period'),
                    warranty=item.get('warranty'),
                    line_number=0,
                    created_at=None
                )
                for item in unmatched_quotations
            ]
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Matching failed: {str(e)}")
