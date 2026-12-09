from io import BytesIO
from urllib.error import HTTPError, URLError
from uuid import UUID

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.api.routing import router
from app.logistics import osrm
from app.main import request_context
from app.schemas.contracts import RouteRequest

BASE_URL = "https://routing.example.test/osrm"


@pytest.fixture
def route_body():
    return RouteRequest(
        origin={
            "id": "origin",
            "name": "Origin",
            "sector": "Paper",
            "latitude": 51.45,
            "longitude": 6.74,
            "evidence": {"reliability": "unverified"},
        },
        destination={
            "id": "destination",
            "name": "Destination",
            "sector": "Paper",
            "latitude": 51.51,
            "longitude": 7.01,
            "evidence": {"reliability": "fixture"},
        },
    )


def test_router_returns_osrm_metrics_and_marks_fixture_inputs(monkeypatch, route_body):
    monkeypatch.setenv("OSRM_BASE_URL", BASE_URL + "/")

    def mock_open(url, *, timeout):
        assert url == BASE_URL + "/route/v1/driving/6.74,51.45;7.01,51.51?overview=false"
        assert timeout == 5
        return BytesIO(b'{"code":"Ok","routes":[{"distance":12875.5,"duration":934.2}]}')

    monkeypatch.setattr(osrm, "urlopen", mock_open)
    app = FastAPI()
    app.middleware("http")(request_context)
    app.include_router(router)
    with TestClient(app) as client:
        response = client.post("/api/v1/routes", json=route_body.model_dump(mode="json"))

    assert response.status_code == 200
    data, meta = response.json()["data"], response.json()["meta"]
    assert data["status"] == "complete"
    assert data["distance_km"] == "12.8755"
    assert data["duration_seconds"] == "934.2"
    assert data["evidence"][0]["source_url"] == BASE_URL + "/"
    assert "Profile: driving" in data["evidence"][0]["limitations"][0]
    assert "Retrieved:" in data["evidence"][0]["limitations"][0]
    assert meta["fixture"] is True
    assert meta["request_id"] == response.headers["X-Request-ID"]
    assert UUID(meta["request_id"]).version == 4


@pytest.mark.parametrize(
    ("reply", "reason"),
    [
        (HTTPError(BASE_URL, 503, "", {}, BytesIO()), "request failed"),
        (URLError("connection refused"), "request failed"),
        (TimeoutError(), "timed out"),
        (URLError(TimeoutError()), "timed out"),
        (
            HTTPError(BASE_URL, 400, "", {}, BytesIO(b'{"code":"NoRoute"}')),
            "found no road route",
        ),
        (b'{"code":"Ok","routes":[]}', "found no road route"),
        (b'{"code":"Ok","routes":[{"distance":100,"duration":-1}]}', "response is invalid"),
        (b'{"code":"Ok","routes":[{"distance":false,"duration":10}]}', "response is invalid"),
        (b"<html>Upstream error</html>", "response is invalid"),
    ],
)
def test_unavailable_route_never_returns_metrics(monkeypatch, route_body, reply, reason):
    monkeypatch.setenv("OSRM_BASE_URL", BASE_URL)

    def mock_open(url, *, timeout):
        if isinstance(reply, Exception):
            raise reply
        return BytesIO(reply)

    monkeypatch.setattr(osrm, "urlopen", mock_open)
    result = osrm.road_route(route_body)
    assert result.status == "incomplete"
    assert result.distance_km is None
    assert result.duration_seconds is None
    assert result.evidence == []
    assert any(reason in limitation for limitation in result.limitations)


@pytest.mark.parametrize("base_url", [None, "not a URL", "https://user:password@example.test/"])
def test_unusable_configuration_skips_the_network(monkeypatch, route_body, base_url):
    if base_url is None:
        monkeypatch.delenv("OSRM_BASE_URL", raising=False)
    else:
        monkeypatch.setenv("OSRM_BASE_URL", base_url)
    monkeypatch.setattr(
        osrm, "urlopen", lambda *args, **kwargs: pytest.fail("Unexpected HTTP call")
    )

    result = osrm.road_route(route_body)
    assert result.status == "incomplete"
    assert result.distance_km is result.duration_seconds is None
