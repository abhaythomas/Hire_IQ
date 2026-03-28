from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
import os
import io
from dotenv import load_dotenv

load_dotenv()

# ── App ─────────────────────────────────────────────────────────────
app = FastAPI(title="HireIQ API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Schemas ──────────────────────────────────────────────────────────
class ScreenRequest(BaseModel):
    jd: str
    resume: str

class SkillMatch(BaseModel):
    skill: str
    present: bool
    notes: str

class ScreenResult(BaseModel):
    overall_score: int          # 0–100
    verdict: str                # "Strong Match" | "Possible Match" | "Not a Match"
    summary: str
    strengths: list[str]
    gaps: list[str]
    recommendation: str
    skill_breakdown: list[SkillMatch]

# ── LLM ─────────────────────────────────────────────────────────────
def get_llm() -> ChatGroq:
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise RuntimeError("GROQ_API_KEY not set in environment.")
    return ChatGroq(
        model="llama-3.3-70b-versatile",
        api_key=api_key,
        temperature=0.1,
    )

SCREEN_PROMPT = """\
You are an expert technical recruiter and HR analyst. \
Analyse the resume against the job description and produce a detailed, \
objective screening report.

## Job Description
{jd}

## Resume
{resume}

Return ONLY valid JSON — no markdown fences, no preamble — in this exact schema:
{{
  "overall_score": <integer 0-100>,
  "verdict": "<one of: Strong Match | Possible Match | Not a Match>",
  "summary": "<2-3 sentence executive summary of fit>",
  "strengths": ["<specific strength with evidence>", ...],
  "gaps": ["<specific gap with context>", ...],
  "recommendation": "<2-3 sentence actionable recommendation for the recruiter>",
  "skill_breakdown": [
    {{
      "skill": "<skill name from JD>",
      "present": <true | false>,
      "notes": "<brief evidence from resume, or reason for absence>"
    }}
  ]
}}

Rules:
- overall_score must reflect genuine fit — do not inflate.
- Extract 6-10 key required skills from the JD for skill_breakdown.
- strengths and gaps must each have 3-5 items.
- Be specific and cite evidence from the resume text.
"""

# ── Helpers ──────────────────────────────────────────────────────────
def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract plain text from a PDF using pypdf."""
    try:
        import pypdf
        reader = pypdf.PdfReader(io.BytesIO(file_bytes))
        return "\n".join(page.extract_text() or "" for page in reader.pages)
    except ImportError:
        raise HTTPException(
            status_code=500,
            detail="pypdf not installed. Run: pip install pypdf",
        )

async def run_screen(jd: str, resume: str) -> dict:
    """Core screening logic — called by both endpoints."""
    if not jd.strip() or not resume.strip():
        raise HTTPException(400, "Both job description and resume are required.")

    llm = get_llm()
    prompt = ChatPromptTemplate.from_template(SCREEN_PROMPT)
    parser = JsonOutputParser()
    chain = prompt | llm | parser

    try:
        result: dict = await chain.ainvoke({"jd": jd, "resume": resume})
        return result
    except Exception as exc:
        raise HTTPException(500, f"LLM analysis failed: {exc}")

# ── Routes ────────────────────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "ok", "model": "llama-3.3-70b-versatile"}


@app.post("/api/screen", response_model=ScreenResult)
async def screen_text(req: ScreenRequest):
    """Screen resume provided as plain text."""
    return await run_screen(req.jd, req.resume)


@app.post("/api/screen/upload", response_model=ScreenResult)
async def screen_upload(
    jd: str = Form(...),
    resume_file: UploadFile = File(...),
):
    """Screen resume uploaded as a PDF or plain-text file."""
    raw = await resume_file.read()

    if resume_file.content_type == "application/pdf" or resume_file.filename.endswith(".pdf"):
        resume_text = extract_text_from_pdf(raw)
    else:
        resume_text = raw.decode("utf-8", errors="ignore")

    return await run_screen(jd, resume_text)
