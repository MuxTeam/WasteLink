from decimal import Decimal


def transport_impact(
    quantity: Decimal,
    baseline_km: Decimal | None,
    proposed_km: Decimal | None,
    factor: Decimal | None,
) -> dict[str, str | None]:
    baseline = (
        quantity * baseline_km * factor if baseline_km is not None and factor is not None else None
    )
    proposed = (
        quantity * proposed_km * factor if proposed_km is not None and factor is not None else None
    )
    delta = proposed - baseline if proposed is not None and baseline is not None else None
    return {
        "baseline_transport_kg_co2e": format(baseline, "f") if baseline is not None else None,
        "proposed_transport_kg_co2e": format(proposed, "f") if proposed is not None else None,
        "transport_delta_kg_co2e": format(delta, "f") if delta is not None else None,
    }
