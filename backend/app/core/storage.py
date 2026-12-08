"""Read small, source-backed JSON/CSV files. No database or hidden fixture fallback."""

import csv
import json

from app.core.config import settings
from app.schemas.contracts import Facility


def load_facilities() -> list[Facility]:
    path = settings.facility_file
    with path.open(encoding="utf-8-sig", newline="") as stream:
        if path.suffix.lower() == ".csv":
            rows = []
            for row in csv.DictReader(stream):
                row["evidence"] = {
                    "source_url": row.pop("source_url", "") or None,
                    "reporting_date": row.pop("reporting_date", "") or None,
                    "reliability": row.pop("reliability", "sourced"),
                    "limitations": [v for v in row.pop("limitations", "").split(";") if v],
                }
                rows.append(row)
        else:
            rows = json.load(stream)
    if not isinstance(rows, list):
        raise ValueError("Facility storage must contain a list")
    return [Facility.model_validate(row) for row in rows]
