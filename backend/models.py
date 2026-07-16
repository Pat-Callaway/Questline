from pydantic import BaseModel
from typing import Optional
from datetime import date


class Task(BaseModel):
    """A single checkbox task parsed from a roadmap markdown file."""
    id: str                  # "{filename}:{line_number}" — stable identifier
    roadmap: str             # Filename without extension (e.g. "Linux & Bash Roadmap")
    section: str             # Heading text (e.g. "Beginner — Live in the terminal")
    task: str                # The task text (markdown stripped)
    done: bool
    line_number: int         # 0-indexed line in the file — used for write-back
    file_path: str           # Absolute path to the source file


class RoadmapProgress(BaseModel):
    """Aggregated progress for a single roadmap file."""
    roadmap: str
    total: int
    done: int
    sections: dict[str, dict[str, int]]  # section_name -> {"total": n, "done": n}


class TaskToggleResponse(BaseModel):
    """Response after toggling a task's done state."""
    id: str
    done: bool


class CalendarMark(BaseModel):
    """A marked day on the calendar."""
    date: date
    label: Optional[str] = None


class Quote(BaseModel):
    """An inspirational quote."""
    text: str
    author: str
