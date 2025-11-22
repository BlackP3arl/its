from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from uuid import UUID

class LineItemBase(BaseModel):
    item_name: str
    specification: str
    price: Optional[str] = None
    quality: Optional[str] = None
    delivery_period: Optional[str] = None
    warranty: Optional[str] = None

class ITSLineItemCreate(LineItemBase):
    line_number: int

class ITSLineItemUpdate(LineItemBase):
    pass

class ITSLineItemResponse(LineItemBase):
    id: UUID
    its_id: UUID
    line_number: int
    created_at: datetime

    class Config:
        from_attributes = True

class ITSDocumentCreate(BaseModel):
    filename: str

class ITSDocumentResponse(BaseModel):
    id: UUID
    filename: str
    uploaded_at: datetime
    created_at: datetime
    line_items: List[ITSLineItemResponse] = []

    class Config:
        from_attributes = True

class QuotationLineItemCreate(LineItemBase):
    line_number: int

class QuotationLineItemUpdate(LineItemBase):
    pass

class QuotationLineItemResponse(LineItemBase):
    id: UUID
    quotation_id: UUID
    line_number: int
    created_at: datetime

    class Config:
        from_attributes = True

class QuotationDocumentCreate(BaseModel):
    supplier_name: str
    filename: str

class QuotationDocumentResponse(BaseModel):
    id: UUID
    supplier_name: str
    filename: str
    uploaded_at: datetime
    created_at: datetime
    line_items: List[QuotationLineItemResponse] = []

    class Config:
        from_attributes = True

class ItemMatchResponse(BaseModel):
    id: UUID
    its_line_item_id: UUID
    quotation_line_item_id: Optional[UUID]
    match_score: float
    match_type: str
    created_at: datetime

    class Config:
        from_attributes = True

class SpecValidationResponse(BaseModel):
    id: UUID
    its_line_item_id: UUID
    quotation_line_item_id: UUID
    spec_field: str
    its_value: str
    quotation_value: str
    is_compliant: bool
    user_acknowledged: bool
    created_at: datetime

    class Config:
        from_attributes = True

class ComparisonSessionResponse(BaseModel):
    id: UUID
    its_id: UUID
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class UploadResponse(BaseModel):
    its_id: Optional[UUID] = None
    quotation_id: Optional[UUID] = None
    supplier_name: Optional[str] = None
    filename: str
    message: str

class ExtractionResponse(BaseModel):
    its_id: Optional[UUID] = None
    quotation_id: Optional[UUID] = None
    supplier_name: Optional[str] = None
    line_items: List[LineItemBase]
    extraction_status: str

class MatchResponse(BaseModel):
    matches: List[ItemMatchResponse]
    unmatched_its_items: List[ITSLineItemResponse]
    unmatched_quotation_items: List[QuotationLineItemResponse]

class ValidationResponse(BaseModel):
    validation_results: List[SpecValidationResponse]
    compliance_status: str

class ComparisonGenerateRequest(BaseModel):
    its_id: UUID
    quotation_ids: List[UUID]

class ExtractAllRequest(BaseModel):
    its_id: UUID
    quotation_ids: List[UUID] = []
