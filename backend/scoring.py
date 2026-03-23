"""
Scoring Engine — Evaluates MA performance using an LLM.
"""

import json
import os
from openai import AsyncOpenAI
from scenarios.margaret_ellis import SCORING_PROMPT


async def score_transcript(transcript: list[dict]) -> dict:
    """
    Score a conversation transcript against the Margaret Ellis rubric.

    Args:
        transcript: List of {"role": "ma"|"patient", "text": str} messages

    Returns:
        Structured scoring result dict
    """
    client = AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY"))

    # Format transcript for the prompt
    formatted = "\n".join(
        f"{'MA' if msg['role'] == 'ma' else 'Patient (Margaret)'}: {msg['text']}"
        for msg in transcript
    )

    prompt = SCORING_PROMPT.replace("{transcript}", formatted)

    response = await client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {
                "role": "system",
                "content": "You are an expert MA instructor. Return ONLY valid JSON.",
            },
            {"role": "user", "content": prompt},
        ],
        temperature=0.3,
        response_format={"type": "json_object"},
    )

    result = json.loads(response.choices[0].message.content)

    # Ensure all expected fields exist
    result.setdefault("overall_score", 3)
    result.setdefault("overall_rating", "Developing")
    result.setdefault("categories", [])
    result.setdefault("strengths", [])
    result.setdefault("improvements", [])
    result.setdefault("priority_focus", None)
    result.setdefault("notable_moments", [])
    result.setdefault(
        "coaching_summary", "Review the detailed category feedback above for guidance."
    )

    return result


def generate_fallback_score() -> dict:
    """
    Fallback scoring when the API is unavailable or transcript is too short.
    """
    return {
        "overall_score": 0,
        "overall_rating": "Incomplete",
        "categories": [],
        "strengths": [],
        "improvements": [
            {
                "issue": "The call was too short to evaluate properly.",
                "try_saying": "Hello Mrs. Ellis, this is [your name] calling from Dr. Patel's office. I'm so sorry you've been waiting — let me help you get connected today.",
                "why": "A complete call covering greeting, medication review, tech support, and appointment confirmation is needed for meaningful coaching.",
            }
        ],
        "priority_focus": {
            "category_id": "greeting_hold",
            "category_name": "Greeting & Hold Acknowledgment",
            "reason": "Starting with a warm, complete greeting sets the tone for the entire call. Aim for a 3-5 minute conversation to practice all six skill areas.",
        },
        "notable_moments": [],
        "coaching_summary": "The conversation was too brief for a meaningful evaluation. Aim for a 3-5 minute call covering greeting, medication review, tech support, and appointment confirmation.",
    }
