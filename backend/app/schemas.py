from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import date


class ItemSpecification(BaseModel):
    feature: str
    specification: str


class Item(BaseModel):
    item_number: int
    item_description: Optional[str] = ''
    specifications: List[ItemSpecification]
    quantity: Optional[str] = None
    
    model_config = {
        "populate_by_name": True,
    }


class ITSDocumentBase(BaseModel):
    eprf_number: str
    requested_for: str
    contact_name: str
    contact_email: EmailStr
    contact_extension: Optional[str] = ''  # Made optional
    contact_mobile: str
    preferred_brands_note: Optional[str] = None
    additional_notes: Optional[str] = None
    items: List[Item]


class ITSDocumentCreate(ITSDocumentBase):
    pass


class ITSDocumentUpdate(BaseModel):
    eprf_number: Optional[str] = None
    requested_for: Optional[str] = None
    contact_name: Optional[str] = None
    contact_email: Optional[EmailStr] = None
    contact_extension: Optional[str] = None
    contact_mobile: Optional[str] = None
    preferred_brands_note: Optional[str] = None
    additional_notes: Optional[str] = None
    items: Optional[List[Item]] = None


class ITSDocumentResponse(ITSDocumentBase):
    id: int
    document_number: str
    created_at: date
    updated_at: date
    
    model_config = {"from_attributes": True}


class ITSDocumentList(BaseModel):
    id: int
    document_number: str
    eprf_number: str
    requested_for: str
    items_summary: Optional[str] = None  # First item description or summary
    created_at: date
    
    model_config = {"from_attributes": True}

