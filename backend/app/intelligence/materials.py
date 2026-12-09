"""Small exact-sector knowledge base; all facility material projections are estimates."""

import json
from pathlib import Path

from pydantic import BaseModel, Field, HttpUrl, model_validator

from app.schemas.contracts import Evidence, Facility, Reliability


class MaterialRule(BaseModel):
    id: str
    input: str
    receiver: str
    source: HttpUrl
    locator: str
    guards: list[str] = Field(min_length=1)
    status: str
    material_key: str
    material_code: str = Field(pattern=r"^[0-9]{6}$")
    producer_nace: list[str] = Field(min_length=1)
    receiver_nace: list[str] = Field(min_length=1)
    required_checks: list[str] = Field(min_length=1)


class MaterialCatalog(BaseModel):
    nace_source: HttpUrl
    classification_source: HttpUrl
    rules: list[MaterialRule]

    @model_validator(mode="after")
    def unique_rules(self):
        if len({rule.id for rule in self.rules}) != len(self.rules):
            raise ValueError("Duplicate rule IDs")
        return self


def load_catalog() -> MaterialCatalog:
    return MaterialCatalog.model_validate(
        json.loads(Path(__file__).with_name("material_rules.json").read_text(encoding="utf-8"))
    )


def sector_rules(facility: Facility, catalog: MaterialCatalog, role: str) -> list[MaterialRule]:
    if facility.evidence.reliability != Reliability.SOURCED:
        return []
    prefix = "NACE "
    if not facility.sector.startswith(prefix):
        return []
    nace = facility.sector.removeprefix(prefix)
    return [rule for rule in catalog.rules if nace in getattr(rule, f"{role}_nace")]


def inference_evidence(rule: MaterialRule, role: str) -> Evidence:
    return Evidence(
        source_url=rule.source,
        reliability=Reliability.ESTIMATED,
        limitations=[
            f"Low confidence: sector-inferred {role} hypothesis for {rule.material_key}; {rule.id}",
            f"Technical source: {rule.locator}; conditional pathway, not facility evidence",
            "Material code is a candidate classification; actual stream identity/hazard unknown",
            "Quantity/availability/demand unknown; historical totals are not allocated",
            *rule.guards,
        ],
    )
