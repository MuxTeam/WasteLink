"""Profiles expose reported totals without inventing material availability or demand."""

import hashlib
import json
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field

from app.core.config import settings
from app.intelligence.materials import inference_evidence, load_catalog, sector_rules
from app.schemas.contracts import Evidence, Facility


class MaterialFlow(BaseModel):
    material_code: str | None = Field(default=None, pattern=r"^[0-9]{6}$")
    hazard: Literal["non_hazardous", "hazardous", "unknown"]
    quantity_tonnes: Decimal | None = Field(default=None, ge=0, allow_inf_nan=False)
    period: Literal["year", "month", "batch"] | None = None
    evidence: Evidence


class Profile(BaseModel):
    facility: Facility
    potential_outputs: list[MaterialFlow] = Field(default_factory=list)
    material_requirements: list[MaterialFlow] = Field(default_factory=list)
    limitations: list[str] = Field(default_factory=list)


def load_transfer_records() -> tuple[list[dict], dict]:
    """Read one checksum-linked generation; absent sidecars mean no transfer evidence."""
    path = settings.facility_file
    manifest_path = path.parent / "manifest.json"
    if not manifest_path.exists():
        return [], {}
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    if hashlib.sha256(path.read_bytes()).hexdigest() != manifest["facilities_sha256"]:
        raise ValueError("Facility generation checksum mismatch")
    records = json.loads((path.parent / "transfers.json").read_text(encoding="utf-8"))
    checksum = hashlib.sha256(json.dumps(records, sort_keys=True).encode()).hexdigest()
    if checksum != manifest["transfers_sha256"] or not isinstance(records, list):
        raise ValueError("Transfer generation checksum mismatch")
    return records, manifest


def build_profile(facility: Facility, *, fixture: bool = False) -> Profile:
    profile = Profile(
        facility=facility,
        limitations=[
            "No verified material-specific inventory, quality, receiver acceptance or demand",
            "Aggregate PRTR waste totals must not activate compatibility rules",
            "Sector material hypotheses have low confidence and unknown actual hazard",
        ],
    )
    if fixture:
        profile.limitations.append("Synthetic development facility; no industrial claims")
        return profile
    records, manifest = load_transfer_records()
    if not manifest:
        profile.limitations.append("No linked transfer dataset; quantities remain unknown")
    for row in records:
        if row["facility_id"] != facility.id:
            continue
        evidence = facility.evidence.model_copy(deep=True)
        evidence.limitations.extend(
            [
                f"Reported {row['reporting_year']} aggregate; treatment: {row['treatment']}",
                f"Source CSV line {row['source_line']}; source SHA256 {manifest['source_sha256']}",
                "material_code is unknown; quantity is historical total, not available supply",
            ]
        )
        profile.potential_outputs.append(
            MaterialFlow(
                material_code=None,
                hazard=row["hazard"],
                quantity_tonnes=row["quantity_tonnes"],
                period="year",
                evidence=evidence,
            )
        )
    catalog = load_catalog()
    for role, destination in (
        ("producer", profile.potential_outputs),
        ("receiver", profile.material_requirements),
    ):
        for rule in sector_rules(facility, catalog, role):
            destination.append(
                MaterialFlow(
                    material_code=rule.material_code,
                    hazard="unknown",
                    quantity_tonnes=None,
                    period=None,
                    evidence=inference_evidence(rule, role),
                )
            )
    if not sector_rules(facility, catalog, "producer") and not sector_rules(
        facility, catalog, "receiver"
    ):
        profile.limitations.append("Sector outside reviewed material scope; no role assumed")
    return profile
