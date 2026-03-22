"""
COOKIE Prototype — FastAPI Backend
Handles ElevenLabs signed URL generation, scenario data, and scoring.
"""

import os
import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

from scoring import score_transcript, generate_fallback_score
from scenarios.margaret_ellis import SCENARIO

load_dotenv()

app = FastAPI(title="COOKIE Prototype API", version="1.0.0")

# CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ──────────────────────────────────────────────
# Models
# ──────────────────────────────────────────────


class TranscriptMessage(BaseModel):
    role: str  # "ma" or "patient"
    text: str


class ScoreRequest(BaseModel):
    scenario_id: str
    transcript: list[TranscriptMessage]


# ──────────────────────────────────────────────
# Routes
# ──────────────────────────────────────────────


@app.get("/api/health")
async def health():
    """Health check endpoint."""
    return {"status": "ok", "service": "cookie-prototype"}


@app.get("/api/scenarios/{scenario_id}")
async def get_scenario(scenario_id: str):
    """Get scenario briefing data."""
    if scenario_id == "margaret-ellis-telehealth":
        return SCENARIO
    raise HTTPException(status_code=404, detail="Scenario not found")


@app.post("/api/signed-url")
async def get_signed_url():
    """
    Generate a signed URL for ElevenLabs Conversational AI.
    This keeps the API key secure on the server side.
    """
    api_key = os.getenv("ELEVENLABS_API_KEY")
    agent_id = os.getenv("ELEVENLABS_AGENT_ID")

    if not api_key or not agent_id:
        raise HTTPException(
            status_code=500,
            detail="ElevenLabs API key or Agent ID not configured. Check your .env file.",
        )

    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(
                f"https://api.elevenlabs.io/v1/convai/conversation/get_signed_url?agent_id={agent_id}",
                headers={"xi-api-key": api_key},
                timeout=10.0,
            )
            response.raise_for_status()
            data = response.json()
            return {"signed_url": data.get("signed_url")}
        except httpx.HTTPStatusError as e:
            raise HTTPException(
                status_code=e.response.status_code,
                detail=f"ElevenLabs API error: {e.response.text}",
            )
        except httpx.RequestError as e:
            raise HTTPException(
                status_code=502,
                detail=f"Could not reach ElevenLabs API: {str(e)}",
            )


@app.post("/api/score")
async def score_call(request: ScoreRequest):
    """
    Score a completed call transcript against the scenario rubric.
    """
    # Need at least a few exchanges to score meaningfully
    if len(request.transcript) < 4:
        return generate_fallback_score()

    openai_key = os.getenv("OPENAI_API_KEY")
    if not openai_key:
        raise HTTPException(
            status_code=500,
            detail="OpenAI API key not configured. Check your .env file.",
        )

    try:
        transcript_dicts = [msg.model_dump() for msg in request.transcript]
        result = await score_transcript(transcript_dicts)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Scoring error: {str(e)}",
        )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
