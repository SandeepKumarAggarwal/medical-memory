# Medical Memory — Aggarwal Family

A family medical history app to track medicines, doctor visits, and more.
Includes an AI-powered chat interface to ask questions about family health records.

## Tech Stack
- **Frontend**: React + Vite + TypeScript + Tailwind CSS
- **Backend**: Python FastAPI
- **Database**: Elasticsearch 8 (via Docker)
- **AI Chat**: Claude `claude-opus-4-6` with streaming

## Setup

### 1. Prerequisites
- Docker Desktop
- Python 3.10+
- Node.js 18+
- An Anthropic API key (for the chat feature)

### 2. Start Elasticsearch
```bash
docker compose up -d
```
Wait ~30 seconds for Elasticsearch to be ready.

### 3. Start the Backend
```bash
cd backend
pip install -r requirements.txt

# Set your Anthropic API key (required for AI chat)
cp .env.example .env
# Edit .env and set ANTHROPIC_API_KEY=sk-ant-...

uvicorn main:app --reload --port 8000
```

### 4. Initialize Family Data (first time only)
```bash
curl -X POST http://localhost:8000/api/init
```
This creates the Elasticsearch indices and seeds the 3 family members.

### 5. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Features
- **Dashboard** — Family member cards with current medicine count and last visit date
- **Member Profile** — View all medicines (current/past) and doctor visits with images
- **Add Medicine** — Record medicine name, dosage, frequency, reason, dates, and upload prescription photos
- **Add Visit** — Record doctor name, specialty, diagnosis, notes, and upload prescription/report images
- **AI Chat** — Ask natural language questions like "What medicines is Reyansh on?" and get streaming answers powered by Claude

## Family Members
- Sandeep Kumar Aggarwal (Self, born 1984)
- Rashmi Singh (Wife, born 1985)
- Reyansh Aggarwal (Son, born 2014)

More members can be added via the Elasticsearch API or by extending `es_client.py`.
