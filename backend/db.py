"""
SQLite storage for data that doesn't belong in the Obsidian vault:
- Calendar marks
- Pomodoro session history
"""

import sqlite3
from contextlib import contextmanager
from pathlib import Path

from backend.config import DB_PATH


def init_db():
    """Create tables if they don't exist."""
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)

    with get_conn() as conn:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS calendar_marks (
                date TEXT PRIMARY KEY,
                label TEXT DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS pomodoro_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                started_at TEXT NOT NULL,
                duration_seconds INTEGER NOT NULL,
                session_type TEXT NOT NULL DEFAULT 'work'
            );
        """)


@contextmanager
def get_conn():
    """Yield a SQLite connection with row_factory set."""
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()
