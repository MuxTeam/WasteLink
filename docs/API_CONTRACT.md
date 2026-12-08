# API contract v1

The executable contract is [openapi.json](openapi.json), generated from FastAPI. Common schemas live in `backend/app/schemas/contracts.py`, and client types in `frontend/src/api.ts`. Breaking changes require both owners' review; add versioned fields/endpoints rather than silently changing units.

Success: `{"data": ..., "meta": {"request_id": "UUID", "fixture": false, "api_version": "v1"}}`.

Failure: `{"error": {"code": "DATA_UNAVAILABLE", "message": "Facility store unavailable"}, "meta": {...}}`. Response header `X-Request-ID` matches the body. Request IDs are generated server-side. Validation errors do not echo sensitive inputs. No empty success on a failed database connection.

| Method | Path | Behavior |
|---|---|---|
| GET | /health/live | 200, process alive |
| GET | /health/ready | 200 if PostGIS and migrated tables respond; otherwise 503 |
| GET | /api/v1/facilities?q=&sector= | Facility collection, currently bounded to 500; empty if no imported sources; 503 if unavailable |
| POST | /api/v1/scenarios | Validated draft input, then explicit 501 ENGINE_NOT_IMPLEMENTED |

Facilities carry WGS84 decimal latitude/longitude, source URL, nullable reporting date, limitations and `sourced|estimated|unverified|fixture` reliability. `sourced` describes the record's origin, not verified quantities or business availability. Fixture mode is set explicitly with `FIXTURE_MODE=true`; all records and envelope are labeled.

Scenario quantities are tonnes, distances kilometres and currency an ISO-style three-letter code. Decimal fields serialize as JSON strings in result schemas. Future economics adds per-tonne costs, processing yield, substitution ratio, party allocation and a dated factor registry. Null values must remain unknown, never interpreted as zero. Route results carry distance and duration separately and must identify provider, profile, date and failure state. Unavailable route is never replaced with road-distance claims from geodesics.

Independent teams can use the fixture contract without a source import. Run the backend with fixture mode only for development; production must leave it false. Refresh OpenAPI using `curl http://localhost:8000/openapi.json -o docs/openapi.json` after an intentional schema change. Add a typed fixture and meaningful compatibility test before integrating a new engine.
