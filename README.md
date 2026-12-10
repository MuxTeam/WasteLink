<p align="center"><img src="docs/assets/brand/wordmark.svg" alt="WasteLink" width="390" /></p>
<p align="center"><strong>One industry's waste. Another industry's resource.</strong></p>
<p align="center">Evidence-led industrial intelligence for a circular economy.</p>
<p align="center"><a href="https://github.com/MuxTeam/WasteLink/actions/workflows/ci.yml"><img src="https://github.com/MuxTeam/WasteLink/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI" /></a></p>

WasteLink helps industrial freight planners identify potentially avoidable kilometres.
It uses open data and explainable rules to find candidate material exchanges and
compare their proposed freight trips with a baseline.

<img src="docs/assets/screenshots/real-pilot-map.png" alt="WasteLink production UI showing 486 real PRTR facilities in the Rhine–Ruhr pilot" width="100%" />

**Working MVP:** React/TypeScript/Vite/Tailwind, MapLibre, light/dark themes, EN/TR,
FastAPI, CSV/JSON and two-service Docker Compose. Screenshots show the current real
pilot. Historical transfers are not inventory; all opportunities are conditional
research leads, with zero approved exchanges. Development fixtures remain separate.

<img src="docs/assets/screenshots/real-pilot-evaluation.png" alt="Hypothetical 10-tonne comparison using live pilot road estimates: modelled economic KPIs and transport CO2e, not verified industrial savings" width="100%" />

**Hypothetical demonstration:** real pilot coordinates and live OSRM driving routes,
with explicitly assumed quantity/rates and a sourced fleet-average emissions proxy.
EUR 257.18 modelled system benefit and −8.30248 kg transport CO₂e are calculation
reference results, not realized commercial or environmental savings.

## Team Development — start here

**Use your own clone, coding agent and feature branch.** [Person 1 instructions](docs/PERSON_1.md) cover data, facility intelligence and matching; [Person 2 instructions](docs/PERSON_2.md) cover frontend/design/EN-TR/maps, logistics, economics and environment. Each guide includes exact FR/NFR ownership, sprint tasks, files, startup, acceptance criteria and a copy-ready agent prompt. [Shared API contracts, JSON schemas and non-production fixtures](docs/API_CONTRACT.md) allow parallel work without waiting for real data.

**MVP checkpoint:** 486 real facilities/profiles and 620 low-confidence research
leads connect to the four EN/TR screens and live route/scenario APIs. The simulator
offers an explicitly selected sourced German fleet emission proxy; commercial
rates remain unverified user assumptions. See [verified progress and remaining
acceptance](docs/PERSON_2.md), [reproducible calculation reference](docs/FEASIBILITY_STUDY.md)
and [English technical submission text](docs/HACKATHON_SUBMISSION.md). Team
registration, photography and video production remain with the humans; they do
not block software work. Nothing has been submitted.

Before each new task, preserve local changes, fetch and fast-forward clean `main`, then create `feat/p1-<scope>` or `feat/p2-<scope>`. Inspect remote work and the contribution log; skip verified tasks. Coordinate shared routes/schemas/configuration and cross-owner edits. Follow the explicitly assigned scope and [AGENTS.md](AGENTS.md) merge/check safety rules.

## Quick start

```powershell
./scripts/import_prtr.ps1 -Compose
```

For road-network calculations, configure `OSRM_BASE_URL` in your ignored `.env` or invoking
environment **before** startup (e.g. `$env:OSRM_BASE_URL='https://router.project-osrm.org'`
for the public demo provider). Without OSRM, the simulator uses a labelled distance
estimate (Haversine × 1.3) with unknown travel times. Such scenarios do not enter the
economic ranking. The public provider has no availability or truck-suitability guarantee.

Demo journey: search/select a facility → open its profile → **Explore candidate
opportunities** → **Evaluate opportunity**. The proposed producer/receiver are
preselected; quantities and rates remain blank. Explicitly load **hypothetical
example inputs**, review and calculate. For the documented fixed-route reference,
open the standalone Impact Simulator and **Load hypothetical pilot demonstration**.
Economic ranking is opt-in and limited to evaluated scenarios sharing identical
material, quantity, currency, period, baseline and economic assumptions. Unevaluated
leads stay economically unranked. Results/inputs exist only in session memory;
reloading clears them. Recalculation replaces an earlier snapshot. Results include
OSRM trip durations and a sensitivity table for freight rate and emissions factor at
80%, 100% and 120% of the scenario inputs, when the required inputs are known.
Both languages support this journey.

Requires uv, Docker and repository access; the first run downloads the checksum-pinned
official archive. Open **http://localhost:5173** (source mode is now the default); API docs:
**http://localhost:8000/docs**. This selects the 486-facility / 620-candidate pilot using
the existing read-only mount and an ignored Compose override. Use the same command
for restarts. Verify with `uv run --project backend python scripts/verify_pilot.py`.

| Mode | Selection | Expected data |
|---|---|---|
| Real pilot | Command above; UI source mode | 486 sourced facilities, 620 low-confidence candidates; zero approved exchanges |
| Empty source | Plain `docker compose up -d --build --wait` with default config | Tracked `facilities.json` is `[]`; no source data is bundled |
| Development fixtures | Explicit development toggle or `?fixtures=1`; API fixtures independently require `FIXTURE_MODE=true` | Synthetic records only; no real stock/demand; API fixtures forbidden in production |

The archive and generated records stay Git-ignored under their source terms; retain
attribution and the original archive. Startup preserves `.env` and shared Compose.

For live development (Node 22.14+, Python 3.12 and uv):

```powershell
cd backend
uv sync --frozen
uv run uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

In another terminal, run `cd frontend`, `npm ci`, `npm run dev`. Stop the Compose frontend/backend first if using the same ports. Optional settings are documented in `.env.example`; existing local .env files are preserved and obsolete database settings are ignored.

## Data and architecture

**Person 1 Sprint 1 checkpoint:** a reproducible German PRTR fallback provides
486 real Rhine–Ruhr facilities and 1,157 historical aggregate waste transfers (2024).
Run `./scripts/import_prtr.ps1`, then start the local backend in the **same terminal**
using the commands above; stop Compose's backend first if using port 8000.
The script sets `FACILITY_FILE` without editing `.env` or the tracked empty dataset.
For concurrent Compose use, run the local backend on port 8001 and inspect its `/docs`;
the existing Compose app continues using its own configured file.
GET `/api/v1/facilities/{id}` and `/api/v1/facilities/{id}/profile` now serve live
details/profiles. Profiles preserve hazard and reported aggregate tonnes; material
identity and confirmed demand remain unknown. [Data evidence and limitations](docs/DATA_SOURCES.md).
GET `/api/v1/opportunities?max_distance_km=50` now returns **620 low-confidence sector
research leads**, using ten source-supported conditional rules and exact NACE mappings.
Optional `facility_id` filters either role. Geographic distance is not road distance;
all leads are incomplete, with `evaluation: null` and **zero approved exchanges**.
Candidates now include stable `id`, typed low `confidence`, material identity fields
and decimal-string `geographic_distance_km`. `material_key`/`material_code` filters
combine with facility/radius filters. [Person 2 usage examples](docs/API_CONTRACT.md#person-2-integration--current-handoff).
Profile material hypotheses retain unknown hazard and null quantities. EEA acquisition
is deferred for this national-PRTR MVP; no historical totals become current inventory.

```mermaid
flowchart LR
  UI[React / MapLibre / EN-TR] --> API[FastAPI]
  API --> FILES[CSV / JSON files]
  SOURCES[EEA / OSM / Eurostat / reviewed rules] -. Sprint 1 .-> FILES
```

`FACILITY_FILE` selects a JSON array or CSV file. Records use the existing typed facility/evidence schema. CSV columns: `id,name,sector,latitude,longitude,source_url,reporting_date,reliability,limitations`; separate limitations with semicolons. Source-backed records require an HTTP(S) source URL. Never turn missing supply, demand or quality into invented values. Readiness reports HTTP 200 with `data.status: degraded` and `data.data_loaded: false` when the file is valid but empty. Corrupt or unavailable storage returns 503.

Use `POST /api/v1/scenarios/evaluate` for live evaluation. The legacy
`POST /api/v1/scenarios` accepts the old schema and returns HTTP 501 for valid
requests. [API contract](docs/API_CONTRACT.md) · [Security and privacy](docs/SECURITY_PRIVACY.md)

The existing domain folders and typed contracts remain available for feature work; no extra service/layer is required. PostgreSQL, PostGIS, SQLAlchemy and Alembic have been removed from the active implementation. Any previous local database volume remains untouched.

## Verify locally

Backend: `uv run --project backend ruff check backend scripts`, `uv run --project backend pytest backend/tests -q`.

Frontend, from `frontend/`: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`. Existing Playwright tests remain available with a running app. CI performs the lightweight backend/frontend checks; no remote browser-install loop is required for the foundation.

## Next work and responsibilities

**Person 1:** obtain actual material/quality/availability and receiver acceptance evidence before approving exchanges. Import, profiles, conditional rules and geographic matching work; client economic ranking now uses only explicit evaluated scenarios and does not change the matching API.

**Person 2:** preserve the verified EN/TR discovery-to-evaluation flow and address demonstrated defects only. [P0 review and deferred acceptance](docs/FEASIBILITY_STUDY.md) distinguish demo readiness from commercial/production validation. Team eligibility/registration, photography, video production and submission remain human responsibilities.

**Cross-person checkpoint 6bf6e61:** Person 1 connected live profiles/candidates/filters
and registered Person 2's existing routing/calculation modules. The existing simulator
now reaches the live API. Set `OSRM_BASE_URL` in your ignored `.env`/environment for
road routing. No commercial rates,
inventory or emission factors are supplied by default. Person 2 retains ownership;
read their [current contribution log and remaining work](docs/PERSON_2.md) before coding.

All 65 FR / 20 NFR identifiers and primary owners remain in [Roadmap.md](Roadmap.md). [AGENTS.md](AGENTS.md) defines the deadline-first workflow. [Short completion report](docs/SPRINT_0_COMPLETION_REPORT.md) records the earlier foundation checkpoint. Do not start further sprints automatically.

No real savings, customers or production readiness are claimed. [Source audit](docs/DATA_SOURCES.md) records earlier access/licensing findings; older database/CI evidence is historical. Sustainability benefits require suitable, verified and actually implemented exchanges. WasteLink software is [MIT licensed](LICENSE). Trademark clearance remains pending. Third-party maps, data and dependencies retain their own terms.
