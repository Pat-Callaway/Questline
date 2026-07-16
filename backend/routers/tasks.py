from fastapi import APIRouter, HTTPException

from backend.models import Task, TaskToggleResponse, RoadmapProgress
from backend.services.vault_parser import (
    parse_all_roadmaps,
    toggle_task_in_file,
    get_progress,
)

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("", response_model=list[Task])
def list_tasks(roadmap: str | None = None):
    """
    List all tasks from Obsidian roadmaps.
    Optionally filter by roadmap name.
    """
    tasks = parse_all_roadmaps()
    if roadmap:
        tasks = [t for t in tasks if t.roadmap == roadmap]
    return tasks


@router.patch("/{task_id}/toggle", response_model=TaskToggleResponse)
def toggle_task(task_id: str):
    """
    Toggle a task's checkbox in the source markdown file.
    task_id format: "Roadmap Name:line_number"
    """
    # Find the task to get its file path and line number
    all_tasks = parse_all_roadmaps()
    task = next((t for t in all_tasks if t.id == task_id), None)

    if not task:
        raise HTTPException(status_code=404, detail=f"Task '{task_id}' not found")

    try:
        new_state = toggle_task_in_file(task.file_path, task.line_number)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return TaskToggleResponse(id=task_id, done=new_state)


@router.get("/progress", response_model=list[RoadmapProgress])
def list_progress():
    """Get aggregated progress across all roadmaps."""
    return get_progress()
