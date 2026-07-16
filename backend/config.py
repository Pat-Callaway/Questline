from pathlib import Path

# --- Vault Configuration ---
VAULT_ROOT = Path.home() / "second-brain"
ROADMAPS_DIR = VAULT_ROOT / "Roadmaps"

# Files to skip (not roadmaps)
SKIP_FILES = {"00 - Home.md"}

# --- Database ---
DB_PATH = Path(__file__).parent / "data" / "questline.db"

# --- Quotes ---
QUOTE_TAGS = ["technology", "programming", "science"]
