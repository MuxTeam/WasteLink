"""Verify Person 1's pinned real pilot over HTTP (local server or Docker).

Run: uv run --project backend python scripts/verify_pilot.py
No industrial records are written or published by this check.
"""

import argparse
import json
import re
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from decimal import Decimal
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import urlopen


def verify(base_url: str) -> dict:
    def get(path: str, **params):
        url = base_url.rstrip("/") + path
        if params:
            url += "?" + urlencode(params)
        with urlopen(url, timeout=30) as response:
            result = json.load(response)
            assert result["meta"]["request_id"] == response.headers["X-Request-ID"]
            assert (
                result["meta"]["api_version"] == "v1" and not result["meta"]["fixture"]
            )
            return result["data"]

    def error(path, expected):
        try:
            get(path)
        except HTTPError as exc:
            assert exc.code == expected, (path, exc.code)
            assert json.load(exc)["error"]["code"]
        else:
            raise AssertionError(f"Expected HTTP {expected}: {path}")

    assert get("/health/live")["status"] == "alive"
    assert get("/health/ready") == {"status": "ready", "data_loaded": True}
    facilities = get("/api/v1/facilities")
    assert len(facilities) == 486
    assert len({f["id"] for f in facilities}) == 486
    assert all(re.fullmatch(r"de-prtr-[0-9a-f]{20}", f["id"]) for f in facilities)
    assert facilities == get("/api/v1/facilities")

    def check_facility(facility):
        path = "/api/v1/facilities/" + facility["id"]
        assert get(path) == facility
        profile = get(path + "/profile")
        assert profile["facility"] == facility and profile["limitations"]
        historical = 0
        for flow in profile["potential_outputs"] + profile["material_requirements"]:
            evidence = flow["evidence"]
            assert evidence["source_url"] and evidence["limitations"]
            if evidence["reliability"] == "estimated":
                assert flow["quantity_tonnes"] is None and flow["hazard"] == "unknown"
            else:
                assert (
                    evidence["reliability"] == "sourced"
                    and flow["material_code"] is None
                )
                historical += 1
        return historical

    with ThreadPoolExecutor(max_workers=4) as pool:
        assert sum(pool.map(check_facility, facilities)) == 1157
    opportunities = get("/api/v1/opportunities", max_distance_km=50)
    assert len(opportunities) == 620 and len({o["id"] for o in opportunities}) == 620
    assert opportunities == get("/api/v1/opportunities", max_distance_km=50)
    facility_ids = {f["id"] for f in facilities}
    for opportunity in opportunities:
        assert re.fullmatch(r"opp-[0-9a-f]{24}", opportunity["id"])
        assert opportunity["producer_id"] in facility_ids
        assert opportunity["consumer_id"] in facility_ids
        assert opportunity["producer_id"] != opportunity["consumer_id"]
        assert (
            opportunity["explanation"]
            and opportunity["evidence"]
            and opportunity["limitations"]
        )
        assert (
            opportunity["confidence"] == "low" and opportunity["status"] == "incomplete"
        )
        assert opportunity["evaluation"] is None
        assert Decimal(opportunity["geographic_distance_km"]) <= 50
    for field in ("material_key", "material_code", "facility_id"):
        values = (
            {o[field] for o in opportunities}
            if field != "facility_id"
            else {o["producer_id"] for o in opportunities}
            | {o["consumer_id"] for o in opportunities}
        )
        for value in sorted(values):
            expected = [
                o
                for o in opportunities
                if (
                    value in (o["producer_id"], o["consumer_id"])
                    if field == "facility_id"
                    else o[field] == value
                )
            ]
            assert get("/api/v1/opportunities", **{field: value}) == expected
    for radius in (0, 5, 25):
        assert get("/api/v1/opportunities", max_distance_km=radius) == [
            o for o in opportunities if Decimal(o["geographic_distance_km"]) <= radius
        ]
    zero_distance = [
        o for o in opportunities if Decimal(o["geographic_distance_km"]) == 0
    ]
    assert {o["id"] for o in zero_distance} == {
        "opp-510fcb7797de3bafa22b863f",
        "opp-2fd9e6666e60f024acca40a8",
    }
    # Reviewed distinct PRTR entities sharing source coordinates; never deduplicate by location.
    for opportunity in zero_distance:
        assert any(
            "Co-located registry coordinates" in note
            for note in opportunity["limitations"]
        )
    for sector in sorted({f["sector"] for f in facilities}):
        assert get("/api/v1/facilities", sector=sector) == [
            f for f in facilities if f["sector"] == sector
        ]
    assert get("/api/v1/facilities", q=facilities[0]["name"]) == [
        f
        for f in facilities
        if facilities[0]["name"].casefold() in f["name"].casefold()
    ]
    error("/api/v1/facilities/not-found", 404)
    error("/api/v1/facilities/not-found/profile", 404)
    error("/api/v1/opportunities?facility_id=not-found", 404)
    error("/api/v1/opportunities?max_distance_km=NaN", 422)
    error("/api/v1/opportunities?material_code=12", 422)
    assert get("/api/v1/opportunities", material_key="unknown_material") == []
    return {
        "facilities_and_profiles": 486,
        "historical_transfers": 1157,
        "opportunities": 620,
        "unique_opportunity_ids": 620,
        "by_material": dict(Counter(o["material_key"] for o in opportunities)),
        "filters": "all observed materials/facilities/sectors; radii 0/5/25/50 km",
        "confidence": "low",
        "reviewed_zero_distance_candidates": len(zero_distance),
        "approved_exchanges": 0,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default="http://127.0.0.1:8000")
    print(json.dumps(verify(parser.parse_args().base_url), indent=2))
