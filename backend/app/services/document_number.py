from sqlalchemy.orm import Session
from app.models import ITSDocument
from datetime import datetime


def generate_document_number(db: Session) -> str:
    """
    Generate document number in format: ITS/YYYY/NNNN
    where YYYY is the current year and NNNN is a sequential number
    """
    current_year = datetime.now().year
    
    # Find the highest document number for this year
    last_doc = db.query(ITSDocument).filter(
        ITSDocument.document_number.like(f"ITS/{current_year}/%")
    ).order_by(ITSDocument.document_number.desc()).first()
    
    if last_doc:
        # Extract the number part and increment
        try:
            last_number = int(last_doc.document_number.split('/')[-1])
            next_number = last_number + 1
        except (ValueError, IndexError):
            next_number = 1
    else:
        next_number = 1
    
    # Format with leading zeros (4 digits)
    document_number = f"ITS/{current_year}/{next_number:04d}"
    
    return document_number


