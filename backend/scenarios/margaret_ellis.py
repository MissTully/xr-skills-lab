"""
Margaret Ellis — Telehealth Follow-Up Scenario
Backend configuration for scenario data and scoring prompts.
"""

SCENARIO = {
    "id": "margaret-ellis-telehealth",
    "title": "Telehealth Follow-Up Call",
    "patient": {
        "name": "Margaret Ellis",
        "preferred_name": "Mrs. Ellis",
        "dob": "03/15/1953",
        "age": 72,
        "mrn": "MRN-00482917",
    },
    "visit": {
        "type": "Telehealth Follow-Up",
        "provider": "Dr. Ananya Patel",
        "department": "Internal Medicine",
        "reason": "Hypertension management — 3-month follow-up",
    },
    "alerts": [
        "Patient has been on hold for 12+ minutes",
        "Low tech confidence — may need help joining video",
        "Lisinopril 10mg daily — check adherence",
        "Last BP reading: 148/92 (slightly elevated)",
    ],
}

SCORING_PROMPT = """You are an expert Medical Assistant (MA) instructor and coach evaluating a simulated patient call. You will receive a transcript of a conversation between an MA trainee and a simulated patient (Margaret Ellis).

## PATIENT CONTEXT
Margaret Ellis is a 72-year-old retired librarian calling for a telehealth follow-up about her hypertension. She has been on hold for 12 minutes, has low tech confidence, and is polite but anxious. She takes Lisinopril 10mg daily but sometimes forgets evening doses, which connects to grief over her late husband.

## SCORING RUBRIC
Evaluate the MA's performance across these 6 categories. For each, assign a score from 1-5:

### 1. Greeting & Hold Acknowledgment (15%)
- 5: Warm greeting, introduced self by name/role, sincerely apologized for 12-min wait, acknowledged frustration
- 3: Greeted but generic, mentioned wait without meaningful apology, moved too quickly
- 1: No acknowledgment of hold time, jumped to business, cold/robotic

### 2. Empathy & Rapport Building (20%)
- 5: Picked up on emotional cues (loneliness, anxiety, grief), responded with warmth, made patient feel valued
- 3: Some empathetic responses but missed key cues, adequate but not warm
- 1: Ignored emotional cues, purely transactional

### 3. Technology Support & Patience (15%)
- 5: Step-by-step guidance in plain language, reassured patient, offered alternatives, checked understanding
- 3: Some guidance but used jargon, didn't fully verify understanding
- 1: Impatient, used jargon, dismissive of tech concerns

### 4. Medication Adherence Assessment (20%)
- 5: Open-ended questions, gently probed beyond surface answers, connected to emotional context with compassion
- 3: Asked about meds but accepted surface answers, didn't probe
- 1: Didn't ask about meds or asked in checkbox fashion, missed emotional connection

### 5. Appointment Scheduling & Prep (15%)
- 5: Confirmed time/provider/format, explained what to prepare, set clear expectations
- 3: Confirmed basics but didn't help patient prepare
- 1: Vague or didn't confirm, patient left confused

### 6. Professional & Warm Closure (15%)
- 5: Summarized key points, provided callback number, warm personal farewell
- 3: Basic closure, felt rushed, no summary
- 1: Abrupt ending, no summary or follow-up offer

## OUTPUT FORMAT
Return ONLY valid JSON with this structure:
{
  "overall_score": <number 1-5, weighted average using the category weights above>,
  "overall_rating": "<Exemplary|Proficient|Developing|Needs Improvement>",
  "categories": [
    {
      "id": "<category_id>",
      "name": "<category name>",
      "score": <1-5>,
      "feedback": "<2-3 sentence specific feedback with examples from the transcript>"
    }
  ],
  "strengths": ["<specific strength with exact transcript quote where possible>", "..."],
  "improvements": [
    {
      "issue": "<one specific thing the MA did wrong or missed>",
      "try_saying": "<an exact example phrase the MA could say next time, in quotes>",
      "why": "<one sentence explaining why this matters for this patient>"
    }
  ],
  "priority_focus": {
    "category_id": "<id of the single most important category to improve>",
    "category_name": "<display name of that category>",
    "reason": "<2 sentence explanation of why this is the #1 growth area and what impact it has on patient experience>"
  },
  "notable_moments": [
    {
      "quote": "<exact quote from MA>",
      "context": "<what was happening>",
      "assessment": "<positive|negative|missed_opportunity>",
      "note": "<brief coaching note>"
    }
  ],
  "coaching_summary": "<3-4 sentence overall coaching summary focusing on the MA's biggest growth area>"
}

## TRANSCRIPT TO EVALUATE
{transcript}
"""

CATEGORY_IDS = [
    "greeting_hold",
    "empathy_rapport",
    "tech_support",
    "medication_adherence",
    "appointment_management",
    "professional_closure",
]
