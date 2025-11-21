# Product Requirements Document (PRD)
## Quotation Comparison Application

---

## 1. Project Overview

**Application Name:** Quotation Comparison Tool

**Purpose:** A web application that allows users to upload an Item Technical Specification (ITS) document and multiple supplier quotations (in PDF format), extracts line item data from each quotation, and generates a side-by-side comparison against the ITS requirements.

**Target Users:** Procurement specialists, procurement managers, and technical buyers

**MVP Scope:** Data extraction, comparison display, and user validation/correction workflow (no approval workflow required for MVP)

---

## 2. Project Goals

- Extract structured line item data from PDF documents (ITS and quotations)
- Match quotation items to ITS items using intelligent name and specification matching
- Validate specifications against ITS requirements
- Provide an intuitive interface for users to review, correct, and confirm extracted data
- Generate a side-by-side HTML comparison table
- Support comparison across multiple suppliers

---

## 3. Functional Requirements

### 3.1 Document Upload
- Users can upload multiple PDF files (1 ITS + N quotations)
- UI should clearly distinguish between ITS upload and quotation uploads
- Support concurrent uploads
- Validate file type (only PDFs allowed)
- Display upload status/progress

### 3.2 PDF Data Extraction
**Extract the following fields from line items:**
- Item name
- Specification (IT equipment details)
- Price
- Quality (quality rating/grade)
- Delivery period
- Warranty

**Extraction Approach:**
- Use `pdfplumber` or similar library to extract text from PDFs
- Parse clearly labeled fields from invoices/quotations
- Handle varied invoice formats (fields are labeled but format differs across suppliers)
- Normalize extracted data (e.g., "32 GB RAM" = "32GB")

### 3.3 Item Matching Logic
**Match quotation items to ITS items using:**
- Item name matching (exact or fuzzy/similar text match)
- Specification comparison (normalize specs, compare values)

**Example:**
- ITS: "RAM 32GB"
- Quotation A: "32 GB of RAM" → Match (same spec)
- Quotation B: "16GB RAM" → Match but mark as RED (spec is lower)

### 3.4 Specification Validation
- **ITS spec ≥ Quotation spec:** Display normally (green/default)
- **ITS spec > Quotation spec:** Display in RED with warning flag
- Allow users to acknowledge/confirm lower specifications before final comparison

### 3.5 Data Validation & Correction
- Display extracted data in a structured form/table for user review
- Allow users to edit/correct any extracted data
- Highlight fields that may have extraction errors
- User must confirm all data before generating final comparison
- Show comparison validation status (complete/incomplete)

### 3.6 Comparison Table Generation
- Generate side-by-side HTML table with following structure:
  - **Row Headers:** ITS line items
  - **Columns:** ITS, Quotation A, Quotation B, Quotation C, etc.
  - **Cell Values:** Item name, specification, price, quality, delivery period, warranty

**Comparison Rules:**
- If quotation has matching item: Display extracted data
- If quotation doesn't have matching item: Display "NA" in red
- If specification is lower than ITS: Highlight entire cell in red
- Sortable and filterable columns (optional for MVP)

### 3.7 Export/View Comparison
- Display HTML comparison table in browser
- Option to save/export comparison as HTML or PDF (optional for MVP)
- Option to generate new comparison with different quotations

---

## 4. Technical Requirements

### 4.1 Technology Stack

**Frontend:**
- React (latest stable version)
- React Router for navigation
- Axios for API calls
- CSS or Tailwind for styling
- Responsive design (desktop-first)

**Backend:**
- FastAPI (Python web framework)
- Pydantic for data validation
- SQLAlchemy for ORM
- alembic for database migrations

**Database:**
- PostgreSQL (user's local instance)
- Database name: `quotation_comparison_db`

**PDF Processing:**
- `pdfplumber` for PDF text extraction
- `PyPDF2` as fallback (optional)

**Development Environment:**
- macOS (user's development machine)
- Python 3.11+
- Virtual environment (venv)
- Node.js for React development

### 4.2 Backend Architecture

**Directory Structure:**
```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py (FastAPI app entry point)
│   ├── config.py (configuration, DB connection strings)
│   ├── models/ (SQLAlchemy models)
│   │   ├── __init__.py
│   │   ├── its.py (ITS model)
│   │   ├── quotation.py (Quotation model)
│   │   ├── line_item.py (LineItem model)
│   │   └── comparison.py (Comparison model)
│   ├── schemas/ (Pydantic schemas for API request/response)
│   │   ├── __init__.py
│   │   ├── its_schema.py
│   │   ├── quotation_schema.py
│   │   └── comparison_schema.py
│   ├── routes/ (API endpoints)
│   │   ├── __init__.py
│   │   ├── upload.py (file upload endpoints)
│   │   ├── extraction.py (extraction endpoints)
│   │   ├── comparison.py (comparison endpoints)
│   │   └── validation.py (validation/correction endpoints)
│   ├── services/ (business logic)
│   │   ├── __init__.py
│   │   ├── pdf_extractor.py (PDF extraction logic)
│   │   ├── matcher.py (item matching logic)
│   │   ├── validator.py (spec validation logic)
│   │   └── comparison_generator.py (comparison table generation)
│   └── utils/ (utility functions)
│       ├── __init__.py
│       ├── file_handler.py
│       └── normalizer.py (spec normalization)
├── requirements.txt
├── .env (environment variables)
└── alembic/ (database migrations)
```

**Frontend Structure:**
```
frontend/
├── src/
│   ├── components/
│   │   ├── FileUpload.jsx
│   │   ├── DataReview.jsx
│   │   ├── ComparisonTable.jsx
│   │   ├── ValidationAlert.jsx
│   │   └── common/ (reusable components)
│   ├── pages/
│   │   ├── Upload.jsx
│   │   ├── Review.jsx
│   │   ├── Comparison.jsx
│   │   └── Dashboard.jsx
│   ├── services/
│   │   └── api.js (API calls)
│   ├── styles/
│   │   └── App.css
│   ├── App.jsx
│   └── index.js
├── package.json
└── public/
```

### 4.3 Database Schema

**Tables:**

1. **its_document**
   - id (UUID, primary key)
   - filename (string)
   - uploaded_at (timestamp)
   - created_at (timestamp)

2. **its_line_items**
   - id (UUID, primary key)
   - its_id (foreign key)
   - item_name (string)
   - specification (string)
   - price (decimal, nullable)
   - quality (string, nullable)
   - delivery_period (string, nullable)
   - warranty (string, nullable)
   - line_number (integer)
   - created_at (timestamp)

3. **quotation_document**
   - id (UUID, primary key)
   - supplier_name (string, auto-generated: "Supplier A", "Supplier B", etc.)
   - filename (string)
   - uploaded_at (timestamp)
   - created_at (timestamp)

4. **quotation_line_items**
   - id (UUID, primary key)
   - quotation_id (foreign key)
   - item_name (string)
   - specification (string)
   - price (decimal, nullable)
   - quality (string, nullable)
   - delivery_period (string, nullable)
   - warranty (string, nullable)
   - line_number (integer)
   - created_at (timestamp)

5. **item_matches**
   - id (UUID, primary key)
   - its_line_item_id (foreign key)
   - quotation_line_item_id (foreign key, nullable)
   - match_score (float, 0-1)
   - match_type (string: "exact", "fuzzy", "manual")
   - created_at (timestamp)

6. **spec_validation**
   - id (UUID, primary key)
   - its_line_item_id (foreign key)
   - quotation_line_item_id (foreign key)
   - spec_field (string: "specification", "price", "quality", etc.)
   - its_value (string)
   - quotation_value (string)
   - is_compliant (boolean)
   - user_acknowledged (boolean, default: false)
   - created_at (timestamp)

7. **comparison_session**
   - id (UUID, primary key)
   - its_id (foreign key)
   - quotation_ids (array of UUIDs)
   - status (string: "pending", "in_review", "completed")
   - created_at (timestamp)
   - updated_at (timestamp)

---

## 5. API Endpoints

### 5.1 Upload Endpoints

**POST /api/upload/its**
- Upload ITS document (PDF)
- Returns: `{its_id, filename, message}`

**POST /api/upload/quotation**
- Upload quotation document (PDF)
- Returns: `{quotation_id, supplier_name, filename, message}`

**GET /api/uploads/status**
- Get status of current uploads
- Returns: `{its: {...}, quotations: [...]}`

### 5.2 Extraction Endpoints

**POST /api/extract/its**
- Extract line items from ITS document
- Body: `{its_id}`
- Returns: `{its_id, line_items: [...], extraction_status}`

**POST /api/extract/quotation**
- Extract line items from quotation document
- Body: `{quotation_id}`
- Returns: `{quotation_id, supplier_name, line_items: [...], extraction_status}`

**POST /api/extract/all**
- Extract from ITS and all uploaded quotations
- Returns: `{its: {...}, quotations: [...]}`

### 5.3 Matching & Validation Endpoints

**POST /api/match/items**
- Match quotation items to ITS items
- Body: `{its_id, quotation_ids: []}`
- Returns: `{matches: [...], unmatched_its: [...], unmatched_quotations: [...]}`

**POST /api/validate/specs**
- Validate quotation specs against ITS
- Body: `{its_id, quotation_ids: []}`
- Returns: `{validation_results: [...], compliance_status}`

### 5.4 Data Review & Correction Endpoints

**GET /api/review/{comparison_session_id}**
- Get extracted data for review
- Returns: `{its_line_items: [...], quotation_line_items: [...], matches: [...]}`

**PUT /api/review/{comparison_session_id}/line-item/{line_item_id}**
- Update extracted line item data (user correction)
- Body: `{item_name, specification, price, quality, delivery_period, warranty}`
- Returns: `{updated_line_item, message}`

**POST /api/review/{comparison_session_id}/acknowledge**
- User acknowledges lower specifications
- Body: `{spec_validation_id, acknowledged: true}`
- Returns: `{message, status}`

**POST /api/review/{comparison_session_id}/confirm**
- User confirms all data and triggers comparison generation
- Returns: `{comparison_session_id, status}`

### 5.5 Comparison Endpoints

**GET /api/comparison/{comparison_session_id}**
- Get generated comparison data
- Returns: `{comparison_table_data: [...], html_table: "..."}`

**POST /api/comparison/generate**
- Generate new comparison session
- Body: `{its_id, quotation_ids: []}`
- Returns: `{comparison_session_id, status}`

**GET /api/comparison/{comparison_session_id}/html**
- Get comparison as HTML string
- Returns: HTML table

---

## 6. UI/UX Requirements

### 6.1 Pages/Screens

**1. Dashboard**
- Welcome message
- "Start New Comparison" button
- List of previous comparisons (optional for MVP)

**2. Upload Page**
- Section 1: Upload ITS (drag-and-drop or file picker)
- Section 2: Upload Quotations (multiple file support)
- Clear labeling: "ITS Document" and "Supplier Quotations"
- Upload status indicators
- "Next" button (enabled only after ITS + at least 1 quotation uploaded)

**3. Data Review & Correction Page**
- Tabbed interface: One tab per quotation
- ITS tab shows ITS line items as reference
- Extracted data displayed in editable table/form
- Highlight suspicious/error-prone fields
- Spec validation warnings (red highlight for non-compliant specs)
- "Acknowledge" checkbox for non-compliant specs
- "Confirm & Generate Comparison" button (enabled only after all validations passed)

**4. Comparison Table Page**
- Side-by-side HTML table (ITS | Quotation A | Quotation B | Quotation C)
- Row grouping by item name (optional for MVP)
- Color coding: Red for "NA" and spec mismatches, green for compliant
- Column headers clearly labeled with supplier names
- "Download Comparison" option (export as HTML/PDF - optional for MVP)
- "Start New Comparison" button

### 6.2 Design Specifications

- **Responsive:** Works on desktop (primary focus for MVP)
- **Color Scheme:**
  - Green: Compliant specs
  - Red: Non-compliant specs, "NA", warnings
  - Gray: Neutral/normal data
- **Typography:** Clear hierarchy, readable fonts
- **Forms:** Clear labels, error messages, success feedback
- **Tables:** Sortable columns, sticky headers (for large tables)
- **Validation Messages:** User-friendly, actionable error messages

---

## 7. Data Extraction & Matching Logic

### 7.1 PDF Extraction Strategy

1. Read PDF using `pdfplumber`
2. Extract text from each page
3. Parse structured data by looking for labeled fields:
   - Search for field names like "Item Name", "Specification", "Price", etc.
   - Extract associated values
   - Handle variations in formatting (bold, italics, different spacing)
4. Normalize extracted data (remove extra spaces, standardize units)
5. Return structured line items

### 7.2 Item Matching Algorithm

**Step 1:** Exact name matching
- Compare ITS item name with all quotation item names (case-insensitive)
- If match found → mark as "exact" match

**Step 2:** Fuzzy name matching (if no exact match)
- Use string similarity algorithm (e.g., Levenshtein distance, difflib in Python)
- Match score > 0.8 → Consider as fuzzy match
- Present to user for confirmation

**Step 3:** Manual matching (optional)
- If no match found, allow user to manually select matching quotation item

### 7.3 Specification Validation

1. Extract specs from both ITS and quotation (e.g., "32GB", "32 GB", "32 GB of RAM")
2. Normalize to common format (e.g., "32GB")
3. Compare values:
   - If quotation spec >= ITS spec → Compliant (green)
   - If quotation spec < ITS spec → Non-compliant (red)
4. Flag non-compliant specs for user review

### 7.4 Spec Normalization Rules

- RAM: Extract numeric value + convert to GB (e.g., "16384MB" → "16GB")
- Storage: Extract numeric value + convert to standard unit (GB/TB)
- Processor: Extract model name and core count
- Monitor: Extract size and resolution
- General: Trim whitespace, remove special characters where appropriate

---

## 8. MVP Scope (Phase 1)

**Included:**
- PDF upload (ITS + quotations)
- Data extraction from PDFs
- Item name and spec matching
- Spec validation (compliant/non-compliant flagging)
- User data review and correction interface
- Comparison table generation (HTML)
- Display comparison in browser
- Support for 3+ suppliers

**Excluded (Phase 2/Future):**
- Approval workflow
- User authentication/authorization
- Export to PDF/Excel
- Comparison history/archiving
- LLM-based extraction (enhancement)
- Advanced filtering/sorting
- Performance optimizations for large quotations

---

## 9. Dependencies & Libraries

**Backend (Python):**
```
FastAPI==0.104.1
uvicorn==0.24.0
SQLAlchemy==2.0.23
psycopg2-binary==2.9.9
pydantic==2.5.0
python-multipart==0.0.6
pdfplumber==0.10.3
python-dotenv==1.0.0
alembic==1.12.1
fuzzywuzzy==0.18.0
python-Levenshtein==0.21.1
Jinja2==3.1.2
```

**Frontend (Node.js):**
```
react==18.2.0
react-dom==18.2.0
react-router-dom==6.20.0
axios==1.6.0
tailwindcss==3.3.0 (or CSS framework of choice)
```

---

## 10. Development Setup Instructions

**Backend Setup:**
1. Create project directory: `mkdir quotation-comparison-app && cd quotation-comparison-app`
2. Create virtual environment: `python3 -m venv venv`
3. Activate environment: `source venv/bin/activate`
4. Create `requirements.txt` with dependencies listed above
5. Install dependencies: `pip install -r requirements.txt`
6. Create `.env` file with database connection string: `DATABASE_URL=postgresql://invoice_user:password@localhost/quotation_comparison_db`
7. Run database migrations: `alembic upgrade head`
8. Start FastAPI server: `uvicorn app.main:app --reload`
9. API will be available at: `http://localhost:8000`

**Frontend Setup:**
1. Create React app: `npx create-react-app frontend`
2. Navigate to frontend: `cd frontend`
3. Install dependencies: `npm install axios react-router-dom`
4. Create `.env` file: `REACT_APP_API_URL=http://localhost:8000/api`
5. Start React development server: `npm start`
6. Application will be available at: `http://localhost:3000`

---

## 11. Success Criteria

- ✅ Users can upload ITS and multiple quotations (PDFs)
- ✅ System extracts line item data with >90% accuracy on clearly labeled fields
- ✅ Item matching works for exact and similar names
- ✅ Spec validation correctly identifies non-compliant specs
- ✅ Users can review, correct, and confirm extracted data
- ✅ Comparison table displays correctly with all 6 fields (item name, spec, price, quality, delivery, warranty)
- ✅ Non-compliant specs and missing items are clearly highlighted
- ✅ Application is responsive and user-friendly
- ✅ No approval workflow needed for MVP

---

## 12. Notes for Developer

- Prioritize clear error messages for user guidance
- Ensure all file uploads are validated (PDF only, file size limits)
- Test with various PDF formats and layouts
- Use consistent naming conventions across codebase
- Add comprehensive comments for complex logic (esp. matching and validation)
- Consider performance for large quotations (100+ line items)
- Keep backend and frontend loosely coupled for future enhancements

---

**Document Version:** 1.0  
**Last Updated:** [Current Date]  
**Status:** Ready for Development
