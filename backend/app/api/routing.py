from fastapi import APIRouter, Request

from app.api.routes import meta
from app.logistics.osrm import road_route
from app.schemas.contracts import Envelope, ErrorEnvelope, Reliability, RouteRequest, RouteResult

router = APIRouter(responses={422: {"model": ErrorEnvelope}})


@router.post("/api/v1/routes", response_model=Envelope[RouteResult])
def route(request: Request, body: RouteRequest) -> Envelope[RouteResult]:
    metadata = meta(request)
    if Reliability.FIXTURE in (
        body.origin.evidence.reliability,
        body.destination.evidence.reliability,
    ):
        metadata.fixture = True
    result = road_route(body)
    if metadata.fixture:
        result.limitations.append("Development fixture request. Facility locations are unverified.")
    return Envelope(data=result, meta=metadata)
