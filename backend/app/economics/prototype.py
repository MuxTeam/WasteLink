from decimal import Decimal
from typing import Literal


def net_values(
    *,
    currency: str,
    quantity: Decimal,
    recovered: Decimal,
    proposed_km: Decimal,
    baseline_km: Decimal,
    disposal_rate: Decimal,
    virgin_rate: Decimal,
    processing_rate: Decimal,
    transport_rate: Decimal,
    transfer_rate: Decimal,
    extra_cost: Decimal,
    substitution_ratio: Decimal,
    transport_payer: Literal["producer", "consumer"],
    processing_payer: Literal["producer", "consumer"],
) -> dict[str, str]:
    processing = quantity * processing_rate
    transport = quantity * (proposed_km - baseline_km) * transport_rate
    transfer = quantity * transfer_rate
    producer = recovered * disposal_rate + transfer - extra_cost
    consumer = recovered * substitution_ratio * virgin_rate - transfer
    if processing_payer == "producer":
        producer -= processing
    else:
        consumer -= processing
    if transport_payer == "producer":
        producer -= transport
    else:
        consumer -= transport
    return {
        "currency": currency,
        "producer_net": format(producer, "f"),
        "consumer_net": format(consumer, "f"),
        "system_net": format(producer + consumer, "f"),
    }
