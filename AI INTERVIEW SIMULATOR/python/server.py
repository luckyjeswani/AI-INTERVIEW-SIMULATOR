"""AIML Playground backend.

A FastAPI server that powers a small collection of beginner-friendly
AI/ML demos (interview simulator, sentiment, summarizer, spam, chatbot,
number guessing). All LLM calls go through the Anthropic SDK using the
ANTHROPIC_API_KEY environment variable. Sessions are kept in memory so
the service has no external database dependency.
"""

from __future__ import annotations

import asyncio
import json
import logging
import os
import re
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from dotenv import load_dotenv
from fastapi import APIRouter, Depends, FastAPI, HTTPException
from pydantic import BaseModel, EmailStr, Field
from starlette.middleware.cors import CORSMiddleware

from auth import (
    create_token,
    get_current_user,
    hash_password,
    verify_password,
)
from db import create_user, get_user_by_email, init_db, public_user

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")
init_db()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("aiml-playground")

ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY")
ANTHROPIC_MODEL = os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-4-5-20250929")

# Lazily build the Anthropic client so the app can import even when the
# key is missing — the route handlers will return a clear error instead.
_anthropic_client = None


def get_anthropic_client():
    global _anthropic_client
    if _anthropic_client is not None:
        return _anthropic_client
    if not ANTHROPIC_API_KEY:
        raise HTTPException(
            status_code=503,
            detail=(
                "ANTHROPIC_API_KEY is not configured on the server. "
                "Add it to the environment to enable AI features."
            ),
        )
    try:
        from anthropic import Anthropic
    except ImportError as exc:  # pragma: no cover
        raise HTTPException(
            status_code=503,
            detail=f"anthropic package not installed: {exc}",
        ) from exc
    _anthropic_client = Anthropic(api_key=ANTHROPIC_API_KEY)
    return _anthropic_client


# ------------------ In-memory session stores ------------------

interview_sessions: Dict[str, Dict[str, Any]] = {}
chat_sessions: Dict[str, List[Dict[str, str]]] = {}
chat_logs: List[Dict[str, Any]] = []


# ------------------ Helpers ------------------

def extract_json(text: str):
    """Best-effort extraction of a JSON object from an LLM response."""
    if not text:
        return None
    try:
        return json.loads(text)
    except Exception:
        pass
    match = re.search(r"```(?:json)?\s*(\{.*?\}|\[.*?\])\s*```", text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group(1))
        except Exception:
            pass
    match = re.search(r"(\{.*\}|\[.*\])", text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group(1))
        except Exception:
            return None
    return None


async def llm_complete(
    system: str,
    messages: List[Dict[str, str]],
    max_tokens: int = 1024,
) -> str:
    """Run a single LLM completion against Anthropic in a thread."""
    client = get_anthropic_client()

    def _call() -> str:
        resp = client.messages.create(
            model=ANTHROPIC_MODEL,
            max_tokens=max_tokens,
            system=system,
            messages=messages,
        )
        parts = []
        for block in resp.content:
            text = getattr(block, "text", None)
            if text:
                parts.append(text)
        return "".join(parts).strip()

    try:
        return await asyncio.to_thread(_call)
    except HTTPException:
        raise
    except Exception as exc:  # pragma: no cover
        logger.exception("LLM call failed: %s", exc)
        raise HTTPException(status_code=502, detail=f"LLM error: {exc}") from exc


# ------------------ Models ------------------

class ProjectItem(BaseModel):
    id: str
    title: str
    tagline: str
    description: str
    difficulty: str
    category: str
    route: str
    color: str
    icon_key: Optional[str] = None


class InterviewStartReq(BaseModel):
    role: str
    difficulty: str = "medium"
    num_questions: int = 5


class InterviewAnswerReq(BaseModel):
    session_id: str
    answer: str


class InterviewEndReq(BaseModel):
    session_id: str


class SentimentReq(BaseModel):
    text: str


class SummarizeReq(BaseModel):
    text: str
    style: str = "short"


class SpamReq(BaseModel):
    text: str


class ChatReq(BaseModel):
    session_id: Optional[str] = None
    message: str


# ------------------ App + Router ------------------

app = FastAPI(title="AIML Playground API")
api_router = APIRouter(prefix="/api")


@api_router.get("/")
async def root():
    return {"message": "AIML Playground API running"}


@api_router.get("/health")
async def health():
    return {
        "status": "ok",
        "anthropic_configured": bool(ANTHROPIC_API_KEY),
        "model": ANTHROPIC_MODEL,
    }


# ---------------------------------------------------------------------------
# Auth
# ---------------------------------------------------------------------------


class SignupBody(BaseModel):
    email: EmailStr
    username: str = Field(min_length=2, max_length=40)
    password: str = Field(min_length=6, max_length=128)


class LoginBody(BaseModel):
    email: EmailStr
    password: str


@api_router.post("/auth/register")
async def auth_register(body: SignupBody):
    if get_user_by_email(body.email):
        raise HTTPException(status_code=409, detail="Email already registered")
    user = create_user(
        email=body.email,
        username=body.username,
        password_hash=hash_password(body.password),
    )
    token = create_token(user["id"])
    return {"token": token, "user": public_user(user)}


@api_router.post("/auth/login")
async def auth_login(body: LoginBody):
    row = get_user_by_email(body.email)
    if not row or not verify_password(body.password, row["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_token(row["id"])
    return {"token": token, "user": public_user(row)}


@api_router.get("/auth/me")
async def auth_me(user: dict = Depends(get_current_user)):
    return {"user": public_user(user)}


@api_router.get("/projects", response_model=List[ProjectItem])
async def get_projects():
    return [
        ProjectItem(
            id="interview",
            title="AI Interview Simulator",
            tagline="Ace your next interview with an AI coach",
            description=(
                "Pick a role, get AI-generated questions, type your answers, "
                "and receive instant feedback + a final score."
            ),
            difficulty="Intermediate",
            category="NLP · Reasoning",
            route="/interview",
            color="#4361EE",
            icon_key="interview_simulator_icon",
        ),
        ProjectItem(
            id="sentiment",
            title="Sentiment Analyzer",
            tagline="Decode the emotion in any text",
            description=(
                "Paste a review, tweet, or message and watch the AI label "
                "it as Positive, Negative or Neutral with a confidence score."
            ),
            difficulty="Beginner",
            category="NLP",
            route="/sentiment",
            color="#F72585",
            icon_key="sentiment_analyzer_icon",
        ),
        ProjectItem(
            id="summarizer",
            title="Text Summarizer",
            tagline="Turn walls of text into tidy bullet points",
            description=(
                "Drop a long article or chapter and get a crisp summary in "
                "seconds — perfect for last-minute revision."
            ),
            difficulty="Beginner",
            category="NLP",
            route="/summarizer",
            color="#06D6A0",
            icon_key=None,
        ),
        ProjectItem(
            id="spam",
            title="Spam Classifier",
            tagline="Is it spam or legit? Let AI decide",
            description=(
                "Paste any SMS or email snippet. The classifier labels it "
                "Spam or Ham and explains the signal words it spotted."
            ),
            difficulty="Beginner",
            category="Classification",
            route="/spam",
            color="#FEE440",
            icon_key="spam_classifier_icon",
        ),
        ProjectItem(
            id="chatbot",
            title="Study Buddy Chatbot",
            tagline="Your friendly AIML tutor in a chat bubble",
            description=(
                "Ask anything about AI, Python or ML concepts. The chatbot "
                "remembers your conversation and explains like a friend."
            ),
            difficulty="Intermediate",
            category="Conversational AI",
            route="/chatbot",
            color="#7209B7",
            icon_key=None,
        ),
        ProjectItem(
            id="guess",
            title="Number Guessing AI",
            tagline="A tiny ML-style binary search agent",
            description=(
                "Think of a number 1–100. The AI guesses it in under 7 tries "
                "using a classic divide & conquer algorithm."
            ),
            difficulty="Beginner",
            category="Algorithms",
            route="/guess",
            color="#FF8500",
            icon_key=None,
        ),
    ]


# -------- AI Interview Simulator --------

def _interview_system(role: str, difficulty: str, num_questions: int) -> str:
    return (
        f"You are a friendly but professional interviewer for a {role} role. "
        f"Difficulty: {difficulty}. You will ask ONE question at a time. "
        "When you ask a question, respond with ONLY the question text "
        "(no numbering, no preface). After each answer the candidate gives, "
        "return a JSON object ONLY in this exact shape: "
        '{"feedback": "short feedback (2-3 sentences)", "score": <integer 0-10>, '
        '"next_question": "<next question or empty string if finished>"}. '
        f"Plan for exactly {num_questions} questions total. "
        "Do not include any text outside the JSON when grading."
    )


@api_router.post("/interview/start")
async def interview_start(req: InterviewStartReq):
    if not req.role.strip():
        raise HTTPException(status_code=400, detail="Role cannot be empty")

    session_id = str(uuid.uuid4())
    system = _interview_system(req.role, req.difficulty, req.num_questions)
    user_msg = (
        f"Please ask me your first interview question for the {req.role} role."
    )
    messages = [{"role": "user", "content": user_msg}]
    first_q = await llm_complete(system, messages, max_tokens=400)

    interview_sessions[session_id] = {
        "session_id": session_id,
        "role": req.role,
        "difficulty": req.difficulty,
        "num_questions": req.num_questions,
        "current_index": 1,
        "system_message": system,
        "history": messages + [{"role": "assistant", "content": first_q}],
        "qa": [{"question": first_q.strip()}],
        "scores": [],
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    return {
        "session_id": session_id,
        "question": first_q.strip(),
        "question_number": 1,
        "total": req.num_questions,
    }


@api_router.post("/interview/answer")
async def interview_answer(req: InterviewAnswerReq):
    session = interview_sessions.get(req.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")

    answer_prompt = (
        f"My answer to your question was:\n\n{req.answer}\n\n"
        "Now respond with ONLY the JSON object as instructed "
        '({"feedback":"...","score":0-10,"next_question":"..."}).'
    )
    history = session["history"] + [{"role": "user", "content": answer_prompt}]
    raw = await llm_complete(session["system_message"], history, max_tokens=600)
    history.append({"role": "assistant", "content": raw})

    data = extract_json(raw) or {}
    feedback = data.get("feedback", "Thanks for your answer.")
    try:
        score = int(data.get("score", 5))
    except Exception:
        score = 5
    score = max(0, min(10, score))
    next_q = (data.get("next_question") or "").strip()

    current_index = session["current_index"]
    total = session["num_questions"]

    qa = session["qa"]
    qa[-1]["answer"] = req.answer
    qa[-1]["feedback"] = feedback
    qa[-1]["score"] = score

    finished = (current_index >= total) or not next_q

    if not finished:
        qa.append({"question": next_q})
        session["current_index"] = current_index + 1

    session["scores"] = session["scores"] + [score]
    session["history"] = history

    resp: Dict[str, Any] = {
        "feedback": feedback,
        "score": score,
        "finished": finished,
    }
    if not finished:
        resp["next_question"] = next_q
        resp["question_number"] = current_index + 1
        resp["total"] = total
    return resp


@api_router.post("/interview/end")
async def interview_end(req: InterviewEndReq):
    session = interview_sessions.get(req.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")

    scores = session.get("scores", [])
    total_score = sum(scores)
    max_score = len(scores) * 10 if scores else 10
    pct = round((total_score / max_score) * 100) if max_score else 0

    transcript = "\n".join(
        f"Q{i + 1}: {qa.get('question', '')}\nA: {qa.get('answer', '(no answer)')}"
        for i, qa in enumerate(session.get("qa", []))
    )
    summary_prompt = (
        "The interview is over. Based on the transcript below, write a short "
        "overall evaluation in 3-4 sentences. Respond ONLY with JSON: "
        '{"strengths":"...","improvements":"...","verdict":"...",'
        '"rating":"<one of Needs Work | Solid | Strong | Outstanding>"}. '
        f"Transcript:\n{transcript}"
    )
    history = session["history"] + [{"role": "user", "content": summary_prompt}]
    summary_raw = await llm_complete(session["system_message"], history, max_tokens=600)
    summary = extract_json(summary_raw) or {
        "strengths": "",
        "improvements": "",
        "verdict": summary_raw,
        "rating": "Solid",
    }

    return {
        "session_id": req.session_id,
        "role": session["role"],
        "difficulty": session["difficulty"],
        "scores": scores,
        "total_score": total_score,
        "max_score": max_score,
        "percentage": pct,
        "qa": session.get("qa", []),
        "summary": summary,
    }


# -------- Sentiment Analyzer --------

@api_router.post("/sentiment")
async def sentiment(req: SentimentReq):
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")
    system = (
        "You are a sentiment analysis engine. Classify the user's text as "
        "Positive, Negative or Neutral. Respond ONLY with JSON in this exact shape: "
        '{"label":"Positive|Negative|Neutral","confidence":<float 0-1>,'
        '"emoji":"<single emoji>","keywords":["...","..."],'
        '"explanation":"one short sentence"}.'
    )
    raw = await llm_complete(system, [{"role": "user", "content": req.text}], max_tokens=400)
    return extract_json(raw) or {
        "label": "Neutral",
        "confidence": 0.5,
        "emoji": "🤔",
        "keywords": [],
        "explanation": raw,
    }


# -------- Text Summarizer --------

@api_router.post("/summarize")
async def summarize(req: SummarizeReq):
    if len(req.text.strip()) < 20:
        raise HTTPException(
            status_code=400,
            detail="Please provide at least 20 characters to summarize",
        )
    style_hint = {
        "short": "3-4 sentence paragraph summary",
        "bullets": "5 crisp bullet points (start each with •)",
        "eli5": "a fun 'Explain Like I'm 5' summary in 3-4 sentences",
    }.get(req.style, "3-4 sentence paragraph summary")

    system = (
        f"You are a friendly text summarizer for students. Produce a {style_hint}. "
        "Respond ONLY with JSON: "
        '{"summary":"<the summary>","word_count_before":<int>,"word_count_after":<int>}.'
    )
    raw = await llm_complete(system, [{"role": "user", "content": req.text}], max_tokens=600)
    return extract_json(raw) or {
        "summary": raw,
        "word_count_before": len(req.text.split()),
        "word_count_after": len(raw.split()),
    }


# -------- Spam Classifier --------

@api_router.post("/spam")
async def spam(req: SpamReq):
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")
    system = (
        "You are a spam/ham classifier for SMS and email text. "
        "Respond ONLY with JSON: "
        '{"label":"Spam|Ham","confidence":<float 0-1>,'
        '"signals":["word1","word2"],"reason":"one short sentence"}.'
    )
    raw = await llm_complete(system, [{"role": "user", "content": req.text}], max_tokens=400)
    return extract_json(raw) or {
        "label": "Ham",
        "confidence": 0.5,
        "signals": [],
        "reason": raw,
    }


# -------- Study Buddy Chatbot --------

@api_router.post("/chat")
async def chat_endpoint(req: ChatReq):
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")
    session_id = req.session_id or str(uuid.uuid4())
    system = (
        "You are Study Buddy — a friendly AIML tutor for students. "
        "Explain concepts in simple, playful language with short analogies. "
        "Keep replies concise (under 150 words). Use simple markdown for code snippets."
    )
    history = chat_sessions.setdefault(session_id, [])
    history.append({"role": "user", "content": req.message})
    reply = await llm_complete(system, history, max_tokens=500)
    history.append({"role": "assistant", "content": reply})

    chat_logs.append({
        "id": str(uuid.uuid4()),
        "session_id": session_id,
        "user": req.message,
        "assistant": reply,
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    return {"session_id": session_id, "reply": reply}


# ------------------ App wiring ------------------

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


# ------------------ Static frontend (production) ------------------
# In production we serve the built frontend (Vite output) from this same
# server so that the deployment is a single process. In development the
# Vite dev server runs on port 5000 and proxies /api to this backend.

_FRONTEND_DIST = (ROOT_DIR.parent / "frontend" / "dist").resolve()
if _FRONTEND_DIST.is_dir():
    from fastapi.responses import FileResponse
    from fastapi.staticfiles import StaticFiles

    _index_file = _FRONTEND_DIST / "index.html"

    # Serve hashed assets from /assets
    _assets_dir = _FRONTEND_DIST / "assets"
    if _assets_dir.is_dir():
        app.mount(
            "/assets",
            StaticFiles(directory=str(_assets_dir)),
            name="assets",
        )

    @app.get("/{full_path:path}", include_in_schema=False)
    async def spa_fallback(full_path: str):
        # API routes are matched by the api_router above; this handler only
        # fires for paths that didn't match anything else, so it serves the
        # SPA shell for client-side routing. If the request is for an actual
        # file in the build output, return that file.
        candidate = (_FRONTEND_DIST / full_path).resolve()
        try:
            candidate.relative_to(_FRONTEND_DIST)
        except ValueError:
            candidate = _index_file
        if candidate.is_file():
            return FileResponse(str(candidate))
        return FileResponse(str(_index_file))