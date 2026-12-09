"""Synthetic import fixtures only; never published as real industrial data."""

import csv
import io
import json
import zipfile

import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.ingestion.prtr import REQUIRED, import_archive
from app.main import app


def sample(**changes):
    row = dict.fromkeys(sorted(REQUIRED), "")
    row.update(
        {
            "Berichtsjahr": "2024",
            "InspireID_Betrieb": "https://registry.gdi-de.org/id/fixture/1",
            "Name_Betrieb": "Synthetic test facility",
            "NACE_Code": "24.10",
            "Koordinaten_geo_lat_ETRS89": "51,4",
            "Koordinaten_geo_long_ETRS89": "6.8",
            "Abfallart": "nicht gefaehrlich",
            "Abfallmenge_(Tonne/Jahr)": "12,5",
            "Abfallbehandlung": "zur Verwertung",
        }
    )
    row.update(changes)
    return row


def archive(tmp_path, rows):
    text = io.StringIO()
    writer = csv.DictWriter(text, fieldnames=sorted(REQUIRED), delimiter=";")
    writer.writeheader()
    writer.writerows(rows)
    path = tmp_path / "fixture.zip"
    with zipfile.ZipFile(path, "w") as bundle:
        bundle.writestr("Fixture_Abfall_2024.csv", text.getvalue().encode("utf-8-sig"))
    return path


def test_import_dedup_provenance_profiles_and_idempotence(tmp_path, monkeypatch):
    source = archive(tmp_path, [sample(), sample()])
    path = import_archive(source, tmp_path / "out")
    assert import_archive(source, tmp_path / "out") == path
    records = json.loads(path.read_text(encoding="utf-8"))
    assert len(records) == 1
    assert records[0]["sector"] == "NACE 24.10"
    assert records[0]["evidence"]["reporting_date"] is None
    monkeypatch.setattr(settings, "facility_file", path)
    monkeypatch.setattr(settings, "fixture_mode", False)
    client = TestClient(app)
    facility_id = records[0]["id"]
    assert client.get(f"/api/v1/facilities/{facility_id}").json()["data"] == records[0]
    response = client.get(f"/api/v1/facilities/{facility_id}/profile")
    assert response.status_code == 200
    assert response.json()["meta"]["request_id"] == response.headers["X-Request-ID"]
    profile = response.json()["data"]
    flow = profile["potential_outputs"][0]
    assert flow["quantity_tonnes"] == "12.5"
    assert flow["material_code"] is None
    assert flow["hazard"] == "non_hazardous"
    inferred = profile["potential_outputs"][1:] + profile["material_requirements"]
    assert inferred
    assert all(f["hazard"] == "unknown" and f["quantity_tonnes"] is None for f in inferred)
    assert all(f["evidence"]["reliability"] == "estimated" for f in inferred)
    assert client.get("/api/v1/facilities/absent").status_code == 404
    (path.parent / "transfers.json").write_text("[]", encoding="utf-8")
    assert client.get(f"/api/v1/facilities/{facility_id}/profile").status_code == 503
    with pytest.raises(ValueError, match="corrupt"):
        import_archive(source, tmp_path / "out")


@pytest.mark.parametrize(
    "changes",
    [
        {"Koordinaten_geo_lat_ETRS89": "NaN"},
        {"Koordinaten_geo_long_ETRS89": "181"},
        {"NACE_Code": "unknown"},
        {"Abfallmenge_(Tonne/Jahr)": "-1"},
        {"Abfallmenge_(Tonne/Jahr)": "NaN"},
        {"Geheimhaltungsgrund_Abfall": "confidential"},
    ],
)
def test_invalid_or_confidential_source_never_replaces_generation(tmp_path, changes):
    source = archive(tmp_path, [sample()])
    path = import_archive(source, tmp_path / "out")
    original = path.read_bytes()
    archive(tmp_path, [sample(**changes)])
    with pytest.raises(ValueError, match="No valid"):
        import_archive(source, tmp_path / "out")
    assert path.read_bytes() == original


def test_conflicting_identity_excluded_and_unknown_hazard_retained(tmp_path):
    source = archive(
        tmp_path,
        [
            sample(),
            sample(Name_Betrieb="Conflicting synthetic name"),
            sample(
                InspireID_Betrieb="https://registry.gdi-de.org/id/fixture/2", Abfallart="unknown"
            ),
        ],
    )
    path = import_archive(source, tmp_path / "out")
    assert len(json.loads(path.read_text(encoding="utf-8"))) == 1
    transfer = json.loads((path.parent / "transfers.json").read_text(encoding="utf-8"))[0]
    assert transfer["hazard"] == "unknown"


def test_fixture_profile_and_missing_source(monkeypatch, tmp_path):
    client = TestClient(app)
    monkeypatch.setattr(settings, "fixture_mode", True)
    response = client.get("/api/v1/facilities/fixture-0/profile")
    assert response.status_code == 200
    assert response.json()["meta"]["fixture"] is True
    assert response.json()["data"]["potential_outputs"] == []
    monkeypatch.setattr(settings, "fixture_mode", False)
    monkeypatch.setattr(settings, "facility_file", tmp_path / "missing.json")
    assert client.get("/api/v1/facilities/anything").status_code == 503
