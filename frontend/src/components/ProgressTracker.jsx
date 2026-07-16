import { useMemo } from "react";
import PixelBox from "./PixelBox";
import { C, PX, roadmapColor } from "../theme";

function PixelBar({ value, max, color = C.green, height = 8 }) {
  const blocks = 10;
  const filled = max ? Math.round((value / max) * blocks) : 0;
  return (
    <div style={{ display: "flex", gap: 2 }}>
      {Array.from({ length: blocks }).map((_, i) => (
        <div key={i} style={{
          width: "100%", height,
          background: i < filled ? color : "rgba(255,255,255,0.06)",
          transition: "background 0.2s",
        }} />
      ))}
    </div>
  );
}

export default function ProgressTracker({ progress, selectedRoadmap, onSelectRoadmap }) {
  const totalDone = useMemo(() => progress.reduce((s, r) => s + r.done, 0), [progress]);
  const totalAll = useMemo(() => progress.reduce((s, r) => s + r.total, 0), [progress]);
  const pct = totalAll ? Math.round((totalDone / totalAll) * 100) : 0;
  const level = Math.floor(pct / 10);

  // If a roadmap is selected, show its section breakdown; otherwise show roadmap overview
  const selected = selectedRoadmap ? progress.find((r) => r.roadmap === selectedRoadmap) : null;

  return (
    <PixelBox title="QUEST LOG" titleColor={C.green} color={C.darkGreen}>
      {/* Overall stats */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <div style={{
          width: 48, height: 48, background: C.bg,
          border: `2px solid ${C.green}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: PX, fontSize: 16, color: C.green,
          boxShadow: `0 0 8px ${C.green}30`,
          flexShrink: 0,
        }}>
          {level}
        </div>
        <div>
          <div style={{ fontFamily: PX, fontSize: 8, color: C.green }}>LVL {level} CODER</div>
          <div style={{ fontFamily: PX, fontSize: 7, color: C.dim, marginTop: 4 }}>
            XP: {totalDone}/{totalAll} ({pct}%)
          </div>
        </div>
      </div>

      <PixelBar value={totalDone} max={totalAll} color={C.green} height={10} />

      {/* Roadmap list or section breakdown */}
      <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
        {selected ? (
          <>
            <button
              onClick={() => onSelectRoadmap(null)}
              style={{
                fontFamily: PX, fontSize: 7, color: C.cyan, background: "none",
                border: "none", cursor: "pointer", textAlign: "left", padding: 0, marginBottom: 4,
              }}
            >
              &lt;&lt; ALL QUESTS
            </button>
            {Object.entries(selected.sections).map(([section, { total, done }]) => (
              <div key={section}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontFamily: PX, fontSize: 6, color: C.text, maxWidth: "70%", lineHeight: 1.6 }}>
                    {section}
                  </span>
                  <span style={{ fontFamily: PX, fontSize: 7, color: C.dim }}>{done}/{total}</span>
                </div>
                <PixelBar value={done} max={total} color={C.cyan} />
              </div>
            ))}
          </>
        ) : (
          progress.map((r, i) => (
            <div
              key={r.roadmap}
              onClick={() => onSelectRoadmap(r.roadmap)}
              style={{ cursor: "pointer" }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontFamily: PX, fontSize: 6, color: roadmapColor(i), lineHeight: 1.6 }}>
                  {r.roadmap.replace(" Roadmap", "")}
                </span>
                <span style={{ fontFamily: PX, fontSize: 7, color: C.dim }}>{r.done}/{r.total}</span>
              </div>
              <PixelBar value={r.done} max={r.total} color={roadmapColor(i)} />
            </div>
          ))
        )}
      </div>

      <div style={{
        marginTop: 14, padding: "6px 8px", background: C.bg,
        border: `1px solid ${C.border}`,
        fontFamily: PX, fontSize: 6, color: C.dim,
      }}>
        SRC: ~/SECOND-BRAIN/ROADMAPS/
      </div>
    </PixelBox>
  );
}
