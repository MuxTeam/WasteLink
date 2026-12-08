"""Sprint 0 bounded source probes; never imports records into the product."""

import concurrent.futures
import hashlib
import json
import urllib.request
from pathlib import Path

URLS = {
    "eea_catalogue": "https://sdi.eea.europa.eu/catalogue/srv/api/records/9405f714-8015-4b5b-a63c-280b82861b3d/formatters/xml",
    "eea_directory": "https://sdi.eea.europa.eu/webdav/datastore/public/eea_t_ied-eprtr_p_2007-2023_v14_r00/",
    "eea_services": "https://industry.eea.europa.eu/arcgis/rest/services?f=pjson",
    "eea_spatial": "https://sdi.eea.europa.eu/arcgis/rest/services?f=pjson",
    "eurostat": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/env_wasgen?lang=en&geo=DE&time=2022&unit=T&hazard=NHAZ&nace_r2=C&waste=TOTAL",
    "osrm": "https://router.project-osrm.org/route/v1/driving/6.7735,51.2277;6.9603,50.9375?overview=false",
    "osm": "https://www.openstreetmap.org/api/0.6/map?bbox=6.769,51.225,6.771,51.227",
    "waste_list": "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02000D0532-20231206",
    "github_cli": "https://api.github.com/repos/cli/cli/releases/latest",
}


def probe(item):
    name, url = item
    try:
        req = urllib.request.Request(
            url, headers={"User-Agent": "WasteLink-Sprint0-source-audit/0.1"}
        )
        with urllib.request.urlopen(req, timeout=35) as response:
            body = response.read(2_000_000)
            result = {
                "url": url,
                "status": response.status,
                "content_type": response.headers.get("Content-Type"),
                "sha256": hashlib.sha256(body).hexdigest(),
                "bytes": len(body),
            }
            Path(f"artifacts/{name}.txt").write_bytes(body)
            try:
                data = json.loads(body)
                result["sample"] = data
            except (ValueError, UnicodeDecodeError):
                result["preview"] = body[:500].decode(errors="replace")
            return name, result
    except OSError as exc:
        return name, {"url": url, "error": str(exc)}


if __name__ == "__main__":
    Path("artifacts").mkdir(exist_ok=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as executor:
        results = dict(executor.map(probe, URLS.items()))
    Path("artifacts/source-probes.json").write_text(
        json.dumps(results, indent=2), encoding="utf-8"
    )
    for name, result in results.items():
        print(name, result.get("status", result.get("error")), result.get("bytes"))
