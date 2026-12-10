import json
import os
from datetime import UTC, datetime
from decimal import Decimal, DecimalException
from http.client import HTTPException
from urllib.error import HTTPError, URLError
from urllib.request import urlopen

from pydantic import HttpUrl, ValidationError

from app.matching.engine import geographic_distance_km
from app.schemas.contracts import Evidence, RouteRequest, RouteResult

PROFILE = "driving"
TIMEOUT_SECONDS = 5
MAX_RESPONSE_BYTES = 64 * 1024
OFFLINE_ROAD_FACTOR = Decimal("1.3")


def unavailable(reason: str) -> RouteResult:
    return RouteResult(status="incomplete", limitations=[f"Routing unavailable. {reason}"])


def estimate_route(body: RouteRequest) -> RouteResult:
    geographic_km = Decimal(str(geographic_distance_km(body.origin, body.destination)))
    return RouteResult(
        status="complete",
        distance_km=round(geographic_km * OFFLINE_ROAD_FACTOR, 3),
        estimated_offline=True,
        limitations=[
            "Offline estimate: Haversine distance × 1.3 (assumed road factor).",
            "Road access, truck suitability and travel time are unknown.",
        ],
    )


def road_route(body: RouteRequest, *, allow_offline: bool = False) -> RouteResult:
    def provider_unreachable(reason: str) -> RouteResult:
        return estimate_route(body) if allow_offline else unavailable(reason)

    configured_url = os.environ.get("OSRM_BASE_URL", "").strip()
    if not configured_url:
        return provider_unreachable("OSRM is not configured.")
    try:
        base_url = HttpUrl(configured_url)
    except ValidationError:
        return unavailable("The OSRM base URL is invalid.")
    if any(
        part is not None
        for part in (base_url.username, base_url.password, base_url.query, base_url.fragment)
    ):
        return unavailable("The OSRM base URL is invalid.")

    # Send coordinates only. Facility names, IDs, evidence and scenario fields stay local.
    coordinates = ";".join(
        f"{Decimal(str(facility.longitude)):f},{Decimal(str(facility.latitude)):f}"
        for facility in (body.origin, body.destination)
    )
    base = str(base_url).rstrip("/")
    url = f"{base}/route/v1/{PROFILE}/{coordinates}?overview=false"
    try:
        http_status = 200
        try:
            with urlopen(url, timeout=TIMEOUT_SECONDS) as response:
                raw = response.read(MAX_RESPONSE_BYTES + 1)
        except HTTPError as exc:
            with exc:
                http_status = exc.code
                if http_status >= 500 or http_status == 429:
                    return provider_unreachable("The OSRM request failed.")
                if http_status != 400:
                    return unavailable("The OSRM request failed.")
                raw = exc.read(MAX_RESPONSE_BYTES + 1)
        if len(raw) > MAX_RESPONSE_BYTES:
            return unavailable("The OSRM response is invalid.")
        payload = json.loads(raw, parse_float=Decimal, parse_int=Decimal)
    except TimeoutError:
        return provider_unreachable("The OSRM request timed out.")
    except URLError as exc:
        if isinstance(exc.reason, TimeoutError):
            return provider_unreachable("The OSRM request timed out.")
        return provider_unreachable("The OSRM request failed.")
    except (OSError, HTTPException):
        return provider_unreachable("The OSRM request failed.")
    except (ValueError, DecimalException, RecursionError):
        return unavailable("The OSRM response is invalid.")

    if not isinstance(payload, dict):
        return unavailable("The OSRM response is invalid.")
    if payload.get("code") in ("NoRoute", "NoSegment"):
        return unavailable("OSRM found no road route.")
    if http_status != 200:
        return unavailable("The OSRM request failed.")
    if payload.get("code") != "Ok":
        return unavailable("The OSRM response is invalid.")
    routes = payload.get("routes")
    if routes == []:
        return unavailable("OSRM found no road route.")
    if not isinstance(routes, list) or not isinstance(routes[0], dict):
        return unavailable("The OSRM response is invalid.")
    distance = routes[0].get("distance")
    duration = routes[0].get("duration")
    if any(
        not isinstance(value, Decimal) or not value.is_finite() or value < 0
        for value in (distance, duration)
    ):
        return unavailable("The OSRM response is invalid.")

    try:
        distance_km = distance / 1000
    except DecimalException:
        return unavailable("The OSRM response is invalid.")
    retrieved = datetime.now(UTC).date()
    return RouteResult(
        status="complete",
        distance_km=distance_km,
        duration_seconds=duration,
        evidence=[
            Evidence(
                reliability="estimated",
                source_url=base_url,
                limitations=[f"Provider: OSRM. Profile: {PROFILE}. Retrieved: {retrieved} (UTC)."],
            )
        ],
        limitations=["Travel time is an OSRM estimate for the configured driving profile."],
    )
