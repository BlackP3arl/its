from sqlalchemy.orm import Session
from app.models import ITSTemplate
from datetime import datetime


def generate_template_id(db: Session) -> str:
    """
    Generate template ID in format: TEMP/YYYY/NNNN
    where YYYY is the current year and NNNN is a sequential number
    """
    current_year = datetime.now().year
    
    # Find the highest template ID for this year
    last_template = db.query(ITSTemplate).filter(
        ITSTemplate.template_id.like(f"TEMP/{current_year}/%")
    ).order_by(ITSTemplate.template_id.desc()).first()
    
    if last_template:
        # Extract the number part and increment
        try:
            last_number = int(last_template.template_id.split('/')[-1])
            next_number = last_number + 1
        except (ValueError, IndexError):
            next_number = 1
    else:
        next_number = 1
    
    # Format with leading zeros (4 digits)
    template_id = f"TEMP/{current_year}/{next_number:04d}"
    
    return template_id


