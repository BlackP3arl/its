#!/bin/bash

set -e

echo "================================"
echo "Quotation Comparison App Setup"
echo "================================"
echo ""

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed"
    exit 1
fi
echo "✓ Python 3 found: $(python3 --version)"

# Check Node
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed"
    exit 1
fi
echo "✓ Node.js found: $(node --version)"

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
    echo "⚠ PostgreSQL client not found (you may still be able to create DB)"
else
    echo "✓ PostgreSQL found: $(psql --version)"
fi

echo ""
echo "Setting up Backend..."
echo "---"

cd backend

# Create virtual environment
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install dependencies
echo "Installing Python dependencies..."
pip install -q -r requirements.txt

echo "✓ Backend setup complete"
echo ""
echo "Setting up Frontend..."
echo "---"

cd ../frontend

# Install dependencies
echo "Installing Node dependencies..."
npm install -q

echo "✓ Frontend setup complete"
echo ""
echo "================================"
echo "Setup Complete! 🎉"
echo "================================"
echo ""
echo "Next steps:"
echo "1. Create PostgreSQL database:"
echo "   createdb quotation_comparison_db"
echo ""
echo "2. Start Backend (Terminal 1):"
echo "   cd backend"
echo "   source venv/bin/activate"
echo "   uvicorn app.main:app --reload"
echo ""
echo "3. Start Frontend (Terminal 2):"
echo "   cd frontend"
echo "   npm start"
echo ""
echo "4. Open browser: http://localhost:3000"
echo ""
echo "For detailed setup help, see SETUP.md"
