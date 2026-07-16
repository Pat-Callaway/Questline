import { useState, useEffect } from "react";
import PixelBox from "./PixelBox";
import PixelSprite from "./PixelSprite";
import { C, PX, pixBtn } from "../theme";

const pad = (n) => String(n).padStart(2, "0");

export default function PomodoroTimer() {
  const WORK = 25 * 60;
  const BREAK = 5 * 60;
  const [secondsLeft, setSecondsLeft] = useState(WORK);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [blink, setBlink] = useState(true);
  const [celebrating, setCelebrating] = useState(false);

  const total = isBreak ? BREAK : WORK;

  useEffect(() => {
    if (!isRunning) return;
    if (secondsLeft <= 0) {
      if (!isBreak) {
        setSessions((s) => s + 1);
        setCelebrating(true);
        setTimeout(() => setCelebrating(false), 3000);
      }
      setIsBreak((b) => !b);
      setSecondsLeft(isBreak ? WORK : BREAK);
      setIsRunning(false);
      return;
    }
    const id = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [isRunning, secondsLeft, isBreak]);

  useEffect(() => {
    const id = setInterval(() => setBlink((b) => !b), 500);
    return () => clearInterval(id);
  }, []);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const hearts = 4;
  const filledHearts = Math.ceil((secondsLeft / total) * hearts);
  const spriteState = celebrating ? "celebrate" : isRunning ? "working" : "idle";

  return (
    <PixelBox
      title={isBreak ? ">> BREAK <<" : ">> FOCUS <<"}
      titleColor={isBreak ? C.green : C.red}
      color={isBreak ? C.darkGreen : "#5a3a5e"}
    >
      <div style={{ textAlign: "center", paddingTop: 8 }}>
        <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 16 }}>
          {Array.from({ length: hearts }).map((_, i) => (
            <span key={i} style={{ fontSize: 18, filter: i < filledHearts ? "none" : "grayscale(1) opacity(0.3)" }}>
              {i < filledHearts ? "❤️" : "🖤"}
            </span>
          ))}
        </div>

        <PixelSprite state={spriteState} />

        <div style={{
          fontFamily: PX, fontSize: 32, color: isBreak ? C.green : C.yellow,
          letterSpacing: 4, marginBottom: 6,
          textShadow: `0 0 10px ${isBreak ? C.green : C.yellow}40`,
        }}>
          {pad(mins)}{blink || isRunning ? ":" : " "}{pad(secs)}
        </div>

        <div style={{ fontFamily: PX, fontSize: 7, color: C.dim, marginBottom: 16 }}>
          SESSION {sessions + 1} {isRunning ? "- ACTIVE" : "- PAUSED"}
        </div>

        <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
          <button onClick={() => setIsRunning(!isRunning)} style={pixBtn(isRunning ? C.red : C.green)}>
            {isRunning ? "PAUSE" : "START"}
          </button>
          <button onClick={() => { setIsRunning(false); setSecondsLeft(isBreak ? BREAK : WORK); }} style={pixBtn(C.dim)}>
            RESET
          </button>
        </div>

        {sessions > 0 && (
          <div style={{ fontFamily: PX, fontSize: 7, color: C.green, marginTop: 12 }}>
            ★ {sessions} SESSION{sessions !== 1 ? "S" : ""} COMPLETE ★
          </div>
        )}
      </div>
    </PixelBox>
  );
}
