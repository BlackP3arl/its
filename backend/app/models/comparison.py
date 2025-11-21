from sqlalchemy import Column, String, DateTime, ForeignKey, Table, ARRAY
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
import uuid
from datetime import datetime
from app.database import Base

comparison_quotations = Table(
    'comparison_quotations',
    Base.metadata,
    Column('comparison_id', UUID(as_uuid=True), ForeignKey('comparison_session.id')),
    Column('quotation_id', UUID(as_uuid=True), ForeignKey('quotation_document.id'))
)

class ComparisonSession(Base):
    __tablename__ = "comparison_session"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    its_id = Column(UUID(as_uuid=True), ForeignKey("its_document.id"), nullable=False)
    status = Column(String, default="pending")  # "pending", "in_review", "completed"
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    its_document = relationship("ITSDocument", back_populates="comparisons")
    quotation_documents = relationship(
        "QuotationDocument",
        secondary=comparison_quotations,
        backref="comparisons"
    )
