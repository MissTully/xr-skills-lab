# COOKIE — Virtual Call Simulation Prototype

An AI-powered training platform where Medical Assistants practice patient interactions through realistic voice simulations, then receive personalized coaching feedback.

## Current Scenario: Margaret Ellis Telehealth Follow-Up

A 72-year-old retired librarian with hypertension calling for a telehealth follow-up. She's been on hold for 12 minutes, has low tech confidence, and is polite but anxious.

## Architecture

```
React + Vite (frontend)  ←→  FastAPI (backend)  ←→  ElevenLabs + OpenAI
```

- **Frontend**: React + TailwindCSS with ElevenLabs React SDK for voice
- **Backend**: Python FastAPI for secure API key handling and scoring
- **Voice AI**: ElevenLabs Conversational AI (voice-powered patient simulation)
- **Scoring**: OpenAI GPT-4o evaluates transcripts against a coaching rubric

## Quick Start

### 1. Set Up API Keys

```bash
cp .env.example .env
# Edit .env and add your keys:
# - ELEVENLABS_API_KEY (from https://elevenlabs.io/app/settings/api-keys)
# - ELEVENLABS_AGENT_ID (see "Create the Agent" below)
# - OPENAI_API_KEY (from https://platform.openai.com/api-keys)
```

### 2. Create the ElevenLabs Agent

1. Go to [ElevenLabs Conversational AI](https://elevenlabs.io/app/conversational-ai)
2. Click **Create Agent**
3. Set the **System Prompt** — copy from `frontend/src/data/margaretEllis.js` (the `agentSystemPrompt` export)
4. Set the **First Message** — copy `agentFirstMessage` from the same file
5. Choose a warm, mature female voice (Rachel, Dorothy, or Charlotte recommended)
6. Under **LLM**, select GPT-4o or Claude for the best persona adherence
7. Copy the **Agent ID** and add it to your `.env` file

### 3. Start the Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 4. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

### 5. Open the App

Navigate to [http://localhost:3000](http://localhost:3000)

## Video Placeholders

All video surfaces (the scenario briefing video, the patient video feed and
self-view during the call, and the session replay on the coaching dashboard)
are rendered as placeholder tiles via
`frontend/src/components/VideoPlaceholder.jsx`. Swap the tile's contents for a
`<video>` element or WebRTC stream when real video is wired up.

## Text Fallback Mode

If ElevenLabs keys aren't configured, the app automatically falls back to a **text-based simulation** with scripted responses. This lets you explore the full UI flow (pre-call brief → call → coaching dashboard) without any API keys.

Note: The scoring endpoint requires an OpenAI API key. Without it, you'll see the "Scoring Unavailable" screen after calls.

## Docker (Alternative)

```bash
docker-compose up
```

## Project Structure

```
cookie-prototype/
├── frontend/               # React + Vite app
│   └── src/
│       ├── components/     # UI components
│       │   ├── PreCallBrief.jsx        # Scenario briefing
│       │   ├── CallSimulation.jsx      # Voice/text call interface
│       │   ├── CoachingDashboard.jsx   # Post-call scoring
│       │   ├── TranscriptPanel.jsx     # Live transcript
│       │   └── AudioVisualizer.jsx     # Call animation
│       └── data/
│           └── margaretEllis.js        # Scenario config & prompts
├── backend/                # FastAPI server
│   ├── main.py             # API routes
│   ├── scoring.py          # Transcript evaluation engine
│   └── scenarios/
│       └── margaret_ellis.py   # Scenario + rubric prompt
├── .env.example            # API key template
├── docker-compose.yml      # One-command deployment
└── README.md
```

## Scoring Rubric

The MA is evaluated across 6 categories (from the COOKIE requirements doc):

| Category | Weight | What It Measures |
|----------|--------|-----------------|
| Greeting & Hold Acknowledgment | 15% | Warm greeting, sincere apology for wait |
| Empathy & Rapport Building | 20% | Emotional cue detection, warmth, connection |
| Technology Support & Patience | 15% | Jargon-free tech help, patience, alternatives |
| Medication Adherence Assessment | 20% | Open-ended probing, emotional context awareness |
| Appointment Scheduling & Prep | 15% | Clear confirmation, preparation guidance |
| Professional & Warm Closure | 15% | Summary, callback info, warm farewell |

## Extending the Prototype

### Adding New Scenarios

1. Create a new file in `frontend/src/data/` (e.g., `upsetPatient.js`)
2. Define the scenario brief, agent prompt, first message, and rubric
3. Add a matching config in `backend/scenarios/`
4. Add a scenario selector screen (the architecture supports it)

### Swapping the LLM

The ElevenLabs agent's underlying LLM can be changed in the dashboard settings. The scoring engine in `backend/scoring.py` can also be switched from OpenAI to Anthropic by updating the API client.

## Requirements

- Node.js 18+
- Python 3.10+
- ElevenLabs account (free tier works for testing)
- OpenAI API key (for scoring)
