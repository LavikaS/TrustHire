# TrustHire — starter project

Employer Accountability & Recruitment Fraud Intelligence Platform.

This starter gives you a runnable first vertical slice:
- React + Vite dashboard
- Express REST API
- MongoDB application tracker
- Python + FastAPI rule-based opportunity checker
- Docker Compose for local development

## Prerequisites
- Docker Desktop (recommended), or Node.js 20+, Python 3.11+, MongoDB
- Git

## 1. Configure environment
Copy `.env.example` to `.env` in the project root. The defaults work with Docker Compose.

For local development outside Docker:
- `backend/.env.example` -> `backend/.env`
- `ai-service/.env.example` -> `ai-service/.env`
- `frontend/.env.example` -> `frontend/.env`

## 2. Run everything with Docker
From this directory:

```bash
docker compose up --build
```

Open:
- Frontend: http://localhost:5173
- Backend health: http://localhost:5000/api/v1/health
- AI service docs: http://localhost:8000/docs

Stop:
```bash
docker compose down
```

Remove local MongoDB data too (destructive):
```bash
docker compose down -v
```

## 3. Run without Docker (optional)
Start MongoDB locally, then use three terminals.

Backend:
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

AI service:
```bash
cd ai-service
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Frontend:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Current API
- `GET /api/v1/health` — backend and database health
- `GET /api/v1/applications` — list applications
- `POST /api/v1/applications` — create application
- `PATCH /api/v1/applications/:id` — update application status/details
- `DELETE /api/v1/applications/:id` — delete application
- `POST /api/v1/verifications/analyze` — send text to the Python rule-based checker

## Important product and safety decisions
- The current checker is a **prototype heuristic**, not a validated fraud classifier.
- It returns risk indicators, not a definitive claim that an employer or offer is fake.
- Never upload real Aadhaar, PAN, bank details, passwords, OTPs, or confidential documents during development.
- Do not publish company-level ghosting statistics until minimum cohort sizes, abuse controls, uncertainty and privacy protections are implemented.
- The application tracker currently has no authentication. Keep it local and do not expose it publicly.
- Before production: add authentication, authorization, rate limits, request validation, secure file handling, audit logs, retention/deletion controls, tests, and a privacy policy.

## Next milestone
1. Add authentication and per-user data isolation.
2. Add structured evidence and document parsing to the verifier.
3. Build the aggregation pipeline only after there is enough consented, quality-controlled data.
