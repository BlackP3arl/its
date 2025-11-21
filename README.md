# Quotation Comparison Application

A full-stack web application that allows users to upload an Item Technical Specification (ITS) document and multiple supplier quotations (PDF format), extracts line item data, and generates a side-by-side comparison.

## Features

- **PDF Upload**: Upload ITS and supplier quotation documents
- **Data Extraction**: Automatically extract line items from PDFs
- **Item Matching**: Match quotation items to ITS items using exact and fuzzy matching
- **Spec Validation**: Validate specifications against ITS requirements
- **User Review**: Edit and correct extracted data before generating comparison
- **Comparison Table**: Generate side-by-side HTML comparison with color-coded results
- **Multi-Supplier Support**: Compare quotations from multiple suppliers

## Tech Stack

**Backend**:
- FastAPI (Python web framework)
- SQLAlchemy ORM
- PostgreSQL database
- pdfplumber for PDF extraction

**Frontend**:
- React 18
- React Router
- Axios for API calls
- CSS for styling

## Project Structure

```
quotation-comparison-app/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app entry point
│   │   ├── config.py            # Configuration
│   │   ├── database.py          # Database setup
│   │   ├── models/              # SQLAlchemy models
│   │   ├── schemas/             # Pydantic schemas
│   │   ├── routes/              # API endpoints
│   │   ├── services/            # Business logic
│   │   └── utils/               # Utility functions
│   ├── requirements.txt
│   ├── .env
│   └── alembic/                 # Database migrations
├── frontend/
│   ├── src/
│   │   ├── components/          # React components
│   │   ├── pages/               # Page components
│   │   ├── services/            # API service layer
│   │   ├── styles/              # CSS files
│   │   ├── App.jsx
│   │   └── index.js
│   ├── package.json
│   ├── public/
│   └── .env
└── README.md
```

## Prerequisites

- Python 3.11+
- Node.js 16+
- PostgreSQL 12+

## Backend Setup

### 1. Create Virtual Environment

```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Setup Database

Create PostgreSQL database:

```bash
createdb quotation_comparison_db
```

Update `.env` file with your database connection:

```
DATABASE_URL=postgresql://username:password@localhost/quotation_comparison_db
ENVIRONMENT=development
```

### 4. Run Migrations (Optional - if Alembic is configured)

```bash
alembic upgrade head
```

Note: The application uses automatic table creation via SQLAlchemy metadata, so migrations are optional for MVP.

### 5. Start FastAPI Server

```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`

API Documentation: `http://localhost:8000/docs`

## Frontend Setup

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure API URL

Update `frontend/.env`:

```
REACT_APP_API_URL=http://localhost:8000/api
```

### 3. Start Development Server

```bash
npm start
```

The application will be available at `http://localhost:3000`

## Usage Workflow

1. **Dashboard**: Click "Start New Comparison"
2. **Upload**:
   - Upload ITS document (PDF)
   - Upload quotation documents (PDFs) from one or more suppliers
3. **Extract & Review**:
   - System automatically extracts line items
   - Review extracted data in tabbed interface
   - Edit/correct any extraction errors
4. **Confirm**:
   - Confirm all data is correct
   - System generates comparison
5. **View Comparison**:
   - View side-by-side comparison table
   - Green cells: Specification meets/exceeds requirement
   - Red cells: Specification below requirement
   - Red "NA": Item not found in supplier quotation

## API Endpoints

### Upload
- `POST /api/upload/its` - Upload ITS document
- `POST /api/upload/quotation` - Upload quotation
- `GET /api/upload/status` - Get upload status

### Extraction
- `POST /api/extract/its` - Extract from ITS
- `POST /api/extract/quotation` - Extract from quotation
- `POST /api/extract/all` - Extract from all documents

### Matching
- `POST /api/match/items` - Match items between ITS and quotations

### Review
- `GET /api/review/{session_id}` - Get review data
- `PUT /api/review/{session_id}/its/{item_id}` - Update ITS item
- `PUT /api/review/{session_id}/quotation/{item_id}` - Update quotation item
- `POST /api/review/{session_id}/confirm` - Confirm data

### Comparison
- `POST /api/comparison/generate` - Generate new comparison
- `GET /api/comparison/{session_id}` - Get comparison data
- `GET /api/comparison/{session_id}/html` - Get comparison HTML
- `PUT /api/comparison/{session_id}/confirm` - Confirm comparison

## Key Features in Detail

### PDF Extraction

The application uses `pdfplumber` to extract text from PDFs. It:
- Attempts to extract tables first
- Falls back to text parsing if no tables found
- Looks for labeled fields (Item Name, Specification, Price, etc.)
- Normalizes extracted data (e.g., "32 GB RAM" → "32GB")

### Item Matching

Two-step matching process:
1. **Exact Matching**: Case-insensitive name comparison
2. **Fuzzy Matching**: Token-set ratio scoring (threshold: 0.8)

### Specification Validation

- Compares ITS specs with quotation specs
- Normalizes values (RAM, Storage, etc.)
- Marks non-compliant items for user review
- Allows user to acknowledge lower specifications

## Data Extraction & Normalization

The application normalizes specifications for accurate comparison:
- **RAM**: Converts to GB (e.g., "16384MB" → "16GB")
- **Storage**: Converts to standard units
- **General**: Removes extra whitespace, standardizes abbreviations

## Database Schema

**7 Main Tables**:
1. `its_document` - ITS documents
2. `its_line_items` - Line items from ITS
3. `quotation_document` - Supplier quotations
4. `quotation_line_items` - Line items from quotations
5. `item_matches` - Matches between ITS and quotation items
6. `spec_validation` - Specification validation results
7. `comparison_session` - Comparison sessions

## Troubleshooting

### Database Connection Error
- Ensure PostgreSQL is running
- Check DATABASE_URL in `.env`
- Verify database exists: `psql -l | grep quotation_comparison_db`

### PDF Extraction Not Working
- Ensure PDF is not corrupted
- Check that PDF contains readable text (not scanned images)
- Check server logs for extraction errors

### CORS Issues
- CORS is enabled for all origins in development
- Ensure frontend API_URL matches backend URL

### Port Already in Use
- Backend: Change uvicorn port: `uvicorn app.main:app --port 8001`
- Frontend: Set PORT environment variable: `PORT=3001 npm start`

## Development Notes

- The application uses automatic table creation on startup
- Uploaded files are stored in `backend/uploads/` directory
- Comparison sessions store all extracted data for audit trail
- User can edit extracted data before final comparison

## Future Enhancements (Phase 2)

- User authentication & authorization
- Approval workflow
- PDF/Excel export
- Comparison history & archiving
- LLM-based extraction enhancement
- Advanced filtering & sorting
- Performance optimization for large quotations
- Batch processing

## Support & Contribution

For issues or feature requests, refer to the PRD documentation at `QUOTATION_COMPARISON_APP_PRD.md`

## License

Proprietary - Internal Use Only
