from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from app.schemas import ITSDocumentResponse


def generate_pdf(document: ITSDocumentResponse, output_path: str):
    """Generate PDF document from ITS document data"""
    doc = SimpleDocTemplate(output_path, pagesize=A4)
    story = []
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=16,
        textColor=colors.HexColor('#000000'),
        spaceAfter=12,
        fontName='Helvetica-Bold'
    )
    
    header_style = ParagraphStyle(
        'CustomHeader',
        parent=styles['Normal'],
        fontSize=12,
        textColor=colors.HexColor('#000000'),
        spaceAfter=6,
        alignment=TA_LEFT,
        fontName='Helvetica-Bold'
    )
    
    normal_style = ParagraphStyle(
        'CustomNormal',
        parent=styles['Normal'],
        fontSize=10,
        textColor=colors.HexColor('#000000'),
        spaceAfter=6,
        alignment=TA_LEFT,
        fontName='Helvetica'
    )
    
    # Company Header
    story.append(Paragraph("Maldives Transport and Contracting Company Plc", title_style))
    story.append(Spacer(1, 0.2*inch))
    
    # Document Title
    story.append(Paragraph("Item Technical Specification", header_style))
    story.append(Spacer(1, 0.1*inch))
    
    # Document Information
    doc_info_data = [
        ['NO:', document.document_number],
        ['EPRF:', document.eprf_number],
        ['For:', document.requested_for]
    ]
    doc_info_table = Table(doc_info_data, colWidths=[1*inch, 4*inch])
    doc_info_table.setStyle(TableStyle([
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(doc_info_table)
    story.append(Spacer(1, 0.2*inch))
    
    # Item Specification Table
    story.append(Paragraph("Please provide us with quotations for the items that meet the specification provided below:", normal_style))
    story.append(Spacer(1, 0.1*inch))
    story.append(Paragraph("Item Specification", header_style))
    story.append(Spacer(1, 0.1*inch))
    
    # Build specification table
    table_data = [['#', 'Feature', 'Specification', 'QTY']]
    span_commands = []  # Store span commands for merged cells
    row_index = 1  # Start after header row
    
    for item in document.items:
        # Handle both Pydantic models and dicts
        if hasattr(item, 'item_number'):
            # Pydantic model
            item_number = item.item_number
            item_description = item.item_description or ''
            specifications = item.specifications or []
            quantity = item.quantity or ''
        else:
            # Dictionary
            item_number = item.get('item_number', '')
            item_description = item.get('item_description', '')
            specifications = item.get('specifications', [])
            quantity = item.get('quantity', '')
        
        # Format item number with leading zeros
        item_number_str = str(item_number).zfill(2) if item_number else ''
        
        # Add item description as first row if it exists (merged Feature+Specification columns)
        if item_description:
            # For merged cells, put description in Feature column, leave Specification empty
            table_data.append([
                item_number_str,
                item_description,  # Item description in Feature column
                '',  # Empty Specification column (will be merged)
                quantity or ''
            ])
            # Add span command to merge Feature and Specification columns (columns 1 and 2)
            span_commands.append(('SPAN', (1, row_index), (2, row_index)))
        else:
            # If no description, show item number and quantity with empty feature/spec
            table_data.append([
                item_number_str,
                '',
                '',
                quantity or ''
            ])
        
        row_index += 1
        
        # Add all specifications for this item (without repeating item number or quantity)
        if specifications:
            for spec in specifications:
                # Handle both Pydantic models and dicts
                if hasattr(spec, 'feature'):
                    feature = spec.feature
                    specification = spec.specification
                else:
                    feature = spec.get('feature', '')
                    specification = spec.get('specification', '')
                
                if feature and specification:
                    table_data.append([
                        '',  # Empty for subsequent rows of same item
                        feature,
                        specification,
                        ''   # Empty quantity for specification rows
                    ])
                    row_index += 1
    
    spec_table = Table(table_data, colWidths=[0.5*inch, 1.5*inch, 3*inch, 1*inch])
    
    # Build table style with span commands
    table_style = [
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#E0E0E0')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 10),
        ('FONTSIZE', (0, 1), (-1, -1), 9),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('GRID', (0, 0), (-1, -1), 1, colors.black),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
    ]
    
    # Add span commands for merged cells
    table_style.extend(span_commands)
    
    spec_table.setStyle(TableStyle(table_style))
    story.append(spec_table)
    story.append(Spacer(1, 0.2*inch))
    
    # Additional Information
    if document.preferred_brands_note:
        story.append(Paragraph(f"* Preferred: {document.preferred_brands_note}", normal_style))
        story.append(Spacer(1, 0.1*inch))
    
    if document.additional_notes:
        story.append(Paragraph(document.additional_notes, normal_style))
        story.append(Spacer(1, 0.2*inch))
    
    # Contact Information
    extension_text = f"Ext. {document.contact_extension}" if document.contact_extension else ""
    contact_parts = [
        document.contact_name,
        document.contact_email,
        extension_text,
        f"mobile: {document.contact_mobile}"
    ]
    # Filter out empty parts
    contact_parts = [part for part in contact_parts if part]
    contact_text = f"For more information regarding this request please contact: {' | '.join(contact_parts)}"
    story.append(Paragraph(contact_text, normal_style))
    
    # Build PDF
    doc.build(story)

