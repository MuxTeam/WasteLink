"""Deterministic sector research leads and a separate fail-closed physical material gate."""

import hashlib
import json
from decimal import Decimal
from math import asin, cos, isfinite, radians, sin, sqrt
from typing import Literal

from pydantic import BaseModel, Field, StrictBool, field_serializer

from app.intelligence.materials import (
    MaterialCatalog,
    MaterialRule,
    inference_evidence,
    sector_rules,
)
from app.schemas.contracts import Evidence, Facility, Opportunity, Reliability


class IdentifiedMaterial(BaseModel):
    material_key: str
    material_code: str = Field(pattern=r"^[0-9]{6}$")
    hazard: Literal["non_hazardous", "hazardous", "unknown"]
    evidence: Evidence
    checks: dict[str, StrictBool] = Field(default_factory=dict)


def compatible(material: IdentifiedMaterial, rule: MaterialRule) -> bool:
    """Never approve a physical stream from a sector hypothesis or aggregate PRTR row."""
    return (
        rule.status == "conditional_pathway"
        and material.hazard == "non_hazardous"
        and material.material_key == rule.material_key
        and material.material_code == rule.material_code
        and material.evidence.reliability == Reliability.SOURCED
        and all(material.checks.get(check) is True for check in rule.required_checks)
    )


def geographic_distance_km(origin: Facility, destination: Facility) -> float:
    """Haversine on a mean-radius sphere. Geographic prefilter, never a road route."""
    lat1, lat2 = radians(origin.latitude), radians(destination.latitude)
    dlat = lat2 - lat1
    dlon = radians(destination.longitude - origin.longitude)
    hav = sin(dlat / 2) ** 2 + cos(lat1) * cos(lat2) * sin(dlon / 2) ** 2
    return 2 * 6371.0088 * asin(sqrt(max(0, min(1, hav))))


class CandidateOpportunity(Opportunity):
    # Already agreed optional field; never synthesize economics/environmental outputs.
    evaluation: None = None
    id: str
    confidence: Literal["low"] = "low"
    material_key: str
    material_code: str = Field(pattern=r"^[0-9]{6}$")
    geographic_distance_km: Decimal = Field(ge=0, allow_inf_nan=False)

    @field_serializer("geographic_distance_km")
    def serialize_distance(self, value: Decimal) -> str:
        return format(value, "f")


def opportunity_id(producer_id: str, consumer_id: str, rule_id: str) -> str:
    identity = json.dumps([producer_id, consumer_id, rule_id], separators=(",", ":"))
    return "opp-" + hashlib.sha256(identity.encode("utf-8")).hexdigest()[:24]


class UnknownFacilityError(LookupError):
    pass


def discover(
    facilities: list[Facility],
    transfers: list[dict],
    catalog: MaterialCatalog,
    max_distance_km: float = 50,
    facility_id: str | None = None,
    material_key: str | None = None,
    material_code: str | None = None,
) -> list[CandidateOpportunity]:
    """Return conditional sector leads, not approved stream matches or current offers.

    A positive historical non-hazardous total permits researching a producer, but is
    never assigned to a material. The strict `compatible` gate remains unsatisfied
    until material identity, hazard and every pathway guard have source evidence.
    """
    if not isfinite(max_distance_km) or not 0 <= max_distance_km <= 20000:
        raise ValueError("Invalid geographic radius")
    if len({f.id for f in facilities}) != len(facilities):
        raise ValueError("Duplicate facility IDs")
    if facility_id is not None and facility_id not in {f.id for f in facilities}:
        raise UnknownFacilityError("Facility not found")
    historical_producers = set()
    for row in transfers:
        if row["hazard"] != "non_hazardous":
            continue
        quantity = Decimal(row["quantity_tonnes"])
        if not quantity.is_finite() or quantity < 0:
            raise ValueError("Invalid historical quantity")
        if quantity > 0:
            historical_producers.add(row["facility_id"])
    producers = {rule.id: [] for rule in catalog.rules}
    receivers = {rule.id: [] for rule in catalog.rules}
    for facility in sorted(facilities, key=lambda f: f.id):
        for rule in sector_rules(facility, catalog, "producer"):
            if facility.id in historical_producers:
                producers[rule.id].append(facility)
        for rule in sector_rules(facility, catalog, "receiver"):
            receivers[rule.id].append(facility)
    candidates = []
    for rule in sorted(catalog.rules, key=lambda r: r.id):
        if rule.status != "conditional_pathway":
            continue
        if material_key is not None and rule.material_key != material_key:
            continue
        if material_code is not None and rule.material_code != material_code:
            continue
        for producer in producers[rule.id]:
            for receiver in receivers[rule.id]:
                if producer.id == receiver.id:
                    continue
                if facility_id is not None and facility_id not in (producer.id, receiver.id):
                    continue
                distance = geographic_distance_km(producer, receiver)
                if distance > max_distance_km:
                    continue
                candidate = CandidateOpportunity(
                    id=opportunity_id(producer.id, receiver.id, rule.id),
                    material_key=rule.material_key,
                    material_code=rule.material_code,
                    geographic_distance_km=Decimal(str(distance)),
                    producer_id=producer.id,
                    consumer_id=receiver.id,
                    rule_id=rule.id,
                    status="incomplete",
                    explanation=(
                        f"Low-confidence sector research lead: {producer.sector} -> "
                        f"{receiver.sector}; hypothetical {rule.material_key} "
                        f"(candidate code {rule.material_code}) via {rule.id}. "
                        f"Geographic distance {distance:.2f} km (not road distance). "
                        "Producer reported historical non-hazardous aggregate waste; "
                        "specific material availability and receiver demand are unconfirmed."
                    ),
                    evidence=[
                        producer.evidence,
                        receiver.evidence,
                        inference_evidence(rule, "producer"),
                        Evidence(
                            source_url=catalog.nace_source,
                            reliability=Reliability.ESTIMATED,
                            limitations=["Exact NACE Rev.2 sector mapping; not a process audit"],
                        ),
                        Evidence(
                            source_url=catalog.classification_source,
                            reliability=Reliability.ESTIMATED,
                            limitations=[
                                "Candidate waste code only; actual classification unknown"
                            ],
                        ),
                    ],
                    limitations=[
                        "Confidence: low (categorical inference, not a calibrated probability)",
                        "Research lead only; physical compatibility gate is NOT satisfied",
                        "Material identity/hazard unknown; do not authorize an exchange",
                        "Availability/demand unknown; historical totals not allocated",
                        "Geographic radius only; road/economics/emissions not evaluated",
                        "Sorted by geographic distance and IDs; no economic ranking",
                        *[f"Required check: {check}" for check in rule.required_checks],
                    ],
                )
                if distance < 0.001:
                    candidate.limitations.append(
                        "Co-located registry coordinates; verify distinct sites and actual haul"
                    )
                candidates.append((distance, producer.id, receiver.id, rule.id, candidate))
    return [candidate[-1] for candidate in sorted(candidates, key=lambda c: c[:4])]
