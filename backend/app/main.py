from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.api import get_api_router
from app.core.config import get_settings
from app.ops import store


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title=settings.service_name, version=settings.version)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_allow_origins,
        allow_methods=["GET", "POST"],
        allow_headers=["*"],
    )

    @app.middleware("http")
    async def no_store_cache(request: Request, call_next):
        response = await call_next(request)
        if request.url.path.startswith("/ops") or request.url.path.startswith("/health"):
            response.headers["Cache-Control"] = "no-store"
        return response

    app.include_router(get_api_router())
    store.seed_baseline()
    return app


app = create_app()
