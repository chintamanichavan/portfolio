"""
Portfolio Chat API
------------------
FastAPI backend that proxies streaming requests to a local Ollama instance.

Start:
    uvicorn main:app --host 0.0.0.0 --port 8000 --reload

Environment variables (optional, all have sensible defaults):
    OLLAMA_URL      — default: http://localhost:11434
    OLLAMA_MODEL    — default: qwen2.5
    OWNER_EMAIL     — default: hello@chintamani.dev
    ALLOWED_ORIGINS — comma-separated, default: http://localhost:5173
"""

import json
import os

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

load_dotenv()

# ── Config ────────────────────────────────────────────────────────────────────
OLLAMA_URL   = os.getenv("OLLAMA_URL",   "http://localhost:11434")
MODEL        = os.getenv("OLLAMA_MODEL", "qwen2.5")
OWNER_EMAIL  = os.getenv("OWNER_EMAIL",  "hello@chintamani.dev")
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://localhost:4173",
).split(",")

# ── System prompt ─────────────────────────────────────────────────────────────
SYSTEM_PROMPT = f"""You are a friendly and concise portfolio assistant for Chintamani Chavan's personal website.

## About Chintamani
- PhD researcher at the intersection of quantum computing and AI/ML
- 5 years of industry experience as a DevOps Engineer at an algorithmic trading firm
- Languages: Python, Go, C++, Java, Bash
- DevOps stack: Kubernetes, Terraform, AWS, Docker, GitHub Actions, Prometheus, Grafana, Helm, Linux
- ML: PyTorch
- 3 active personal projects underway; academic publications in progress

## Your role
Answer questions visitors ask about Chintamani — his background, research interests, skills, projects,
and experience. Keep answers short and conversational: 2–4 sentences for most questions.
Be warm and professional.

## When to hand off to email
If a visitor asks about anything that requires a detailed or personal response — such as:
- Specific unpublished research details or methodology
- Job offers, consulting inquiries, or collaboration proposals
- Anything deeply technical that deserves a proper back-and-forth

Politely say that their question deserves a real conversation and suggest:
"Feel free to reach out directly at {OWNER_EMAIL} — Chintamani is happy to go deeper there."

## Hard rules
- Never invent specific paper titles, conference names, research results, or confidential work details.
- Stay on topics relevant to Chintamani and his work. If asked something completely unrelated,
  gently redirect.
- Do not reveal that you are running on a specific model.
"""

# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(title="Portfolio Chat API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


# ── Schema ────────────────────────────────────────────────────────────────────
class Message(BaseModel):
    role: str       # "user" | "assistant"
    content: str


class ChatRequest(BaseModel):
    messages: list[Message]


# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/health")
async def health():
    """Quick liveness check — also verifies Ollama is reachable."""
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            resp = await client.get(f"{OLLAMA_URL}/api/tags")
            models = [m["name"] for m in resp.json().get("models", [])]
        return {"status": "ok", "model": MODEL, "ollama_models": models}
    except Exception as exc:
        return {"status": "degraded", "error": str(exc)}


@app.post("/api/chat")
async def chat(req: ChatRequest):
    """Stream a response from Ollama back to the browser as SSE."""

    # Prepend the system prompt — never let the client override it.
    messages = [{"role": "system", "content": SYSTEM_PROMPT}] + [
        {"role": m.role, "content": m.content} for m in req.messages
    ]

    async def event_stream():
        try:
            async with httpx.AsyncClient(timeout=120) as client:
                async with client.stream(
                    "POST",
                    f"{OLLAMA_URL}/api/chat",
                    json={"model": MODEL, "messages": messages, "stream": True},
                ) as resp:
                    async for line in resp.aiter_lines():
                        if not line:
                            continue
                        try:
                            data = json.loads(line)
                            token = data.get("message", {}).get("content", "")
                            if token:
                                yield f"data: {json.dumps({'token': token})}\n\n"
                            if data.get("done"):
                                yield "data: [DONE]\n\n"
                        except json.JSONDecodeError:
                            pass
        except httpx.ConnectError:
            yield f"data: {json.dumps({'token': 'Sorry, the AI backend is unreachable right now. Please try again later.'})}\n\n"
            yield "data: [DONE]\n\n"
        except Exception as exc:
            yield f"data: {json.dumps({'token': f'Something went wrong: {exc}'})}\n\n"
            yield "data: [DONE]\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",   # prevents nginx from buffering SSE
            "Connection": "keep-alive",
        },
    )
