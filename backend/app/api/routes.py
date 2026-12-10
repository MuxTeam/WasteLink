from fastapi import APIRouter, Query, Request
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.storage import load_facilities
from app.schemas.contracts import (
    Envelope,
    ErrorEnvelope,
    Evidence,
    Facility,
    Meta,
    Reliability,
    ScenarioInput,
)

router = APIRouter(responses={422: {"model": ErrorEnvelope}, 503: {"model": ErrorEnvelope}})


def meta(request: Request) -> Meta:
    return Meta(request_id=request.state.request_id, fixture=settings.fixture_mode)


@router.get("/health/live", response_model=Envelope[dict[str, str]])
def live(request: Request):
    return Envelope(data={"status": "alive"}, meta=meta(request))


@router.get("/health/ready", response_model=Envelope[dict[str, str | bool]])
def ready(request: Request):
    try:
        data_loaded = bool(load_facilities())
        return Envelope(
            data={"status": "ready" if data_loaded else "degraded", "data_loaded": data_loaded},
            meta=meta(request),
        )
    except (OSError, ValueError):
        return JSONResponse(
            status_code=503,
            content={
                "error": {"code": "NOT_READY", "message": "Facility file unavailable or invalid"},
                "meta": meta(request).model_dump(),
            },
        )


@router.get("/api/v1/facilities", response_model=Envelope[list[Facility]])
def facilities(
    request: Request,
    q: str = Query(default="", max_length=100),
    sector: str | None = Query(default=None, max_length=50),
):
    if settings.fixture_mode:
        records = [
            Facility(
                id=f"fixture-{i}",
                name=name,
                sector=kind,
                latitude=lat,
                longitude=lon,
                evidence=Evidence(
                    reliability=Reliability.FIXTURE,
                    limitations=["Synthetic development fixture; no industrial claims"],
                ),
            )
            for i, (name, kind, lat, lon) in enumerate(
                [
                    ("Demo · Rhine Materials", "Metals", 51.45, 6.74),
                    ("Demo · Ruhr Paperworks", "Paper", 51.51, 7.01),
                    ("Demo · West Glass Studio", "Glass", 51.26, 6.79),
                    ("Demo · Circular Polymers", "Plastics", 51.36, 7.13),
                ]
            )
        ]
    else:
        try:
            records = load_facilities()
        except (OSError, ValueError):
            return JSONResponse(
                status_code=503,
                content={
                    "error": {"code": "DATA_UNAVAILABLE", "message": "Facility store unavailable"},
                    "meta": meta(request).model_dump(),
                },
            )
    records = [
        f
        for f in records
        if q.casefold() in f.name.casefold() and (not sector or f.sector == sector)
    ]
    return Envelope(data=records[:500], meta=meta(request))


@router.post("/api/v1/scenarios", status_code=501, response_model=ErrorEnvelope)
def scenario(request: Request, body: ScenarioInput):
    return JSONResponse(
        status_code=501,
        content={
            "error": {"code": "ENGINE_NOT_IMPLEMENTED", "message": "Simulation begins in Sprint 2"},
            "meta": meta(request).model_dump(),
        },
    )
