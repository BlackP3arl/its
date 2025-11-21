import pdfplumber
from typing import List, Dict
import re

class LineItem:
    def __init__(self):
        self.item_name = ""
        self.specification = ""
        self.price = ""
        self.quality = ""
        self.delivery_period = ""
        self.warranty = ""

def extract_pdf_text(pdf_path: str) -> str:
    """Extract all text from a PDF file"""
    text = ""
    try:
        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages:
                text += page.extract_text() or ""
                text += "\n"
    except Exception as e:
        raise Exception(f"Failed to extract text from PDF: {str(e)}")

    return text

def extract_line_items(pdf_path: str) -> List[Dict]:
    """
    Extract structured line items from a PDF.
    Looks for labeled fields and parses them.
    """
    line_items = []

    try:
        with pdfplumber.open(pdf_path) as pdf:
            # Try to extract tables first
            for page_num, page in enumerate(pdf.pages):
                tables = page.extract_tables()
                if tables:
                    for table in tables:
                        items = parse_table(table, page_num)
                        line_items.extend(items)

            # If no tables found, try to parse text
            if not line_items:
                text = extract_pdf_text(pdf_path)
                items = parse_text_for_line_items(text)
                line_items.extend(items)

    except Exception as e:
        raise Exception(f"Error extracting line items: {str(e)}")

    # Add line numbers
    for idx, item in enumerate(line_items, 1):
        item['line_number'] = idx

    return line_items

def parse_table(table: List[List], page_num: int) -> List[Dict]:
    """Parse a table from PDF and extract line items"""
    items = []

    # Find header row (first row usually)
    if not table or len(table) < 2:
        return items

    headers = [str(h).lower() if h else "" for h in table[0]]

    # Find column indices for relevant fields
    item_col = next((i for i, h in enumerate(headers) if 'item' in h or 'name' in h or 'description' in h), None)
    spec_col = next((i for i, h in enumerate(headers) if 'spec' in h or 'detail' in h), None)
    price_col = next((i for i, h in enumerate(headers) if 'price' in h or 'cost' in h or 'amount' in h), None)
    quality_col = next((i for i, h in enumerate(headers) if 'quality' in h or 'grade' in h), None)
    delivery_col = next((i for i, h in enumerate(headers) if 'delivery' in h or 'period' in h), None)
    warranty_col = next((i for i, h in enumerate(headers) if 'warranty' in h), None)

    # Parse data rows
    for row in table[1:]:
        if not row or all(not cell for cell in row):
            continue

        item = {
            'item_name': str(row[item_col]) if item_col is not None and item_col < len(row) else "",
            'specification': str(row[spec_col]) if spec_col is not None and spec_col < len(row) else "",
            'price': str(row[price_col]) if price_col is not None and price_col < len(row) else "",
            'quality': str(row[quality_col]) if quality_col is not None and quality_col < len(row) else "",
            'delivery_period': str(row[delivery_col]) if delivery_col is not None and delivery_col < len(row) else "",
            'warranty': str(row[warranty_col]) if warranty_col is not None and warranty_col < len(row) else "",
        }

        # Clean up values
        for key in item:
            item[key] = item[key].strip() if item[key] else ""

        if item['item_name'] or item['specification']:
            items.append(item)

    return items

def parse_text_for_line_items(text: str) -> List[Dict]:
    """
    Parse line items from extracted text by looking for patterns
    """
    items = []
    lines = text.split('\n')

    current_item = {}
    field_patterns = {
        'item_name': r'(?:item\s*name|description|product):\s*(.+)',
        'specification': r'(?:specification|spec|detail|specification):\s*(.+)',
        'price': r'(?:price|cost|amount|rate):\s*(.+)',
        'quality': r'(?:quality|grade|rating):\s*(.+)',
        'delivery_period': r'(?:delivery|period|timeline):\s*(.+)',
        'warranty': r'(?:warranty|guarantee):\s*(.+)',
    }

    for line in lines:
        line = line.strip()
        if not line:
            if current_item and ('item_name' in current_item or 'specification' in current_item):
                items.append(current_item)
                current_item = {}
            continue

        matched = False
        for field, pattern in field_patterns.items():
            match = re.search(pattern, line, re.IGNORECASE)
            if match:
                current_item[field] = match.group(1).strip()
                matched = True
                break

    # Add last item if exists
    if current_item and ('item_name' in current_item or 'specification' in current_item):
        items.append(current_item)

    # Ensure all required keys exist
    for item in items:
        for key in ['item_name', 'specification', 'price', 'quality', 'delivery_period', 'warranty']:
            if key not in item:
                item[key] = ""

    return items
