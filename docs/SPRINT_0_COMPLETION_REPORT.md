# Shared foundation — simplified checkpoint

The latest deadline-first instruction supersedes the earlier database-heavy Sprint 0 plan. The working UI and existing contracts were retained; no rebuild was performed.

**Works:** four navigable responsive screens, MapLibre, light/dark themes, English/Turkish language switching, FastAPI facility/filter/health contracts, explicit fixture mode and file-backed source data. No industrial savings/results are invented.

**Simplified:** CSV/JSON replaces PostgreSQL/PostGIS; SQLAlchemy, psycopg, Alembic, migrations and database CI/services removed. Compose runs two services. CI keeps lightweight backend/frontend checks. Existing database volumes, historical audit evidence and screenshots are preserved.

**Validation:** 7 backend tests and 2 frontend unit tests passed; Ruff, TypeScript, ESLint and production build passed. A focused browser smoke verified EN/TR navigation on all four screens, saved locale, sector filtering, markers, file API/readiness and mobile overflow. CSV parsing was checked directly; both Compose services started healthy. Existing upstream test-client deprecation and MapLibre bundle-size warnings remain. No remote CI polling or documentation-only PRs.

**Remaining:** matching/calculation features are not implemented. Competition team eligibility and authenticated submission details still need resolution. EEA access and pilot selection are not shared-foundation blockers.

**Person 1 immediately:** acquire real EEA records, choose a pilot, validate/classify and write source-backed CSV/JSON, then prepare reviewed rules and profiles/matching.

**Person 2 immediately:** review the EN/TR screens, integrate Person 1's data contract, then implement roadmap-assigned routing, economics and environmental work; coordinate competition deliverables.

All 65 FR / 20 NFR IDs and owners remain preserved. Product requirements are not automatically verified by foundation completion. Starting Sprint 1 requires instruction.

READY FOR PARALLEL SPRINT 1
