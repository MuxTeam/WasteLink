"""Cross-person contribution: exercise existing Person 2 routers on the real app."""

import json
from io import BytesIO

from fastapi.testclient import TestClient
from test_scenario_calculation import scenario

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
