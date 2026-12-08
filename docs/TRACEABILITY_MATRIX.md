# Traceability matrix

Statuses: NOT_STARTED, IN_PROGRESS, IMPLEMENTED_UNVERIFIED, VERIFIED, BLOCKED. No complete product requirement is asserted VERIFIED by foundation tests. See [Sprint 0 evidence](SPRINT_0_COMPLETION_REPORT.md). All source IDs and owners remain intact.

| ID | Owner | Priority | Target sprint | Status | Evidence / remaining acceptance |
|---|---|---|---|---|---|
| FR-001 | Person 1 | P0 | 1 | IN_PROGRESS | EEA outage; German national PRTR fallback is not EEA acceptance. See DATA_SOURCES.md. |
| FR-002 | Person 1 | P0 | 1 | IMPLEMENTED_UNVERIFIED | PRTR import: 1,157 historical aggregate transfer records; test_ingestion.py and prtr-pilot.json. Material-level transfers unavailable. |
| FR-003 | Person 1 | P1 | 5 | NOT_STARTED | No implementation or verification yet. |
| FR-004 | Person 1 | P0 | 1 | IMPLEMENTED_UNVERIFIED | Importer rejects malformed/schema/quantity/coordinate records; real audit: 12 invalid rows, 5 confidential excluded. Synthetic failure tests pass. |
| FR-005 | Person 1 | P0 | 1 | IMPLEMENTED_UNVERIFIED | Stable INSPIRE-based IDs; exact-row dedup and conflicting identity exclusion tested. 486 distinct pilot facilities. |
| FR-006 | Person 1 | P0 | 1 | IMPLEMENTED_UNVERIFIED | Finite earth bounds and pilot filter tested. Source ETRS89 used approximately for WGS84 display; precise transformation deferred. |
| FR-007 | Person 1 | P0 | 1 | IMPLEMENTED_UNVERIFIED | Validated source NACE xx.xx sector labels; no unsupported material inference. PRTR pilot manifest and import tests. |
| FR-008 | Person 1 | P0 | 1 | IN_PROGRESS | Hazard categories preserved; material_code remains null because PRTR totals have no six-digit classification. Reviewed mapping pending. |
| FR-009 | Person 1 | P0 | 1 | IN_PROGRESS | Source URL, SHA256, CSV line and reporting year retained. Exact reporting_date unknown/null. Profile and provenance tests pass. |
| FR-010 | Person 1 | P1 | 5 | NOT_STARTED | No implementation or verification yet. |
| FR-011 | Person 1 | P0 | 1 | IN_PROGRESS | Live facility detail/profile endpoints with aggregate transfers and explicit missing stock/demand. test_ingestion.py; sector intelligence pending. |
| FR-012 | Person 1 | P0 | 1 | IN_PROGRESS | Five technical pathway sources reviewed; sector-specific output mapping and complete rule review pending. candidate_rules.json. |
| FR-013 | Person 1 | P0 | 1 | IN_PROGRESS | Demand remains explicitly unknown; sector requirement mapping awaits reviewed evidence. No demand fabricated. |
| FR-014 | Person 1 | P0 | 1 | NOT_STARTED | No implementation or verification yet. |
| FR-015 | Person 1 | P1 | 5 | NOT_STARTED | No implementation or verification yet. |
| FR-016 | Person 2 | P1 | 5 | NOT_STARTED | No implementation or verification yet. |
| FR-017 | Person 1 | P1 | 5 | NOT_STARTED | No implementation or verification yet. |
| FR-018 | Person 1 | P1 | 5 | NOT_STARTED | No implementation or verification yet. |
| FR-019 | Person 1 | P0 | 1 | IN_PROGRESS | Live profile evidence preserves sourced vs fixture, period and aggregate limitations; Person 2 renders UI. API tests pass. |
| FR-020 | Person 2 | P1 | 7 | NOT_STARTED | No implementation or verification yet. |
| FR-021 | Person 1 | P0 | 2 | NOT_STARTED | No implementation or verification yet. |
| FR-022 | Person 1 | P0 | 2 | NOT_STARTED | No implementation or verification yet. |
| FR-023 | Person 1 | P0 | 2 | NOT_STARTED | No implementation or verification yet. |
| FR-024 | Person 1 | P0 | 2 | NOT_STARTED | No implementation or verification yet. |
| FR-025 | Person 1 | P0 | 2 | NOT_STARTED | No implementation or verification yet. |
| FR-026 | Person 1 | P0 | 2 | NOT_STARTED | No implementation or verification yet. |
| FR-027 | Person 1 | P1 | 7 | NOT_STARTED | No implementation or verification yet. |
| FR-028 | Person 1 | P1 | 7 | NOT_STARTED | No implementation or verification yet. |
| FR-029 | Person 1 | P1 | 7 | NOT_STARTED | No implementation or verification yet. |
| FR-030 | Person 1 | P2 | 9 | NOT_STARTED | No implementation or verification yet. |
| FR-031 | Person 2 | P0 | 2 | NOT_STARTED | No implementation or verification yet. |
| FR-032 | Person 2 | P0 | 2 | NOT_STARTED | No implementation or verification yet. |
| FR-033 | Person 2 | P0 | 2 | NOT_STARTED | No implementation or verification yet. |
| FR-034 | Person 2 | P0 | 2 | NOT_STARTED | No implementation or verification yet. |
| FR-035 | Person 2 | P0 | 2 | NOT_STARTED | No implementation or verification yet. |
| FR-036 | Person 2 | P1 | 7 | NOT_STARTED | No implementation or verification yet. |
| FR-037 | Person 2 | P2 | 9 | NOT_STARTED | No implementation or verification yet. |
| FR-038 | Person 2 | P0 | 2 | NOT_STARTED | No implementation or verification yet. |
| FR-039 | Person 2 | P1 | 7 | NOT_STARTED | No implementation or verification yet. |
| FR-040 | Person 2 | P2 | 9 | NOT_STARTED | No implementation or verification yet. |
| FR-041 | Person 2 | P0 | 2 | NOT_STARTED | No implementation or verification yet. |
| FR-042 | Person 2 | P0 | 2 | NOT_STARTED | No implementation or verification yet. |
| FR-043 | Person 2 | P1 | 7 | NOT_STARTED | No implementation or verification yet. |
| FR-044 | Person 2 | P0 | 2 | NOT_STARTED | No implementation or verification yet. |
| FR-045 | Person 2 | P0 | 2 | NOT_STARTED | No implementation or verification yet. |
| FR-046 | Person 2 | P2 | 9 | NOT_STARTED | No implementation or verification yet. |
| FR-047 | Person 2 | P1 | 7 | NOT_STARTED | No implementation or verification yet. |
| FR-048 | Person 2 | P2 | 9 | NOT_STARTED | No implementation or verification yet. |
| FR-049 | Person 2 | P0 | 3 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| FR-050 | Person 2 | P0 | 3 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| FR-051 | Person 2 | P0 | 3 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| FR-052 | Person 2 | P0 | 3 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| FR-053 | Person 2 | P0 | 3 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| FR-054 | Person 2 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| FR-055 | Person 2 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| FR-056 | Person 2 | P1 | 6 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| FR-057 | Person 1 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| FR-058 | Person 1 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| FR-059 | Person 1 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| FR-060 | Person 2 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| FR-061 | Person 2 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| FR-062 | Person 2 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| FR-063 | Person 2 | P2 | 9 | NOT_STARTED | No implementation or verification yet. |
| FR-064 | Person 1 | P2 | 9 | NOT_STARTED | No implementation or verification yet. |
| FR-065 | Person 2 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| NFR-001 | Person 1 | P0 | 4 | NOT_STARTED | No implementation or verification yet. |
| NFR-002 | Person 2 | P0 | 4 | NOT_STARTED | No implementation or verification yet. |
| NFR-003 | Person 1 | P0 | 4 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| NFR-004 | Person 2 | P0 | 4 | NOT_STARTED | No implementation or verification yet. |
| NFR-005 | Person 1 | P0 | 4 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| NFR-006 | Person 1 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| NFR-007 | Person 2 | P0 | 4 | NOT_STARTED | No implementation or verification yet. |
| NFR-008 | Person 1 | P1 | 6 | NOT_STARTED | No implementation or verification yet. |
| NFR-009 | Person 1 | P0 | 4 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| NFR-010 | Person 2 | P0 | 4 | NOT_STARTED | No implementation or verification yet. |
| NFR-011 | Person 1 | P0 | 4 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| NFR-012 | Person 2 | P0 | 4 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| NFR-013 | Person 1 | P0 | 4 | NOT_STARTED | No implementation or verification yet. |
| NFR-014 | Person 2 | P0 | 4 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| NFR-015 | Person 2 | P0 | 4 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| NFR-016 | Person 2 | P0 | 4 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| NFR-017 | Person 2 | P0 | 4 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
| NFR-018 | Person 1 | P0 | 4 | IN_PROGRESS | Pinned PRTR download; deterministic immutable generation; repeated-import equality tested. |
| NFR-019 | Person 1 | P1 | 6 | IN_PROGRESS | Atomic generation publication; failed imports preserve previous generation; corrupt sidecars fail closed. Backup operations remain future work. |
| NFR-020 | Person 2 | P0 | 4 | IN_PROGRESS | Foundation only; see completion report. Full requirement acceptance remains in target sprint. |
