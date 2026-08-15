from pathlib import Path

from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.main import app

frontend_dist = Path(__file__).resolve().parent.parent.parent / "frontend_dist"
app.mount("/assets", StaticFiles(directory=str(frontend_dist / "assets")), name="frontend-assets")


@app.get("/{full_path:path}", include_in_schema=False)
def spa_fallback(full_path: str) -> FileResponse:
    """Serves a matching static file if one exists, otherwise falls back to
    index.html so client-side routes (e.g. a direct load of /assistant) work."""
    candidate = frontend_dist / full_path
    if full_path and candidate.is_file():
        return FileResponse(candidate)
    return FileResponse(frontend_dist / "index.html")
