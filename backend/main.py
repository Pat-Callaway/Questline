"""
QuestLine — FastAPI Backend

Serves as the bridge between the React frontend, the Obsidian vault,
and local SQLite storage.

Run with: uvicorn backend.main:app --reload
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.db import init_db
from backend.routers import tasks, quotes, calendar

app = FastAPI(
    title="QuestLine",
    description="Personal productivity dashboard backed by an Obsidian vault",
    version="0.1.0",
)

# CORS — allow the React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routers
app.include_router(tasks.router)
app.include_router(quotes.router)
app.include_router(calendar.router)


@app.on_event("startup")
def on_startup():
    init_db()


@app.get("/health")
def health():
    return {"status": "ok", "version": "0.1.0"}
