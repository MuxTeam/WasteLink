from decimal import Decimal
from io import BytesIO

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.api.calculations import router
from app.economics.calculation import CalculationInput, calculate
from app.logistics import osrm
from app.main import request_context


def scenario(**parameters):
    origin = {
        "id": "origin",
        "name": "Synthetic origin",
        "sector": "Paper",
        "latitude": 51,
        "longitude": 7,
        "evidence": {"reliability": "fixture"},
    }
    return {
        "quantity_tonnes": "10",
        "currency": "EUR",
        "assumptions": ["Synthetic comparison for one batch"],
        "baseline_route": {"origin": origin, "destination": {**origin, "longitude": 8}},
        "proposed_route": {"origin": origin, "destination": {**origin, "longitude": 9}},
        "parameters": {
            "period": "batch",
            "transport_boundary": "Same full batch, one loaded road leg per alternative",
            "disposal_per_tonne": 12,
            "virgin_material_per_tonne": 40,
            "processing_per_tonne": 3,
            "transport_per_tonne_km": "0.5",
            "transfer_per_tonne": 2,
            "extra_cost": 4,
            "processing_yield": "0.8",
            "substitution_ratio": "0.5",
            "residual_tonnes": 2,
            "transport_payer": "producer",
            "processing_payer": "consumer",
            "emission_factor": {
                "value": "0.1",
                "unit": "kg_CO2e_per_tonne_km",
                "source_url": "https://example.test/synthetic-factor",
                "reporting_date": "2025-01-01",
                "geography": "Synthetic test geography",
                "scope": "Synthetic loaded road freight factor, for testing only",
            },
            **parameters,
        },
    }


@pytest.fixture
def osrm_routes(monkeypatch):
    monkeypatch.setenv("OSRM_BASE_URL", "https://osrm.example.test")

    def mock_open(url, *, timeout):
        if ";8.0,51.0?" in url:
            return BytesIO(b'{"code":"Ok","routes":[{"distance":50000,"duration":3600}]}')
        assert ";9.0,51.0?" in url
        return BytesIO(b'{"code":"Ok","routes":[{"distance":30000,"duration":2400}]}')

    monkeypatch.setattr(osrm, "urlopen", mock_open)


def test_synthetic_batch_through_owned_router(osrm_routes):
    app = FastAPI()
    app.middleware("http")(request_context)
    app.include_router(router)
    with TestClient(app) as client:
        response = client.post("/api/v1/scenarios/evaluate", json=scenario())

    assert response.status_code == 200
    payload = response.json()
    assert payload["meta"]["fixture"]
    assert payload["meta"]["request_id"] == response.headers["X-Request-ID"]
    data = payload["data"]
    assert data["status"] == "complete"
    assert data["economics"] == {
        "currency": "EUR",
        "producer_net": "212.0",
        "consumer_net": "110.00",
        "system_net": "322.00",
        "incremental_transport_cost": "-100.0",
    }
    assert data["environment"] == {
        "recovered_tonnes": "8.0",
        "residual_tonnes": "2",
        "baseline_transport_kg_co2e": "50.0",
        "proposed_transport_kg_co2e": "30.0",
        "transport_delta_kg_co2e": "-20.0",
    }
    assert data["emission_factor"]["reporting_date"] == "2025-01-01"
    assert data["evidence"][0]["source_url"] == "https://example.test/synthetic-factor"
    assert "Synthetic comparison for one batch" in data["assumptions"]
    assert [row["percent"] for row in data["sensitivity"]] == [80, 100, 120]
    assert [Decimal(row["system_net"]) for row in data["sensitivity"]] == [302, 322, 342]
    assert [Decimal(row["transport_delta_kg_co2e"]) for row in data["sensitivity"]] == [
        -16,
        -20,
        -24,
    ]


def test_cost_allocation_changes_party_values_but_not_system(osrm_routes):
    result = calculate(
        CalculationInput.model_validate(
            scenario(transport_payer="consumer", processing_payer="producer", transfer_per_tonne=0)
        )
    )
    net = result["economics"]
    assert [Decimal(net[key]) for key in ("producer_net", "consumer_net", "system_net")] == [
        62,
        260,
        322,
    ]


def test_uba_unit_conversion_in_hypothetical_transport_comparison(osrm_routes):
    # UBA German 2024 fleet average: 118 g/tkm, TREMOD 6.71B (10/2025).
    # Routes, quantity and all commercial rates below remain synthetic, not pilot claims.
    factor = scenario()["parameters"]["emission_factor"]
    factor.update(
        value=str(Decimal(118) / 1000),
        source_url="https://www.umweltbundesamt.de/system/files/medien/366/bilder/dateien/vtv_2024_gv_tab_pdf_0.pdf",
        reporting_date="2024-12-31",
        geography="Germany",
        scope="2024 truck fleet proxy including energy supply; date is reporting-year-end "
        "convention, not publication date. Vehicle/infrastructure and lifecycle excluded.",
    )
    result = calculate(CalculationInput.model_validate(scenario(emission_factor=factor)))
    assert Decimal(result["environment"]["baseline_transport_kg_co2e"]) == Decimal("59")
    assert Decimal(result["environment"]["proposed_transport_kg_co2e"]) == Decimal("35.4")
    assert Decimal(result["environment"]["transport_delta_kg_co2e"]) == Decimal("-23.6")
    assert result["evidence"][0]["source_url"] == factor["source_url"]


def test_missing_cost_and_factor_preserve_known_recovery_and_transport_cost(osrm_routes):
    result = calculate(
        CalculationInput.model_validate(
            scenario(emission_factor=None, virgin_material_per_tonne=None, residual_tonnes=None)
        )
    )
    assert result["status"] == "incomplete"
    assert result["economics"]["system_net"] is None
    assert result["economics"]["incremental_transport_cost"] == "-100.0"
    assert result["environment"]["recovered_tonnes"] == "8.0"
    assert result["environment"]["residual_tonnes"] is None
    assert result["environment"]["transport_delta_kg_co2e"] is None
    assert result["evidence"] == []


def test_missing_proposed_route_preserves_baseline_only(osrm_routes):
    result = calculate(CalculationInput.model_validate({**scenario(), "proposed_route": None}))
    assert result["status"] == "incomplete"
    assert result["environment"]["baseline_transport_kg_co2e"] == "50.0"
    assert result["environment"]["proposed_transport_kg_co2e"] is None
    assert result["environment"]["transport_delta_kg_co2e"] is None
    assert result["economics"]["incremental_transport_cost"] is None
    assert result["economics"]["producer_net"] is None
    assert result["economics"]["consumer_net"] == "110.00"


def test_missing_boundary_suppresses_comparison_even_with_routes(osrm_routes):
    result = calculate(CalculationInput.model_validate(scenario(transport_boundary=None)))
    assert result["route"]["distance_km"] == "30"
    assert result["environment"]["baseline_transport_kg_co2e"] is None
    assert result["economics"]["system_net"] is None


def test_rejects_inconsistent_residual_and_undated_factor():
    with pytest.raises(ValidationError, match="Residual waste must equal"):
        CalculationInput.model_validate(scenario(residual_tonnes=1))
    body = scenario()
    del body["parameters"]["emission_factor"]["reporting_date"]
    with pytest.raises(ValidationError, match="reporting_date"):
        CalculationInput.model_validate(body)
