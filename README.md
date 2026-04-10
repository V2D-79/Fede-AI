# FEDE — Fake Evidence Detection Engine

FEDE is a comprehensive, full-stack platform designed to combat the spread of misinformation. It combines multiple AI models (Qwen 2.5, Gemini Vision, OpenAI) with real-time web scraping to analyze news claims and detect deepfake images.

## Features
- **Real-Time Analysis**: Paste an article or claim, and get an instant verdict (Real, Fake, Uncertain).
- **Deepfake Detection**: Upload an image to detect AI generation or manipulation.
- **Multiple AI Models**: Local Qwen 2.5 0.5B for fast inference, with Gemini and ChatGPT as fallbacks.
- **PDF Reports**: Downloadable, beautifully formatted analysis reports.
- **Community Reporting**: Flag suspicious news directly on the platform.
- **Dark/Light Themes**: Premium UI with glassmorphism and modern animations.

## Tech Stack
- **Frontend**: React + Vite + Framer Motion + Recharts + jsPDF
- **Backend**: Python + FastAPI + BeautifulSoup + ReportLab
- **Database + Auth**: Supabase (PostgreSQL)
- **AI Integration**: Qwen 2.5 0.5B (local), Google Gemini API, OpenAI API
- **News APIs**: NewsAPI, GNews, Google News RSS

## Getting Started

### Prerequisites
- Node.js (v18+)
- Python (3.10+)
- Supabase account & project
- API Keys for NewsAPI, GNews, OpenAI, Gemini

### 1. Database Setup
Create tables in Supabase for `analyses`, `reported_news`, `deepfake_analyses`, `sources`, and `chat_messages`. Configure Supabase Authentication for email/password.

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
# Update .env file with your API keys
python run.py
```
The FastAPI backend will start at `http://localhost:8000/docs`

### 3. Frontend Setup
```bash
cd frontend
npm install
# Ensure .env contains VITE_API_URL and VITE_SUPABASE_* 
npm run dev
```
The React frontend will start at `http://localhost:5173`

## Running with Docker
A `docker-compose.yml` is provided for containerized deployment.
```bash
docker-compose up --build
```
This will start both the frontend and backend services.
