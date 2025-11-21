from sqlalchemy import Column, String, DateTime, Integer, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
import uuid
from datetime import datetime
from app.database import Base

class QuotationDocument(Base):
    __tablename__ = "quotation_document"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    supplier_name = Column(String, nullable=False)
    filename = Column(String, nullable=False)
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)

    line_items = relationship("QuotationLineItem", back_populates="quotation_document", cascade="all, delete-orphan")
    matches = relationship("ItemMatch", back_populates="quotation_line_item", foreign_keys="ItemMatch.quotation_line_item_id")
    comparisons = relationship("ComparisonSession", secondary="comparison_quotations")

class QuotationLineItem(Base):
    __tablename__ = "quotation_line_items"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    quotation_id = Column(UUID(as_uuid=True), ForeignKey("quotation_document.id"), nullable=False)
    item_name = Column(String, nullable=False)
    specification = Column(String, nullable=False)
    price = Column(String, nullable=True)
    quality = Column(String, nullable=True)
    delivery_period = Column(String, nullable=True)
    warranty = Column(String, nullable=True)
    line_number = Column(Integer, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    quotation_document = relationship("QuotationDocument", back_populates="line_items")
    matches = relationship("ItemMatch", back_populates="quotation_line_item", foreign_keys="ItemMatch.quotation_line_item_id")
    spec_validations = relationship("SpecValidation", back_populates="quotation_line_item")
