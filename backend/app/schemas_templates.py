from pydantic import BaseModel
from typing import List, Optional
from datetime import date


# Feature Schemas
class FeatureBase(BaseModel):
    feature_name: str
    feature_configuration: str
    description: Optional[str] = None


class FeatureCreate(FeatureBase):
    pass


class FeatureUpdate(BaseModel):
    feature_name: Optional[str] = None
    feature_configuration: Optional[str] = None
    description: Optional[str] = None


class FeatureResponse(FeatureBase):
    id: int
    created_at: date
    updated_at: date
    
    model_config = {"from_attributes": True}


# Template Item Feature Schema
class TemplateFeature(BaseModel):
    feature_id: int
    feature_name: str
    feature_configuration: str


# Template Item Schema
class TemplateItem(BaseModel):
    item_name: str
    features: List[TemplateFeature]


# Template Schemas
class TemplateBase(BaseModel):
    template_description: str
    template_body: List[TemplateItem]


class TemplateCreate(TemplateBase):
    pass


class TemplateUpdate(BaseModel):
    template_description: Optional[str] = None
    template_body: Optional[List[TemplateItem]] = None


class TemplateResponse(TemplateBase):
    id: int
    template_id: str
    created_at: date
    updated_at: date
    
    model_config = {"from_attributes": True}


class TemplateList(BaseModel):
    id: int
    template_id: str
    template_description: str
    created_at: date
    
    model_config = {"from_attributes": True}


