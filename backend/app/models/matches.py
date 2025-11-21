from sqlalchemy import Column, Float, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
import uuid
from datetime import datetime
from app.database import Base

class ItemMatch(Base):
    __tablename__ = "item_matches"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    its_line_item_id = Column(UUID(as_uuid=True), ForeignKey("its_line_items.id"), nullable=False)
    quotation_line_item_id = Column(UUID(as_uuid=True), ForeignKey("quotation_line_items.id"), nullable=True)
    match_score = Column(Float, default=0.0)
    match_type = Column(String, nullable=False)  # "exact", "fuzzy", "manual", "unmatched"
    created_at = Column(DateTime, default=datetime.utcnow)

    its_line_item = relationship("ITSLineItem", back_populates="matches", foreign_keys=[its_line_item_id])
    quotation_line_item = relationship("QuotationLineItem", back_populates="matches", foreign_keys=[quotation_line_item_id])
