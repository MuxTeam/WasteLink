"""Import the official German PRTR CSV ZIP using only the standard library.

Run from backend: uv run python -m app.ingestion.prtr --archive ../data/raw/prtr.zip
Generated data stays local; original source bytes are preserved in the archive.
"""

import argparse
import csv
import hashlib
import io
import json
import math
import re
import tempfile
import zipfile
from collections import Counter
from decimal import Decimal, InvalidOperation
from pathlib import Path

from app.schemas.contracts import Evidence, Facility, Reliability

SOURCE = "https://thru.de/wp-content/uploads/2026/03/CSV_PRTR-Exprot_2007-2024_2026-03-20.zip"
BOUNDS = (6.4, 50.9, 7.6, 51.8)  # west, south, east, north
ROOT = Path(__file__).resolve().parents[3]
REQUIRED = {
    "Berichtsjahr",
    "InspireID_Betrieb",
    "Name_Betrieb",
    "NACE_Code",
    "Koordinaten_geo_lat_ETRS89",
    "Koordinaten_geo_long_ETRS89",
    "Abfallart",
    "Abfallmenge_(Tonne/Jahr)",
    "Abfallbehandlung",
    "Geheimhaltungsgrund_Name_Betrieb",
    "Geheimhaltungsgrund_Adresse",
    "Geheimhaltungsgrund_Abfall",
}


def decimal(value: str) -> Decimal:
    number = Decimal(value.strip().replace(",", "."))
    if not number.is_finite() or number < 0:
        raise ValueError("Invalid nonnegative quantity")
    return number


def import_archive(archive: Path, output: Path, year: int = 2024) -> Path:
    """Validate, deduplicate and publish an immutable generation atomically."""
    with archive.open("rb") as source:
        checksum = hashlib.file_digest(source, "sha256").hexdigest()
    facilities: dict[str, Facility] = {}
    transfers: dict[str, dict] = {}
    identities: dict[str, tuple] = {}
    conflicted: set[str] = set()
    seen: set[str] = set()
    counts: Counter = Counter()
    with zipfile.ZipFile(archive) as bundle:
        names = [n for n in bundle.namelist() if "_Abfall_" in n and n.endswith(".csv")]
        if len(names) != 1:
            raise ValueError("Expected exactly one PRTR Abfall CSV")
        with bundle.open(names[0]) as raw:
            rows = csv.DictReader(io.TextIOWrapper(raw, encoding="utf-8-sig"), delimiter=";")
            if not REQUIRED.issubset(rows.fieldnames or []):
                raise ValueError("Unsupported PRTR schema; required columns missing")
            if len(rows.fieldnames) != len(set(rows.fieldnames)):
                raise ValueError("Duplicate PRTR column names")
            for line, row in enumerate(rows, start=2):
                counts["rows_read"] += 1
                if None in row or any(row.get(key) is None for key in REQUIRED):
                    counts["invalid_rows"] += 1
                    continue
                if row["Berichtsjahr"] != str(year):
                    continue
                counts["year_rows"] += 1
                try:
                    lat = float(row["Koordinaten_geo_lat_ETRS89"].replace(",", "."))
                    lon = float(row["Koordinaten_geo_long_ETRS89"].replace(",", "."))
                    if not (math.isfinite(lat) and math.isfinite(lon)):
                        raise ValueError("Non-finite coordinates")
                    if not (-90 <= lat <= 90 and -180 <= lon <= 180):
                        raise ValueError("Coordinates outside earth")
                    west, south, east, north = BOUNDS
                    if not (west <= lon <= east and south <= lat <= north):
                        counts["outside_pilot"] += 1
                        continue
                    source_id = row["InspireID_Betrieb"].strip()
                    name = row["Name_Betrieb"].strip()
                    nace = row["NACE_Code"].strip()
                    if not source_id.startswith("https://registry.gdi-de.org/id/") or not name:
                        raise ValueError("Missing facility identity")
                    if not re.fullmatch(r"\d{2}\.\d{2}", nace):
                        raise ValueError("Invalid NACE code")
                    if any(row[k].strip() for k in REQUIRED if k.startswith("Geheimhaltungsgrund")):
                        counts["confidential_rows_excluded"] += 1
                        continue
                    facility_id = "de-prtr-" + hashlib.sha256(source_id.encode()).hexdigest()[:20]
                    identity = (name, nace, lat, lon)
                    if facility_id in identities and identities[facility_id] != identity:
                        conflicted.add(facility_id)
                        counts["conflicting_identity_rows"] += 1
                        continue
                    identities[facility_id] = identity
                    limitations = [
                        f"Source: Umweltbundesamt / thru.de; reporting year {year}; date unknown",
                        "German national PRTR fallback, not an EEA extract; corrections may differ",
                        "ETRS89 coordinates used approximately as WGS84 for regional display",
                        "Reported aggregate waste is not material-specific stock or demand",
                    ]
                    facilities[facility_id] = Facility(
                        id=facility_id,
                        name=name,
                        sector=f"NACE {nace}",
                        latitude=lat,
                        longitude=lon,
                        evidence=Evidence(
                            source_url=SOURCE,
                            reliability=Reliability.SOURCED,
                            limitations=limitations,
                        ),
                    )
                    quantity = decimal(row["Abfallmenge_(Tonne/Jahr)"])
                    hazard = {"gefaehrlich": "hazardous", "nicht gefaehrlich": "non_hazardous"}.get(
                        row["Abfallart"].strip().lower(), "unknown"
                    )
                    # Do not add rows together: each is a reported aggregate, not a waste code.
                    record = {
                        "facility_id": facility_id,
                        "source_facility_id": source_id,
                        "reporting_year": year,
                        "material_code": None,
                        "hazard": hazard,
                        "quantity_tonnes": str(quantity),
                        "period": "year",
                        "treatment": row["Abfallbehandlung"].strip(),
                    }
                    key = json.dumps(row, sort_keys=True)
                    if key in seen:
                        counts["duplicate_transfer_rows"] += 1
                        continue
                    seen.add(key)
                    record["source_line"] = line
                    transfers[key] = record
                except (ValueError, InvalidOperation, TypeError):
                    counts["invalid_rows"] += 1
    for facility_id in conflicted:
        facilities.pop(facility_id, None)
    records = [r for r in transfers.values() if r["facility_id"] in facilities]
    if not facilities or not records:
        raise ValueError("No valid pilot facilities/transfers; previous generation preserved")
    output.mkdir(parents=True, exist_ok=True)
    target = output / f"prtr-{year}-v1-{checksum[:12]}"
    facility_rows = [f.model_dump(mode="json") for _, f in sorted(facilities.items())]
    facility_bytes = (json.dumps(facility_rows, ensure_ascii=False, indent=2) + "\n").encode()
    manifest = {
        "source_url": SOURCE,
        "source_sha256": checksum,
        "reporting_year": year,
        "pilot": "Rhine-Ruhr",
        "bounds_wsen": list(BOUNDS),
        "source_member": names[0],
        "facilities": len(facilities),
        "transfers": len(records),
        "counts": dict(counts),
        "facilities_sha256": hashlib.sha256(facility_bytes).hexdigest(),
        "transfers_sha256": hashlib.sha256(
            json.dumps(records, sort_keys=True).encode()
        ).hexdigest(),
        "terms_url": "https://thru.de/nutzungsbedingungen/",
        "redistribution": "Local derived extract; not bundled. Retain archive and attribution.",
    }
    if target.exists():
        if json.loads((target / "manifest.json").read_text(encoding="utf-8")) != manifest:
            raise ValueError("Generation differs; use a new output directory, never overwrite")
        if (target / "facilities.json").read_bytes() != facility_bytes:
            raise ValueError("Existing generation is corrupt")
        existing = json.loads((target / "transfers.json").read_text(encoding="utf-8"))
        if existing != records:
            raise ValueError("Existing transfers are corrupt")
        return target / "facilities.json"
    with tempfile.TemporaryDirectory(prefix=".prtr-", dir=output) as temporary:
        generation = Path(temporary) / "generation"
        generation.mkdir()
        (generation / "facilities.json").write_bytes(facility_bytes)
        for name, data in (("transfers.json", records), ("manifest.json", manifest)):
            (generation / name).write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
        generation.rename(target)
    return target / "facilities.json"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archive", type=Path, required=True)
    parser.add_argument("--output", type=Path, default=ROOT / "data/processed/pilot")
    parser.add_argument("--year", type=int, default=2024)
    args = parser.parse_args()
    path = import_archive(args.archive.resolve(), args.output.resolve(), args.year)
    print(path)
    print((path.parent / "manifest.json").read_text(encoding="utf-8"))


if __name__ == "__main__":
    main()
