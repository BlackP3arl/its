# Quick Start Setup Guide

Follow these steps to get the Quotation Comparison Application running locally.

## Prerequisites Check

Make sure you have installed:
- Python 3.11+ (`python --version`)
- Node.js 16+ (`node --version`)
- PostgreSQL 12+ (`psql --version`)

## Step 1: Database Setup

### Create PostgreSQL Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE quotation_comparison_db;

# (Optional) Create a dedicated user
CREATE USER invoice_user WITH PASSWORD 'your_password';
ALTER ROLE invoice_user SET client_encoding TO 'utf8';
ALTER ROLE invoice_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE invoice_user SET default_transaction_deferrable TO on;
ALTER ROLE invoice_user SET default_transaction_deferrable TO on;
GRANT ALL PRIVILEGES ON DATABASE quotation_comparison_db TO invoice_user;

# Exit psql
\q
```

Or use a one-liner (default postgres user):
```bash
createdb quotation_comparison_db
```

## Step 2: Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate
# On Windows: venv\Scripts\activate

# Install Python dependencies
pip install -r requirements.txt

# Update .env file
# Edit backend/.env and set your DATABASE_URL
# Example: DATABASE_URL=postgresql://postgres:password@localhost/quotation_comparison_db
```

## Step 3: Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install Node dependencies
npm install

# Verify .env file has correct API_URL
# backend should be running on http://localhost:8000/api
```

## Step 4: Start the Application

### Terminal 1: Start Backend API

```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --reload
```

Output should show:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
```

### Terminal 2: Start Frontend Dev Server

```bash
cd frontend
npm start
```

Output should show:
```
Compiled successfully!
You can now view quotation-comparison-frontend in the browser.
  Local:            http://localhost:3000
```

## Step 5: Verify Installation

1. **Check Backend API**: Open browser to `http://localhost:8000`
   - Should see: `{"message": "Quotation Comparison API", "version": "1.0.0"}`

2. **Check API Documentation**: Open `http://localhost:8000/docs`
   - Should see Swagger UI with all endpoints

3. **Check Frontend**: Open browser to `http://localhost:3000`
   - Should see "Quotation Comparison Tool" dashboard

4. **Test Health Check**:
   ```bash
   curl http://localhost:8000/health
   ```
   - Should return: `{"status":"healthy"}`

## First Time Usage

1. Go to `http://localhost:3000`
2. Click "Start New Comparison"
3. Upload a PDF (ITS document)
4. Upload at least one quotation PDF
5. Click "Next: Extract Data"
6. Review extracted data (edit if needed)
7. Click "Confirm & Generate Comparison"
8. View the side-by-side comparison table

## Using Sample Data

To test with sample PDFs, you can create simple PDF files or use existing quotation documents:

### Create Simple Test PDF

The application can extract from PDFs with:
- Labeled fields (e.g., "Item Name:", "Specification:")
- Table format (with headers and data rows)
- Free-form text with extractable patterns

## Troubleshooting

### 1. Database Connection Error

**Error**: `psycopg2.OperationalError: could not connect to server`

**Solution**:
- Verify PostgreSQL is running: `pg_isready`
- Check DATABASE_URL in `backend/.env`
- Make sure database exists: `psql -l | grep quotation_comparison_db`

### 2. Port Already in Use

**Error**: `OSError: [Errno 48] Address already in use`

**Solution for Backend**:
```bash
uvicorn app.main:app --port 8001 --reload
# Then update frontend .env: REACT_APP_API_URL=http://localhost:8001/api
```

**Solution for Frontend**:
```bash
PORT=3001 npm start
```

### 3. Module Not Found Errors

**Error**: `ModuleNotFoundError: No module named 'pdfplumber'`

**Solution**:
```bash
cd backend
source venv/bin/activate  # Make sure venv is activated
pip install -r requirements.txt
```

### 4. npm install issues

**Error**: `ERR! code ERESOLVE`

**Solution**:
```bash
cd frontend
npm install --legacy-peer-deps
```

### 5. React App Not Starting

**Error**: Port 3000 already in use

**Solution**:
```bash
kill -9 $(lsof -t -i :3000)  # macOS/Linux
# OR
PORT=3001 npm start
```

### 6. CORS Errors in Browser Console

**Error**: `Access to XMLHttpRequest blocked by CORS`

**Solution**:
- Ensure backend is running at `http://localhost:8000`
- Check `REACT_APP_API_URL` in `frontend/.env`
- Clear browser cache and reload

## Development Commands

### Backend

```bash
# Run tests (if available)
pytest

# Format code
black app/

# Run linting
pylint app/
```

### Frontend

```bash
# Build for production
npm run build

# Run tests
npm test

# Format code
npx prettier --write src/
```

## File Upload Limits

- Default: No size limit set (configure in production)
- Supported formats: PDF only
- Uploaded files stored in: `backend/uploads/`

## Next Steps

1. Read the main README.md for feature details
2. Review QUOTATION_COMPARISON_APP_PRD.md for full requirements
3. Explore the API documentation at `http://localhost:8000/docs`
4. Test with your own ITS and quotation documents

## Support

For issues:
1. Check the Troubleshooting section above
2. Review error messages in server logs
3. Ensure all prerequisites are installed
4. Check that all services are running on correct ports

---

**Backend running?** `http://localhost:8000`
**Frontend running?** `http://localhost:3000`
**API Docs?** `http://localhost:8000/docs`
