from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import tempfile

from app.database import get_db, engine, Base
from app import models, schemas
from app import schemas_templates
from app.services.document_number import generate_document_number
from app.services.template_id import generate_template_id
from app.services.pdf_generator import generate_pdf

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="ITS Document Manager")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {"message": "ITS Document Manager API"}


@app.post("/api/documents", response_model=schemas.ITSDocumentResponse)
def create_document(document: schemas.ITSDocumentCreate, db: Session = Depends(get_db)):
    """Create a new ITS document"""
    document_number = generate_document_number(db)
    
    # Debug: Log incoming request
    import json
    print("=" * 50)
    print("Creating document - Received items:")
    for idx, item in enumerate(document.items):
        print(f"  Item {idx}:")
        print(f"    item_number: {item.item_number}")
        print(f"    item_description: {repr(item.item_description)}")
        print(f"    quantity: {item.quantity}")
        print(f"    specifications count: {len(item.specifications)}")
    
    # Convert items to JSON format, ensuring item_description is preserved
    items_json = []
    for item in document.items:
        # Use model_dump with exclude_none=False to ensure all fields are included
        item_dict = item.model_dump(exclude_none=False)
        
        # Explicitly ensure item_description is in the dict
        # Get it from the model directly if not in dict
        if 'item_description' not in item_dict:
            item_dict['item_description'] = getattr(item, 'item_description', '') or ''
        else:
            # Ensure it's a string, not None
            item_dict['item_description'] = str(item_dict['item_description']) if item_dict['item_description'] is not None else ''
        
        items_json.append(item_dict)
    
    print("Items JSON being saved:")
    print(json.dumps(items_json, indent=2))
    print("=" * 50)
    
    db_document = models.ITSDocument(
        document_number=document_number,
        eprf_number=document.eprf_number,
        requested_for=document.requested_for,
        contact_name=document.contact_name,
        contact_email=document.contact_email,
        contact_extension=document.contact_extension or '',  # Handle None/empty as empty string
        contact_mobile=document.contact_mobile,
        preferred_brands_note=document.preferred_brands_note,
        additional_notes=document.additional_notes,
        items=items_json
    )
    
    db.add(db_document)
    db.commit()
    db.refresh(db_document)
    
    return db_document


@app.get("/api/documents", response_model=List[schemas.ITSDocumentList])
def list_documents(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """List all ITS documents"""
    documents = db.query(models.ITSDocument).offset(skip).limit(limit).all()
    
    # Convert to list response with items summary
    result = []
    for doc in documents:
        items_summary = None
        if doc.items and len(doc.items) > 0:
            first_item = doc.items[0]
            # Get first item description if available
            items_summary = first_item.get('item_description', '') if isinstance(first_item, dict) else ''
            if not items_summary and isinstance(first_item, dict) and first_item.get('specifications'):
                # If no description, show first specification feature
                first_spec = first_item.get('specifications', [{}])[0]
                if first_spec:
                    items_summary = first_spec.get('feature', '')
        
        result.append({
            'id': doc.id,
            'document_number': doc.document_number,
            'eprf_number': doc.eprf_number,
            'requested_for': doc.requested_for,
            'items_summary': items_summary,
            'created_at': doc.created_at
        })
    
    return result


@app.get("/api/documents/{document_id}", response_model=schemas.ITSDocumentResponse)
def get_document(document_id: int, db: Session = Depends(get_db)):
    """Get a specific ITS document"""
    document = db.query(models.ITSDocument).filter(models.ITSDocument.id == document_id).first()
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    return document


@app.put("/api/documents/{document_id}", response_model=schemas.ITSDocumentResponse)
def update_document(
    document_id: int, 
    document_update: schemas.ITSDocumentUpdate, 
    db: Session = Depends(get_db)
):
    """Update an existing ITS document"""
    db_document = db.query(models.ITSDocument).filter(models.ITSDocument.id == document_id).first()
    if not db_document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    update_data = document_update.model_dump(exclude_unset=True)
    
    # Ensure document_number cannot be updated (it's auto-generated and immutable)
    if 'document_number' in update_data:
        del update_data['document_number']
    
    # Convert items to JSON if provided
    if 'items' in update_data and update_data['items']:
        update_data['items'] = [item.model_dump() if hasattr(item, 'model_dump') else item for item in update_data['items']]
    
    for field, value in update_data.items():
        setattr(db_document, field, value)
    
    db.commit()
    db.refresh(db_document)
    
    return db_document


@app.delete("/api/documents/{document_id}")
def delete_document(document_id: int, db: Session = Depends(get_db)):
    """Delete an ITS document"""
    document = db.query(models.ITSDocument).filter(models.ITSDocument.id == document_id).first()
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    db.delete(document)
    db.commit()
    
    return {"message": "Document deleted successfully"}


@app.get("/api/documents/{document_id}/pdf")
def download_pdf(document_id: int, db: Session = Depends(get_db)):
    """Generate and download PDF for an ITS document"""
    document = db.query(models.ITSDocument).filter(models.ITSDocument.id == document_id).first()
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Convert database model to response schema
    document_response = schemas.ITSDocumentResponse.model_validate(document)
    
    # Create temporary file for PDF
    temp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
    temp_file.close()
    
    try:
        generate_pdf(document_response, temp_file.name)
        return FileResponse(
            temp_file.name,
            media_type='application/pdf',
            filename=f"{document.document_number}.pdf"
        )
    except Exception as e:
        os.unlink(temp_file.name)
        raise HTTPException(status_code=500, detail=f"Error generating PDF: {str(e)}")


# ==================== FEATURE MANAGEMENT ENDPOINTS ====================

@app.post("/api/features", response_model=schemas_templates.FeatureResponse)
def create_feature(feature: schemas_templates.FeatureCreate, db: Session = Depends(get_db)):
    """Create a new feature"""
    # Check if feature name already exists
    existing = db.query(models.Feature).filter(
        models.Feature.feature_name == feature.feature_name
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Feature with this name already exists")
    
    db_feature = models.Feature(
        feature_name=feature.feature_name,
        feature_configuration=feature.feature_configuration,
        description=feature.description
    )
    
    db.add(db_feature)
    db.commit()
    db.refresh(db_feature)
    
    return db_feature


@app.get("/api/features", response_model=List[schemas_templates.FeatureResponse])
def list_features(skip: int = 0, limit: int = 100, search: Optional[str] = None, db: Session = Depends(get_db)):
    """List all features, optionally filtered by search term"""
    query = db.query(models.Feature)
    
    if search:
        query = query.filter(
            models.Feature.feature_name.ilike(f"%{search}%")
        )
    
    features = query.offset(skip).limit(limit).all()
    return features


@app.get("/api/features/{feature_id}", response_model=schemas_templates.FeatureResponse)
def get_feature(feature_id: int, db: Session = Depends(get_db)):
    """Get a specific feature"""
    feature = db.query(models.Feature).filter(models.Feature.id == feature_id).first()
    if not feature:
        raise HTTPException(status_code=404, detail="Feature not found")
    return feature


@app.put("/api/features/{feature_id}", response_model=schemas_templates.FeatureResponse)
def update_feature(
    feature_id: int,
    feature_update: schemas_templates.FeatureUpdate,
    db: Session = Depends(get_db)
):
    """Update an existing feature"""
    db_feature = db.query(models.Feature).filter(models.Feature.id == feature_id).first()
    if not db_feature:
        raise HTTPException(status_code=404, detail="Feature not found")
    
    # Check if new name conflicts with existing feature
    if feature_update.feature_name and feature_update.feature_name != db_feature.feature_name:
        existing = db.query(models.Feature).filter(
            models.Feature.feature_name == feature_update.feature_name
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="Feature with this name already exists")
    
    update_data = feature_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_feature, field, value)
    
    db.commit()
    db.refresh(db_feature)
    
    return db_feature


@app.delete("/api/features/{feature_id}")
def delete_feature(feature_id: int, db: Session = Depends(get_db)):
    """Delete a feature"""
    feature = db.query(models.Feature).filter(models.Feature.id == feature_id).first()
    if not feature:
        raise HTTPException(status_code=404, detail="Feature not found")
    
    db.delete(feature)
    db.commit()
    
    return {"message": "Feature deleted successfully"}


# ==================== TEMPLATE MANAGEMENT ENDPOINTS ====================

@app.post("/api/templates", response_model=schemas_templates.TemplateResponse)
def create_template(template: schemas_templates.TemplateCreate, db: Session = Depends(get_db)):
    """Create a new ITS template"""
    template_id = generate_template_id(db)
    
    # Convert template body to JSON format
    template_body_json = [item.model_dump() for item in template.template_body]
    
    db_template = models.ITSTemplate(
        template_id=template_id,
        template_description=template.template_description,
        template_body=template_body_json
    )
    
    db.add(db_template)
    db.commit()
    db.refresh(db_template)
    
    return db_template


@app.get("/api/templates", response_model=List[schemas_templates.TemplateList])
def list_templates(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """List all templates"""
    templates = db.query(models.ITSTemplate).offset(skip).limit(limit).all()
    return templates


@app.get("/api/templates/{template_id}", response_model=schemas_templates.TemplateResponse)
def get_template(template_id: int, db: Session = Depends(get_db)):
    """Get a specific template"""
    template = db.query(models.ITSTemplate).filter(models.ITSTemplate.id == template_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    return template


@app.put("/api/templates/{template_id}", response_model=schemas_templates.TemplateResponse)
def update_template(
    template_id: int,
    template_update: schemas_templates.TemplateUpdate,
    db: Session = Depends(get_db)
):
    """Update an existing template"""
    db_template = db.query(models.ITSTemplate).filter(models.ITSTemplate.id == template_id).first()
    if not db_template:
        raise HTTPException(status_code=404, detail="Template not found")
    
    update_data = template_update.model_dump(exclude_unset=True)
    
    # Convert template_body to JSON if provided
    if 'template_body' in update_data and update_data['template_body']:
        update_data['template_body'] = [item.model_dump() if hasattr(item, 'model_dump') else item for item in update_data['template_body']]
    
    for field, value in update_data.items():
        setattr(db_template, field, value)
    
    db.commit()
    db.refresh(db_template)
    
    return db_template


@app.delete("/api/templates/{template_id}")
def delete_template(template_id: int, db: Session = Depends(get_db)):
    """Delete a template"""
    template = db.query(models.ITSTemplate).filter(models.ITSTemplate.id == template_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    
    db.delete(template)
    db.commit()
    
    return {"message": "Template deleted successfully"}


@app.post("/api/templates/{template_id}/create-document", response_model=schemas.ITSDocumentResponse)
def create_document_from_template(template_id: int, document_data: dict, db: Session = Depends(get_db)):
    """Create a new ITS document from a template"""
    template = db.query(models.ITSTemplate).filter(models.ITSTemplate.id == template_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    
    # Generate document number
    document_number = generate_document_number(db)
    
    # Convert template body to document items format
    items = []
    for template_item in template.template_body:
        specifications = []
        for feature in template_item.get('features', []):
            specifications.append({
                'feature': feature.get('feature_name', ''),
                'specification': feature.get('feature_configuration', '')
            })
        
        items.append({
            'item_number': len(items) + 1,
            'item_description': template_item.get('item_name', ''),
            'quantity': '',
            'specifications': specifications
        })
    
    # Create document with data from request and items from template
    db_document = models.ITSDocument(
        document_number=document_number,
        eprf_number=document_data.get('eprf_number', ''),
        requested_for=document_data.get('requested_for', ''),
        contact_name=document_data.get('contact_name', ''),
        contact_email=document_data.get('contact_email', ''),
        contact_extension=document_data.get('contact_extension', ''),
        contact_mobile=document_data.get('contact_mobile', ''),
        preferred_brands_note=document_data.get('preferred_brands_note'),
        additional_notes=document_data.get('additional_notes'),
        items=items,
        template_id=template_id
    )
    
    db.add(db_document)
    db.commit()
    db.refresh(db_document)
    
    return db_document

