<p align="center"><img src="docs/assets/brand/wordmark.svg" alt="WasteLink" width="390" /></p>
<p align="center"><strong>One industry's waste. Another industry's resource.</strong></p>
<p align="center">Evidence-led industrial intelligence for a circular economy.</p>
<p align="center"><a href="https://github.com/MuxTeam/WasteLink/actions/workflows/ci.yml"><img src="https://github.com/MuxTeam/WasteLink/actions/workflows/ci.yml/badge.svg?branch=chore%2Fsprint-0-foundation" alt="CI" /></a></p>

WasteLink is a B2B industrial intelligence platform being developed to discover potential waste-to-resource exchanges from open industrial data. It brings facility discovery, explainable material compatibility, transport analysis and economic feasibility into one workspace.

**Current status: Sprint 0 foundation.** This repository contains a working application shell and shared engineering infrastructure. It does not yet contain a complete ingestion, matching, economics or emissions engine. Development fixtures are visibly labeled; no savings or industrial transactions are claimed. See the [completion report](docs/SPRINT_0_COMPLETION_REPORT.md) for verified checks and blockers.

## The opportunity

Industrial residues may be useful inputs elsewhere, but fragmented records, unknown material quality and transport costs make suitable exchanges hard to identify. A listing marketplace alone depends on businesses contributing useful inventory before discovery can begin.

WasteLink's differentiation hypothesis is to start with open data, attach source-supported engineering rules, and explain the potential exchange before asking businesses to validate it. A candidate match remains a hypothesis until material specifications, quantities, receiver demand, permissions and economics are confirmed.

## Product workspace

| Workspace | Foundation | Planned capability |
|---|---|---|
| Industrial Map | MapLibre workspace, search/filter, selected facility, legend and panel controls | Source-backed regional discovery |
| Factory Intelligence | Facility profile, provenance and reliability states | Evidence-led sector/material profiles |
| Opportunity Explorer | Candidate table, sorting controls and explanation structure | Explainable compatibility and economic ranking |
| Impact Simulator | Parameter form and honest empty comparisons | Same-boundary cost, transport and CO₂e scenarios |

<img src="docs/assets/screenshots/0-1440x900.png" alt="Industrial Map — synthetic development fixtures" width="100%" />
<p><img src="docs/assets/screenshots/2-1440x900.png" alt="Opportunity Explorer foundation with no calculated matches" width="49%" /> <img src="docs/assets/screenshots/3-1440x900.png" alt="Impact Simulator foundation with no calculated savings" width="49%" /></p>

Actual browser captures; shown records are synthetic fixtures. [All viewport screenshots](docs/assets/screenshots/) include desktop, tablet and mobile.

## Architecture

```mermaid
flowchart LR
  UI[React / TypeScript / MapLibre] -->|REST v1| API[FastAPI modular monolith]
  API --> DATA[Data Engine]
  API --> INTEL[Industrial Intelligence]
  API --> MATCH[Matching]
  MATCH --> LOG[Logistics port]
  MATCH --> ECO[Economic port]
  API --> ENV[Environmental port]
  DATA --> DB[(PostgreSQL / PostGIS)]
  INTEL --> DB
  MATCH --> DB
```

The six domains have typed in-process interfaces. One backend deployment keeps operations simple while supporting parallel development. [Architecture decisions](docs/ARCHITECTURE.md) · [API contract](docs/API_CONTRACT.md) · [OpenAPI snapshot](docs/openapi.json).

```mermaid
flowchart LR
  S[Open sources] --> R[Versioned raw snapshots]
  R --> V[Validation / deduplication / classification]
  V --> P[Provenance-bearing facilities]
  K[Reviewed compatibility rules] --> M[Candidate matching]
  P --> M
  M --> A[Routing / economics / impact]
  A --> H[Business and engineering validation]
```

This processing flow describes the target architecture. Full data ingestion and analysis begin in later sprints.

**Stack:** React, TypeScript, Vite, Tailwind CSS, MapLibre GL JS; Python, FastAPI, Pydantic, SQLAlchemy, Alembic; PostgreSQL/PostGIS; Docker Compose; Pytest, Ruff, Vitest, Playwright and GitHub Actions. Lockfiles are committed. Heavy analytical libraries are deferred until their features require them.

## Data and engineering method

EEA Industrial Reporting is the intended facility/transfer source; the European List of Waste supplies classifications; OpenStreetMap and OSRM support geographic/routing analysis; Eurostat supplies aggregate context. Direct EEA access was unavailable during this audit. Supporting OSM, OSRM and Eurostat samples were inspected. [Source audit and licences](docs/DATA_SOURCES.md) · [dictionary](docs/DATA_DICTIONARY.md).

Every claim must retain its source, date, scope and reliability. Reported facts, model estimates and unverified assumptions remain distinct. Unknown stock is never zero stock; total transfers are not material-specific inventory. Matching must reject hazardous and uncertain streams until reviewed. Financial analysis separates producer, buyer and total-system value; environmental comparisons use compatible units, factors and system boundaries. Ten research candidate pathways are documented, with no automatic activation or verified acceptance claims.

## Run locally

Prerequisites: Node.js 22.14+ (or current supported 22 LTS), Python 3.12, [uv](https://docs.astral.sh/uv/), and Docker with Compose. A GitHub account is only needed for repository delivery, not local execution.

```powershell
Copy-Item .env.example .env
docker compose up -d --build --wait
```

Open **http://localhost:5173**. API documentation: **http://localhost:8000/docs**. Compose starts PostGIS, applies migrations, waits for readiness and serves the built frontend through Nginx. On POSIX shells use `cp .env.example .env`. Database data persists in a named volume; `docker compose down` stops services without deleting it.

Environment: `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `DATABASE_URL`, `CORS_ORIGINS` (JSON array), `ENVIRONMENT` and `FIXTURE_MODE`. `.env.example` has development-only credentials. Set your own password before using a shared environment. API fixture mode defaults to false; UI fixture mode is explicitly labeled and independently switchable. Do not commit `.env` or private industrial data.

For live development, run only the database in Docker, then use two terminals:

```powershell
docker compose up -d db
cd backend
uv sync --frozen
uv run alembic upgrade head
uv run uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

```powershell
cd frontend
npm ci
npm run dev
```

Keep containerized frontend/backend stopped while using the same host ports for development. Vite proxies API requests; Compose uses the Nginx proxy. Liveness: `/health/live`; database-aware readiness: `/health/ready`.

## Verify

```powershell
cd backend
uv run ruff check .
uv run ruff format --check .
uv run pytest -q
cd ../frontend
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Browser tests require the application running at port 5173. They verify all four screens, four viewports, source API communication, filters, error/empty states and navigation. From root, run `uv run --project backend python scripts/check_database.py` against the migrated empty development DB and `uv run --project backend python scripts/verify_requirements.py` to verify all 85 requirement IDs. CI runs backend, frontend and Compose browser integration jobs. Actual results are recorded in the completion report; configuration alone is not runtime proof.

## Repository and collaboration

```text
frontend/                 React shell, design tokens, MapLibre, browser tests
backend/app/              API, shared core, schemas and six domain boundaries
backend/migrations/       Coordinated Alembic revisions
backend/tests/            Backend foundation tests
data/{raw,processed}/     Ignored data storage, no bulk datasets committed
data/knowledge_base/      Reviewed research candidates (not executable rules)
docs/                     Architecture, evidence, design and traceability
scripts/                  Source probes, database and requirement checks
artifacts/                Ignored local audit/build artifacts
.github/workflows/        CI
Roadmap.md                Main roadmap — preserved source of truth
AGENTS.md                 Persistent engineering and visual-quality rules
```

Person 1 owns data, intelligence, database and matching infrastructure; Person 2 owns frontend, logistics, economics, environmental analysis and release coordination. Sprint 0 is shared. Exact assignments and 65 FR / 20 NFR IDs remain in [Roadmap.md](Roadmap.md). Use separate feature branches, coordinate shared contracts/migrations, and merge only reviewed changes with passing checks and authorization. [Team responsibilities](docs/TEAM_RESPONSIBILITIES.md) · [workflow](docs/DEVELOPMENT_WORKFLOW.md) · [traceability](docs/TRACEABILITY_MATRIX.md).

## Status and limitations

The intended sustainability benefit is lower disposal, virgin material use and unnecessary transport when suitable exchanges are actually implemented. There are no verified savings, customers or production results yet.

EEA package/schema access, current classification review and pilot facility coverage remain acceptance gaps. Rhine–Ruhr is provisional. The official competition requires 3–5 participants; two developers do not satisfy that minimum. Map tiles and public OSRM endpoints have usage constraints and no assumed commercial SLA. Authentication, production TLS/privacy controls, backup recovery, accessibility certification, performance targets and critical-engine coverage are not complete. See [feasibility](docs/FEASIBILITY_STUDY.md), [business model](docs/BUSINESS_MODEL.md) and [competition readiness](docs/HACKATHON_SUBMISSION.md).

**License pending.** The owner has not selected a software licence; this repository does not grant an open source licence. Data, maps and dependencies retain their own terms. Brand/trademark availability is also unverified.
