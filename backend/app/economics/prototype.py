from decimal import Decimal
from typing import Literal


def _sum_known(*values: Decimal | None) -> Decimal | None:
    if any(value is None for value in values):
        return None
    return sum((value for value in values if value is not None), Decimal(0))


def net_values(
    *,
    currency: str,
    quantity: Decimal,
    recovered: Decimal | None,
    proposed_km: Decimal | None,
    baseline_km: Decimal | None,
    disposal_rate: Decimal | None,
    virgin_rate: Decimal | None,
    processing_rate: Decimal | None,
    transport_rate: Decimal | None,
    transfer_rate: Decimal | None,
    extra_cost: Decimal | None,
    substitution_ratio: Decimal | None,
    transport_payer: Literal["producer", "consumer"] | None,
    processing_payer: Literal["producer", "consumer"] | None,
    residual_known: bool = True,
) -> dict[str, str | None]:
    processing = -quantity * processing_rate if processing_rate is not None else None
    transport = (
        -quantity * (proposed_km - baseline_km) * transport_rate
        if None not in (proposed_km, baseline_km, transport_rate)
        else None
    )
    transfer = quantity * transfer_rate if transfer_rate is not None else None
    disposal = (
        recovered * disposal_rate
        if residual_known and None not in (recovered, disposal_rate)
        else None
    )
    virgin = (
        recovered * substitution_ratio * virgin_rate
        if None not in (recovered, substitution_ratio, virgin_rate)
        else None
    )
    extra = -extra_cost if extra_cost is not None else None

    def allocated(cost: Decimal | None, payer: str | None, party: str) -> Decimal | None:
        return cost if payer == party else Decimal(0) if payer is not None else None

    producer = _sum_known(
        disposal,
        transfer,
        extra,
        allocated(processing, processing_payer, "producer"),
        allocated(transport, transport_payer, "producer"),
    )
    consumer = _sum_known(
        virgin,
        -transfer if transfer is not None else None,
        allocated(processing, processing_payer, "consumer"),
        allocated(transport, transport_payer, "consumer"),
    )
    system = _sum_known(disposal, virgin, extra, processing, transport)
    return {
        "currency": currency,
        "producer_net": format(producer, "f") if producer is not None else None,
        "consumer_net": format(consumer, "f") if consumer is not None else None,
        "system_net": format(system, "f") if system is not None else None,
    }
