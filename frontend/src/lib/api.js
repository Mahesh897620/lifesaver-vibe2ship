const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export function getSessionId() {
  const key = "lifesaver_session_id";
  let id = localStorageSafeGet(key);
  if (!id) {
    id = `s_${Math.random().toString(36).slice(2, 10)}`;
    localStorageSafeSet(key, id);
  }
  return id;
}

// Guard localStorage access (artifact/sandboxed contexts may disallow it;
// this is a real Vite app served from our own origin, so it's fine, but we
// fail soft just in case).
function localStorageSafeGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function localStorageSafeSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* no-op */
  }
}

export const api = {
  getSession: (sessionId) => request(`/session/${sessionId}`),
  addTask: (sessionId, task) =>
    request(`/session/${sessionId}/tasks`, {
      method: "POST",
      body: JSON.stringify(task)
    }),
  importCalendar: (sessionId, items) =>
    request(`/session/${sessionId}/import-calendar`, {
      method: "POST",
      body: JSON.stringify({ items })
    }),
  markProgress: (sessionId, taskId, payload) =>
    request(`/session/${sessionId}/tasks/${taskId}/progress`, {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  runAgent: (sessionId, userMessage) =>
    request(`/session/${sessionId}/agent/run`, {
      method: "POST",
      body: JSON.stringify({ userMessage })
    })
};
