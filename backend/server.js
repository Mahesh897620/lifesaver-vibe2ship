import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { nanoid } from "nanoid";
import { runAgentTurn, applyToolCalls } from "./agent.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// In-memory store for the demo. Swap for Firestore for persistence beyond
// a single server lifetime if you want extra "Google Technologies" credit.
const sessions = new Map();

function getSession(sessionId) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, {
      tasks: [],
      priorityQueue: [],
      drafts: [],
      risks: [],
      log: []
    });
  }
  return sessions.get(sessionId);
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Create or fetch a session's current state
app.get("/api/session/:sessionId", (req, res) => {
  const session = getSession(req.params.sessionId);
  res.json(session);
});

// Add a task (manual input or simulated calendar import)
app.post("/api/session/:sessionId/tasks", (req, res) => {
  const session = getSession(req.params.sessionId);
  const { title, deadline, notes } = req.body;
  if (!title || !deadline) {
    return res.status(400).json({ error: "title and deadline are required" });
  }
  const task = {
    id: nanoid(8),
    title,
    deadline,
    notes: notes || "",
    status: "pending",
    subSteps: [],
    lastUpdated: new Date().toISOString()
  };
  session.tasks.push(task);
  res.json({ task });
});

// Simulated calendar import: accepts an array of {title, deadline, notes}
app.post("/api/session/:sessionId/import-calendar", (req, res) => {
  const session = getSession(req.params.sessionId);
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  const imported = items.map((item) => ({
    id: nanoid(8),
    title: item.title,
    deadline: item.deadline,
    notes: item.notes || "Imported from calendar",
    status: "pending",
    subSteps: [],
    lastUpdated: new Date().toISOString()
  }));
  session.tasks.push(...imported);
  res.json({ imported });
});

// Mark a sub-step (or whole task) done — this is state the agent reacts to
app.post("/api/session/:sessionId/tasks/:taskId/progress", (req, res) => {
  const session = getSession(req.params.sessionId);
  const { stepId, markTaskDone } = req.body;
  const task = session.tasks.find((t) => t.id === req.params.taskId);
  if (!task) return res.status(404).json({ error: "task not found" });

  if (stepId) {
    const step = (task.subSteps || []).find((s) => s.id === stepId);
    if (step) step.done = true;
  }
  if (markTaskDone) {
    task.status = "done";
  }
  task.lastUpdated = new Date().toISOString();
  res.json({ task });
});

// The core agentic endpoint: run a turn of planning/drafting/reprioritizing.
// Optionally takes a free-text userMessage ("I'm stuck on X", "push deadline back").
app.post("/api/session/:sessionId/agent/run", async (req, res) => {
  const session = getSession(req.params.sessionId);
  const { userMessage } = req.body;
  const now = new Date().toISOString();

  try {
    const { summary, toolCalls } = await runAgentTurn({
      tasks: session.tasks,
      userMessage,
      now
    });

    const { tasks, priorityQueue, drafts, risks } = applyToolCalls(session.tasks, toolCalls);

    session.tasks = tasks;
    if (priorityQueue.length) session.priorityQueue = priorityQueue;
    if (drafts.length) session.drafts = [...drafts, ...session.drafts].slice(0, 20);
    if (risks.length) session.risks = risks;
    session.log.unshift({ time: now, summary, userMessage: userMessage || null });
    session.log = session.log.slice(0, 30);

    res.json({
      summary,
      toolCalls,
      tasks: session.tasks,
      priorityQueue: session.priorityQueue,
      drafts: session.drafts,
      risks: session.risks
    });
  } catch (err) {
    console.error("[agent/run] error:", err);
    res.status(500).json({ error: "Agent run failed", detail: String(err.message || err) });
  }
});

// Serve the built frontend (Vite build output copied into ./public at
// container build time — see Dockerfile) as a single-service Cloud Run deploy.
const publicDir = path.join(__dirname, "public");
app.use(express.static(publicDir));
app.get(/^(?!\/api).*/, (_req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log(`Last-Minute Life Saver backend listening on port ${port}`);
});
