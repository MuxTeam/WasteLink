import json
import logging
from threading import Lock
from time import monotonic, perf_counter
from uuid import uuid4

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

from app.api.calculations import router as calculation_router
from app.api.facilities import router as facility_router
from app.api.routes import router
from app.api.routing import router as routing_router
from app.core.config import settings

logging.basicConfig(level=logging.INFO, format="%(message)s")
logger = logging.getLogger("wastelink")
CALCULATION_PATHS = {"/api/v1/routes", "/api/v1/scenarios/evaluate"}
CALCULATION_LIMIT = 30
RATE_WINDOW_SECONDS = 60
MAX_RATE_CLIENTS = 4096
rate_lock = Lock()
rate_window = -1
rate_counts: dict[str, int] = {}
app = FastAPI(title="WasteLink API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.middleware("http")
async def request_context(request: Request, call_next):
    request.state.request_id = str(uuid4())
    started = perf_counter()
    retry_after = (
        calculation_retry_after(request)
        if request.method == "POST" and request.url.path.rstrip("/") in CALCULATION_PATHS
        else None
    )
    if retry_after is None:
        response = await call_next(request)
    else:
        response = error(request, "RATE_LIMITED", "Too many calculation requests", 429)
        response.headers["Retry-After"] = str(retry_after)
    response.headers["X-Request-ID"] = request.state.request_id
    logger.info(
        json.dumps(
            {
                "request_id": request.state.request_id,
                "method": request.method,
                "path": request.url.path,
                "status": response.status_code,
                "duration_ms": round((perf_counter() - started) * 1000, 2),
            }
        )
    )
    return response


def calculation_retry_after(request: Request) -> int | None:
    global rate_window
    peer = request.client.host if request.client else "unknown"
    with rate_lock:
        window, elapsed = divmod(int(monotonic()), RATE_WINDOW_SECONDS)
        if window != rate_window:
            rate_counts.clear()
            rate_window = window
        if peer not in rate_counts and len(rate_counts) >= MAX_RATE_CLIENTS:
            return RATE_WINDOW_SECONDS - elapsed
        count = rate_counts.get(peer, 0)
        if count >= CALCULATION_LIMIT:
            return RATE_WINDOW_SECONDS - elapsed
        rate_counts[peer] = count + 1
    return None


def error(request: Request, code: str, message: str, status: int):
    return JSONResponse(
        status_code=status,
        content={
            "error": {"code": code, "message": message},
            "meta": {
                "request_id": getattr(request.state, "request_id", "unknown"),
                "fixture": settings.fixture_mode,
                "api_version": "v1",
            },
        },
    )


@app.exception_handler(RequestValidationError)
async def invalid(request: Request, exc: RequestValidationError):
    return error(request, "VALIDATION_ERROR", "Invalid request parameters", 422)


@app.exception_handler(HTTPException)
async def http_error(request: Request, exc: HTTPException):
    return error(request, "HTTP_ERROR", str(exc.detail), exc.status_code)


@app.exception_handler(Exception)
async def unexpected(request: Request, exc: Exception):
    logger.error(
        json.dumps(
            {
                "request_id": getattr(request.state, "request_id", "unknown"),
                "event": "unhandled_error",
                "type": type(exc).__name__,
            }
        )
    )
    return error(request, "INTERNAL_ERROR", "Unexpected service error", 500)


app.include_router(router)
app.include_router(facility_router)
app.include_router(routing_router)
app.include_router(calculation_router)
