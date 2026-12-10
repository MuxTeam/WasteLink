import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.core.config import settings
from app.main import app
from app.schemas.contracts import Evidence, Reliability

client = TestClient(app)


def test_liveness_and_request_identity():
    response = client.get("/health/live")
    assert response.status_code == 200
    assert response.json()["meta"]["request_id"] == response.headers["X-Request-ID"]


def test_fixtures_are_explicit_and_filterable(monkeypatch):
    monkeypatch.setattr(settings, "fixture_mode", True)
    response = client.get("/api/v1/facilities?sector=Paper&q=Ruhr")
    assert response.json()["meta"]["fixture"] is True
    assert len(response.json()["data"]) == 1
    assert response.json()["data"][0]["evidence"]["reliability"] == "fixture"


def test_validation_and_unimplemented_engine():
    response = client.post("/api/v1/scenarios", json={"quantity_tonnes": -1})
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"
    response = client.post(
        "/api/v1/scenarios",
        json={"quantity_tonnes": 1, "distance_km": 0, "assumptions": ["Test only"]},
    )
    assert response.status_code == 501


def test_unknown_route_uses_contract():
    assert client.get("/missing").json()["error"]["code"] == "HTTP_ERROR"


def test_sourced_evidence_needs_a_safe_original_url():
    with pytest.raises(ValidationError):
        Evidence(reliability=Reliability.SOURCED)
    with pytest.raises(ValidationError):
        Evidence(reliability=Reliability.SOURCED, source_url="javascript:alert(1)")


def test_invalid_storage_is_not_reported_as_ready(monkeypatch, tmp_path):
    path = tmp_path / "facilities.json"
    path.write_text("invalid JSON", encoding="utf-8")
    monkeypatch.setattr(settings, "facility_file", path)
    response = client.get("/health/ready")
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "NOT_READY"


def test_file_storage_and_production_fixture_guard(monkeypatch, tmp_path):
    from app.core.config import Settings

    path = tmp_path / "facilities.json"
    path.write_text("[]", encoding="utf-8")
    monkeypatch.setattr(settings, "facility_file", path)
    assert client.get("/api/v1/facilities").json()["data"] == []
    ready = client.get("/health/ready")
    assert ready.status_code == 200
    assert ready.json()["data"] == {"status": "degraded", "data_loaded": False}
    with pytest.raises(ValidationError):
        Settings(environment="production", fixture_mode=True)
