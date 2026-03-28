# HireIQ — AI Resume Screener

An AI-powered tool that screens resumes against job descriptions, scores candidate fit, and surfaces strengths, gaps, and a recruiter recommendation — in seconds.

**Live demo:** [hireiq.vercel.app](https://hireiq.vercel.app) &nbsp;|&nbsp; **Backend:** Render

---

## What it does

Paste a job description and a candidate's resume. HireIQ:

1. Extracts the key required skills from the JD
2. Scores the resume against each skill (present / absent + evidence)
3. Returns an overall match score (0–100), a verdict, strengths, gaps, and a recruiter recommendation
4. All answers are grounded in the actual resume text — no hallucinated claims

Built to mirror the kind of AI tooling that transforms HR workflows: fast, production-grade, and independently shipped end-to-end.

---

## Architecture

```
┌─────────────────────────────────┐
│  React + TypeScript (Vite)      │  ← frontend on Vercel
│  - Two-panel input form         │
│  - ScoreRing SVG component      │
│  - SkillGrid breakdown          │
│  - ResultPanel with verdict     │
└──────────────┬──────────────────┘
               │ POST /api/screen (JSON)
               ▼
┌─────────────────────────────────┐
│  FastAPI (Python)               │  ← backend on Render
│  - /api/screen      (text)      │
│  - /api/screen/upload (PDF)     │
│  - /health                      │
└──────────────┬──────────────────┘
               │
               ▼
┌─────────────────────────────────┐
│  LangChain Pipeline             │
│  ChatPromptTemplate             │
│  → ChatGroq (Llama 3.3 70B)     │
│  → JsonOutputParser             │
└─────────────────────────────────┘
```

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Backend | FastAPI, Python 3.11 |
| LLM Orchestration | LangChain, ChatGroq |
| Model | Llama 3.3 70B (via Groq free tier) |
| PDF parsing | pypdf |
| Containerisation | Docker, docker-compose |
| CI | GitHub Actions (lint + typecheck + build) |
| Deploy | Vercel (frontend) · Render (backend) |

---

## Local setup

### Prerequisites
- Python 3.11+
- Node 20+
- A free [Groq API key](https://console.groq.com)

### 1. Backend

```bash
cd backend
cp .env.example .env        # add GROQ_API_KEY
pip install -r requirements.txt
uvicorn main:app --reload
# → http://localhost:8000
# → http://localhost:8000/docs  (Swagger UI)
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env        # leave VITE_API_URL blank for local dev
npm install
npm run dev
# → http://localhost:5173
```

### Or: one command with Docker

```bash
cp backend/.env.example backend/.env   # add GROQ_API_KEY
GROQ_API_KEY=your_key docker compose up
```

---

## Deployment

### Backend → Render

1. Push repo to GitHub
2. New Web Service on [render.com](https://render.com) → connect repo
3. Render auto-detects `render.yaml`
4. Set `GROQ_API_KEY` in Environment → Deploy

### Frontend → Vercel

1. Import repo on [vercel.com](https://vercel.com)
2. Set root directory to `frontend`
3. Add env var: `VITE_API_URL=https://your-backend.onrender.com`
4. Deploy

---

## API reference

### `POST /api/screen`
Screen a resume provided as plain text.

**Request body:**
```json
{
  "jd": "Full job description text...",
  "resume": "Candidate resume text..."
}
```

**Response:**
```json
{
  "overall_score": 78,
  "verdict": "Strong Match",
  "summary": "...",
  "strengths": ["..."],
  "gaps": ["..."],
  "recommendation": "...",
  "skill_breakdown": [
    { "skill": "Python", "present": true, "notes": "..." }
  ]
}
```

### `POST /api/screen/upload`
Screen a resume uploaded as a PDF or `.txt` file.

**Form data:** `jd` (string) + `resume_file` (file)

### `GET /health`
Returns `{ "status": "ok", "model": "llama-3.3-70b-versatile" }`

---

## Project structure

```
hireiq/
├── backend/
│   ├── main.py              # FastAPI app — routes, LangChain pipeline, PDF parsing
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.tsx          # Main layout, input form, state management
│   │   ├── hooks/
│   │   │   └── useScreener.ts   # API call hook, loading/error state
│   │   ├── components/
│   │   │   ├── ResultPanel.tsx  # Full result display
│   │   │   ├── ScoreRing.tsx    # Animated SVG score ring
│   │   │   └── SkillGrid.tsx    # Skill-by-skill breakdown grid
│   │   ├── types.ts         # Shared TypeScript interfaces
│   │   └── index.css        # Global styles, design tokens
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── vercel.json
├── .github/
│   └── workflows/ci.yml     # Lint + typecheck + build on every push
├── docker-compose.yml
├── render.yaml
└── .gitignore
```

---

## Potential extensions

- [ ] PDF upload support in the UI (drag-and-drop)
- [ ] Side-by-side comparison of multiple candidates
- [ ] Batch screening via CSV upload
- [ ] Shareable report links (persist results to PostgreSQL)
- [ ] Streaming LLM responses for faster perceived performance

---

## License

MIT
