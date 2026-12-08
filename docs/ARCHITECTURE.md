# Current architecture

Deadline-first shared foundation: React + TypeScript + Vite + Tailwind + existing MapLibre, FastAPI and CSV/JSON files. English/Turkish text uses a small dictionary and persistent UI toggle. Existing domain folders/contracts remain; no new layers are needed.

The UI calls REST v1 through Vite/Nginx. FastAPI reads `FACILITY_FILE` (JSON array or CSV) using the existing Pydantic schemas, filters facilities and returns the existing envelopes. Missing/corrupt files return 503. Docker Compose runs frontend/backend only, with a read-only data mount. No database, ORM or migrations.

Person 1 owns source data, profiles and matching. Person 2 owns frontend, routing, economics and environmental analysis. EEA acquisition and pilot selection belong to Person 1's Sprint 1 work. Full engines remain unimplemented. Historical database/CI evidence describes earlier checkpoints, not this active architecture.
