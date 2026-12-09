# Person 1 — Data, intelligence and matching

Use this guide when explicitly assigned Person 1. [Roadmap.md](../Roadmap.md) retains exact requirement wording/ownership, [API_CONTRACT.md](API_CONTRACT.md) is the shared handoff, and [TEAM_RESPONSIBILITIES.md](TEAM_RESPONSIBILITIES.md) remains the team summary. Do not duplicate those registers.

**Product closure:** Person 2 implemented user-authorized FR-024 client/session
economic ranking in **9c8e395**, without changing your matching API or ownership.
Only explicitly evaluated comparable scenarios receive a rank; source API ordering
stays geographic and `evaluation` stays null. Do not duplicate this UI feature.
See PERSON_2.md and FEASIBILITY_STUDY.md for verified delivery and P0 deferrals.

## Responsibilities and assigned requirements

Own source acquisition/licensing, pilot selection, CSV/JSON ingestion, cleaning/deduplication, coordinates/classification, facility profiles, material specifications/compatibility rules, explainable matching and ranking, and their backend endpoints. Later, own identity/authorization, facility ownership and enterprise API infrastructure as assigned in the roadmap.

| Priority | Assigned FR identifiers |
|---|---|
| P0 | FR-001, FR-002, FR-004, FR-005, FR-006, FR-007, FR-008, FR-009, FR-011, FR-012, FR-013, FR-014, FR-019, FR-021, FR-022, FR-023, FR-024, FR-025, FR-026 |
| P1 | FR-003, FR-010, FR-015, FR-017, FR-018, FR-027, FR-028, FR-029, FR-057, FR-058, FR-059 |
| P2 | FR-030, FR-064 |

**Assigned NFRs:** NFR-001, NFR-003, NFR-005, NFR-006, NFR-008, NFR-009, NFR-011, NFR-013, NFR-018, NFR-019. These cover matching performance/scalability, validation/access/privacy, provenance, missing-data safety, critical-engine coverage, reproducibility and recovery. Targets are acceptance goals, not measured results. NFR-005 does not require reintroducing SQL.

FR-019/025 remain your primary requirements: you provide evidence/reasons; Person 2 renders them. FR-024 ranking remains yours; consume Person 2's economic outputs. For NFR-013, coordinate coverage evidence with Person 2, who tests their own calculation engines.

## Work by sprint

P0 first; P1/P2 work waits until the hackathon P0 path works. Existing EN/TR support is maintained, not rebuilt. Sprint dates/long-term scope remain in the roadmap.

| Sprint | Your tasks and priority | Deliverable / acceptance |
|---|---|---|
| 0 | Shared foundation complete; read this handoff | No additional infrastructure or redesign |
| 1 | P0: obtain EEA sample/package, check schema/rights, select pilot; clean/classify/deduplicate; source-backed facilities/profiles/rules | Reproducible CSV/JSON import, source/date/limitations; target 100 real facilities and 10 reviewed rules. If insufficient, document reduced scope; never fabricate records. EEA/pilot work belongs here. |
| 2 | P0: compatibility, candidate generation, geographic limit, hazard/unknown rejection, explanation and ranking | Deterministic candidates; unknown/hazardous streams fail closed; consume route/economic outputs through the contract; missing analysis never becomes zero |
| 3 | P0: deliver facility/profile/opportunity APIs; resolve real-data integration defects | Person 2 can replace mocks with live responses without changing payload shapes |
| 4 | P0: source/algorithm validation, meaningful tests, reference cases, technical feasibility and evidence for submission | Reproducible results; clear source vs estimate; joint acceptance; no unsupported savings claims |
| 5 | P1: additional regions, update/versioning and relationship graph | Repeatable refresh; no silent source overwrite |
| 6 | P1: accounts, authorization, ownership and private-data access | Coordinate Person 2's enterprise UI; protect private data; no database/framework added without need and instruction |
| 7 | P1: quantity/capacity constraints and multi-party matching | Tested constraints; integrate Person 2's sensitivity/transport/environment results |
| 8 | Pilot: real Turkish industrial data and technical material review | Verifiable source/business evidence; participation is not assumed |
| 9 | P2/commercial: enterprise API and multi-site/circular-chain matching, security hardening | Validated launch criteria and joint release; defer advanced scope if inputs are unavailable |

## Files you own

Sprint 1 now implements `ingestion/prtr.py`, `intelligence/profiles.py`,
`api/facilities.py`, `tests/test_ingestion.py` and `scripts/import_prtr.ps1`.
Run that script before local backend startup to load 486 real national PRTR pilot
facilities. Sprint 2 now implements `matching/engine.py` and the agreed opportunities
endpoint. `intelligence/material_rules.json` is the packaged, canonical ten-pathway
catalog (moved from `data/knowledge_base/candidate_rules.json` for Docker availability).
Exact-sector estimates cover the selected material scope; unmapped sectors fail closed.
At 50 geographic km, the pilot produces 620 conditional research leads, **zero approved
exchanges**. Sector flows have null quantities and unknown actual hazard. Receiver
capacity, material identity/quality, permits, available stock and confirmed demand need
business review. Financial ranking awaits actual scenario inputs/results from Person 2.
EEA acquisition is deferred under the user's national-PRTR MVP scope decision.

Integration readiness: `scripts/verify_pilot.py` audits all 486 facility/detail/profile
responses and 620 stable opportunity IDs over HTTP, with material/facility/distance
filters and confidence/evidence checks. `scripts/import_prtr.ps1 -Compose` selects
the real pilot in the existing app without editing shared deployment files. See the
API contract's concise Person 2 examples and remaining UI/router integration tasks.

| Existing paths | Boundary |
|---|---|
| `backend/app/ingestion/`, `backend/app/intelligence/`, `backend/app/matching/` | Your import, material catalog, profiles and matching implementations |
| `backend/app/core/storage.py` | CSV/JSON facility loading; preserve API behavior |
| `data/raw/`, `data/processed/` | Source datasets and generated facilities/transfers; preserve ignore/licence restrictions. Canonical material rules are packaged in `intelligence/` above. |
| `scripts/probe_sources.py`, `summarize_sources.py` | Source audit/import support; avoid rerunning unrelated audits |
| `backend/tests/test_api.py` | Facility/storage/provenance cases; scenario cases in the same file are shared |

Own feature tests are `backend/tests/test_ingestion.py` and `test_matching.py`. Facility/profile/opportunity routes share your existing `backend/app/api/facilities.py`; no additional registration or shared-schema change is needed. No wholesale router/schema refactor.

**Coordinate before editing:** `backend/app/api/routes.py`, `backend/app/main.py`, `backend/app/schemas/contracts.py`, `backend/app/core/ports.py`, `backend/app/core/config.py`, dependency/lock files, `.env.example`, `docker-compose.yml`, `.github/`, README, AGENTS, Roadmap, API contract and requirement/traceability registers. State the exact fields/files and compatibility impact in the PR before dependent work; obtain the affected owner's acknowledgement before changing a shared contract or resolving their code conflict.

**Do not edit Person 2's work without coordination:** `frontend/`, `backend/app/logistics/`, `economics/`, `environmental/`, UI assets/design/locale files, and their domain tests. Person 2 owns route/scenario calculation endpoints even while the shared `routes.py` contains the current scenario stub.

## Dependencies and integration acceptance

- Person 2 supplies road routes, economic/environmental results and their evidence. Until available, use the contract's explicitly synthetic/incomplete results; do not invent road distance, profit or emissions. Candidate discovery can proceed; economic ranking waits for valid economics and labels incomplete analysis.
- Publish stable facility IDs, profile/material codes, reviewed rule IDs and opportunity reasons. Keep names separate from IDs; do not encode translated labels into identifiers.
- Source files are JSON arrays or flattened CSV as documented. Preserve checksums/reporting periods externally where appropriate; write processed files atomically when implementing imports. Do not commit bulk/restricted data or private records. The checked-in empty file is valid.
- Changes are acceptable when relevant tests/local checks pass, all published fixtures/schema examples remain compatible, evidence is attached, and the other developer's workflow still starts. Update only affected requirement statuses; never regenerate the ledger with `scripts/requirements.py` over later evidence.

## Start locally and use your own branch

Private-repository access is a prerequisite. From an existing **clean** clone:

```powershell
git fetch origin
git switch main
git merge --ff-only origin/main
git switch -c feat/p1-data-foundation
uv sync --project backend --frozen
```

If the workspace is dirty, preserve/commit your work first; never reset, clean or auto-stash another developer's changes. For subsequent work use a new `feat/p1-<scope>` branch from updated main. Before integration, fetch and merge `origin/main` into your clean feature branch; resolve shared conflicts with the other owner. Do not rebase/force-push published shared work.

Run the backend: `cd backend`, then `uv run uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload`. `/docs` exposes live OpenAPI. Optional root `.env`: `FACILITY_FILE` (absolute JSON/CSV path), `FIXTURE_MODE=true` for **development only**. Default source data is `data/processed/facilities.json` (`[]` initially). To run the existing full app instead, use `docker compose up -d --build --wait`; do not also occupy its 8000/5173 ports with local processes.

Essential checks from root: `uv run --project backend ruff check backend scripts`, `uv run --project backend pytest backend/tests -q`, `uv run --project backend python scripts/verify_requirements.py`. Scope additional tests to the feature. Inspect/stage your files, commit, push your feature branch and use a focused PR with requirement IDs, evidence and contract changes. Merge only with authorization and passing checks; no remote CI polling loops.

## Starting prompt for your coding agent

```text
You are implementing Person 1's work in WasteLink. Read all of Roadmap.md,
AGENTS.md, docs/PERSON_1.md and docs/API_CONTRACT.md; inspect Git status and
the actual code before editing. Preserve all existing changes and requirement
owners. Sync clean main and use feat/p1-data-foundation (or a new scoped
feat/p1-* branch). Continue Person 1's authorized Sprint 1/2 P0 work using
the existing 486-facility PRTR pilot. Preserve exact-sector material mappings,
conditional rules, fail-closed physical safety gates and explainable research leads.
Do not spend more time on EEA access while this dataset suffices for the MVP.
Keep the existing FastAPI contract; coordinate shared files and additive API
changes before implementation. Person 2 independently owns frontend, EN/TR,
maps, logistics, economics and environmental engines. Use documented fixtures
for their unavailable outputs; never fabricate industrial facts or results.
No database, new infrastructure, redesign, extensive documentation or CI
polling. Run relevant local checks, commit and push a focused checkpoint;
merge only with authorization and passing checks. Report actual candidate counts,
zero approved exchanges, tests and unresolved material/business evidence.
```
