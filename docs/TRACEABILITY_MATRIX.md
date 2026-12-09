# Traceability matrix

Statuses: NOT_STARTED, IN_PROGRESS, IMPLEMENTED_UNVERIFIED, VERIFIED, BLOCKED. No complete product requirement is asserted VERIFIED by foundation tests. See [Sprint 0 evidence](SPRINT_0_COMPLETION_REPORT.md). All source IDs and owners remain intact.

| ID | Owner | Priority | Target sprint | Status | Evidence / remaining acceptance |
|---|---|---|---|---|---|
| FR-001 | Person 1 | P0 | 1 | IN_PROGRESS | EEA deferred under user-authorized national PRTR MVP scope; no EEA acceptance claimed. |
| FR-002 | Person 1 | P0 | 1 | IMPLEMENTED_UNVERIFIED | PRTR import: 1,157 historical aggregate transfer records; test_ingestion.py and prtr-pilot.json. Material-level transfers unavailable. |
| FR-003 | Person 1 | P1 | 5 | NOT_STARTED | No implementation or verification yet. |
| FR-004 | Person 1 | P0 | 1 | IMPLEMENTED_UNVERIFIED | Importer rejects malformed/schema/quantity/coordinate records; real audit: 12 invalid rows, 5 confidential excluded. Synthetic failure tests pass. |
| FR-005 | Person 1 | P0 | 1 | VERIFIED | Pilot scope: 486 unique stable INSPIRE-derived IDs; fresh pinned download reproduces byte-identical generation. Dedup/conflict tests pass; integration-readiness.json. |
| FR-006 | Person 1 | P0 | 1 | IMPLEMENTED_UNVERIFIED | Finite earth bounds and pilot filter tested. Source ETRS89 used approximately for WGS84 display; precise transformation deferred. |
| FR-007 | Person 1 | P0 | 1 | IMPLEMENTED_UNVERIFIED | Validated source NACE xx.xx sector labels; no unsupported material inference. PRTR pilot manifest and import tests. |
| FR-008 | Person 1 | P0 | 1 | IMPLEMENTED_UNVERIFIED | Candidate six-digit codes for ten conditional pathways; actual aggregate material codes remain null. material_rules.json; test_matching.py. |
| FR-009 | Person 1 | P0 | 1 | IN_PROGRESS | Source URL, SHA256, CSV line and reporting year retained. Exact reporting_date unknown/null. Profile and provenance tests pass. |
| FR-010 | Person 1 | P1 | 5 | NOT_STARTED | No implementation or verification yet. |
| FR-011 | Person 1 | P0 | 1 | VERIFIED | MVP profile API: all 486 detail/profile pairs verified via local and Docker HTTP. Historical aggregates and estimated/null-quantity material hypotheses remain distinct; no stock/demand claim. |
| FR-012 | Person 1 | P0 | 1 | IMPLEMENTED_UNVERIFIED | Ten technically source-supported pathways and exact NACE producer mappings; 80 pilot facilities mapped, others outside scope. No actual material inventory asserted. |
| FR-013 | Person 1 | P0 | 1 | IMPLEMENTED_UNVERIFIED | Receiver NACE mappings expose estimated requirements; demand/capacity unconfirmed, quantities null. Profile and matching tests. |
| FR-014 | Person 1 | P0 | 1 | IMPLEMENTED_UNVERIFIED | 34 potential producers and 60 potential receivers at 50 geographic km; roles are low-confidence research hypotheses. matching-pilot.json. |
| FR-015 | Person 1 | P1 | 5 | NOT_STARTED | No implementation or verification yet. |
| FR-016 | Person 2 | P1 | 5 | NOT_STARTED | No implementation or verification yet. |
| FR-017 | Person 1 | P1 | 5 | NOT_STARTED | No implementation or verification yet. |
| FR-018 | Person 1 | P1 | 5 | NOT_STARTED | No implementation or verification yet. |
| FR-019 | Person 1 | P0 | 1 | IN_PROGRESS | Live profile evidence preserves sourced vs fixture, period and aggregate limitations; Person 2 renders UI. API tests pass. |
| FR-020 | Person 2 | P1 | 7 | NOT_STARTED | No implementation or verification yet. |
| FR-021 | Person 1 | P0 | 2 | IMPLEMENTED_UNVERIFIED | Ten conditional rules; physical gate requires exact material identity, non-hazard evidence and every quality/receiver check. All ten reference cases tested. |
| FR-022 | Person 1 | P0 | 2 | VERIFIED | Research-lead scope: 620 deterministic unique opportunity IDs over real pilot, all incomplete/low confidence; zero approved exchanges. Local/Docker HTTP evidence. |
| FR-023 | Person 1 | P0 | 2 | VERIFIED | Geographic prefilter scope: radii 0/5/25/50 km and exact boundary tests; material/facility combinations pass. Road distance remains Person 2 integration work. |
| FR-024 | Person 1 | P0 | 2 | IN_PROGRESS | Geographic ordering only; economic ranking intentionally awaits evaluated scenario inputs/results. No inferred profit or evaluation fabricated. |
| FR-025 | Person 1 | P0 | 2 | VERIFIED | All 620 API candidates include typed confidence, explanation, evidence and limitations. Current Person 2 Opportunity interface compatibility checked; UI rendering remains Person 2. |
| FR-026 | Person 1 | P0 | 2 | IMPLEMENTED_UNVERIFIED | 821 hazardous transfers excluded as producer evidence; unknown/hazardous physical materials and incomplete checks always rejected. Conditional sector leads never authorize exchange. |
| FR-027 | Person 1 | P1 | 7 | NOT_STARTED | No implementation or verification yet. |
| FR-028 | Person 1 | P1 | 7 | NOT_STARTED | No implementation or verification yet. |
| FR-029 | Person 1 | P1 | 7 | NOT_STARTED | No implementation or verification yet. |
| FR-030 | Person 1 | P2 | 9 | NOT_STARTED | No implementation or verification yet. |
| FR-031 | Person 2 | P0 | 2 | VERIFIED | Original owner: Person 2; actual contributor: Person 1; 6bf6e61. Files: backend/app/main.py, tests/test_application_integration.py, docker-compose.yml, .env.example. Evidence: real app route/schema/fixture/error tests; actual configured OSRM 42.1024 km. Remaining: provider/truck applicability and production SLA review. See PERSON_2.md contribution log; ownership unchanged. |
| FR-032 | Person 2 | P0 | 2 | VERIFIED | Original owner: Person 2; actual contributor: Person 1; 6bf6e61. Files: backend/app/main.py, backend/tests/test_application_integration.py; existing Person 2 engines reused. Evidence: 60 backend tests, exact synthetic reference, live browser road/cost scenario; missing factor remains null/incomplete. Remaining: actual commercial/factor evidence; no realized savings or lifecycle claim. See PERSON_2.md contribution log; ownership unchanged. |
| FR-033 | Person 2 | P0 | 2 | VERIFIED | Original owner: Person 2; actual contributor: Person 1; 6bf6e61. Files: backend/app/main.py, backend/tests/test_application_integration.py; existing Person 2 engines reused. Evidence: 60 backend tests, exact synthetic reference, live browser road/cost scenario; missing factor remains null/incomplete. Remaining: actual commercial/factor evidence; no realized savings or lifecycle claim. See PERSON_2.md contribution log; ownership unchanged. |
| FR-034 | Person 2 | P0 | 2 | VERIFIED | Original owner: Person 2; actual contributor: Person 1; 6bf6e61. Files: backend/app/main.py, backend/tests/test_application_integration.py; existing Person 2 engines reused. Evidence: 60 backend tests, exact synthetic reference, live browser road/cost scenario; missing factor remains null/incomplete. Remaining: actual commercial/factor evidence; no realized savings or lifecycle claim. See PERSON_2.md contribution log; ownership unchanged. |
| FR-035 | Person 2 | P0 | 2 | VERIFIED | Original owner: Person 2; actual contributor: Person 1; 6bf6e61. Files: backend/app/main.py, backend/tests/test_application_integration.py; existing Person 2 engines reused. Evidence: 60 backend tests, exact synthetic reference, live browser road/cost scenario; missing factor remains null/incomplete. Remaining: actual commercial/factor evidence; no realized savings or lifecycle claim. See PERSON_2.md contribution log; ownership unchanged. |
| FR-036 | Person 2 | P1 | 7 | NOT_STARTED | No implementation or verification yet. |
| FR-037 | Person 2 | P2 | 9 | NOT_STARTED | No implementation or verification yet. |
| FR-038 | Person 2 | P0 | 2 | VERIFIED | Original owner: Person 2; actual contributor: Person 1; 6bf6e61. Files: backend/app/main.py, backend/tests/test_application_integration.py; existing Person 2 engines reused. Evidence: 60 backend tests, exact synthetic reference, live browser road/cost scenario; missing factor remains null/incomplete. Remaining: actual commercial/factor evidence; no realized savings or lifecycle claim. See PERSON_2.md contribution log; ownership unchanged. |
| FR-039 | Person 2 | P1 | 7 | NOT_STARTED | No implementation or verification yet. |
| FR-040 | Person 2 | P2 | 9 | NOT_STARTED | No implementation or verification yet. |
| FR-041 | Person 2 | P0 | 2 | VERIFIED | Original owner: Person 2; actual contributor: Person 1; 6bf6e61. Files: backend/app/main.py, backend/tests/test_application_integration.py; existing Person 2 engines reused. Evidence: 60 backend tests, exact synthetic reference, live browser road/cost scenario; missing factor remains null/incomplete. Remaining: actual commercial/factor evidence; no realized savings or lifecycle claim. See PERSON_2.md contribution log; ownership unchanged. |
| FR-042 | Person 2 | P0 | 2 | VERIFIED | Original owner: Person 2; actual contributor: Person 1; 6bf6e61. Files: backend/app/main.py, backend/tests/test_application_integration.py; existing Person 2 engines reused. Evidence: 60 backend tests, exact synthetic reference, live browser road/cost scenario; missing factor remains null/incomplete. Remaining: actual commercial/factor evidence; no realized savings or lifecycle claim. See PERSON_2.md contribution log; ownership unchanged. |
| FR-043 | Person 2 | P1 | 7 | NOT_STARTED | No implementation or verification yet. |
| FR-044 | Person 2 | P0 | 2 | VERIFIED | Original owner: Person 2; actual contributor: Person 1; 6bf6e61. Files: backend/app/main.py, backend/tests/test_application_integration.py; existing Person 2 engines reused. Evidence: 60 backend tests, exact synthetic reference, live browser road/cost scenario; missing factor remains null/incomplete. Remaining: actual commercial/factor evidence; no realized savings or lifecycle claim. See PERSON_2.md contribution log; ownership unchanged. |
| FR-045 | Person 2 | P0 | 2 | IN_PROGRESS | Original owner: Person 2; actual contributor: Person 1; 6bf6e61. Files: backend/app/main.py, frontend/src/ImpactSimulator.tsx (engine/factor UI reused). Evidence: reference unit tests and missing-factor UI verified. Remaining: obtain/validate geographically applicable dated transport factor; no default factor invented. See PERSON_2.md contribution log; ownership unchanged. |
| FR-046 | Person 2 | P2 | 9 | NOT_STARTED | No implementation or verification yet. |
| FR-047 | Person 2 | P1 | 7 | NOT_STARTED | No implementation or verification yet. |
| FR-048 | Person 2 | P2 | 9 | NOT_STARTED | No implementation or verification yet. |
| FR-049 | Person 2 | P0 | 3 | VERIFIED | Original owner: Person 2; actual contributor: Person 1; 6bf6e61. Files: frontend/src/App.tsx, IndustrialMap.tsx, styles.css, e2e/live-integration.spec.ts. Evidence: 486 markers, source search and sector filter (8 aluminium facilities), candidate selection, desktop/mobile checks. Remaining: geographic line is not road route; broader performance/accessibility audit. See PERSON_2.md contribution log; ownership unchanged. |
| FR-050 | Person 2 | P0 | 3 | VERIFIED | Original owner: Person 2; actual contributor: Person 1; 6bf6e61. Files: frontend/src/App.tsx, IndustrialMap.tsx, styles.css, e2e/live-integration.spec.ts. Evidence: 486 markers, source search and sector filter (8 aluminium facilities), candidate selection, desktop/mobile checks. Remaining: geographic line is not road route; broader performance/accessibility audit. See PERSON_2.md contribution log; ownership unchanged. |
| FR-051 | Person 2 | P0 | 3 | VERIFIED | Original owner: Person 2; actual contributor: Person 1; 6bf6e61. Files: frontend/src/FacilityProfile.tsx, App.tsx, api.ts, tr.json. Evidence: live profile browser check and unchanged full 486-profile HTTP audit. Remaining: real material identity/availability and buyer demand remain unknown. See PERSON_2.md contribution log; ownership unchanged. |
| FR-052 | Person 2 | P0 | 3 | VERIFIED | Original owner: Person 2; actual contributor: Person 1; 6bf6e61. Files: frontend/src/OpportunityExplorer.tsx, api.ts, styles.css, IndustrialMap.tsx, tests. Evidence: 620 candidates, 99 aluminium, facility/radius/material filters, source/low-confidence details, map link, explicit error/retry. Remaining: no economic ranking or approved exchanges; original evidence stays in source language. See PERSON_2.md contribution log; ownership unchanged. |
| FR-053 | Person 2 | P0 | 3 | VERIFIED | Original owner: Person 2; actual contributor: Person 1; 6bf6e61. Files: backend/app/main.py, frontend/src/ImpactSimulator.tsx, real-app/browser tests. Evidence: existing simulator reaches registered calculation endpoint; explicit assumptions, road routes, unknown-factor safety and 390px layout pass. Remaining: verified real-world inputs and factors; current outputs are scenario models. See PERSON_2.md contribution log; ownership unchanged. |
| FR-054 | Person 2 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| FR-055 | Person 2 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| FR-056 | Person 2 | P1 | 6 | IN_PROGRESS | Original owner: Person 2; actual contributor: Person 1; 6bf6e61. Files: frontend/src/i18n.ts, tr.json, ui.tsx, styles.css and integrated components. Evidence: EN/TR controls and desktop/390px screenshots, no horizontal overflow; original themes preserved. Remaining: exhaustive copy/accessibility/performance and currency/unit checks; original source evidence remains untranslated. See PERSON_2.md contribution log; ownership unchanged. |
| FR-057 | Person 1 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| FR-058 | Person 1 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| FR-059 | Person 1 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| FR-060 | Person 2 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| FR-061 | Person 2 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| FR-062 | Person 2 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| FR-063 | Person 2 | P2 | 9 | NOT_STARTED | No implementation or verification yet. |
| FR-064 | Person 1 | P2 | 9 | NOT_STARTED | No implementation or verification yet. |
| FR-065 | Person 2 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| NFR-001 | Person 1 | P0 | 4 | IN_PROGRESS | 486-facility pilot engine measured locally; 1,000-facility target not claimed. matching-pilot.json records timing and scope. |
| NFR-002 | Person 2 | P0 | 4 | NOT_STARTED | No implementation or verification yet. |
| NFR-003 | Person 1 | P0 | 4 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| NFR-004 | Person 2 | P0 | 4 | NOT_STARTED | No implementation or verification yet. |
| NFR-005 | Person 1 | P0 | 4 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| NFR-006 | Person 1 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| NFR-007 | Person 2 | P0 | 4 | NOT_STARTED | No implementation or verification yet. |
| NFR-008 | Person 1 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| NFR-009 | Person 1 | P0 | 4 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| NFR-010 | Person 2 | P0 | 4 | VERIFIED | Original owner: Person 2; actual contributor: Person 1; 6bf6e61. Files: frontend/src/OpportunityExplorer.tsx, api.ts, styles.css, IndustrialMap.tsx, tests. Evidence: 620 candidates, 99 aluminium, facility/radius/material filters, source/low-confidence details, map link, explicit error/retry. Remaining: no economic ranking or approved exchanges; original evidence stays in source language. See PERSON_2.md contribution log; ownership unchanged. |
| NFR-011 | Person 1 | P0 | 4 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| NFR-012 | Person 2 | P0 | 4 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| NFR-013 | Person 1 | P0 | 4 | IN_PROGRESS | Person 1 matching/intelligence line coverage measured above 85%; see PR checks. Person 2 calculation coverage remains separately owned. |
| NFR-014 | Person 2 | P0 | 4 | IN_PROGRESS | Original owner: Person 2; actual contributor: Person 1; 6bf6e61. Files: frontend/src/i18n.ts, tr.json, ui.tsx, styles.css and integrated components. Evidence: EN/TR controls and desktop/390px screenshots, no horizontal overflow; original themes preserved. Remaining: exhaustive copy/accessibility/performance and currency/unit checks; original source evidence remains untranslated. See PERSON_2.md contribution log; ownership unchanged. |
| NFR-015 | Person 2 | P0 | 4 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| NFR-016 | Person 2 | P0 | 4 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| NFR-017 | Person 2 | P0 | 4 | IN_PROGRESS | Original owner: Person 2; actual contributor: Person 1; 6bf6e61. Files: frontend/src/i18n.ts, tr.json, ui.tsx, styles.css and integrated components. Evidence: EN/TR controls and desktop/390px screenshots, no horizontal overflow; original themes preserved. Remaining: exhaustive copy/accessibility/performance and currency/unit checks; original source evidence remains untranslated. See PERSON_2.md contribution log; ownership unchanged. |
| NFR-018 | Person 1 | P0 | 4 | VERIFIED | Fresh source checksum matches pin; all three generation files byte-identical; 486 facility/620 opportunity IDs and payloads repeat. Local and Docker HTTP audits agree. |
| NFR-019 | Person 1 | P1 | 6 | IN_PROGRESS | Atomic generation publication; failed imports preserve previous generation; corrupt sidecars fail closed. Backup operations remain future work. |
| NFR-020 | Person 2 | P0 | 4 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
