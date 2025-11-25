from sqlalchemy import Column, Integer, String, Text, Date, JSON, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import date


class ITSDocument(Base):
    __tablename__ = "its_documents"
    
    id = Column(Integer, primary_key=True, index=True)
    document_number = Column(String, unique=True, index=True)
    eprf_number = Column(String)
    requested_for = Column(String)
    
    # Contact Information
    contact_name = Column(String)
    contact_email = Column(String)
    contact_extension = Column(String)
    contact_mobile = Column(String)
    
    # Additional Information
    preferred_brands_note = Column(Text, nullable=True)
    additional_notes = Column(Text, nullable=True)
    
    # Items (stored as JSON for flexibility)
    items = Column(JSON)
    
    # Template reference (optional)
    template_id = Column(Integer, ForeignKey('its_templates.id'), nullable=True)
    
    created_at = Column(Date, default=date.today)
    updated_at = Column(Date, default=date.today, onupdate=date.today)


class Feature(Base):
    __tablename__ = "features"
    
    id = Column(Integer, primary_key=True, index=True)
    feature_name = Column(String, unique=True, index=True, nullable=False)
    feature_configuration = Column(Text, nullable=False)  # e.g., "Apple, HP, Lenovo"
    description = Column(Text, nullable=True)
    
    created_at = Column(Date, default=date.today)
    updated_at = Column(Date, default=date.today, onupdate=date.today)


class ITSTemplate(Base):
    __tablename__ = "its_templates"
    
    id = Column(Integer, primary_key=True, index=True)
    template_id = Column(String, unique=True, index=True)  # Auto-generated like TEMP/YYYY/NNNN
    template_description = Column(String, nullable=False)
    
    # Template body (items with features)
    # Structure: [{"item_name": "...", "features": [{"feature_id": 1, "feature_name": "...", "feature_configuration": "..."}]}]
    template_body = Column(JSON)
    
    created_at = Column(Date, default=date.today)
    updated_at = Column(Date, default=date.today, onupdate=date.today)

