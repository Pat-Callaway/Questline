import random

import httpx
from fastapi import APIRouter

from backend.models import Quote

router = APIRouter(prefix="/quotes", tags=["quotes"])

# Fallback quotes if the API is unreachable
FALLBACK_QUOTES = [
    Quote(text="First, solve the problem. Then, write the code.", author="John Johnson"),
    Quote(text="Make it work, make it right, make it fast.", author="Kent Beck"),
    Quote(text="Simplicity is the soul of efficiency.", author="Austin Freeman"),
    Quote(text="Talk is cheap. Show me the code.", author="Linus Torvalds"),
    Quote(text="Deleted code is debugged code.", author="Jeff Sickel"),
    Quote(text="The best error message is the one that never shows up.", author="Thomas Fuchs"),
    Quote(
        text="Any fool can write code that a computer can understand. "
             "Good programmers write code that humans can understand.",
        author="Martin Fowler",
    ),
]


@router.get("/random", response_model=Quote)
async def random_quote():
    """
    Fetch a random inspirational quote.
    Tries ZenQuotes API first, falls back to local list.
    """
    try:
        async with httpx.AsyncClient(timeout=3.0) as client:
            resp = await client.get("https://zenquotes.io/api/random")
            resp.raise_for_status()
            data = resp.json()
            if data and isinstance(data, list) and data[0].get("q"):
                return Quote(text=data[0]["q"], author=data[0].get("a", "Unknown"))
    except Exception:
        pass

    return random.choice(FALLBACK_QUOTES)
