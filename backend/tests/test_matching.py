"""Synthetic reference cases; no verified real-world waste exchange is asserted."""

from decimal import Decimal

import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.intelligence.materials import load_catalog, sector_rules
from app.intelligence.profiles import build_profile
from app.main import app
from app.matching.engine import (
    IdentifiedMaterial,
    UnknownFacilityError,
    compatible,
    discover,
    geographic_distance_km,
)
from app.schemas.contracts import Evidence, Facility, Reliability

CATALOG = load_catalog()


def facility(identifier="producer", sector="24.10", lat=51.4, lon=6.8):
    return Facility(
        id=identifier,
        name="Synthetic reference facility",
        sector=f"NACE {sector}",
        latitude=lat,
        longitude=lon,
        evidence=Evidence(
            source_url="https://example.org/synthetic-test-only", reliability=Reliability.SOURCED
        ),
    )


def transfer(identifier="producer", hazard="non_hazardous", quantity="12.5"):
    return {"facility_id": identifier, "hazard": hazard, "quantity_tonnes": quantity}


@pytest.mark.parametrize("rule", CATALOG.rules, ids=lambda rule: rule.id)
def test_each_pathway_requires_identity_nonhazard_and_every_guard(rule):
    material = IdentifiedMaterial(
        material_key=rule.material_key,
        material_code=rule.material_code,
        hazard="non_hazardous",
        evidence=facility().evidence,
        checks=dict.fromkeys(rule.required_checks, True),
    )
    assert compatible(material, rule)
    for check in rule.required_checks:
        assert not compatible(
            material.model_copy(
                update={
                    "checks": {
                        **material.checks,
                        check: False,
                    }
                }
            ),
            rule,
        )
    for update in (
        {"hazard": "hazardous"},
        {"hazard": "unknown"},
        {"material_code": "999999"},
        {"material_key": "incompatible"},
        {"checks": {}},
        {"evidence": Evidence(reliability="estimated")},
        {"evidence": Evidence(reliability="unverified")},
        {"evidence": Evidence(reliability="fixture")},
    ):
        assert not compatible(material.model_copy(update=update), rule)
    assert not compatible(material, rule.model_copy(update={"status": "research_candidate"}))


def test_geographic_reference_cases():
    origin = facility(lat=0, lon=0)
    assert geographic_distance_km(origin, origin) == 0
    assert geographic_distance_km(origin, facility(lat=0, lon=1)) == pytest.approx(
        111.1950802, abs=0.000001
    )
    assert geographic_distance_km(facility(lat=0, lon=179), facility(lat=0, lon=-179)) == (
        pytest.approx(222.3901605, abs=0.000001)
    )
    assert geographic_distance_km(origin, facility(lat=0, lon=180)) == pytest.approx(
        20015.114442, abs=0.000001
    )


def test_deterministic_leads_distance_boundary_and_incomplete_results():
    producer = facility()
    receiver = facility("receiver", "24.51", lon=6.9)
    unrelated = facility("incompatible", "20.14")
    data = [producer, receiver, unrelated]
    rows = [transfer(), transfer(), transfer("receiver", "hazardous")]
    distance = geographic_distance_km(producer, receiver)
    result = discover(data, rows, CATALOG, distance)
    assert len(result) == 1
    assert result[0].consumer_id == "receiver"
    assert result[0].status == "incomplete" and result[0].evaluation is None
    assert "Low-confidence" in result[0].explanation
    assert result == discover(list(reversed(data)), list(reversed(rows)), CATALOG, distance)
    assert discover(data, rows, CATALOG, distance - 1e-9) == []
    assert discover(data, rows, CATALOG, 0) == []
    assert result == discover(data, rows, CATALOG, distance, "receiver")
    assert discover(data, rows, CATALOG, distance, "incompatible") == []
    assert all(e.reliability != Reliability.FIXTURE for e in result[0].evidence)


@pytest.mark.parametrize(
    "hazard,quantity",
    [
        ("hazardous", "10"),
        ("unknown", "10"),
        ("non_hazardous", "0"),
    ],
)
def test_no_leads_from_hazardous_unknown_or_zero_totals(hazard, quantity):
    assert (
        discover(
            [facility(), facility("receiver")],
            [transfer(hazard=hazard, quantity=quantity)],
            CATALOG,
        )
        == []
    )


def test_invalid_inputs_fail_closed_and_sectors_are_exact():
    for sector in ("38.22", "38.12", "99.99", "24", "24.100"):
        assert sector_rules(facility(sector=sector), CATALOG, "producer") == []
    fixture = facility().model_copy(update={"evidence": Evidence(reliability="fixture")})
    assert sector_rules(fixture, CATALOG, "producer") == []
    with pytest.raises(ValueError, match="Duplicate"):
        discover([facility(), facility()], [], CATALOG)
    for radius in (-1, float("nan"), float("inf"), 20001):
        with pytest.raises(ValueError):
            discover([], [], CATALOG, radius)
    with pytest.raises(UnknownFacilityError):
        discover([], [], CATALOG, facility_id="missing")
    for quantity in ("NaN", "Infinity", "-1"):
        with pytest.raises(ValueError):
            discover([facility()], [transfer(quantity=quantity)], CATALOG)


def test_profile_hypotheses_never_become_inventory(monkeypatch, tmp_path):
    monkeypatch.setattr(settings, "facility_file", tmp_path / "facilities.json")
    profile = build_profile(facility())
    assert profile.potential_outputs and profile.material_requirements
    for flow in profile.potential_outputs + profile.material_requirements:
        assert flow.quantity_tonnes is None and flow.period is None
        assert flow.hazard == "unknown" and flow.evidence.reliability == Reliability.ESTIMATED
    assert build_profile(facility(sector="38.22")).potential_outputs == []


def test_opportunity_api_validation_and_fixture_isolation(monkeypatch, tmp_path):
    monkeypatch.setattr(settings, "fixture_mode", True)
    client = TestClient(app)
    response = client.get("/api/v1/opportunities?facility_id=fixture-0")
    assert response.status_code == 200 and response.json()["data"] == []
    assert response.json()["meta"]["fixture"] is True
    assert response.headers["X-Request-ID"] == response.json()["meta"]["request_id"]
    assert client.get("/api/v1/opportunities?facility_id=missing").status_code == 404
    for radius in ("-1", "NaN", "inf", "20001"):
        assert client.get(f"/api/v1/opportunities?max_distance_km={radius}").status_code == 422
    monkeypatch.setattr(settings, "fixture_mode", False)
    monkeypatch.setattr(settings, "facility_file", tmp_path / "missing.json")
    assert client.get("/api/v1/opportunities").status_code == 503


def test_opportunity_api_live_shape_and_corrupt_evidence(monkeypatch):
    from app.api import facilities as facility_api

    monkeypatch.setattr(settings, "fixture_mode", False)
    monkeypatch.setattr(facility_api, "load_facilities", lambda: [facility(), facility("receiver")])
    monkeypatch.setattr(facility_api, "load_transfer_records", lambda: ([transfer()], {}))
    client = TestClient(app)
    response = client.get("/api/v1/opportunities?facility_id=receiver&max_distance_km=0")
    assert response.status_code == 200
    candidate = response.json()["data"][0]
    assert candidate["status"] == "incomplete" and candidate["evaluation"] is None
    assert candidate["producer_id"] == "producer" and candidate["consumer_id"] == "receiver"
    assert candidate["id"].startswith("opp-") and candidate["confidence"] == "low"
    assert candidate["material_key"] == "ferrous_filings"
    assert candidate["material_code"] == "120101"
    assert Decimal(candidate["geographic_distance_km"]) == 0
    assert any("Co-located" in note for note in candidate["limitations"])
    monkeypatch.setattr(facility_api, "load_transfer_records", lambda: ([{"invalid": True}], {}))
    response = client.get("/api/v1/opportunities")
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "DATA_UNAVAILABLE"


def test_material_filters_combine_with_facility_and_distance(monkeypatch):
    from app.api import facilities as facility_api

    producer = facility("producer", "25.62")  # Can produce different metal hypotheses.
    receiver = facility("receiver", "24.42", lon=6.9)
    copper = facility("copper", "24.44", lon=7.0)
    rows = [transfer()]
    monkeypatch.setattr(settings, "fixture_mode", False)
    monkeypatch.setattr(facility_api, "load_facilities", lambda: [producer, receiver, copper])
    monkeypatch.setattr(facility_api, "load_transfer_records", lambda: (rows, {}))
    client = TestClient(app)
    url = "/api/v1/opportunities"
    all_results = client.get(url).json()["data"]
    assert len(all_results) == 2
    assert len({r["id"] for r in all_results}) == 2
    by_code = client.get(url, params={"material_code": "120103"}).json()["data"]
    assert by_code == all_results  # A waste code alone does not distinguish aluminium/copper.
    selected = client.get(
        url,
        params={
            "material_key": "aluminium_filings",
            "material_code": "120103",
            "facility_id": "receiver",
        },
    )
    assert selected.status_code == 200 and len(selected.json()["data"]) == 1
    assert selected.json()["data"][0]["id"] == all_results[0]["id"]
    assert (
        client.get(
            url, params={"material_key": "aluminium_filings", "material_code": "120101"}
        ).json()["data"]
        == []
    )
    assert client.get(url, params={"material_key": "unknown_material"}).json()["data"] == []
    assert client.get(url, params={"material_code": "999999"}).json()["data"] == []
    assert (
        client.get(
            url, params={"material_key": "aluminium_filings", "facility_id": "copper"}
        ).json()["data"]
        == []
    )
    assert client.get(url, params={"max_distance_km": "0"}).json()["data"] == []
    for params in (
        {"material_code": "1201"},
        {"material_code": "12 01 03"},
        {"material_key": "Aluminium"},
        {"material_key": ""},
    ):
        assert client.get(url, params=params).status_code == 422
    reversed_results = discover([copper, receiver, producer], rows, CATALOG, 200)
    assert {r.id for r in reversed_results} == {r["id"] for r in all_results}


def test_opportunity_identity_is_directional_and_independent_of_coordinates():
    from app.matching.engine import opportunity_id

    first = opportunity_id("a", "b", "CAND-001")
    assert first == opportunity_id("a", "b", "CAND-001")
    assert first != opportunity_id("b", "a", "CAND-001")
    assert first != opportunity_id("a", "b", "CAND-002")
