import { useState } from "react";
import PixelBox from "./PixelBox";
import { C, PX, pixBtn, pixInput, roadmapColor } from "../theme";

export default function TaskList({ tasks, roadmaps, selectedRoadmap, onSelectRoadmap, onToggle, loading }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = tasks.filter((t) => {
    if (filter === "active" && t.done) return false;
    if (filter === "done" && !t.done) return false;
    if (search && !t.task.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  // Group by section for display
  const grouped = {};
  filtered.forEach((t) => {
    if (!grouped[t.section]) grouped[t.section] = [];
    grouped[t.section].push(t);
  });

  return (
    <PixelBox title="INVENTORY" titleColor={C.orange} color="#6a4420">
      {/* Roadmap selector */}
      <div style={{ marginBottom: 12 }}>
        <select
          value={selectedRoadmap || ""}
          onChange={(e) => onSelectRoadmap(e.target.value || null)}
          style={pixInput({ width: "100%", fontSize: 7, marginBottom: 8 })}
        >
          <option value="">ALL ROADMAPS</option>
          {roadmaps.map((r, i) => (
            <option key={r} value={r}>{r.replace(" Roadmap", "").toUpperCase()}</option>
          ))}
        </select>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>
        {["all", "active", "done"].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            style={{
              ...pixBtn(filter === f ? C.orange : C.border),
              fontSize: 7, padding: "4px 8px", flex: 1,
              opacity: filter === f ? 1 : 0.6,
            }}>
            {f.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Search */}
      <input
        style={pixInput({ width: "100%", marginBottom: 10 })}
        placeholder="SEARCH TASKS..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Task count */}
      <div style={{ fontFamily: PX, fontSize: 7, color: C.dim, marginBottom: 10 }}>
        {filtered.length} TASK{filtered.length !== 1 ? "S" : ""}
        {loading && " — SYNCING..."}
      </div>

      {/* Task list */}
      <div style={{ maxHeight: 420, overflowY: "auto", display: "flex", flexDirection: "column", gap: 2 }}>
        {Object.entries(grouped).map(([section, sectionTasks]) => (
          <div key={section}>
            <div style={{
              fontFamily: PX, fontSize: 6, color: C.cyan, padding: "8px 4px 4px",
              borderBottom: `1px solid ${C.border}`, marginBottom: 4, lineHeight: 1.6,
            }}>
              {section}
            </div>
            {sectionTasks.map((t) => (
              <div
                key={t.id}
                onClick={() => onToggle(t.id)}
                style={{
                  display: "flex", alignItems: "flex-start", gap: 8,
                  padding: "6px 8px", cursor: "pointer",
                  background: t.done ? "rgba(56,183,100,0.08)" : "rgba(255,255,255,0.02)",
                  borderLeft: `3px solid ${t.done ? C.green : C.border}`,
                  transition: "all 0.15s",
                }}
              >
                <span style={{ fontFamily: PX, fontSize: 10, width: 16, textAlign: "center", flexShrink: 0, marginTop: 2 }}>
                  {t.done ? "☑" : "☐"}
                </span>
                <span style={{
                  fontFamily: PX, fontSize: 7, flex: 1,
                  color: t.done ? C.dim : C.text,
                  textDecoration: t.done ? "line-through" : "none",
                  lineHeight: 1.8,
                }}>
                  {t.task}
                </span>
              </div>
            ))}
          </div>
        ))}

        {filtered.length === 0 && (
          <div style={{ fontFamily: PX, fontSize: 7, color: C.dim, textAlign: "center", padding: 20 }}>
            {search ? "NO MATCHING TASKS" : "NO TASKS FOUND"}
          </div>
        )}
      </div>
    </PixelBox>
  );
}
