# QuestLine

Personal productivity dashboard powered by your Obsidian vault, styled as a retro 8-bit game.

## Features

- **Focus timer** — Pomodoro-style work/break sessions with an animated pixel sprite that reacts
  to timer state (idle, working, celebrating on session completion)
- **Task list** — roadmap tasks pulled straight from your Obsidian vault, with two-way sync
  (checking a task off in the UI writes back to the markdown file)
- **Progress tracker** — per-roadmap completion bars
- **Mini calendar** — mark and track days
- **Quote widget** — rotating tech/programming quotes

## Quick Start

### Backend (API)

```bash
# 1. Clone/copy to your machine
cd questline

# 2. Create a virtual environment
python -m venv .venv
source .venv/bin/activate  # or .venv\Scripts\activate on Windows

# 3. Install dependencies
pip install -r requirements.txt

# 4. Update vault path (if different)
# Edit backend/config.py → VAULT_ROOT

# 5. Run the API
uvicorn backend.main:app --reload

# API docs available at http://localhost:8000/docs
```

### Frontend (dashboard UI)

```bash
cd frontend
npm install
npm run dev

# Dashboard available at http://localhost:5173
# Requires the backend API running (see above) for data to load
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/tasks` | List all roadmap tasks (optional `?roadmap=` filter) |
| PATCH | `/tasks/{id}/toggle` | Toggle a task checkbox in the vault |
| GET | `/tasks/progress` | Aggregated progress per roadmap |
| GET | `/quotes/random` | Random tech/programming quote |
| GET | `/calendar/marks` | List marked days (optional `?month=&year=` filter) |
| POST | `/calendar/marks` | Toggle a calendar mark |
| DELETE | `/calendar/marks/{date}` | Delete a specific mark |
| GET | `/health` | Health check |

## Architecture

- **Backend**: FastAPI (`backend/`)
  - **Vault parser** reads `~/second-brain/Roadmaps/*.md` on every request (no caching yet — fine for 13 files)
  - **Two-way sync**: toggling a task writes `[x]`/`[ ]` back to the markdown file
  - **SQLite** stores calendar marks and pomodoro session history
  - **Quotes** proxied from ZenQuotes API with local fallback
- **Frontend**: React + Vite (`frontend/`)
  - Retro 8-bit UI — shared pixel theme/palette in `frontend/src/theme.js`
  - Talks to the backend over the endpoints listed above (`frontend/src/api.js`)
