# Quotation Comparison App - Quick Start

## In 5 Minutes

### 1. Create Database (1 min)
```bash
createdb quotation_comparison_db
```

### 2. Start Backend (1 min)
```bash
cd backend
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
✓ API at: http://localhost:8000
✓ Docs at: http://localhost:8000/docs

### 3. Start Frontend (1 min)
```bash
cd frontend
npm install
npm start
```
✓ App at: http://localhost:3000

### 4. Test It (2 min)
- Go to http://localhost:3000
- Upload any PDF as ITS
- Upload any PDF as Quotation
- Click Next and explore!

## What You Can Do

- **Upload**: Drag & drop PDF files
- **Extract**: System reads PDFs automatically
- **Review**: Edit extracted data if needed
- **Compare**: See side-by-side comparison table

## Common Issues

| Problem | Solution |
|---------|----------|
| "Cannot connect to DB" | Run `createdb quotation_comparison_db` |
| "Port 8000 in use" | `uvicorn app.main:app --port 8001` |
| "Port 3000 in use" | `PORT=3001 npm start` |
| "Module not found" | Activate venv: `source venv/bin/activate` |
| "No module named pdfplumber" | `pip install pdfplumber` |

## File Locations

```
backend/
  - app/main.py              ← FastAPI app
  - models/                  ← Database tables
  - routes/                  ← API endpoints
  - services/                ← Business logic

frontend/
  - src/pages/               ← Pages (Dashboard, Upload, etc.)
  - src/services/api.js      ← API calls
  - src/styles/App.css       ← Styling
```

## Key Files to Explore

1. **README.md** - Full documentation
2. **SETUP.md** - Detailed setup guide
3. **IMPLEMENTATION_SUMMARY.md** - What was built
4. **QUOTATION_COMPARISON_APP_PRD.md** - Requirements

## API Quick Reference

| Action | Method | Endpoint |
|--------|--------|----------|
| Upload ITS | POST | /api/upload/its |
| Upload Quotation | POST | /api/upload/quotation |
| Extract from ITS | POST | /api/extract/its |
| Extract from Quotation | POST | /api/extract/quotation |
| Match Items | POST | /api/match/items |
| Create Comparison | POST | /api/comparison/generate |
| View Comparison | GET | /api/comparison/{id} |

## Database Tables

```
its_document              (ITS files)
  └─ its_line_items      (Items extracted from ITS)

quotation_document       (Supplier quotations)
  └─ quotation_line_items (Items from quotations)

item_matches            (Matched items)
spec_validation         (Compliance checks)
comparison_session      (Comparison sessions)
```

## Workflow

```
1. Upload ITS + Quotations
   ↓
2. Extract Data from PDFs
   ↓
3. Create Comparison Session
   ↓
4. Review & Edit Extracted Data
   ↓
5. Generate Comparison Table
   ↓
6. View Color-Coded Results
```

## Colors in Comparison Table

- 🟢 **Green**: Meets/Exceeds requirement
- 🔴 **Red**: Below requirement
- 🔴 **Light Red**: Item not found (NA)

## Next Steps

1. **Try the app** with sample PDFs
2. **Read README.md** for detailed features
3. **Explore API docs** at http://localhost:8000/docs
4. **Check database** using your SQL client:
   ```bash
   psql quotation_comparison_db
   \dt  # See all tables
   ```

## Commands Cheat Sheet

```bash
# Start everything
cd backend && source venv/bin/activate && uvicorn app.main:app --reload &
cd frontend && npm start

# Stop services
kill %1  # Backend
kill %2  # Frontend

# View API docs
open http://localhost:8000/docs

# Check database
psql quotation_comparison_db

# Clear uploads
rm -rf backend/uploads/*

# Fresh start
pip install --force-reinstall -r requirements.txt
npm install
createdb quotation_comparison_db  # Create DB fresh if needed
```

## Troubleshooting

### "PDF extraction not working"
- Make sure PDF has readable text (not scanned image)
- Check backend logs for specific error

### "Can't find uploaded files"
- Files are stored in `backend/uploads/`
- Check directory exists and has write permission

### "Frontend can't reach backend"
- Ensure backend is running on http://localhost:8000
- Check REACT_APP_API_URL in frontend/.env
- Check browser console for CORS errors

### "Database migration needed"
- The app auto-creates tables on startup
- No manual migrations needed for MVP

## Performance Tips

- Large PDFs may take longer to extract
- System works best with clearly formatted PDFs
- Tables extract faster than free-form text

## Testing Notes

- Test with various PDF formats
- Try with 2-3 quotations
- Test with different item names
- Check color-coding in comparison

## Getting Help

1. Check **SETUP.md** for detailed guide
2. Review **README.md** for features
3. Look at **API docs** at /docs
4. Check server logs for errors

---

**Ready to go!** 🚀

Start with: `createdb quotation_comparison_db`
