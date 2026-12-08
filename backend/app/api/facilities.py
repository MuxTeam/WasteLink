"""Person 1 facility details and the previously agreed profile contract."""

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import JSONResponse

from app.api.routes import facilities, meta
from app.core.config import settings
from app.core.storage import load_facilities
from app.intelligence.profiles import Profile, build_profile
from app.schemas.contracts import Envelope, ErrorEnvelope, Facility

router = APIRouter(responses={404: {"model": ErrorEnvelope}, 503: {"model": ErrorEnvelope}})


def unavailable(request: Request):
    return JSONResponse(
        status_code=503,
        content={
            "error": {"code": "DATA_UNAVAILABLE", "message": "Facility store unavailable"},
            "meta": meta(request).model_dump(),
        },
    )


def find_facility(request: Request, facility_id: str) -> Facility:
    if settings.fixture_mode:
        records = facilities(request, q="", sector=None).data
    else:
        records = load_facilities()
    for facility in records:
        if facility.id == facility_id:
            return facility
    raise HTTPException(status_code=404, detail="Facility not found")


@router.get("/api/v1/facilities/{facility_id}", response_model=Envelope[Facility])
def detail(request: Request, facility_id: str):
    try:
        return Envelope(data=find_facility(request, facility_id), meta=meta(request))
    except (OSError, ValueError):
        return unavailable(request)


@router.get("/api/v1/facilities/{facility_id}/profile", response_model=Envelope[Profile])
def profile(request: Request, facility_id: str):
    try:
        facility = find_facility(request, facility_id)
        return Envelope(
            data=build_profile(facility, fixture=settings.fixture_mode), meta=meta(request)
        )
    except (OSError, ValueError, KeyError, TypeError):
        return unavailable(request)
