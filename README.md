# EduEcho AI
**Tagline:** Turning Visual Lessons into Accessible Knowledge.  
**Product Type:** AI-powered educational accessibility platform for blind and low-vision students.

## Overview
EduEcho AI transforms classroom diagrams, mathematical equations, charts, and lecture documents into structured, easy-to-understand explanations and spoken audio lessons. Built with WCAG 2.2 Level AA accessibility principles at its core (screen reader ARIA landmarks, full keyboard navigation, high-contrast mode, adjustable font sizes, and Web Speech API + backend TTS controls).

## Architecture
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, Web Speech API (TTS & Speech-to-Text)
- **Backend:** Python 3.11+, FastAPI, SQLAlchemy (SQLite default / PostgreSQL ready via `DATABASE_URL`), JWT Auth, Gemini / OpenAI Multimodal Vision + Intelligent Offline Demo Fallback
- **Admin Portal:** Separate Admin Dashboard (`/admin`) with user management, usage statistics, AI monitoring, and feedback management.

## Quick Start (Local Development)

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### Step 1: Start the Backend (FastAPI)
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Optional: Add GEMINI_API_KEY in .env for live multimodal vision AI (works out-of-the-box with built-in educational AI engine if omitted)
uvicorn app.main:app --reload --port 8000
```
The API will be live at `http://localhost:8000` (Swagger docs at `http://localhost:8000/docs`).

### Step 2: Start the Frontend (React + Vite)
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### Demo Accounts (Pre-seeded on first run)
- **Student Account:** `student@eduecho.ai` / `Student123!`
- **Admin Account:** `admin@eduecho.ai` / `Admin123!`
