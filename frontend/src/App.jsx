import { useEffect, useMemo, useState } from "react";
import { api, getSessionId } from "./lib/api.js";
import PriorityQueue from "./components/PriorityQueue.jsx";
import TaskCard from "./components/TaskCard.jsx";
import AddTaskForm from "./components/AddTaskForm.jsx";
import AgentDrawer from "./components/AgentDrawer.jsx";

const SAMPLE_CALENDAR_IMPORT = [
  {
    title: "Submit Vibe2Ship hackathon project",
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 20).toISOString(),
    notes: "Needs deployed link, GitHub repo, and project description doc"
  },
  {
    title: "Email professor about assignment extension",
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 5).toISOString(),
    notes: "Haven't started the assignment, need 2 more days"
  },
  {
    title: "Prepare for OS viva",
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 30).toISOString(),
    notes: ""
  }
];

export default function App() {
  const sessionId = useMemo(() => getSessionId(), []);
  const [tasks, setTasks] = useState([]);
  const [priorityQueue, setPriorityQueue] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [risks, setRisks] = useState([]);
  const [summary, setSummary] = useState("");
  const [activeTaskId, setActiveTaskId] = useState(null);
  const [running, setRunning] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .getSession(sessionId)
      .then((s) => {
        setTasks(s.tasks || []);
        setPriorityQueue(s.priorityQueue || []);
        setDrafts(s.drafts || []);
        setRisks(s.risks || []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoadingInitial(false));
  }, [sessionId]);

  const tasksById = useMemo(() => new Map(tasks.map((t) => [t.id, t])), [tasks]);

  const handleAddTask = async (task) => {
    setError(null);
    try {
      const { task: created } = await api.addTask(sessionId, task);
      setTasks((prev) => [...prev, created]);
    } catch (e) {
      setError(e.message);
    }
  };

  const handleSimulateImport = async () => {
    setError(null);
    try {
      const { imported } = await api.importCalendar(sessionId, SAMPLE_CALENDAR_IMPORT);
      setTasks((prev) => [...prev, ...imported]);
    } catch (e) {
      setError(e.message);
    }
  };

  const handleToggleStep = async (taskId, stepId) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, subSteps: t.subSteps.map((s) => (s.id === stepId ? { ...s, done: true } : s)) }
          : t
      )
    );
    try {
      await api.markProgress(sessionId, taskId, { stepId });
    } catch (e) {
      setError(e.message);
    }
  };

  const handleMarkDone = async (taskId) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: "done" } : t)));
    try {
      await api.markProgress(sessionId, taskId, { markTaskDone: true });
    } catch (e) {
      setError(e.message);
    }
  };

  const handleRunAgent = async () => {
    setRunning(true);
    setError(null);
    try {
      const result = await api.runAgent(sessionId);
      setTasks(result.tasks || []);
      setPriorityQueue(result.priorityQueue || []);
      setDrafts(result.drafts || []);
      setRisks(result.risks || []);
      setSummary(result.summary || "");
    } catch (e) {
      setError(e.message);
    } finally {
      setRunning(false);
    }
  };

  if (loadingInitial) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", color: "var(--slate)" }}>
        Loading…
      </div>
    );
  }

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <PriorityQueue
        queue={priorityQueue}
        tasksById={tasksById}
        onSelectTask={setActiveTaskId}
        activeTaskId={activeTaskId}
      />

      <main style={{ flex: 1, overflowY: "auto", padding: "32px 36px" }}>
        <header style={{ marginBottom: 26 }}>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              letterSpacing: 1.2,
              color: "var(--slate)",
              textTransform: "uppercase",
              marginBottom: 6
            }}
          >
            The Last-Minute Life Saver
          </div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 700, margin: 0 }}>
            What's on the board
          </h1>
        </header>

        {error && (
          <div
            style={{
              background: "rgba(226,87,76,0.12)",
              border: "1px solid rgba(226,87,76,0.4)",
              color: "#FF8077",
              borderRadius: "var(--radius-sm)",
              padding: "10px 14px",
              fontSize: 13,
              marginBottom: 18
            }}
          >
            {error}
          </div>
        )}

        <div style={{ marginBottom: 22 }}>
          <AddTaskForm onAdd={handleAddTask} onSimulateImport={handleSimulateImport} busy={running} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {tasks.length === 0 && (
            <p style={{ color: "var(--slate)", fontSize: 13.5 }}>
              No tasks yet. Add one above, or simulate a calendar import to see the agent in action.
            </p>
          )}
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              isActive={activeTaskId === task.id}
              onSelect={setActiveTaskId}
              onToggleStep={handleToggleStep}
              onMarkDone={handleMarkDone}
            />
          ))}
        </div>
      </main>

      <AgentDrawer
        summary={summary}
        drafts={drafts}
        risks={risks}
        tasksById={tasksById}
        onRunAgent={handleRunAgent}
        running={running}
      />
    </div>
  );
}
