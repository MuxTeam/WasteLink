# API contract v1

The existing FastAPI/Pydantic schemas and frontend types remain the shared contract. Success is `{data, meta}`; failure is `{error: {code, message}, meta}`. Meta includes request ID, API version and fixture flag; the response header carries the same request ID.

- GET `/health/live`: process liveness.
- GET `/health/ready`: validate configured CSV/JSON facility file; 503 if unavailable/invalid.
- GET `/api/v1/facilities?q=&sector=`: filter typed file records, return up to 500; no fabricated fallback.
- POST `/api/v1/scenarios`: validate inputs and return explicit 501 until calculation work begins.

JSON is an array of Facility objects. CSV uses `id,name,sector,latitude,longitude,source_url,reporting_date,reliability,limitations` (semicolon-separated limitations). Coordinates are WGS84, source URL/date may be unknown where schema permits, reliability is explicit. Fixtures never claim original sources. Decimal scenario quantities use tonnes/km and a three-letter currency code.

OpenAPI is available at `/openapi.json` and `/docs`. Keep contract changes small and coordinate them between developers.
