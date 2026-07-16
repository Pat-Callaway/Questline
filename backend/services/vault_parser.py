"""
Obsidian vault parser.

Reads roadmap markdown files and extracts checkbox tasks.
Supports two-way sync by tracking line numbers for write-back.

Task ID format: "{filename_stem}:{line_number}"
This is stable as long as lines aren't inserted/deleted above the task
in an external editor. A file-hash check could detect drift, but for
a personal tool this is a reasonable tradeoff.
"""

import re
from pathlib import Path

from backend.config import ROADMAPS_DIR, SKIP_FILES
from backend.models import Task, RoadmapProgress

# Matches lines like: - [ ] Some task text  or  - [x] Done task
CHECKBOX_RE = re.compile(r"^(\s*)-\s*\[([ xX])\]\s+(.+)$")

# Matches markdown headings, strips emoji prefixes
HEADING_RE = re.compile(r"^(#{1,6})\s+(?:[\U0001f300-\U0001fAFF\u2600-\u27BF]\s*)?(.+)$")


def parse_roadmap(file_path: Path) -> list[Task]:
    """Parse a single roadmap file into a list of Task objects."""
    tasks = []
    current_section = "Uncategorized"
    stem = file_path.stem  # e.g. "Linux & Bash Roadmap"

    lines = file_path.read_text(encoding="utf-8").splitlines()

    for line_num, line in enumerate(lines):
        # Track current section heading
        heading_match = HEADING_RE.match(line)
        if heading_match:
            level = len(heading_match.group(1))
            # Use h2+ as sections (h1 is the doc title)
            if level >= 2:
                current_section = heading_match.group(2).strip()
            continue

        # Check for task checkbox
        cb_match = CHECKBOX_RE.match(line)
        if cb_match:
            done = cb_match.group(2).lower() == "x"
            task_text = cb_match.group(3).strip()

            tasks.append(Task(
                id=f"{stem}:{line_num}",
                roadmap=stem,
                section=current_section,
                task=task_text,
                done=done,
                line_number=line_num,
                file_path=str(file_path),
            ))

    return tasks


def parse_all_roadmaps() -> list[Task]:
    """Parse every roadmap file in the configured directory."""
    all_tasks = []

    if not ROADMAPS_DIR.exists():
        return all_tasks

    for md_file in sorted(ROADMAPS_DIR.glob("*.md")):
        if md_file.name in SKIP_FILES:
            continue
        all_tasks.extend(parse_roadmap(md_file))

    return all_tasks


def toggle_task_in_file(file_path: str, line_number: int) -> bool:
    """
    Toggle a checkbox on a specific line in a markdown file.
    Returns the new 'done' state.

    This is the write-back mechanism for two-way sync.
    Reads the full file, flips the checkbox on the target line, writes it back.
    """
    path = Path(file_path)
    lines = path.read_text(encoding="utf-8").splitlines()

    if line_number < 0 or line_number >= len(lines):
        raise ValueError(f"Line {line_number} out of range for {file_path}")

    line = lines[line_number]
    cb_match = CHECKBOX_RE.match(line)

    if not cb_match:
        raise ValueError(
            f"Line {line_number} in {file_path} is not a checkbox: {line!r}"
        )

    currently_done = cb_match.group(2).lower() == "x"
    new_state = not currently_done

    # Swap [ ] <-> [x]
    if new_state:
        lines[line_number] = line.replace("[ ]", "[x]", 1)
    else:
        # Handle both [x] and [X]
        lines[line_number] = re.sub(r"\[[xX]\]", "[ ]", line, count=1)

    path.write_text("\n".join(lines) + "\n", encoding="utf-8")

    return new_state


def get_progress() -> list[RoadmapProgress]:
    """Calculate per-roadmap and per-section progress."""
    all_tasks = parse_all_roadmaps()

    # Group by roadmap
    roadmaps: dict[str, list[Task]] = {}
    for t in all_tasks:
        roadmaps.setdefault(t.roadmap, []).append(t)

    progress = []
    for roadmap_name, tasks in roadmaps.items():
        sections: dict[str, dict[str, int]] = {}
        for t in tasks:
            if t.section not in sections:
                sections[t.section] = {"total": 0, "done": 0}
            sections[t.section]["total"] += 1
            if t.done:
                sections[t.section]["done"] += 1

        progress.append(RoadmapProgress(
            roadmap=roadmap_name,
            total=len(tasks),
            done=sum(1 for t in tasks if t.done),
            sections=sections,
        ))

    return progress
