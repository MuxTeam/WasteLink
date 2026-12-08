from decimal import Decimal
from typing import Annotated, Literal

from pydantic import BaseModel, Field

from app.economics.prototype import net_values
from app.environmental.prototype import transport_impact
from app.schemas.contracts import Evidence, RouteResult, ScenarioInput

NonNegative = Annotated[Decimal, Field(ge=0)]
Payer = Literal["producer", "consumer"]


class EvaluationParameters(BaseModel):
    period: Literal["month", "year", "batch"]
    disposal_per_tonne: NonNegative | None
    virgin_material_per_tonne: NonNegative | None
    processing_per_tonne: NonNegative | None
    transport_per_tonne_km: NonNegative | None
    transfer_per_tonne: NonNegative | None
    extra_cost: NonNegative | None
    processing_yield: Annotated[Decimal, Field(gt=0, le=1)] | None
    substitution_ratio: Annotated[Decimal, Field(gt=0)] | None
    transport_payer: Payer
    processing_payer: Payer
    baseline_transport_km: NonNegative | None
    emission_factor_kg_co2e_per_tonne_km: NonNegative | None
    evidence: list[Evidence]


class EvaluationInput(ScenarioInput):
    route: RouteResult
    parameters: EvaluationParameters


def evaluate_preview(scenario: EvaluationInput) -> dict:
    """Evaluate explicit inputs using the planned response shape, off the live API."""
    inputs = scenario.parameters
    quantity = scenario.quantity_tonnes
    route = scenario.route
    limitations = list(route.limitations)
    proposed = None
    if route.status == "complete" and route.distance_km == scenario.distance_km:
        proposed = route.distance_km
    else:
        limitations.append("A complete road route matching the proposed distance is required.")

    recovered = quantity * inputs.processing_yield if inputs.processing_yield is not None else None
    factor = inputs.emission_factor_kg_co2e_per_tonne_km if inputs.evidence else None
    environment = transport_impact(quantity, inputs.baseline_transport_km, proposed, factor)
    environment["recovered_tonnes"] = format(recovered, "f") if recovered is not None else None
    if any(value is None for value in environment.values()):
        limitations.append(
            "Recovery or transport comparison inputs and factor evidence are missing."
        )

    costs = {
        "recovered": recovered,
        "proposed_km": proposed,
        "baseline_km": inputs.baseline_transport_km,
        "disposal_rate": inputs.disposal_per_tonne,
        "virgin_rate": inputs.virgin_material_per_tonne,
        "processing_rate": inputs.processing_per_tonne,
        "transport_rate": inputs.transport_per_tonne_km,
        "transfer_rate": inputs.transfer_per_tonne,
        "extra_cost": inputs.extra_cost,
        "substitution_ratio": inputs.substitution_ratio,
    }
    if any(value is None for value in costs.values()):
        economics = {
            "currency": scenario.currency,
            "producer_net": None,
            "consumer_net": None,
            "system_net": None,
        }
        limitations.append("Economic comparison inputs are missing.")
    else:
        economics = net_values(
            currency=scenario.currency,
            quantity=quantity,
            transport_payer=inputs.transport_payer,
            processing_payer=inputs.processing_payer,
            **costs,
        )

    return {
        "status": "complete"
        if economics["system_net"] is not None
        and environment["transport_delta_kg_co2e"] is not None
        else "incomplete",
        "route": route.model_dump(mode="json"),
        "economics": economics,
        "environment": environment,
        "assumptions": [*scenario.assumptions, f"Analysis period: {inputs.period}"],
        "evidence": [item.model_dump(mode="json") for item in inputs.evidence],
        "limitations": limitations,
    }
