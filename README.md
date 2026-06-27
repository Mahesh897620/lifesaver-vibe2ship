# Lifesaver — The Last-Minute Life Saver

An autonomous productivity agent built for the **Vibe2Ship** hackathon (Coding Ninjas × Google for Developers).

Most productivity tools just remind you. Lifesaver **plans, decomposes, drafts, and re-prioritizes** your tasks for you — it's built to behave like a sharp chief-of-staff, not a passive checklist.

## Problem statement

**The Last-Minute Life Saver** — Build an AI-powered productivity companion that proactively assists users in planning, prioritizing, and completing tasks before deadlines are missed.

## How it works

You give the agent your tasks and deadlines (manually, or via a simulated calendar import). When you run the agent, it autonomously decides — using Gemini function calling — which of the following actions to take, in what order:

| Tool | What it does |
|---|---|
| `decompose_task` | Breaks a vague or large task into concrete, time-estimated sub-steps |
| `set_priority_queue` | Ranks every task by what to do next, factoring in deadlines and effort |
| `draft_artifact` | Proactively drafts an email, message, or checklist so you have something ready to approve instead of writing from scratch |
| `flag_risk` | Flags tasks at risk of being missed with one concrete mitigation |

This is genuine multi-step agentic behavior: the model is given the current task state and decides for itself which tools to call and in what sequence — the flow isn't hardcoded by us.

## Tech stack

- **Frontend:** React 18 + Vite, plain CSS with a custom design token system (no UI framework)
- **Backend:** Node.js + Express, in-memory session store
- **AI:** Google Gemini API (`gemini-2.5-flash`) via the official `@google/genai` SDK, using function calling / tool use for autonomous multi-step planning
- **Deployment:** Single Docker container (multi-stage build: Vite build → Express static + API server), deployed on **Google Cloud Run**

## Key features

- Live-updating countdown chips that shift from calm → warm → urgent → critical as a deadline approaches
- Priority queue ranked by the agent, with a plain-language reason for every ranking
- One-click "Run agent" that re-plans the whole board: decomposes new tasks, re-ranks everything, drafts artifacts, and flags risk
- Simulated calendar import for a fast demo path
- Copy-to-clipboard on every drafted artifact

## Project structure

```
.
├── Dockerfile              # Multi-stage build for Cloud Run
├── backend/
│   ├── server.js           # Express API + static frontend serving
│   ├── agent.js            # Gemini function-calling agent core
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── components/      # PriorityQueue, TaskCard, AddTaskForm, AgentDrawer, CountdownChip
    │   ├── hooks/useCountdown.js
    │   └── lib/api.js
    └── index.html
```

## Running locally

You'll need a free Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

```bash
# Backend
cd backend
cp .env.example .env   # then paste your GEMINI_API_KEY into .env
npm install
npm start               # runs on http://localhost:8080

# Frontend (separate terminal)
cd frontend
npm install
npm run dev              # runs on http://localhost:5173, proxies /api to :8080
```

## Deploying to Google Cloud Run

See [`docs/DEPLOY.md`](docs/DEPLOY.md) for the full step-by-step.

Quick version:

```bash
gcloud run deploy lifesaver \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=YOUR_KEY_HERE
```

## Google technologies utilized

- **Gemini API** (`gemini-2.5-flash`) — the core planning/decomposition/drafting/risk-flagging agent, via function calling
- **Google AI Studio** — used to obtain the Gemini API key and test prompts
- **Google Cloud Run** — production deployment target
