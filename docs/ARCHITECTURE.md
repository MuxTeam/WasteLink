# Architecture

WasteLink is one deployable FastAPI modular monolith, a React client, and PostgreSQL/PostGIS. No queue, paid API or separate engine service is required in Sprint 0. `Roadmap.md` remains authoritative.

```mermaid
flowchart LR
  UI[React + MapLibre] -->|REST v1| API[FastAPI]
  API --> D[Data / Person 1]
  API --> I[Intelligence / Person 1]
  API --> M[Matching / Person 1]
  M --> L[Logistics port / Person 2]
  M --> E[Economics port / Person 2]
  API --> V[Environmental port / Person 2]
  D --> DB[(PostgreSQL + PostGIS)]
  I --> DB
  M --> DB
```

## Boundaries

| Engine | Input | Output | Owner |
|---|---|---|---|
| Data | Source ID, immutable checksum | Import result and provenance | Person 1 |
| Intelligence | Typed facility | Evidence-bearing profile | Person 1 |
| Matching | Facility IDs | Explainable candidate opportunities | Person 1 |
| Logistics | Origin/destination | Road distance, seconds, routing provenance | Person 2 |
| Economics | Scenario and route | Separate party and system benefits, assumptions | Person 2 |
| Environmental | Scenario and route | Same-boundary impacts, factor provenance | Person 2 |

`backend/app/core/ports.py` defines independent Python Protocols; `schemas/contracts.py` defines immutable-by-convention transfer shapes. Domain packages reserve implementation locations. Engines are intentionally not implemented. API orchestration will inject implementations; engines never make implicit network calls or reach through another domain's tables. Current scenario endpoint returns 501 instead of a fabricated result. Source import is not exposed as a public unauthenticated operation.

## Decisions

1. **Modular monolith:** transaction consistency and low operating cost outweigh hypothetical microservice isolation.
2. **Small persisted core:** source and facility tables only. Future sector/material/waste/rule/match/scenario/factor entities remain specified in the dictionary, not prematurely populated.
3. **PostGIS generated location:** WGS84 coordinates remain explicit; generated geography with GiST index supports future distance queries without a GIS ORM dependency. Future matching must use bounded candidate queries, pagination and benchmarks before claiming 100,000-record support.
4. **Versioned REST:** generic envelopes, stable error codes, request correlation; OpenAPI snapshot under `docs/openapi.json` supports independent client work.
5. **Fixtures are opt-in at API:** API defaults to source mode. UI starts with an explicit fixture banner and switches to source API data only on request. No fallback substitutes synthetic facilities after an API failure.
6. **Raw data outside Git:** bounded audit responses in ignored artifacts; attributable small derived probe summaries in documentation. No ingestion pipeline before Sprint 1.
7. **Local-first setup:** uv/npm lockfiles, Compose PostGIS health dependency, migrations before API startup, Nginx same-origin proxy in production containers. Loopback published ports.
8. **Visual system:** native SVG identity, semantic CSS variables, Tailwind Vite integration, Lucide outline icons and lazy-loaded MapLibre. External basemap requires attribution and network; a failed map leaves search/detail available.

Configuration uses validated Pydantic settings. Logs are JSON per request with method/path/status/duration/request ID and no query strings or bodies. Readiness verifies PostGIS and migrated facility storage. Liveness does not depend on the database. Authentication, backups, distributed rate limits and production observability remain future work; this is not a production security claim.
