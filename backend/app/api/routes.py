from fastapi import APIRouter, Query, Request
from fastapi.responses import JSONResponse
from sqlalchemy import select, text
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import settings
from app.core.database import SessionLocal, engine
from app.models.entities import Facility as FacilityRow
from app.models.entities import Source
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


@router.get("/health/ready", response_model=Envelope[dict[str, str]])
def ready(request: Request):
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT PostGIS_Version()"))
            connection.execute(text("SELECT id FROM facilities LIMIT 1"))
        return Envelope(data={"status": "ready"}, meta=meta(request))
    except SQLAlchemyError:
        return JSONResponse(
            status_code=503,
            content={
                "error": {"code": "NOT_READY", "message": "Database or migration unavailable"},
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
            with SessionLocal() as session:
                statement = select(FacilityRow, Source).join(Source).order_by(FacilityRow.id)
                if q:
                    statement = statement.where(FacilityRow.name.icontains(q, autoescape=True))
                if sector:
                    statement = statement.where(FacilityRow.sector == sector)
                rows = session.execute(statement.limit(500)).all()
                records = [
                    Facility(
                        id=f.id,
                        name=f.name,
                        sector=f.sector,
                        latitude=f.latitude,
                        longitude=f.longitude,
                        evidence=Evidence(
                            source_url=s.url,
                            reporting_date=f.reporting_date,
                            reliability=Reliability.SOURCED,
                            limitations=["Reported facility; supply and demand unverified"],
                        ),
                    )
                    for f, s in rows
                ]
        except SQLAlchemyError:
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
    return Envelope(data=records, meta=meta(request))


@router.post("/api/v1/scenarios", status_code=501, response_model=ErrorEnvelope)
def scenario(request: Request, body: ScenarioInput):
    return JSONResponse(
        status_code=501,
        content={
            "error": {"code": "ENGINE_NOT_IMPLEMENTED", "message": "Simulation begins in Sprint 2"},
            "meta": meta(request).model_dump(),
        },
    )
