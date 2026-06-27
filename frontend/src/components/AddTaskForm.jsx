import { useState } from "react";

export default function AddTaskForm({ onAdd, onSimulateImport, busy }) {
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [notes, setNotes] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim() || !deadline) return;
    onAdd({ title: title.trim(), deadline: new Date(deadline).toISOString(), notes: notes.trim() });
    setTitle("");
    setDeadline("");
    setNotes("");
  };

  return (
    <form
      onSubmit={submit}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 10,
        background: "var(--ink-raised)",
        border: "1px solid var(--ink-line)",
        borderRadius: "var(--radius-md)",
        padding: 18
      }}
    >
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          letterSpacing: 1,
          color: "var(--slate)",
          textTransform: "uppercase"
        }}
      >
        New task
      </div>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What needs doing? e.g. Submit Vibe2Ship project"
        required
        style={inputStyle}
      />
      <div style={{ display: "flex", gap: 10 }}>
        <input
          type="datetime-local"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          required
          style={{ ...inputStyle, flex: 1 }}
        />
      </div>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Any context the agent should know (optional)"
        rows={2}
        style={{ ...inputStyle, resize: "vertical", fontFamily: "var(--font-body)" }}
      />
      <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
        <button type="submit" disabled={busy} style={primaryBtn}>
          Add task
        </button>
        <button type="button" onClick={onSimulateImport} disabled={busy} style={secondaryBtn}>
          Simulate calendar import
        </button>
      </div>
    </form>
  );
}

const inputStyle = {
  background: "var(--ink)",
  border: "1px solid var(--ink-line)",
  borderRadius: "var(--radius-sm)",
  color: "var(--paper)",
  padding: "9px 11px",
  fontSize: 13.5,
  outline: "none"
};

const primaryBtn = {
  background: "var(--signal-amber)",
  color: "#1A1206",
  border: "none",
  borderRadius: "var(--radius-sm)",
  padding: "9px 16px",
  fontSize: 13.5,
  fontWeight: 600
};

const secondaryBtn = {
  background: "transparent",
  color: "var(--paper-dim)",
  border: "1px solid var(--ink-line)",
  borderRadius: "var(--radius-sm)",
  padding: "9px 16px",
  fontSize: 13.5
};
