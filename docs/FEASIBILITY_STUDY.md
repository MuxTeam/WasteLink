# Sprint 0 feasibility study

> Historical source investigation. Current storage is CSV/JSON; EEA acquisition and pilot selection are Person 1’s Sprint 1 tasks, not shared-foundation blockers. See README and Roadmap for the current scope.

**Decision: technically feasible foundation; data-driven pilot acceptance is blocked.** Local FastAPI, React and PostGIS can run without paid services. OSRM/OSM/Eurostat probes establish useful supporting access. EEA source-record access and current waste-list retrieval remain gaps; see [source audit](DATA_SOURCES.md).

Commercial feasibility is a hypothesis. Open data can support discovery before onboarding, but does not establish available inventory, material quality, prices or buyer demand. Human verification, laboratory work, permissions and negotiations remain necessary. A source-supported pathway is not an approved waste shipment or an end-of-waste determination.

The provisional Rhine–Ruhr pilot narrows geographic scope and starts with non-hazardous wood, paper, PE/PP, glass and metals. Ten candidate pathways have literature/legal references but require distinct technical guards and expert review. The first source acquisition gate must precede full ingestion. No real facility count or local opportunity density has been claimed.

## Engineering method for later sprints

Record source snapshots and assumptions. Validate classification and provenance, reject hazardous/unknown streams, generate bounded geographic candidates, request road routes, calculate separate producer/buyer outcomes, and compare baseline/proposed transport over a shared system boundary. Net system benefit equals avoided disposal plus avoided material purchase minus transport, processing and other incremental costs; sale price cancels in the combined system. Include yield, substitution and residual disposal explicitly.

Use dated emission factors with compatible units, and distinguish transport-only analysis from lifecycle assessment. Compare deterministic reference cases and sensitivity ranges before any savings claim. Benchmark realistic datasets before calling performance targets achieved. No economics, matching or emissions engine was implemented in Sprint 0.

## Risks and controls

| Risk | Control / next evidence |
|---|---|
| Source downtime / access restrictions | Retry approved public endpoints, acquire a documented official package; never invent substitute rows |
| False compatibility | Fail closed on contamination/grade/hazard uncertainty; expert and receiver approval |
| API operating limits | Bounded queries; evaluate self-hosted OSRM regional extract; no public-demo SLA assumption |
| Legal / privacy | Country-specific waste review, licence review, TLS/access controls before commercial private inputs |
| Schedule and team | Official event requires 3–5 participants; current developer team has two |
| Scalability / costs | Modular deployment first; measure storage/routing workload before budgeting |

No hosting cost, verified financial result, customer commitment or production readiness has been demonstrated.
