import CountdownChip from "./CountdownChip.jsx";

export default function TaskCard({ task, isActive, onSelect, onToggleStep, onMarkDone }) {
  const totalSteps = task.subSteps?.length || 0;
  const doneSteps = task.subSteps?.filter((s) => s.done).length || 0;

  return (
    <div
      onClick={() => onSelect(task.id)}
      style={{
        border: `1px solid ${isActive ? "var(--signal-amber-dim)" : "var(--ink-line)"}`,
        background: "var(--ink-raised)",
        borderRadius: "var(--radius-md)",
        padding: "18px 20px",
        cursor: "pointer",
        animation: "lifesaver-fade-up 0.3s ease",
        opacity: task.status === "done" ? 0.55 : 1
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div style={{ flex: 1 }}>
          <h3
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 16.5,
              fontWeight: 600,
              margin: "0 0 6px 0",
              color: "var(--paper)",
              textDecoration: task.status === "done" ? "line-through" : "none"
            }}
          >
            {task.title}
          </h3>
          {task.notes && (
            <p style={{ margin: "0 0 10px 0", color: "var(--slate)", fontSize: 13, lineHeight: 1.5 }}>{task.notes}</p>
          )}
        </div>
        <CountdownChip deadlineIso={task.deadline} />
      </div>

      {totalSteps > 0 && (
        <div style={{ marginTop: 12 }}>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              color: "var(--slate)",
              marginBottom: 8,
              letterSpacing: 0.3
            }}
          >
            {doneSteps}/{totalSteps} steps
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {task.subSteps.map((step) => (
              <label
                key={step.id}
                onClick={(e) => e.stopPropagation()}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 13,
                  color: step.done ? "var(--slate)" : "var(--paper)",
                  textDecoration: step.done ? "line-through" : "none",
                  cursor: "pointer"
                }}
              >
                <input
                  type="checkbox"
                  checked={step.done}
                  onChange={() => onToggleStep(task.id, step.id)}
                  style={{ accentColor: "var(--signal-amber)" }}
                />
                {step.title}
                <span style={{ color: "var(--slate)", fontSize: 11, fontFamily: "var(--font-mono)" }}>
                  · {step.estimatedMinutes}m
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div style={{ marginTop: 14, display: "flex", gap: 8 }}>
        {task.status !== "done" && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onMarkDone(task.id);
            }}
            style={{
              background: "transparent",
              border: "1px solid var(--ink-line)",
              color: "var(--paper-dim)",
              borderRadius: "var(--radius-sm)",
              fontSize: 12.5,
              padding: "6px 12px"
            }}
          >
            Mark task done
          </button>
        )}
      </div>
    </div>
  );
}
