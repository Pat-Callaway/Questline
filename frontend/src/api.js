/**
 * API client for the QuestLine backend.
 *
 * In dev, Vite proxies /tasks, /quotes, /calendar to localhost:8000.
 * In production, these would hit the same origin or a configured base URL.
 */

const BASE = "";

export async function fetchTasks(roadmap = null) {
  const params = roadmap ? `?roadmap=${encodeURIComponent(roadmap)}` : "";
  const res = await fetch(`${BASE}/tasks${params}`);
  if (!res.ok) throw new Error(`Failed to fetch tasks: ${res.status}`);
  return res.json();
}

export async function toggleTask(taskId) {
  const res = await fetch(`${BASE}/tasks/${encodeURIComponent(taskId)}/toggle`, {
    method: "PATCH",
  });
  if (!res.ok) throw new Error(`Failed to toggle task: ${res.status}`);
  return res.json();
}

export async function fetchProgress() {
  const res = await fetch(`${BASE}/tasks/progress`);
  if (!res.ok) throw new Error(`Failed to fetch progress: ${res.status}`);
  return res.json();
}

export async function fetchRandomQuote() {
  const res = await fetch(`${BASE}/quotes/random`);
  if (!res.ok) throw new Error(`Failed to fetch quote: ${res.status}`);
  return res.json();
}

export async function fetchCalendarMarks(month = null, year = null) {
  const params = month && year ? `?month=${month}&year=${year}` : "";
  const res = await fetch(`${BASE}/calendar/marks${params}`);
  if (!res.ok) throw new Error(`Failed to fetch marks: ${res.status}`);
  return res.json();
}

export async function toggleCalendarMark(date, label = "") {
  const res = await fetch(`${BASE}/calendar/marks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ date, label }),
  });
  // 204 = deleted, 200 = created
  if (res.status === 204) return { deleted: true };
  if (!res.ok) throw new Error(`Failed to toggle mark: ${res.status}`);
  return res.json();
}
