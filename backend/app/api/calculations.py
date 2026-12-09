from fastapi import APIRouter, Request

from app.api.routes import meta
from app.economics.calculation import CalculationInput, calculate
from app.schemas.contracts import Envelope, ErrorEnvelope, Reliability

router = APIRouter(responses={422: {"model": ErrorEnvelope}})


@router.post("/api/v1/scenarios/evaluate", response_model=Envelope[dict])
def evaluate(request: Request, body: CalculationInput) -> Envelope[dict]:
    metadata = meta(request)
    metadata.fixture |= any(
        facility.evidence.reliability == Reliability.FIXTURE
        for route in (body.baseline_route, body.proposed_route)
        if route is not None
        for facility in (route.origin, route.destination)
    )
    result = calculate(body)
    if metadata.fixture:
        result["limitations"].append(
            "Development fixture request. Facility locations are unverified."
        )
    return Envelope(data=result, meta=metadata)
