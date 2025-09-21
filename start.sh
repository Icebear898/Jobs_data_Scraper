#!/bin/bash

# LinkedIn Data Scraper Pro - Startup Script

echo "🚀 Starting LinkedIn Data Scraper Pro..."

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.8+ and try again."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ and try again."
    exit 1
fi

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "📦 Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "🔧 Activating virtual environment..."
source venv/bin/activate

# Install Python dependencies
echo "📥 Installing Python dependencies..."
pip install -r requirements.txt

# Install Node.js dependencies
echo "📥 Installing Node.js dependencies..."
npm install

# Create data directory
mkdir -p backend/data

# Create .env files if they don't exist
if [ ! -f ".env" ]; then
    echo "⚙️ Creating frontend .env file..."
    echo "REACT_APP_API_URL=http://localhost:8000" > .env
fi

if [ ! -f "backend/.env" ]; then
    echo "⚙️ Creating backend .env file..."
    cp .env.example backend/.env
fi

echo "✅ Setup complete!"
echo ""
echo "🎯 To start the application:"
echo "1. Backend: cd backend && python main.py"
echo "2. Frontend: npm start"
echo ""
echo "🌐 Access the application at: http://localhost:3000"
echo "📚 API Documentation: http://localhost:8000/docs"
