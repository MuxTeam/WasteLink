# Data dictionary

## Persisted foundation

| Entity / field | Type / unit | Meaning / constraints |
|---|---|---|
| sources.id | string, max 100 | Stable source snapshot key |
| sources.url | text | Original upstream URL |
| sources.licence | text | Recorded licence/rights; inspection required |
| sources.retrieved_on | date | Retrieval date, not reporting date |
| sources.checksum | SHA-256, 64 characters | Raw snapshot identity |
| facilities.id | string, max 100 | Namespaced upstream identifier |
| facilities.name | text | Reported label, never an inferred legal entity |
| facilities.sector | string, max 50 | Source sector code/label; taxonomy mapping later |
| facilities.latitude / longitude | float degrees | WGS84, bounded -90..90 / -180..180 |
| facilities.location | generated geography(Point,4326) | PostGIS geodesic search with GiST index |
| facilities.source_id | foreign key | Required provenance |
| facilities.reporting_date | nullable date | Unknown remains null |

API adds evidence reliability, limitations and source URL. Fixture records exist separately, without source URLs. They are not inserted into the production facility table.

## Planned domains — not migrated or populated

Sectors: taxonomy/version/code. Materials: classification/version/hazard and specification. Waste records: facility/source/reporting year, transfer kind, tonnes, aggregation and confidentiality. Compatibility rules: material input, process/output, technical guards, source excerpt/location and review state. Matches: producer/receiver, rule/version, explanation and route/economic evidence. Scenarios: immutable inputs, currency, tonnes, km, baseline and assumptions. Emission factors: kg CO₂e per tonne-km or vehicle-km with scope, year, geography and citation. No mapping is final until actual source fields are inspected.

Use Decimal for money and reproducible calculations. Never mix tonnes with kilograms, metres with kilometres, tonne-km with vehicle-km, or reporting year with retrieval date. Sales payments are transfers within the system total. Missing quantity/quality/capacity is unknown and must block a definitive recommendation.
