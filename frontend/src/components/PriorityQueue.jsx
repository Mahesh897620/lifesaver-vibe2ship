export default function PriorityQueue({ queue, tasksById, onSelectTask, activeTaskId }) {
  return (
    <aside
      style={{
        width: "var(--rail-width)",
        minWidth: "var(--rail-width)",
        borderRight: "1px solid var(--ink-line)",
        padding: "28px 20px",
        height: "100%",
        overflowY: "auto"
      }}
    >
      <div style={{ marginBottom: 22 }}>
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
          Do next
        </div>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 20,
            fontWeight: 600,
            margin: 0,
            color: "var(--paper)"
          }}
        >
          Priority queue
        </h2>
      </div>

      {queue.length === 0 && (
        <p style={{ color: "var(--slate)", fontSize: 13.5, lineHeight: 1.6 }}>
          Add a few tasks and run the agent — it'll rank what to do first based on deadlines and effort.
        </p>
      )}

      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
        {queue.map((item) => {
          const task = tasksById.get(item.taskId);
          if (!task) return null;
          const isActive = activeTaskId === item.taskId;
          return (
            <li key={item.taskId}>
              <button
                onClick={() => onSelectTask(item.taskId)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  background: isActive ? "var(--ink-raised)" : "transparent",
                  border: `1px solid ${isActive ? "var(--ink-line)" : "transparent"}`,
                  borderRadius: "var(--radius-md)",
                  padding: "12px 14px",
                  display: "flex",
                  gap: 12,
                  alignItems: "flex-start",
                  transition: "background 0.15s ease, border-color 0.15s ease"
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.background = "transparent";
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 13,
                    color: "var(--signal-amber)",
                    fontWeight: 600,
                    paddingTop: 1,
                    minWidth: 18
                  }}
                >
                  {String(item.rank).padStart(2, "0")}
                </span>
                <span style={{ flex: 1 }}>
                  <span
                    style={{
                      display: "block",
                      color: "var(--paper)",
                      fontSize: 14,
                      fontWeight: 500,
                      marginBottom: 3,
                      textDecoration: task.status === "done" ? "line-through" : "none",
                      opacity: task.status === "done" ? 0.5 : 1
                    }}
                  >
                    {task.title}
                  </span>
                  <span style={{ display: "block", color: "var(--slate)", fontSize: 12, lineHeight: 1.4 }}>
                    {item.reason}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
