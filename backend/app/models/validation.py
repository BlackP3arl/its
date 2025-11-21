from sqlalchemy import Column, String, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
import uuid
from datetime import datetime
from app.database import Base

class SpecValidation(Base):
    __tablename__ = "spec_validation"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    its_line_item_id = Column(UUID(as_uuid=True), ForeignKey("its_line_items.id"), nullable=False)
    quotation_line_item_id = Column(UUID(as_uuid=True), ForeignKey("quotation_line_items.id"), nullable=False)
    spec_field = Column(String, nullable=False)  # "specification", "price", "quality", etc.
    its_value = Column(String, nullable=False)
    quotation_value = Column(String, nullable=False)
    is_compliant = Column(Boolean, default=True)
    user_acknowledged = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    its_line_item = relationship("ITSLineItem", back_populates="spec_validations")
    quotation_line_item = relationship("QuotationLineItem", back_populates="spec_validations")
