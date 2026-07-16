import { useState, useEffect, useCallback } from "react";
import { C, PX } from "./theme";
import { fetchTasks, fetchProgress, toggleTask } from "./api";
import PomodoroTimer from "./components/PomodoroTimer";
import QuoteWidget from "./components/QuoteWidget";
import ProgressTracker from "./components/ProgressTracker";
import TaskList from "./components/TaskList";
import MiniCalendar from "./components/MiniCalendar";
import Scanlines from "./components/Scanlines";

const MONTHS_FULL = [
  "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
  "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [progress, setProgress] = useState([]);
  const [roadmaps, setRoadmaps] = useState([]);
  const [selectedRoadmap, setSelectedRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState(null);

  // Load tasks and progress
  const loadData = useCallback(async () => {
    try {
      setError(null);
      const [taskData, progressData] = await Promise.all([
        fetchTasks(selectedRoadmap),
        fetchProgress(),
      ]);
      setTasks(taskData);
      setProgress(progressData);

      // Extract unique roadmap names
      const names = progressData.map((r) => r.roadmap);
      setRoadmaps(names);
    } catch (err) {
      console.error("Failed to load data:", err);
      setError("CONNECTION LOST — IS THE BACKEND RUNNING?");
    } finally {
      setLoading(false);
    }
  }, [selectedRoadmap]);

  useEffect(() => { loadData(); }, [loadData]);

  // Toggle a task — writes back to the Obsidian vault
  const handleToggle = async (taskId) => {
    setSyncing(true);
    try {
      await toggleTask(taskId);
      // Reload data to get fresh state from vault
      await loadData();
    } catch (err) {
      console.error("Toggle failed:", err);
    } finally {
      setSyncing(false);
    }
  };

  const handleSelectRoadmap = (roadmap) => {
    setSelectedRoadmap(roadmap);
  };

  const now = new Date();

  if (error) {
    return (
      <div style={{
        minHeight: "100vh", background: C.bg, display: "flex",
        alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16,
      }}>
        <div style={{ fontFamily: PX, fontSize: 12, color: C.red, textAlign: "center" }}>
          ⚠ GAME OVER ⚠
        </div>
        <div style={{ fontFamily: PX, fontSize: 8, color: C.dim, textAlign: "center", maxWidth: 400, lineHeight: 2 }}>
          {error}
        </div>
        <button onClick={() => { setLoading(true); loadData(); }}
          style={{
            fontFamily: PX, fontSize: 8, padding: "8px 16px",
            background: C.green, color: "#fff", border: "none", cursor: "pointer",
          }}>
          RETRY
        </button>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: "100vh", background: C.bg, color: C.text,
      fontFamily: PX, padding: "20px 16px",
      maxWidth: 1200, margin: "0 auto",
    }}>
      <Scanlines />

      {/* Header */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        marginBottom: 24, paddingBottom: 12,
        borderBottom: `2px dashed ${C.border}`,
      }}>
        <div>
          <h1 style={{
            fontFamily: PX, fontSize: 16, margin: 0, color: C.yellow,
            textShadow: `2px 2px 0px ${C.orange}, 0 0 12px ${C.yellow}30`,
            letterSpacing: 2,
          }}>
            QUESTLINE
          </h1>
          <p style={{ fontFamily: PX, fontSize: 7, color: C.dim, margin: "8px 0 0" }}>
            {MONTHS_FULL[now.getMonth()]} {now.getDate()}, {now.getFullYear()} — PRESS START
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{
            width: 8, height: 8,
            background: loading ? C.yellow : C.green,
            boxShadow: `0 0 6px ${loading ? C.yellow : C.green}`,
          }} />
          <span style={{ fontFamily: PX, fontSize: 6, color: C.dim }}>
            {loading ? "LOADING" : syncing ? "SYNCING" : "CONNECTED"}
          </span>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 60 }}>
          <div style={{ fontFamily: PX, fontSize: 10, color: C.yellow }}>LOADING QUEST DATA...</div>
        </div>
      ) : (
        <div style={{
          display: "grid",
          gridTemplateColumns: "280px 1fr 300px",
          gap: 16,
          alignItems: "start",
        }}>
          {/* Left column */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <PomodoroTimer />
            <QuoteWidget />
          </div>

          {/* Center column */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <TaskList
              tasks={tasks}
              roadmaps={roadmaps}
              selectedRoadmap={selectedRoadmap}
              onSelectRoadmap={handleSelectRoadmap}
              onToggle={handleToggle}
              loading={syncing}
            />
          </div>

          {/* Right column */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <ProgressTracker
              progress={progress}
              selectedRoadmap={selectedRoadmap}
              onSelectRoadmap={handleSelectRoadmap}
            />
            <MiniCalendar />
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{
        marginTop: 24, paddingTop: 12,
        borderTop: `2px dashed ${C.border}`,
        fontFamily: PX, fontSize: 6, color: C.border,
        textAlign: "center",
      }}>
        ©2026 QUESTLINE v0.1 — INSERT COIN TO CONTINUE
      </div>
    </div>
  );
}
