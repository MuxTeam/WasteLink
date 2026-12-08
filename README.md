<p align="center"><img src="docs/assets/brand/wordmark.svg" alt="WasteLink" width="390" /></p>
<p align="center"><strong>One industry's waste. Another industry's resource.</strong></p>
<p align="center">Evidence-led industrial intelligence for a circular economy.</p>
<p align="center"><a href="https://github.com/MuxTeam/WasteLink/actions/workflows/ci.yml"><img src="https://github.com/MuxTeam/WasteLink/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI" /></a></p>

WasteLink explores potential industrial waste-to-resource exchanges using open data and explainable engineering rules. The hackathon foundation retains four coherent workspaces: Industrial Map, Factory Intelligence, Opportunity Explorer and Impact Simulator.

<img src="docs/assets/screenshots/0-1440x900.png" alt="WasteLink Industrial Map with explicitly synthetic fixtures" width="100%" />

**Shared foundation:** working React/TypeScript/Vite/Tailwind UI, MapLibre map, light/dark themes, English/Turkish toggle, FastAPI, CSV/JSON storage and two-service Docker Compose. Existing screenshots document the earlier English shell; the current app also offers Turkish. Fixtures are synthetic. Matching, financial and environmental calculations are not yet implemented.

## Team Development — start here

**Use your own clone, coding agent and feature branch.** [Person 1 instructions](docs/PERSON_1.md) cover data, facility intelligence and matching; [Person 2 instructions](docs/PERSON_2.md) cover frontend/design/EN-TR/maps, logistics, economics and environment. Each guide includes exact FR/NFR ownership, sprint tasks, files, startup, acceptance criteria and a copy-ready agent prompt. [Shared API contracts, JSON schemas and non-production fixtures](docs/API_CONTRACT.md) allow parallel work without waiting for real data.

Before each new task, preserve local changes, fetch and fast-forward clean `main`, then create `feat/p1-<scope>` or `feat/p2-<scope>`. Coordinate shared routes/schemas/configuration and cross-owner edits before implementation. Keep the existing simplified stack; this handoff does not start Sprint 1. See [AGENTS.md](AGENTS.md) for merge/check safety rules.

## Quick start

```powershell
docker compose up -d --build --wait
```

Open **http://localhost:5173**; API docs: **http://localhost:8000/docs**. No database or paid API is needed. Compose mounts `data/processed/` read-only into the backend. The committed `facilities.json` is an honest empty list; fixture preview remains separate.

For live development (Node 22.14+, Python 3.12 and uv):

```powershell
cd backend
uv sync --frozen
uv run uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

In another terminal, run `cd frontend`, `npm ci`, `npm run dev`. Stop the Compose frontend/backend first if using the same ports. Optional settings are documented in `.env.example`; existing local .env files are preserved and obsolete database settings are ignored.

## Data and architecture

```mermaid
flowchart LR
  UI[React / MapLibre / EN-TR] --> API[FastAPI]
  API --> FILES[CSV / JSON files]
  SOURCES[EEA / OSM / Eurostat / reviewed rules] -. Sprint 1 .-> FILES
```

`FACILITY_FILE` selects a JSON array or CSV file. Records use the existing typed facility/evidence schema. CSV columns: `id,name,sector,latitude,longitude,source_url,reporting_date,reliability,limitations`; separate limitations with semicolons. Source-backed records require an HTTP(S) source URL. Never turn missing supply, demand or quality into invented values. Readiness validates the configured file; corrupt or unavailable storage returns 503.

The existing domain folders and typed contracts remain available for feature work; no extra service/layer is required. PostgreSQL, PostGIS, SQLAlchemy and Alembic have been removed from the active implementation. Any previous local database volume remains untouched.

## Verify locally

Backend: `uv run --project backend ruff check backend scripts`, `uv run --project backend pytest backend/tests -q`.

Frontend, from `frontend/`: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`. Existing Playwright tests remain available with a running app. CI performs the lightweight backend/frontend checks; no remote browser-install loop is required for the foundation.

## Next work and responsibilities

**Person 1:** obtain real EEA records, select a pilot, validate provenance/classification, prepare CSV/JSON data and reviewed compatibility rules, then implement profiles/matching. EEA access and pilot selection are Sprint 1 tasks, not foundation blockers.

**Person 2:** review the EN/TR UI, connect source files to facility views, and implement routing/economics/environmental features in the roadmap's assigned sprints. Resolve the competition's 3–5-member requirement and submission conditions.

All 65 FR / 20 NFR identifiers and primary owners remain in [Roadmap.md](Roadmap.md). [AGENTS.md](AGENTS.md) defines the deadline-first workflow. [Short completion report](docs/SPRINT_0_COMPLETION_REPORT.md) records this checkpoint. Do not start Sprint 1 automatically.

No real savings, customers or production readiness are claimed. [Source audit](docs/DATA_SOURCES.md) records earlier access/licensing findings; older database/CI evidence is historical. Sustainability benefits require suitable, verified and actually implemented exchanges. **Software licence and trademark clearance remain pending.** Third-party maps, data and dependencies retain their own terms.
