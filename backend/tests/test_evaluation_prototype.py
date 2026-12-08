from app.economics.evaluation import EvaluationInput, evaluate_preview
from app.logistics.prototype import preview_route
from app.schemas.contracts import RouteResult


def example(**changes):
    return EvaluationInput(
        quantity_tonnes=10,
        distance_km=30,
        assumptions=["Synthetic batch at the same transport boundary"],
        route=changes.pop(
            "route",
            RouteResult(
                status="complete",
                distance_km=30,
                evidence=preview_route().evidence,
                limitations=[],
            ),
        ),
        parameters={
            "period": "batch",
            "disposal_per_tonne": 12,
            "virgin_material_per_tonne": 40,
            "processing_per_tonne": 3,
            "transport_per_tonne_km": "0.5",
            "transfer_per_tonne": 2,
            "extra_cost": 4,
            "processing_yield": "0.8",
            "substitution_ratio": "0.5",
            "transport_payer": "producer",
            "processing_payer": "consumer",
            "baseline_transport_km": 50,
            "emission_factor_kg_co2e_per_tonne_km": "0.1",
            "evidence": [
                {
                    "reliability": "fixture",
                    "limitations": [
                        "Synthetic kg CO2e per tonne-km coefficient, 2026 reference case"
                    ],
                }
            ],
            **changes,
        },
    )


def test_batch_reference_preserves_allocation_and_signed_deltas():
    result = evaluate_preview(example())
    assert result["status"] == "complete"
    assert result["economics"] == {
        "currency": "EUR",
        "producer_net": "212.0",
        "consumer_net": "110.00",
        "system_net": "322.00",
    }
    assert result["environment"] == {
        "recovered_tonnes": "8.0",
        "baseline_transport_kg_co2e": "50.0",
        "proposed_transport_kg_co2e": "30.0",
        "transport_delta_kg_co2e": "-20.0",
    }


def test_unavailable_route_keeps_only_independent_outputs():
    result = evaluate_preview(example(route=preview_route(), baseline_transport_km=0))
    assert result["status"] == "incomplete"
    assert result["economics"]["system_net"] is None
    assert result["environment"]["baseline_transport_kg_co2e"] == "0.0"
    assert result["environment"]["proposed_transport_kg_co2e"] is None
