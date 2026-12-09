import json
import logging
from time import perf_counter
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
    response = await call_next(request)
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
