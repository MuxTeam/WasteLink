from decimal import Decimal, localcontext
from typing import Annotated, Literal

from pydantic import BaseModel, Field, StringConstraints, model_validator

from app.economics.evaluation import Payer
from app.economics.prototype import net_values
from app.environmental.factors import Description, NonNegative, TransportFactor
from app.environmental.prototype import transport_impact
from app.logistics.osrm import estimate_route, road_route
from app.schemas.contracts import RouteRequest, RouteResult

Period = Literal["batch", "month", "year"]
Currency = Annotated[str, StringConstraints(pattern=r"^[A-Z]{3}$")]


class CalculationParameters(BaseModel):
    period: Period | None = None
    transport_boundary: Description | None = None
    disposal_per_tonne: NonNegative | None = None
    virgin_material_per_tonne: NonNegative | None = None
    processing_per_tonne: NonNegative | None = None
    transport_per_tonne_km: NonNegative | None = None
    transfer_per_tonne: NonNegative | None = None
    extra_cost: NonNegative | None = None
    processing_yield: Annotated[Decimal, Field(gt=0, le=1, decimal_places=12)] | None = None
    substitution_ratio: Annotated[Decimal, Field(gt=0, max_digits=24, decimal_places=12)] | None = (
        None
    )
    residual_tonnes: Annotated[Decimal, Field(ge=0, max_digits=32, decimal_places=24)] | None = None
    transport_payer: Payer | None = None
    processing_payer: Payer | None = None
    emission_factor: TransportFactor | None = None


class CalculationInput(BaseModel):
    quantity_tonnes: Annotated[Decimal, Field(gt=0, le=1000000, decimal_places=12)]
    currency: Currency | None = None
    assumptions: Annotated[list[Description], Field(max_length=20)] = Field(default_factory=list)
    parameters: CalculationParameters
    baseline_route: RouteRequest | None = None
    proposed_route: RouteRequest | None = None
    allow_offline_routes: bool = False

    @model_validator(mode="after")
    def validate_mass_balance(self):
        residual = self.parameters.residual_tonnes
        yield_ratio = self.parameters.processing_yield
        if residual is not None:
            if residual > self.quantity_tonnes:
                raise ValueError("Residual waste cannot exceed input quantity.")
            with localcontext(prec=100):
                if yield_ratio is not None and residual != self.quantity_tonnes * (1 - yield_ratio):
                    raise ValueError(
                        "Residual waste must equal input quantity minus recovered tonnes."
                    )
        return self


def _resolve_route(request: RouteRequest | None, allow_offline: bool) -> RouteResult:
    if request is None:
        return RouteResult(status="incomplete", limitations=["Route endpoints are missing."])
    return road_route(request, allow_offline=allow_offline)


def _decimal_text(value: Decimal | None) -> str | None:
    return format(value, "f") if value is not None else None


def calculate(scenario: CalculationInput) -> dict:
    inputs = scenario.parameters
    baseline = _resolve_route(scenario.baseline_route, scenario.allow_offline_routes)
    proposed = _resolve_route(scenario.proposed_route, scenario.allow_offline_routes)
    if (
        baseline.estimated_offline != proposed.estimated_offline
        and baseline.status == proposed.status == "complete"
        and scenario.baseline_route is not None
        and scenario.proposed_route is not None
    ):
        baseline = estimate_route(scenario.baseline_route)
        proposed = estimate_route(scenario.proposed_route)
    factor = inputs.emission_factor
    quantity = scenario.quantity_tonnes
    same_boundary = inputs.period is not None and inputs.transport_boundary is not None
    baseline_km = baseline.distance_km if same_boundary and baseline.status == "complete" else None
    proposed_km = proposed.distance_km if same_boundary and proposed.status == "complete" else None

    with localcontext(prec=100):
        recovered = (
            quantity * inputs.processing_yield if inputs.processing_yield is not None else None
        )
        environment = transport_impact(
            quantity, baseline_km, proposed_km, factor.value if factor else None
        )
        environment["recovered_tonnes"] = _decimal_text(recovered)
        environment["residual_tonnes"] = _decimal_text(inputs.residual_tonnes)

        incremental_transport = None
        if scenario.currency and None not in (
            baseline_km,
            proposed_km,
            inputs.transport_per_tonne_km,
        ):
            incremental_transport = (
                quantity * (proposed_km - baseline_km) * inputs.transport_per_tonne_km
            )

        costs = {
            "recovered": recovered,
            "proposed_km": proposed_km,
            "baseline_km": baseline_km,
            "disposal_rate": inputs.disposal_per_tonne,
            "virgin_rate": inputs.virgin_material_per_tonne,
            "processing_rate": inputs.processing_per_tonne,
            "transport_rate": inputs.transport_per_tonne_km,
            "transfer_rate": inputs.transfer_per_tonne,
            "extra_cost": inputs.extra_cost,
            "substitution_ratio": inputs.substitution_ratio,
            "transport_payer": inputs.transport_payer,
            "processing_payer": inputs.processing_payer,
        }
        sensitivity = []
        economics = {
            "currency": scenario.currency,
            "producer_net": None,
            "consumer_net": None,
            "system_net": None,
        }
        if scenario.currency and inputs.period is not None:
            economics = net_values(
                currency=scenario.currency,
                quantity=quantity,
                residual_known=inputs.residual_tonnes is not None,
                **costs,
            )
            if (
                economics["system_net"] is not None
                and inputs.transport_per_tonne_km is not None
                and factor is not None
            ):
                for percent in (80, 100, 120):
                    multiplier = Decimal(percent) / 100
                    rate = inputs.transport_per_tonne_km * multiplier
                    emission = factor.value * multiplier
                    varied_economics = net_values(
                        currency=scenario.currency,
                        quantity=quantity,
                        residual_known=inputs.residual_tonnes is not None,
                        **{**costs, "transport_rate": rate},
                    )
                    varied_environment = transport_impact(
                        quantity, baseline_km, proposed_km, emission
                    )
                    sensitivity.append(
                        {
                            "percent": percent,
                            "freight_rate": _decimal_text(rate),
                            "emission_factor": _decimal_text(emission),
                            "system_net": varied_economics["system_net"],
                            "transport_delta_kg_co2e": varied_environment[
                                "transport_delta_kg_co2e"
                            ],
                        }
                    )
        economics["incremental_transport_cost"] = _decimal_text(incremental_transport)

    limitations = []
    if not same_boundary:
        limitations.append("Specify a common period and transport boundary.")
    if baseline_km is None or proposed_km is None:
        limitations.append("The comparison requires OSRM road routes for both transport legs.")
    if factor is None:
        limitations.append("Provide a dated transport emission factor with source and scope.")
    if recovered is None or inputs.residual_tonnes is None:
        limitations.append("Provide the processing yield and explicit residual waste quantity.")
    if any(economics[key] is None for key in ("producer_net", "consumer_net", "system_net")):
        limitations.append("Economic comparison inputs are incomplete.")
    if inputs.substitution_ratio is None:
        limitations.append("Provide the virgin material substitution ratio.")

    assumptions = [
        *scenario.assumptions,
        "Both transport legs use the full input mass and the same period, boundary and factor.",
        "Avoided disposal applies only to recovered material. "
        "Residual disposal keeps the baseline rate.",
        "Transfer is paid by the consumer to the producer. Extra cost is charged to the producer.",
        "Transport costs and emissions use proposed minus baseline. "
        "Lifecycle impacts are outside scope.",
    ]
    return {
        "status": "incomplete" if limitations else "complete",
        "route": proposed.model_dump(mode="json"),
        "baseline_route": baseline.model_dump(mode="json"),
        "economics": economics,
        "sensitivity": sensitivity,
        "environment": environment,
        "period": inputs.period,
        "transport_boundary": inputs.transport_boundary,
        "transport_payer": inputs.transport_payer,
        "processing_payer": inputs.processing_payer,
        "processing_yield": _decimal_text(inputs.processing_yield),
        "substitution_ratio": _decimal_text(inputs.substitution_ratio),
        "emission_factor": {
            **factor.model_dump(mode="json"),
            "value": _decimal_text(factor.value),
        }
        if factor
        else None,
        "assumptions": assumptions,
        "evidence": [factor.evidence().model_dump(mode="json")] if factor else [],
        "limitations": limitations,
    }
