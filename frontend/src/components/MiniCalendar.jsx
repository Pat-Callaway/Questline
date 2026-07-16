import { useState, useEffect, useCallback } from "react";
import PixelBox from "./PixelBox";
import { C, PX, pixBtn } from "../theme";
import { fetchCalendarMarks, toggleCalendarMark } from "../api";

const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function getMonthData(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  return { firstDay, daysInMonth };
}

export default function MiniCalendar() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [marks, setMarks] = useState(new Set());

  // Fetch marks from backend when month/year changes
  const loadMarks = useCallback(async () => {
    try {
      const data = await fetchCalendarMarks(month + 1, year); // API uses 1-indexed months
      setMarks(new Set(data.map((m) => m.date)));
    } catch (err) {
      console.error("Failed to load calendar marks:", err);
    }
  }, [month, year]);

  useEffect(() => { loadMarks(); }, [loadMarks]);

  const handleToggle = async (day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    try {
      await toggleCalendarMark(dateStr);
      // Optimistically update
      setMarks((prev) => {
        const next = new Set(prev);
        if (next.has(dateStr)) next.delete(dateStr);
        else next.add(dateStr);
        return next;
      });
    } catch (err) {
      console.error("Failed to toggle mark:", err);
    }
  };

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(year - 1); }
    else setMonth(month - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(year + 1); }
    else setMonth(month + 1);
  };

  const { firstDay, daysInMonth } = getMonthData(year, month);
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(<div key={`e${i}`} />);
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const isToday = dateStr === todayStr;
    const isMarked = marks.has(dateStr);
    cells.push(
      <div
        key={d}
        onClick={() => handleToggle(d)}
        style={{
          width: "100%", aspectRatio: "1",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: PX, fontSize: 7, cursor: "pointer",
          background: isMarked ? C.purple : isToday ? C.blue : "transparent",
          color: isMarked || isToday ? "#fff" : C.dim,
          border: isToday && !isMarked ? `1px solid ${C.cyan}` : "1px solid transparent",
          boxShadow: isMarked ? `0 0 6px ${C.purple}50` : "none",
          transition: "all 0.1s",
        }}
      >
        {d}
      </div>
    );
  }

  const markedCount = marks.size;

  return (
    <PixelBox title="MAP" titleColor={C.purple} color="#5a3a6e">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <button onClick={prevMonth} style={{ ...pixBtn(C.border), padding: "2px 8px", fontSize: 8 }}>&lt;</button>
        <span style={{ fontFamily: PX, fontSize: 8, color: C.text }}>{MONTHS[month]} {year}</span>
        <button onClick={nextMonth} style={{ ...pixBtn(C.border), padding: "2px 8px", fontSize: 8 }}>&gt;</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2, textAlign: "center" }}>
        {DAYS.map((d) => (
          <div key={d} style={{ fontFamily: PX, fontSize: 6, color: C.border, padding: "4px 0" }}>{d}</div>
        ))}
        {cells}
      </div>
      <div style={{ fontFamily: PX, fontSize: 6, color: C.dim, marginTop: 8, textAlign: "center" }}>
        {markedCount} DAY{markedCount !== 1 ? "S" : ""} MARKED
      </div>
    </PixelBox>
  );
}
