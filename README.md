# ITS Document Manager

A web application for creating and managing Item Technical Specification (ITS) documents for Maldives Transport and Contracting Company Plc.

## Features

- ✅ Create new ITS documents with auto-generated document numbers (format: ITS/YYYY/NNNN)
- ✅ Edit existing documents
- ✅ View documents in a read-only format
- ✅ List all documents in a dashboard
- ✅ Export documents to PDF matching the official format
- ✅ Delete documents
- ✅ PostgreSQL database storage
- ✅ Dynamic item specifications (multiple items, multiple specifications per item)

## Tech Stack

### Backend
- **FastAPI** - Python web framework
- **PostgreSQL** - Database
- **SQLAlchemy** - ORM
- **ReportLab** - PDF generation

### Frontend
- **React** - UI framework
- **Vite** - Build tool
- **React Router** - Routing
- **Axios** - HTTP client

## Prerequisites

- Python 3.8+
- Node.js 16+
- PostgreSQL 12+

## Setup Instructions

### 1. Database Setup

Create a PostgreSQL database:

```bash
createdb its_db
```

Or using psql:

```sql
CREATE DATABASE its_db;
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
# venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file (optional, defaults are set)
# Edit .env and update DATABASE_URL if needed:
# DATABASE_URL=postgresql://postgres:postgres@localhost:5432/its_db

# Start the server
uvicorn app.main:app --reload
```

The backend will be available at `http://localhost:8000`
API documentation: `http://localhost:8000/docs`

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Usage

1. Open `http://localhost:5173` in your browser
2. Click "Create New Document" to create a new ITS document
3. Fill in all required fields:
   - Document Information (EPRF Number, Requested For)
   - Contact Information
   - Item Specifications (add multiple items and specifications)
   - Additional Information
4. Click "Save Document" to save
5. From the dashboard, you can:
   - Click on any row to view the document
   - Edit documents
   - Download PDF
   - Delete documents

## Document Structure

Each ITS document contains:
- **Document Number**: Auto-generated (e.g., ITS/2024/0001)
- **EPRF Number**: User-provided
- **Requested For**: Person/Department name
- **Contact Information**: Name, email, extension, mobile
- **Items**: One or more items, each with:
  - Item number
  - Quantity
  - Multiple specifications (Feature/Specification pairs)
- **Additional Information**: Preferred brands note and additional notes

## API Endpoints

- `GET /api/documents` - List all documents
- `GET /api/documents/{id}` - Get a specific document
- `POST /api/documents` - Create a new document
- `PUT /api/documents/{id}` - Update a document
- `DELETE /api/documents/{id}` - Delete a document
- `GET /api/documents/{id}/pdf` - Download PDF

## Project Structure

```
ite/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── services/
│   │       ├── document_number.py
│   │       └── pdf_generator.py
│   ├── requirements.txt
│   └── .env.example (optional)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── DocumentForm.jsx
│   │   │   └── DocumentForm.css
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── CreateDocument.jsx
│   │   │   ├── EditDocument.jsx
│   │   │   └── ViewDocument.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Troubleshooting

### Backend not starting?
- Check if PostgreSQL is running: `pg_isready`
- Verify database exists: `psql -U postgres -l | grep its_db`
- Check database credentials in `backend/app/config.py`

### Frontend can't connect to backend?
- Ensure backend is running on port 8000
- Check CORS settings in `backend/app/main.py`
- Verify API URL in `frontend/src/services/api.js`

### PDF generation issues?
- Ensure all required fields are filled
- Check ReportLab installation: `pip list | grep reportlab`


