"""Convert bounded audit responses into small, attributable evidence extracts."""

import hashlib
import json
import xml.etree.ElementTree as ET
from pathlib import Path

root = Path(__file__).resolve().parents[1]
artifacts = root / "artifacts"
result = json.loads((artifacts / "source-probes.json").read_text(encoding="utf-8"))
result.pop("github_cli", None)
for value in result.values():
    value.pop("sample", None)
    value.pop("preview", None)
eurostat_bytes = (artifacts / "eurostat.json").read_bytes()
eurostat = json.loads(eurostat_bytes)
result["eurostat"] = {
    "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/env_wasgen?lang=en&geo=DE&time=2022&unit=T&hazard=NHAZ&nace_r2=C&waste=TOTAL",
    "status": 200,
    "method": "system curl with certificate validation",
    "sha256": hashlib.sha256(eurostat_bytes).hexdigest(),
    "attribution": (
        "Source: Eurostat env_wasgen; accessed 2026-12-08. Extracted observation; "
        "Eurostat is not responsible for this adaptation."
    ),
    "sample": {
        "dimensions": eurostat["id"],
        "value_tonnes": eurostat["value"]["0"],
        "selection": "DE / 2022 / T / NHAZ / C / TOTAL",
        "updated": eurostat["updated"],
    },
}
osm = ET.parse(artifacts / "osm.txt").getroot()
node = next(
    n
    for n in osm.findall("node")
    if 6.769 <= float(n.attrib["lon"]) <= 6.771
    and 51.225 <= float(n.attrib["lat"]) <= 51.227
)
way = next(
    w
    for w in osm.findall("way")
    if any(t.attrib.get("k") == "highway" for t in w.findall("tag"))
)
result["osm"]["sample"] = {
    "attribution": "© OpenStreetMap contributors; ODbL; extracted metadata only",
    "node": {k: v for k, v in node.attrib.items() if k not in {"user", "uid"}},
    "way": {
        "attributes": {k: v for k, v in way.attrib.items() if k not in {"user", "uid"}},
        "tags": [t.attrib for t in way.findall("tag")],
    },
    "limitation": "Road/map objects inspected, not a facility inventory",
}
route = json.loads((artifacts / "osrm.txt").read_text(encoding="utf-8"))
result["osrm"]["sample"] = {
    "code": route["code"],
    "distance_metres": route["routes"][0]["distance"],
    "duration_seconds": route["routes"][0]["duration"],
    "limitation": "One public-demo road route, no industrial or truck-compatibility claim",
}
result["waste_list"]["browser_sample"] = {
    "url": "https://eur-lex.europa.eu/eli/dec/2000/532/2015-06-01/eng",
    "version": "2015-06-01 historical consolidation; current requested consolidation blocked",
    "rows": [
        {"code": "12 01 01", "description": "ferrous metal filings and turnings"},
        {"code": "12 01 05", "description": "plastics shavings and turnings"},
    ],
}
destination = root / "docs/evidence"
destination.mkdir(exist_ok=True)
(destination / "source-audit.json").write_text(
    json.dumps({"audit_date": "2026-12-08", "sources": result}, indent=2),
    encoding="utf-8",
)
print("Saved bounded source evidence; no dataset imported")
