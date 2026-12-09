# Data source investigation

## Sprint 1 checkpoint — 8 December 2026

**Selected pilot: Rhine–Ruhr**, 6.4–7.6 E / 50.9–51.8 N, reporting year 2024.
EEA's ArcGIS service still returned its disruption page. The official German
[UBA / thru.de CSV export](https://thru.de/downloads/) was downloaded and inspected:
**486 usable facilities, 1,157 waste-transfer records** after validation. This is a
national E-PRTR fallback, **not an EEA import**; FR-001 remains incomplete.
[Import manifest](evidence/prtr-pilot.json) records the source/member/checksums and counts.

Run `./scripts/import_prtr.ps1` from the repository root; it verifies the pinned
archive, creates an immutable local generation and sets `FACILITY_FILE` for that
terminal. Start the local backend there. Neither the archive nor derived records
are redistributed in Git. [Source terms](https://thru.de/nutzungsbedingungen/)
require attribution and prohibit alteration/misrepresentation; preserve the original
archive. Commercial linking/redistribution suitability still needs review with Person 2.

Identifiers derive from source INSPIRE IDs; `sector` is `NACE xx.xx`. Reporting year
is retained in evidence/transfers; exact reporting date remains null. ETRS89 positions
are approximate WGS84 display coordinates, not a survey-grade transformation.
Confidential rows are excluded. Aggregate transfers retain hazard, treatment, tonnes/year
and source line; **material codes, saleable supply and buyer demand remain unknown**.
No totals are converted into specific material availability or automated matches.

**9 December update:** the [canonical ten-pathway catalog](../backend/app/intelligence/material_rules.json)
now includes exact NACE producer/receiver mappings, candidate waste codes and executable
mandatory checks. It is packaged in the backend so Docker needs no new mounts.
Technical support: 333/2011 Annexes I–II (ferrous/aluminium), 715/2013 Annex I
(copper; also [IEA's technical summary](https://www.iea.org/policies/24754-eu-copper-scrap-criteria)),
1179/2012 Annex I (container/flat glass), JRC135470 section 3.1.2 (wood), CEPI quality
controls (paper), and CEFLEX process/design/PO guidance. Primary references and review
findings remain attached to each rule. This is technical desk review, **not legal
clearance or acceptance of an actual consignment**; no thresholds or yields are invented.

The 50 km geographic run produces 620 conditional leads from 34 potential producers
to 60 potential receivers; [measured evidence](evidence/matching-pilot.json). Only 80
facilities have reviewed sector mappings; other sectors remain explicitly outside scope.
Seven pathways currently have no eligible distinct producer/receiver pair, rather than
fabricated examples. Unknown/hazardous streams cannot pass physical compatibility;
all real leads remain low-confidence hypotheses with zero approved exchanges.

> Historical source investigation. Current storage is CSV/JSON; EEA acquisition and pilot selection are Person 1’s Sprint 1 tasks, not shared-foundation blockers. See README and Roadmap for the current scope.

Audit date: **8 December 2026**. Public web inspection and bounded HTTP probes were performed. `scripts/probe_sources.py` writes ignored raw responses to `artifacts/`; [source evidence](evidence/source-audit.json) records attributable small sample extracts and failures. A successful documentation lookup is not a successful dataset download.

| Source | Access and sample inspection | Coverage / schema | Reuse and constraints |
|---|---|---|---|
| EEA Industrial Reporting | Portal, SDI metadata, download directory and ArcGIS endpoints returned HTTP 503 in direct probes. No actual facility/waste row obtained. | Official catalogue advertises v16, February 2026 spatial data; v14 tabular metadata also discoverable. Exact live package fields and country list **unverified**. | [EEA legal notice](https://www.eea.europa.eu/en/legal-notice/) permits attributed reuse by default; package-specific rights still require inspection. Do not redistribute an unavailable/unreviewed package. |
| European List of Waste | Requested 2023 consolidation was blocked/empty (202). An [official 2015 consolidation](https://eur-lex.europa.eu/eli/dec/2000/532/2015-06-01/eng) was inspected via browser search. | Six-digit codes, descriptions and hazardous asterisks. Samples: 12 01 01 ferrous filings/turnings; 12 01 05 plastics shavings/turnings. Classification is not a demand signal. | [EU reuse notice](https://european-union.europa.eu/legal-notice_en); cite official text and date. Current legal classification needs the latest consolidation and national review before execution. |
| OpenStreetMap | API returned HTTP 200 and actual XML nodes/ways from a small Düsseldorf bounding box. | Global volunteered nodes/ways/relations, version/timestamp, WGS84 coordinates and optional tags. Local sample demonstrates road/map access, not industrial completeness. | [ODbL and attribution](https://www.openstreetmap.org/copyright). Derived databases can trigger share-alike duties. Map tiles have a [separate usage policy](https://operations.osmfoundation.org/policies/tiles/); no bulk downloads, prefetch or production SLA assumed. |
| OSRM | Public route endpoint HTTP 200, `code=Ok`; actual road route inspected (40,535 m; 2,168.8 s). | [Route API](https://project-osrm.org/docs/v5.24.0/api/) takes longitude,latitude pairs; returns routes, legs, distance in metres, duration in seconds and snapped waypoints. Global availability depends on deployed extract/profile. | Engine [BSD-2-Clause](https://github.com/Project-OSRM/osrm-backend/blob/master/LICENSE.TXT); OSM data obligations remain. [Demo policy](https://github.com/Project-OSRM/osrm-backend/wiki/Api-usage-policy) is not a free commercial SLA. Self-host a bounded extract or select an appropriate provider later. No truck restrictions guaranteed by driving profile. |
| Eurostat | System curl HTTP 200; actual filtered JSON-stat observation inspected. Python's default trust store rejected TLS; no certificate checks were disabled. | `env_wasgen`: freq, unit, hazard, nace_r2, waste, geo, time. Germany, manufacturing, non-hazardous total, 2022: 50,966,516 tonnes. Aggregate statistic, never a facility quantity. | [Reuse policy](https://ec.europa.eu/eurostat/help/copyright-notice) allows attributed reuse with exceptions, including some external/country/trade data. Review table-specific rights before commercial export. |

## EEA schema gate

Do not assume demand, detailed material chemistry or six-digit waste classifications exist in E-PRTR transfer records. Person 1 must acquire the current metadata/package, inspect facility identifiers and joins, reporting years, activity codes, spatial reference, hazardous/non-hazardous and recovery/disposal semantics, units, confidentiality flags and licence. Preserve raw checksums and source revisions. Turkey coverage remains unverified; the earlier roadmap warning is not upgraded to a confirmed fact.

The current SQL source/facility schema is a minimal provenance-capable foundation, not a finalized mapping of EEA fields. Waste records and ingestion remain gated by this inspection. Missing EEA access is Person 1’s Sprint 1 task; never fabricate substitute records.

## Pilot evaluation

| Candidate | Rationale | Evidence gap | Decision |
|---|---|---|---|
| Rhine–Ruhr, Germany | Compact candidate corridor spanning Düsseldorf/Duisburg/Essen; German national waste statistic, local OSM records and a nearby real OSRM route were inspected. | EEA local facility counts, waste transfer availability and counterpart capacity unverified. | **Provisional pilot candidate**, bounds 6.4–7.6 E / 50.9–51.8 N. Not a validated industrial opportunity region. |
| Rotterdam–Antwerp | Plausible port/logistics comparator | No local record audit performed; cross-border regulatory complexity. | Reserve candidate; no scored density claims. |
| Türkiye OSB | Longer-term roadmap pilot | No verified EEA country coverage or company data access. | Deferred per roadmap. |

Rhine–Ruhr is the most practical candidate given the probes actually completed, not a proven optimum. Confirm at least 100 usable real facilities and relevant material coverage before final pilot acceptance; otherwise reduce scope openly.

## Candidate rule feasibility

The former ten-rule ledger is now the [packaged conditional catalog](../backend/app/intelligence/material_rules.json).
Rule IDs are preserved. PE, PP and mixed PO have distinct process checks despite sharing
a candidate packaging waste code; aluminium and copper require distinct identities despite
sharing a broad non-ferrous code. Every physical pathway requires non-hazardous identity,
material-specific quality checks and receiver/process/permit review. Catalog membership
does not establish a production-ready exchange.
