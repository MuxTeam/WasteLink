# Person 2 — Product UI, logistics and calculations

When explicitly assigned Person 2, work in your **own clone with your own coding agent**. Use this guide, [Roadmap.md](../Roadmap.md), [API_CONTRACT.md](API_CONTRACT.md) and the existing [team summary](TEAM_RESPONSIBILITIES.md); do not create another ownership register. Determine the active role from the current task, not the repository owner's identity.

## WFEO Challenge 3 demo — 10 December

Implementation **6dcef18**, branch `feat/p2-wfeo-demo`. Actual contributor:
**Person 2**, with the affected owners' approval for shared API changes.

| Requirements and original owner | Status and evidence | Remaining |
|---|---|---|
| FR-031/038/053/056, NFR-015 — Person 2 | Verified demo increment in `osrm.py`, `calculation.py`, `routes.py`, `App.tsx`, `ImpactSimulator.tsx` and `tr.json`. Existing pinned import and HTTP audit reproduced 486 profiles and 620 leads. Playwright verified the two-language simulator and time KPI. Forced OSRM outage verified the offline result and Turkish mobile label. | Docker Compose was unavailable for a local retest. Road suitability and offline travel time remain unknown. |
| FR-039 — Person 2 | In progress. `calculation.py` and `ImpactSimulator.tsx` show model-derived freight and emissions sensitivity. The scenario reference test checks all three levels. | Broader fuel/material price sensitivity remains outside the demo. |
| NFR-005/008 — Person 1 | In progress, authorized Person 2 contribution. `main.py` limits both live calculation paths and integration tests check 429 and recovery. The existing exact-URL OSRM test verifies coordinates and fixed options only. `SECURITY_PRIVACY.md` records storage and human oversight. | Public deployment and private-data acceptance remain open. |
| NFR-016/020 — Person 2 | In progress. `LICENSE` adds MIT for MuxTeam, and `README.md` documents the 501 legacy endpoint and demo startup. | Trademark/data/provider rights and competition submission remain open. |

Checks: 63 backend, 10 frontend and 22 Playwright tests passed. Typecheck,
ESLint, Ruff lint/format, explicit script E501 and all 85 requirement IDs passed.
Vite built with the existing large MapLibre chunk warning. The optional
repository-wide Prettier check reports an unchanged `src/api.test.ts` format issue.

## Final product closure

Implementation **9c8e395**, map correction **c0808b6**, `feat/p2-mvp-closure`.
Original ownership is unchanged; actual contributor is **Person 2**. No active
PR/issue conflicted. No backend, source dataset, API shape or dependency changed.

| Requirements / status | Files and verified deliverable | Remaining |
|---|---|---|
| FR-052/053/056 VERIFIED | `App.tsx`, `OpportunityExplorer.tsx`, `ImpactSimulator.tsx`, `tr.json`, `e2e/product-journey.spec.ts`: EN/TR discovery → profile → facility-filtered leads → Evaluate Opportunity; proposed IDs preselected, rates/quantity blank. Opt-in hypothetical reference, party/system KPI cards, distance/CO₂e bars, exact values and result focus. | Commercial inputs, material availability/demand and truck suitability are unverified. |
| FR-024 VERIFIED for client/session scope; original owner **Person 1**, contributor **Person 2**, explicitly authorized product assistance | `scenario.ts`, `scenario.test.ts` and components above: only complete, explicit economic scenarios with matching proposed IDs/road legs are eligible. Comparable material/quantity/currency/period/baseline/rates share a group. Exact decimal ordering includes losses/zero; others stay unranked. Recalculation invalidates the old snapshot; 503 cannot publish a rank. | No global profitability, persistence or backend rank; API remains geographic with `evaluation:null`. |
| FR-049/050, NFR-014 VERIFIED | `styles.css`, `readiness.spec.ts`, `docs/assets/screenshots/real-pilot-*.png`: bounded facility-list scrolling fixes a ~39,950 px map; final map is 598 px with visible selected marker. Regression checks real viewport visibility, not only 486 DOM markers. | External tile availability; no comprehensive accessibility certification. |
| FR-002/004/007/019, NFR-009/011/012/013 VERIFIED for recorded pilot/code scope; original owners retained | Existing tests/independent review and new UI/error checks close actual verification gaps. Critical computational line counts exceed 85%; detailed per-module counts and limits are in `evidence/integration-readiness.json`. | P0 review in FEASIBILITY_STUDY.md separates code verification, explicit deferrals and external physical/commercial acceptance. |

Checks: **61 backend / 10 frontend tests**, typecheck/lint/build/Ruff and 85-ID
preservation pass. **10 production Docker browser cases** pass for the integrated
journey; **3 production-build checks** additionally verify map bounds/visibility
and EN/TR controls. Separate DEV fixture case passes. Successful calculations are never
mocked; the outage test deliberately mocks HTTP 503 only. Reference: EUR 257.18
modelled system benefit / −8.30248 kg transport CO₂e, entirely hypothetical inputs.

**Decision:** ready for a scoped local hackathon demo with a reachable OSRM provider;
not validated for industrial exchanges or private production data. Existing Compose
was rebuilt successfully and both services are healthy. No new service was added.

Next agents must skip these and earlier VERIFIED tasks. Continue only demonstrated
defects or recorded acceptance gaps. Registration, photo/video and submission remain
human responsibilities. The current API contract documents client-only ranking.

## Earlier MVP checkpoint — Person 2, 9 December

Implementation: **fb1291a**, `feat/p2-mvp-readiness`. Original owner and actual
contributor: **Person 2**. Preserves Person 1's verified integration below; no
active PR/issue or newer remote implementation conflicted. No API shape, engine,
data import, dependency or ownership change.

| Requirements | Status / changed files | Verification / remaining work |
|---|---|---|
| FR-045 | VERIFIED: `frontend/src/ImpactSimulator.tsx`, `backend/tests/test_scenario_calculation.py` | Explicit opt-in UBA/TREMOD German 2024 truck-fleet proxy: 118 g = 0.118 kg CO₂e/tkm. Source/scope retained; 31 December is explicitly a reporting-year-end convention, not a source publication day. Synthetic 50→30 km, 10 t case: 59→35.4 kg, delta −23.6 kg. Actual truck/load applicability still needs validation. |
| FR-034/035/038/042/044/053 | VERIFIED existing models, added source context: `ImpactSimulator.tsx`, `e2e/live-integration.spec.ts` | Published Toll Collect vehicle-km tariff is a toll component only; never auto-filled as freight cost. Optional quote provenance round-trips in existing `assumptions[]`. Real OSRM browser comparison and mass/money/carbon checks pass. Commercial rates remain unverified user assumptions. |
| FR-056, NFR-014 | VERIFIED for current four-screen MVP: `App.tsx`, `ui.tsx`, `styles.css`, `tr.json`, `FacilityProfile.tsx`, `OpportunityExplorer.tsx`, `IndustrialMap.tsx`, `i18n.test.ts`, `e2e/readiness.spec.ts` | EN/TR copy coverage and visible Turkish controls; desktop/mobile, dark theme, reduced motion, no 390px overflow. Keyboard skip link, named dialog, Escape/focus return; readable form controls and mobile navigation; real candidate legend corrected. Original evidence is retained and English source passages carry `lang=en`. This is focused accessibility verification, not WCAG certification. |
| NFR-002 | IN_PROGRESS: `frontend/nginx.conf`, `e2e/readiness.spec.ts` | Gzip and immutable hashed assets verified. Local production Chromium sample: map ready 901 ms; TR screens 532/724/922/1185 ms, including test interactions. No throttled/mobile-hardware or broad-network SLA demonstrated; external tiles/OSRM may be slow. MapLibre remains a lazy-loaded large chunk. |
| NFR-004/015 | VERIFIED for local prototype: same Nginx/tests, existing Compose/import preserved | No paid API/key required in tested OSM/public-OSRM flow; both Docker services healthy, source pilot HTTP audit repeats 486 profiles / 620 unique candidates. Public demo service availability and commercial usage are not guaranteed. |
| NFR-017 | IN_PROGRESS: EN/TR and locale-aware candidate distances verified | EUR/TRY are explicitly selected scenario currencies, metric units only; no currency exchange or unit conversion is implemented or claimed. |
| NFR-016/020, Sprint 4 submission | IN_PROGRESS: `FEASIBILITY_STUDY.md`, `HACKATHON_SUBMISSION.md`, Roadmap, traceability, existing evidence ledger | Technical English text and reproducible model reference ready. Actual quotes, material/legal/truck approval, public TLS deployment and joint operational acceptance remain external work. Team registration, photograph and video production are explicitly retained by the humans; no submission made. |

Essential checks: **61 backend + 7 frontend unit tests**, typecheck/lint/build,
Ruff/85-ID preservation, **6 production Docker browser cases** and **1 DEV-only
fixture case** pass. Production browser checks retain 486 facilities and 620 leads.
Reproduce with existing startup below, then:
`$env:APP_URL='http://127.0.0.1:5173'; node frontend/node_modules/@playwright/test/cli.js test -c frontend/playwright.config.ts live-integration.spec.ts readiness.spec.ts`.
The road comparison requires a configured reachable OSRM provider and the pinned
real pilot; it is intentionally outside the offline CI unit suite.

**Next session:** skip VERIFIED rows here and below. Only address a demonstrated
defect or the remaining acceptance items; do not rebuild the MVP. See the existing
submission document for the English technical text. Registration/media are not
software blockers and must not trigger fabricated deliverables.

## Previous cross-person checkpoint — retained attribution

Sync main and inspect this log, TRACEABILITY_MATRIX.md, remote branches and open PRs.
Skip VERIFIED work; for partial work, continue only the remainder below. Original
ownership stays **Person 2**. The user authorized **Person 1** to contribute; this is
assistance, not ownership transfer. Implementation checkpoint: **6bf6e61** on
`feat/p1-live-integration`; [issue #11](https://github.com/MuxTeam/WasteLink/issues/11).

Already delivered by Person 2 before this session: UI/EN-TR/fixtures in #6, OSRM
implementation and tests in #7, calculation engines and ImpactSimulator in #8.
Those modules were reused. No open PR or unmerged change to the relevant routing/
calculation files was found; the old UI branch was not merged over newer main.

| Requirements | Status / scope | Owner / actual contributor | Changed files (relative to repo) | Verification | Remaining work |
|---|---|---|---|---|---|
| FR-031 | VERIFIED: registered road-routing API | Person 2 / Person 1 | `backend/app/main.py`, `backend/tests/test_application_integration.py`, `docker-compose.yml`, `.env.example` | Real-app route/fixture/error tests; configured OSRM returned 42.1024 km; Docker healthy | Configure an appropriate OSRM provider; driving profile does not establish truck suitability |
| FR-032/033/034/035/038/041/042/044 | VERIFIED: explicit-input transport/economic model integration | Person 2 / Person 1 | `backend/app/main.py`, new real-app test; existing Person 2 engines unchanged | 60 backend tests; known synthetic reference; browser uses actual road routes and hypothetical costs, null emissions without factor | Obtain actual commercial inputs/factor evidence; no realized savings/LCA claimed |
| FR-049/050 | VERIFIED: real map, search/sector filter and candidate connection | Person 2 / Person 1 | `frontend/src/App.tsx`, `IndustrialMap.tsx`, `styles.css`, `e2e/live-integration.spec.ts` | 486 markers; live name/sector filter; 8 NACE 24.42 facilities; desktop/mobile map selection | Geographic candidate link is not a road route; full performance/accessibility audit pending |
| FR-051 | VERIFIED: live profile screen | Person 2 / Person 1 | `frontend/src/FacilityProfile.tsx`, `App.tsx`, `api.ts`, translations | Live profile browser check; 486-profile HTTP audit unchanged | Actual material identity/available inventory/demand remain unknown |
| FR-052, NFR-010 | VERIFIED: live candidate UI/evidence/filter integration | Person 2 / Person 1 | `frontend/src/OpportunityExplorer.tsx`, `api.ts`, `styles.css`, `IndustrialMap.tsx`, browser/unit tests | 620 candidates; 99 aluminium; zero-radius/facility/material combinations; explicit errors/retry, confidence, sources and map link | No economic ranking or approved exchange; original source/reason text stays in its source language |
| FR-053 | VERIFIED: existing simulator reaches live calculation endpoint | Person 2 / Person 1 | `backend/app/main.py`, `frontend/src/ImpactSimulator.tsx`, browser/real-app tests | Browser submits explicit assumptions; actual OSRM legs; modelled money; missing factor stays null/incomplete; 390px layout | Scenario assumptions need business validation; no default inventory, demand, prices or factor |
| FR-056, NFR-014/017 | IN_PROGRESS: localized integrated controls and responsive UI; broader targets unverified | Person 2 / Person 1 | `i18n.ts`, `tr.json`, `ui.tsx`, `styles.css`, components above | English/Turkish controls, 1440px/390px screenshots, no horizontal overflow; existing theme tokens retained | Original evidence is not translated; exhaustive accessibility, currency/unit conversion and UI audit not complete |

All rows reference implementation commit **6bf6e61**. Frontend: six unit tests,
typecheck/lint/build pass. Browser: four live-pilot cases plus the existing fixture
preview case pass. Screenshots remain in ignored test output; no bulk source data
or fabricated industrial results were added. Follow-up evidence/status changes are
in the same feature branch/PR. Do not repeat router registration or rebuild engines.
Two live cases also pass against the rebuilt production Docker UI/API. New roadmap
checkboxes describe this pilot integration scope, not validated commercial exchanges.

Start real data: `./scripts/import_prtr.ps1 -Compose`; configure `OSRM_BASE_URL` in
the ignored `.env` or invoking environment for road routes. Without a provider,
results remain incomplete. Source data is the default UI; `?fixtures=1` is an explicit
development-only preview, and the development toggle remains visibly labelled.

**Next Person 2 session:** inspect current main/PR/issue #11 first. Keep the verified
integration; focus on verified factor/commercial evidence, remaining accessibility/
performance/localization checks, technical/legal route/material acceptance, and
submission work. Do not expand infrastructure or regenerate completed features.

## Responsibilities and assigned requirements

Own frontend, professional visual design, EN/TR localization, MapLibre and map interactions; routing/logistics, economic and environmental calculation modules and their endpoints; simulator/product integration. Later, own enterprise screens, listings/offers/notifications, reports, subscriptions, moderation and release/submission coordination as assigned in the roadmap.

| Priority | Assigned FR identifiers |
|---|---|
| P0 | FR-031, FR-032, FR-033, FR-034, FR-035, FR-038, FR-041, FR-042, FR-044, FR-045, FR-049, FR-050, FR-051, FR-052, FR-053 |
| P1 | FR-016, FR-020, FR-036, FR-039, FR-043, FR-047, FR-054, FR-055, FR-056, FR-060, FR-061, FR-062, FR-065 |
| P2 | FR-037, FR-040, FR-046, FR-048, FR-063 |

**Assigned NFRs:** NFR-002, NFR-004, NFR-007, NFR-010, NFR-012, NFR-014, NFR-015, NFR-016, NFR-017, NFR-020. These cover UI performance/cost/TLS, explanation display, maintainability/responsiveness/Compose, legal reuse, internationalization and Git/CI/release discipline. Targets are not measured achievements.

Person 1 owns FR-019/025 evidence/reasons and FR-024 ranking; render/consume these without changing their meaning. You own FR-045 emission-factor display. Test your calculation engines and supply coverage/reference-case evidence to Person 1, the NFR-013 primary owner. Current EN/TR support already exists; improve it incrementally.

FR-016/020 remain your product-delivery responsibilities; coordinate Person 1's facility-write/demand data contracts and associated facility backend changes instead of editing their modules independently.

## Work by sprint

P0 first; preserve the existing shell. Follow the explicitly assigned task and sprint; the starting prompt is an example, not authorization for all future work. Dates and long-term priorities remain in the roadmap.

| Sprint | Your tasks and priority | Deliverable / acceptance |
|---|---|---|
| 0 | Shared foundation complete; run existing app and read this handoff | No redesign, replacement map library or new infrastructure |
| 1 | P0: fixture-driven UI/API integration, map/selection/search states and route/calculation prototypes within your folders | Four screens remain navigable; EN/TR preserved; mocked planned responses clearly labeled; do not wait for EEA/pilot data |
| 2 | P0: OSRM road routes; economic inputs and separate party/system gains; baseline/proposed transport and CO₂e | Unit-consistent, deterministic calculations with sourced factors, explicit assumptions/yield/substitution; routing failures do not become geodesic road claims |
| 3 | P0: connect Person 1's facility/profile/opportunity APIs; match reasons/provenance and functional simulator | Replace fixtures without changing agreed shapes; responsive English/EN-TR flow; honest loading/empty/error/incomplete states |
| 4 | P0: end-to-end demo, economic/environmental feasibility, business model, English submission/video/photo, release coordination | Joint reference scenario verified; competition/team/form requirements resolved; no projected savings presented as realized |
| 5 | P1: regional analysis and UI for expanded data | Consume Person 1's region/data contract; no unsupported density claims |
| 6 | P1: enterprise UI, profile/demand editing, listings/offers/notifications, localization and moderation | Coordinate Person 1's identity/access/ownership APIs; private input flows respect permissions |
| 7 | P1: sensitivity, transport/environment optimization and reporting | Tested assumptions, same-boundary comparisons, export labels; advanced P2 only after prerequisites |
| 8 | Pilot: business/industrial-zone outreach, legal coordination and reports | Consent and verifiable participation; no invented commitments |
| 9 | P2/commercial: subscription, advanced logistics, marketing and release | Joint commercial acceptance; ReturnLoad, water/energy and realized savings only when data permits |

## Files you own

| Existing paths | Boundary |
|---|---|
| `frontend/src/App.tsx`, `IndustrialMap.tsx`, `ui.tsx`, `styles.css` | Screens, map, components, design tokens; retain current visual language |
| `frontend/src/api.ts`, `api.test.ts` | API adapter/types and explicit client fixtures; backend shape changes need coordination |
| `frontend/src/i18n.ts`, `tr.json` | English defaults, Turkish translations, persistent locale; IDs/sector filter values stay canonical |
| `frontend/public/brand/`, `docs/assets/brand/` | Existing SVG brand copies; keep copies consistent |
| `frontend/e2e/`, `frontend/src/test-setup.ts` | Relevant frontend tests; avoid unrelated screenshot/test expansion |
| `backend/app/logistics/`, `backend/app/economics/`, `backend/app/environmental/` | Your existing routing, scenario and factor modules; retain ownership during live integration. |

Add your domain tests in `backend/tests/`, e.g. future `test_economics.py`; do not edit Person 1's storage tests. For route/scenario endpoints, prefer your own small router file within the existing `backend/app/api/` directory, coordinating registration. The current `POST /api/v1/scenarios` stub is in shared `routes.py`; it returns 501 and is not a calculator.

Final integration: your existing `api/routing.py` and `api/calculations.py` are now
registered in `main.py` by Person 1; verified acceptance and coordination are in
[handoff #11](https://github.com/MuxTeam/WasteLink/issues/11) and the progress log above.
Use `./scripts/import_prtr.ps1 -Compose` for the real pilot, select source mode, then
run `uv run --project backend python scripts/verify_pilot.py`. Live facility/profile/
opportunity contracts, stable IDs, filters and examples are ready in API_CONTRACT.md.
You retain ownership of live UI adapters, router registration and calculation modules.

**Coordinate before editing:** `backend/app/api/routes.py`, `backend/app/main.py`, `backend/app/schemas/contracts.py`, `backend/app/core/ports.py`, `backend/app/core/config.py`, dependency/lock files, Vite/proxy/Nginx/Docker configuration, `.env.example`, `docker-compose.yml`, `.github/`, README, AGENTS, Roadmap, API contract and requirement/traceability registers. Although you coordinate CI/releases, these affect both developers. State exact fields/files and compatibility impact in the PR; obtain the affected owner's acknowledgement before changing a shared contract or resolving their code conflict.

**Do not edit Person 1's work without coordination:** `backend/app/ingestion/`, `intelligence/`, `matching/`, `backend/app/core/storage.py`, `data/raw/`, `data/processed/`, `data/knowledge_base/`, `scripts/probe_sources.py`, `summarize_sources.py`, and their domain tests. Do not populate the shared source file with UI fixtures or re-rank matches independently of FR-024.

## Dependencies and integration acceptance

- Person 1 supplies stable facilities, profiles, material/rule IDs, candidate opportunities, reasons and evidence. Start now using `frontend/src/api.ts` fixtures and the contract's inline examples. Mock only the planned endpoints locally in development/tests; keep live-source failure separate from fixture mode. No new mock server/framework is needed.
- You supply route and calculation outputs for Person 1's matcher. Publish the agreed response shape and your validated calculation-input extension before integration. Work inside your domain files while shared registration is coordinated.
- Keep cost allocation, yield/substitution, residual waste, baseline and factor scope explicit. Use Decimal for backend money, nullable missing outputs, same-period/system-boundary comparisons and dated factor evidence. No default profitability or carbon benefit.
- A checkpoint is accepted when relevant local checks pass, four screens/EN-TR/map remain usable, evidence and incomplete results are visible, and Person 1 can consume your responses unchanged. Review changed UI at desktop/mobile; do not claim an accessibility/performance audit from a smoke test.

## Clone, branch and start locally

Prerequisites: access to the private GitHub repo, Git, Node 22.14+, Python 3.12 and uv; Docker is optional for live development. Do not share tokens, `.env`, virtual environments or `node_modules` between developers.

```powershell
git clone https://github.com/MuxTeam/WasteLink.git
cd WasteLink
git fetch origin
git switch main
git merge --ff-only origin/main
git switch -c feat/p2-ui-integration
uv sync --project backend --frozen
cd frontend
npm ci
cd ..
```

Read AGENTS and this guide from current main before editing. For later tasks, start a new `feat/p2-<scope>` from updated main. Preserve dirty work before switching; never reset/clean or silently auto-stash another person's changes. Before integration, fetch and merge `origin/main` into your clean feature branch; resolve shared conflicts with the other owner. No force pushes/rebases of published shared work.

For real local data, first run `./scripts/import_prtr.ps1` in Terminal 1, then `cd backend` and `uv run uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload` in that same terminal. Terminal 2, from root: `cd frontend`, `npm run dev`. Open **http://localhost:5173**, API docs **http://localhost:8000/docs**. Vite proxies `/api` and `/health`; no database is required. The UI defaults to source mode; fixtures require the explicit development toggle or `?fixtures=1`.

Alternative: `./scripts/import_prtr.ps1 -Compose` starts both services with real pilot data. Plain Compose uses the empty tracked source file. Stop services before running local processes on the same ports. API fixtures independently require `FIXTURE_MODE=true` in development and are forbidden in production. Keep provider settings and credentials in ignored configuration.

From `frontend/`: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`; use an existing focused Playwright smoke when UI behavior changes (Chromium installation is local, not a remote CI loop). For your backend modules: from root, `uv run --project backend ruff check backend scripts`, `uv run --project backend pytest backend/tests -q`. Inspect/stage your files, commit, push and open a focused PR with requirement IDs, evidence and contract changes; merge only with authorization and passing checks. Do not poll remote CI.

## Starting prompt for your coding agent

```text
You are Person 2's coding agent in an independent WasteLink clone. Read all
of Roadmap.md, AGENTS.md, docs/PERSON_2.md and docs/API_CONTRACT.md; inspect
Git status, remote branches/open PRs/issues and current requirement statuses.
Preserve local changes. Sync clean main and use a new scoped feat/p2-* branch.
Read this guide's current cross-person contribution log before choosing work.
Skip VERIFIED integration: routers, profiles, candidate filters/map connection
and simulator were connected by Person 1 in 6bf6e61, reusing your existing engines.
Continue only the recorded remainder: validated commercial/emission-factor
evidence, remaining localization/accessibility/performance/unit checks and the
explicitly assigned submission tasks. Keep Person 2 ownership; do not rebuild
completed features or merge an old branch over newer main. Follow the live
OpenAPI/contracts; original source-language evidence remains explicit. Use
fixtures only for labelled development/testing. Coordinate shared routes/config and
API changes; never overwrite Person 1's files, datasets or commits.
No redesign, database, new framework/service, expanded Sprint 0, extensive
docs/tests or remote CI polling. Run relevant local checks, commit and push
one meaningful checkpoint; merge only with authorization and passing checks.
Record owner/contributor/status/files/tests/remaining work and commit/PR for
every task. Report actual results/gaps; never mark unverified work complete.
```
