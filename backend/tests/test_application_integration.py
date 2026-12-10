"""Cross-person contribution: exercise existing Person 2 routers on the real app."""

import json
from io import BytesIO
from urllib.error import URLError

from fastapi.testclient import TestClient
from test_scenario_calculation import scenario

from app import main
from app.logistics import osrm
from app.main import app


def test_real_application_registers_routing_and_scenario_endpoints(monkeypatch):
    monkeypatch.setenv("OSRM_BASE_URL", "https://osrm.example.test")

    def route_response(url, *, timeout):
        distance = 50000 if ";8.0,51.0?" in url else 30000
        return BytesIO(
            json.dumps(
                {"code": "Ok", "routes": [{"distance": distance, "duration": 2400}]}
            ).encode()
        )

    monkeypatch.setattr(osrm, "urlopen", route_response)
    with TestClient(app) as client:
        body = scenario()
        route = client.post("/api/v1/routes", json=body["proposed_route"])
        assert route.status_code == 200
        assert route.json()["data"]["distance_km"] == "30"
        assert route.json()["meta"]["fixture"] is True
        result = client.post("/api/v1/scenarios/evaluate", json=body)
        assert result.status_code == 200
        data = result.json()["data"]
        assert data["status"] == "complete"
        assert data["economics"]["producer_net"] == "212.0"
        assert data["environment"]["transport_delta_kg_co2e"] == "-20.0"
        assert result.json()["meta"]["request_id"] == result.headers["X-Request-ID"]
        invalid = client.post("/api/v1/scenarios/evaluate", json={"quantity_tonnes": -1})
        assert invalid.status_code == 422
        assert invalid.json()["error"]["code"] == "VALIDATION_ERROR"
        assert "/api/v1/routes" in client.get("/openapi.json").json()["paths"]


def test_real_application_exposes_missing_provider_as_incomplete(monkeypatch):
    monkeypatch.delenv("OSRM_BASE_URL", raising=False)
    with TestClient(app) as client:
        result = client.post("/api/v1/scenarios/evaluate", json=scenario())
        assert result.status_code == 200
        assert result.json()["data"]["status"] == "incomplete"
        assert result.json()["data"]["route"]["distance_km"] is None
        assert result.json()["data"]["economics"]["system_net"] is None


def test_simulator_can_compare_offline_when_osrm_is_unreachable(monkeypatch):
    monkeypatch.setenv("OSRM_BASE_URL", "https://osrm.example.test")

    def route_response(url, *, timeout):
        if ";8.0,51.0?" in url:
            return BytesIO(b'{"code":"Ok","routes":[{"distance":50000,"duration":2400}]}')
        raise URLError("connection failed")

    monkeypatch.setattr(osrm, "urlopen", route_response)
    with TestClient(app) as client:
        result = client.post(
            "/api/v1/scenarios/evaluate", json={**scenario(), "allow_offline_routes": True}
        )
    assert result.status_code == 200
    data = result.json()["data"]
    assert data["status"] == "complete"
    assert data["economics"]["system_net"] is not None
    for route in (data["baseline_route"], data["route"]):
        assert route["estimated_offline"] is True
        assert float(route["distance_km"]) > 0
        assert route["duration_seconds"] is None
    assert data["baseline_route"]["distance_km"] != "50"


def test_calculation_endpoints_share_rate_limit_and_recover(monkeypatch):
    monkeypatch.setattr(main, "CALCULATION_LIMIT", 2)
    monkeypatch.setattr(main, "rate_window", -1)
    monkeypatch.setattr(main, "rate_counts", {})
    monkeypatch.setattr(main, "monotonic", lambda: 10)
    with TestClient(app) as client:
        assert client.post("/api/v1/routes", json={}).status_code == 422
        assert client.post("/api/v1/scenarios/evaluate", json={}).status_code == 422
        blocked = client.post("/api/v1/routes", json={}, headers={"X-Forwarded-For": "spoof"})
        assert blocked.status_code == 429
        assert blocked.headers["Retry-After"] == "50"
        assert blocked.json()["error"]["code"] == "RATE_LIMITED"
        assert blocked.headers["X-Request-ID"] == blocked.json()["meta"]["request_id"]
        assert client.get("/health/live").status_code == 200
        monkeypatch.setattr(main, "monotonic", lambda: 60)
        assert client.post("/api/v1/routes", json={}).status_code == 422
