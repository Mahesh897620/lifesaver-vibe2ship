export default function AgentDrawer({ summary, drafts, risks, tasksById, onRunAgent, running }) {
  return (
    <aside
      style={{
        width: 360,
        minWidth: 360,
        borderLeft: "1px solid var(--ink-line)",
        padding: "28px 22px",
        height: "100%",
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        gap: 22
      }}
    >
      <div>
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
          Agent
        </div>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 600, margin: "0 0 12px 0" }}>
          Lifesaver
        </h2>
        <button
          onClick={onRunAgent}
          disabled={running}
          style={{
            width: "100%",
            background: running ? "var(--ink-line)" : "var(--signal-amber)",
            color: running ? "var(--slate)" : "#1A1206",
            border: "none",
            borderRadius: "var(--radius-sm)",
            padding: "10px 14px",
            fontSize: 13.5,
            fontWeight: 600
          }}
        >
          {running ? "Planning…" : "Run agent — plan & prioritize"}
        </button>
      </div>

      {summary && (
        <div
          style={{
            background: "var(--ink-raised)",
            border: "1px solid var(--ink-line)",
            borderRadius: "var(--radius-md)",
            padding: "14px 16px",
            fontSize: 13.5,
            lineHeight: 1.6,
            color: "var(--paper)",
            animation: "lifesaver-fade-up 0.3s ease"
          }}
        >
          {summary}
        </div>
      )}

      {risks.length > 0 && (
        <section>
          <SectionLabel text="Risk flags" />
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {risks.map((r, i) => {
              const task = tasksById.get(r.taskId);
              return (
                <div
                  key={i}
                  style={{
                    border: "1px solid rgba(226,87,76,0.4)",
                    background: "rgba(226,87,76,0.08)",
                    borderRadius: "var(--radius-sm)",
                    padding: "10px 12px"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "var(--paper)" }}>
                      {task?.title || "Task"}
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 10.5,
                        color: "#FF8077",
                        textTransform: "uppercase"
                      }}
                    >
                      {r.riskLevel}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: 12.5, color: "var(--paper-dim)", lineHeight: 1.5 }}>
                    {r.mitigation}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {drafts.length > 0 && (
        <section>
          <SectionLabel text="Drafted for you" />
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {drafts.map((d, i) => {
              const task = tasksById.get(d.taskId);
              return (
                <div
                  key={i}
                  style={{
                    border: "1px solid var(--ink-line)",
                    background: "var(--ink-raised)",
                    borderRadius: "var(--radius-sm)",
                    padding: "12px 14px"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 10.5,
                        color: "var(--steady-blue)",
                        textTransform: "uppercase"
                      }}
                    >
                      {d.artifactType}
                    </span>
                    <span style={{ fontSize: 11.5, color: "var(--slate)" }}>{task?.title || ""}</span>
                  </div>
                  {d.subject && (
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4, color: "var(--paper)" }}>
                      {d.subject}
                    </div>
                  )}
                  <p
                    style={{
                      margin: 0,
                      fontSize: 12.5,
                      color: "var(--paper-dim)",
                      lineHeight: 1.55,
                      whiteSpace: "pre-wrap"
                    }}
                  >
                    {d.content}
                  </p>
                  <button
                    onClick={() => navigator.clipboard?.writeText(d.content)}
                    style={{
                      marginTop: 8,
                      background: "transparent",
                      border: "1px solid var(--ink-line)",
                      color: "var(--paper-dim)",
                      borderRadius: "var(--radius-sm)",
                      padding: "5px 10px",
                      fontSize: 11.5
                    }}
                  >
                    Copy
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </aside>
  );
}

function SectionLabel({ text }) {
  return (
    <div
      style={{
        fontFamily: "var(--font-mono)",
        fontSize: 11,
        letterSpacing: 1,
        color: "var(--slate)",
        textTransform: "uppercase",
        marginBottom: 10
      }}
    >
      {text}
    </div>
  );
}
