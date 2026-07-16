from datetime import date

from fastapi import APIRouter, HTTPException

from backend.db import get_conn
from backend.models import CalendarMark

router = APIRouter(prefix="/calendar", tags=["calendar"])


@router.get("/marks", response_model=list[CalendarMark])
def list_marks(month: int | None = None, year: int | None = None):
    """
    List calendar marks. Optionally filter by month/year.
    """
    with get_conn() as conn:
        if month and year:
            # SQLite date format: YYYY-MM-DD
            prefix = f"{year:04d}-{month:02d}"
            rows = conn.execute(
                "SELECT date, label FROM calendar_marks WHERE date LIKE ?",
                (f"{prefix}%",),
            ).fetchall()
        else:
            rows = conn.execute("SELECT date, label FROM calendar_marks").fetchall()

    return [CalendarMark(date=row["date"], label=row["label"]) for row in rows]


@router.post("/marks", response_model=CalendarMark)
def toggle_mark(mark: CalendarMark):
    """
    Toggle a calendar mark. If the date exists, delete it. If not, create it.
    Returns the mark with its current state.
    """
    date_str = mark.date.isoformat()

    with get_conn() as conn:
        existing = conn.execute(
            "SELECT date FROM calendar_marks WHERE date = ?", (date_str,)
        ).fetchone()

        if existing:
            conn.execute("DELETE FROM calendar_marks WHERE date = ?", (date_str,))
            raise HTTPException(status_code=204)  # Deleted
        else:
            conn.execute(
                "INSERT INTO calendar_marks (date, label) VALUES (?, ?)",
                (date_str, mark.label or ""),
            )

    return mark


@router.delete("/marks/{mark_date}")
def delete_mark(mark_date: date):
    """Delete a specific calendar mark."""
    with get_conn() as conn:
        result = conn.execute(
            "DELETE FROM calendar_marks WHERE date = ?", (mark_date.isoformat(),)
        )
        if result.rowcount == 0:
            raise HTTPException(status_code=404, detail="Mark not found")

    return {"deleted": mark_date.isoformat()}
