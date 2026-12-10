# Shared API contract v1

This is the single handoff for [Person 1](PERSON_1.md) and [Person 2](PERSON_2.md). **Live behavior** is defined by `backend/app/api/routes.py`, `backend/app/schemas/contracts.py` and `/openapi.json` (`/docs` UI). `frontend/src/api.ts` mirrors Facility/Envelope and supplies explicit client fixtures. `docs/openapi.json` is a checked-in snapshot, not proof a planned endpoint exists. No implementation is added by this document.

## Endpoint ownership and delivery

| Endpoint | Current state | Owner / development target |
|---|---|---|
| GET `/health/live` | 200 process liveness | Shared foundation |
| GET `/health/ready` | 200 with `data.status: ready` and `data_loaded: true` for a nonempty valid source file; 200 with `status: degraded` and `data_loaded: false` for an empty valid file; 503 NOT_READY otherwise, including in fixture mode | Shared foundation |
| GET `/api/v1/facilities?q=&sector=` | 200 Envelope of Facility[]; substring case-insensitive `q` (max 100), exact `sector` (max 50), first 500 after filtering; no pagination/count contract | Person 1; UI adapter owned by Person 2 |
| GET `/api/v1/facilities/{id}` | **Live** | Person 1; Envelope of Facility, 404 if missing |
| GET `/api/v1/facilities/{id}/profile` | **Live** | Person 1; Envelope of Profile |
| GET `/api/v1/opportunities?facility_id=&max_distance_km=` | **Live** | Person 1; Envelope of Opportunity[]; conditional sector research leads, always incomplete pending physical review and analysis |
| POST `/api/v1/routes` | **Live**, registered by Person 1 cross-person contribution 6bf6e61 | Person 2; RouteRequest → Envelope of RouteResult |
| POST `/api/v1/scenarios/evaluate` | **Live**, registered by Person 1 cross-person contribution 6bf6e61 | Person 2; actual input is `economics/calculation.py:CalculationInput` |
| POST `/api/v1/scenarios` | Validates current ScenarioInput, then **501 ENGINE_NOT_IMPLEMENTED** | Person 2; extend additively to EvaluationInput → Envelope of EvaluationResult during Sprint 2 |

Route/scenario error codes beyond the existing live codes are target contracts: use 422 for invalid parameters, 404 for unknown IDs, 503 for an unavailable upstream/source with no usable response, or 200 with `status: incomplete` for an explicit partial result. The current source-file endpoint returns 503 DATA_UNAVAILABLE on missing/invalid storage, **not** an empty successful list. A valid empty file returns `[]`. Unknown routes currently return 404 HTTP_ERROR, not domain-specific errors.

Person 1 owns facility/profile/material/rule/opportunity payload meaning. Person 2 owns routing/evaluation payload meaning. Both coordinate shared `routes.py`, schema/port changes and router registration in `main.py`. Future owner-specific router files may be added in the existing `backend/app/api/` directory when implementing a feature; no router reorganization is required now.

## Wire rules

Sprint 1 adds only the two agreed Person 1 GET endpoints through `api/facilities.py`;
`main.py` registers that router. Shared models, list/scenario endpoints and Person 2
files remain unchanged. Live Profile/MaterialFlow models reside in
`intelligence/profiles.py` and use the target shapes below. PRTR `sector` is `NACE xx.xx`.
Profile outputs are historical aggregate transfers with null material codes; treatment,
reporting year and source line appear in evidence limitations. They are not available
stock. Missing sidecars yield empty flows with limitations; corrupt linked generations
return 503 DATA_UNAVAILABLE. Fixture profiles contain no claimed flows or demand.

Sprint 2 preserves these shapes. Profile outputs now append **estimated** sector
material hypotheses; requirements are estimated receiver hypotheses. Both retain
`hazard: unknown`, null quantities/periods and explicit candidate-code limitations.
Historical aggregate outputs remain sourced and are never divided among materials.

Opportunities accept an optional facility ID (either role; unknown ID → 404) and a
finite geographic radius 0–20,000 km (default 50; invalid → 422). They return all
conditional leads, sorted by unrounded Haversine distance then producer/consumer/rule
IDs, without truncation. Distance is identified in the explanation as **geographic,
not road**. Existing fields carry low confidence, sources, uncertainty and required
checks; the agreed optional `evaluation` is null. No new shared model fields are added.
Positive historical non-hazardous totals only identify researchable producers;
unknown/hazardous totals do not. Exact NACE mappings identify potential receivers,
not confirmed demand. Physical stream compatibility fails closed on unknown identity,
hazard, grade or missing checks. All real-data leads remain `status: incomplete`;
none authorizes an exchange. No economic ranking is inferred from distance.
Fixture mode returns an explicitly marked empty list; missing/corrupt data returns 503.

Integration fields (additive; existing Person 2 interfaces remain compatible): every
opportunity now supplies `id`, `confidence: "low"`, `material_key`, `material_code`
and `geographic_distance_km` (nonnegative decimal **string**, not road distance).
ID = `opp-` + first 24 lowercase SHA256 hex characters of compact UTF-8 JSON
`[producer_id,consumer_id,rule_id]`; independent of radius, order, coordinates and filters.
Facility IDs remain the existing INSPIRE-derived `de-prtr-` IDs. Treat server IDs as
opaque keys. Rule IDs identify the conditional pathway; no opportunity ID is an approval.
Optional `material_key` (canonical lowercase snake case) and `material_code` (six
digits) apply together with facility/radius filters using AND. Well-formed unknown
materials return `[]`; invalid formats return 422. Aluminium/copper share code 120103:
use their distinct material keys to select one. Unfiltered default remains 620 leads.

## Person 2 integration — current handoff

Product closure adds **client-only** scenario association/ranking (`frontend/src/scenario.ts`),
not wire fields or storage. Evaluate Opportunity preselects the proposed producer/receiver.
Only explicit economic inputs with complete road legs and matching opportunity IDs can
create a session snapshot; comparable material/quantity/currency/period/baseline/rates
share an economic rank. Other leads stay unranked. Recalculation invalidates the previous
snapshot before the request; failure cannot publish a replacement. Source API order is
still geographic, `evaluation` remains null, confidence stays low, and no exchange is approved.

From the root, `./scripts/import_prtr.ps1 -Compose` imports the pinned source and starts
the **existing** Compose app using a generated, ignored data-path override. It requires
uv and Docker; no shared Compose or `.env` edit. Restart with the same command/override
to retain the pilot selection. Local alternative: run the script without `-Compose`,
then `cd backend` and `uv run uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload`
in the same terminal; run the existing Vite frontend in another. Stop the Compose
backend first if reusing port 8000. Source mode must be selected in the UI.

```javascript
const facilities = await (await fetch('/api/v1/facilities')).json();
const id = facilities.data[0].id;
const profile = await (await fetch(`/api/v1/facilities/${encodeURIComponent(id)}/profile`)).json();
const query = new URLSearchParams({max_distance_km: '50', material_key: 'aluminium_filings'});
const candidates = await (await fetch(`/api/v1/opportunities?${query}`)).json();
// Add facility_id to query for either producer or receiver; use candidate.id as the row key.
```

Check `response.ok` and the error envelope before using `data`; examples omit error UI.
Run `uv run --project backend python scripts/verify_pilot.py` for the full HTTP pilot
check (486 detail/profile responses, 620 IDs, filters and safety labels). Person 1's
authorized cross-person contribution **6bf6e61** connects source-mode profiles and
candidate UI/map filters, and registers Person 2's existing routing/calculation routers.
Source mode is the default. Fixtures require an explicit development action. Existing
ImpactSimulator is reused; it posts explicit user assumptions to the live evaluator.
Original ownership stays Person 2; see PERSON_2.md for verified work and remaining tasks.
Historical totals are never prefilled as available stock. Shared schemas below retain
the legacy fixture shape while describing additive opportunity properties.

Actual `CalculationInput`: `quantity_tonnes`, optional `currency`/`assumptions`,
`baseline_route`/`proposed_route` as RouteRequest (or null), and `parameters` containing
period, common `transport_boundary`, optional rates/payers/yield/substitution,
`residual_tonnes` and a dated `emission_factor` (or null). This is distinct from the
earlier planned EvaluationInput below. Use live OpenAPI for the authoritative shape.
Result adds `baseline_route`, nullable economic/environment values, factor provenance
and explicit limitations. No factor means null emissions; missing routes/inputs mean
incomplete analysis. `OSRM_BASE_URL` is optional. When a scenario request sets
`allow_offline_routes: true`, an unavailable provider can produce distances using
Haversine × 1.3 and route objects with `estimated_offline: true` and null durations.
If both legs are usable, both use the same method. Explicit NoRoute/NoSegment
responses stay incomplete. Live OSRM route objects have `estimated_offline: false`.
The standalone route endpoint keeps its OSRM-only behaviour. Scenario responses can
include a `sensitivity` array with 80%, 100% and 120% freight and emission settings
and the corresponding system benefit and transport CO₂e delta. It is empty
when the required inputs are unavailable. The live endpoints share an in-memory
request limit; HTTP 429 includes `Retry-After`. See [security and privacy](SECURITY_PRIVACY.md).
The legacy `/api/v1/scenarios` remains 501 so its old request shape is not repurposed.

Final handoff: [router registration coordination #11](https://github.com/MuxTeam/WasteLink/issues/11)
is assigned to Person 2 (@MelisCk), with Person 1's acknowledgement of the two imports
and two `include_router` calls, exact endpoints, schema caveat and real-app test criteria.
Registration acceptance is verified by Person 1's authorized assistance (6bf6e61),
including real-app known-reference and incomplete-provider tests. Person 2 retains ownership.
The two zero-distance candidates remain: Siempelkamp records share a reported site
address; Speira's distinct neighbouring addresses share a source coordinate (precision
caveat). Neither is an identified duplicate or proof of zero haul. Source checks and
retention decisions are in [existing handoff evidence](evidence/integration-readiness.json).

- Success: `{ "data": ..., "meta": { "request_id": "UUID", "fixture": false, "api_version": "v1" } }`. `X-Request-ID` matches the body. Error: `{ "error": { "code": "...", "message": "..." }, "meta": { ... } }`; errors never echo private costs/credentials. Preserve existing codes.
- Canonical field names/IDs are English, case-stable and untranslated. Coordinates are WGS84 decimal degrees; `sector` is currently a label such as `Paper`, not a guaranteed NACE code. Profile material codes target six digits without spaces/asterisks; hazard is a separate field. Person 1 publishes taxonomy mappings; Person 2 translates display labels only.
- Requests accept JSON numbers (existing Decimal fields also accept decimal strings). Serialize calculated Decimal values as decimal **strings**, never localized money text. Null is unknown; zero is an explicit known value. No implicit currency conversion. Distances are km, durations seconds, quantities tonnes, emissions kg CO₂e. Scenario quantity is per the explicitly stated analysis period, not automatically per month.
- Evidence distinguishes sourced/estimated/unverified/fixture. A sourced record needs an HTTP(S) URL; a fixture must have a null source URL. Reporting date is distinct from retrieval date. Keep assumptions/limitations visible. A source facility record does not establish available stock or buyer demand.
- Preserve current fields/types/envelopes. Additive optional fields are preferred. Before a breaking/shared change, describe exact JSON/path/units/status changes in the PR and get the affected owner's acknowledgement; keep an old-shape fixture while adapting consumers. Both owners review this contract; one commits a shared-file change at a time. Do not silently change `api_version` or make documented targets appear live.

## JSON schemas (documentation handoff, no new schema files)

The following JSON Schema definitions make fixture shapes explicit. Validate an envelope's `data` against its named `$defs` entry. Facility, Evidence, Meta, Error, ScenarioInput, RouteRequest, RouteResult, Profile/MaterialFlow and the base Opportunity fields mirror current Python types; bounds/cross-field rules in Pydantic remain authoritative. Opportunity.evaluation and EvaluationInput/Result/Parameters remain **planned** development targets. Implement only your assigned sprint.

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$defs": {
    "Positive": {"anyOf": [{"type": "number", "exclusiveMinimum": 0}, {"type": "string", "pattern": "^(?=.*[1-9])[0-9]+(?:\\.[0-9]+)?$"}]},
    "NonNegative": {"anyOf": [{"type": "number", "minimum": 0}, {"type": "string", "pattern": "^[0-9]+(?:\\.[0-9]+)?$"}]},
    "DecimalOrNull": {"type": ["string", "null"], "pattern": "^-?[0-9]+(?:\\.[0-9]+)?$"},
    "NonNegativeDecimalOrNull": {"type": ["string", "null"], "pattern": "^[0-9]+(?:\\.[0-9]+)?$"},
    "InputOrNull": {"anyOf": [{"$ref": "#/$defs/NonNegative"}, {"type": "null"}]},
    "Evidence": {
      "type": "object", "required": ["reliability"],
      "properties": {
        "source_url": {"type": ["string", "null"], "format": "uri", "pattern": "^https?://"},
        "reporting_date": {"type": ["string", "null"], "format": "date"},
        "reliability": {"enum": ["sourced", "estimated", "unverified", "fixture"]},
        "limitations": {"type": "array", "items": {"type": "string"}}
      },
      "allOf": [
        {"if": {"properties": {"reliability": {"const": "sourced"}}}, "then": {"required": ["source_url"], "properties": {"source_url": {"type": "string"}}}},
        {"if": {"properties": {"reliability": {"const": "fixture"}}}, "then": {"properties": {"source_url": {"type": "null"}}}}
      ]
    },
    "Meta": {"type": "object", "required": ["request_id"], "properties": {"request_id": {"type": "string", "format": "uuid"}, "fixture": {"type": "boolean", "default": false}, "api_version": {"const": "v1"}}},
    "Envelope": {"type": "object", "required": ["data", "meta"], "properties": {"data": {}, "meta": {"$ref": "#/$defs/Meta"}}},
    "Error": {"type": "object", "required": ["error", "meta"], "properties": {"error": {"type": "object", "required": ["code", "message"], "properties": {"code": {"type": "string"}, "message": {"type": "string"}}}, "meta": {"$ref": "#/$defs/Meta"}}},
    "Facility": {
      "type": "object", "required": ["id", "name", "sector", "latitude", "longitude", "evidence"],
      "properties": {"id": {"type": "string"}, "name": {"type": "string"}, "sector": {"type": "string"}, "latitude": {"type": "number", "minimum": -90, "maximum": 90}, "longitude": {"type": "number", "minimum": -180, "maximum": 180}, "evidence": {"$ref": "#/$defs/Evidence"}}
    },
    "MaterialFlow": {
      "type": "object", "required": ["material_code", "hazard", "quantity_tonnes", "period", "evidence"],
      "properties": {"material_code": {"type": ["string", "null"], "pattern": "^[0-9]{6}$"}, "hazard": {"enum": ["non_hazardous", "hazardous", "unknown"]}, "quantity_tonnes": {"$ref": "#/$defs/NonNegativeDecimalOrNull"}, "period": {"enum": ["year", "month", "batch", null]}, "evidence": {"$ref": "#/$defs/Evidence"}}
    },
    "Profile": {"type": "object", "required": ["facility", "potential_outputs", "material_requirements", "limitations"], "properties": {"facility": {"$ref": "#/$defs/Facility"}, "potential_outputs": {"type": "array", "items": {"$ref": "#/$defs/MaterialFlow"}}, "material_requirements": {"type": "array", "items": {"$ref": "#/$defs/MaterialFlow"}}, "limitations": {"type": "array", "items": {"type": "string"}}}},
    "ScenarioInput": {"type": "object", "required": ["quantity_tonnes", "distance_km", "assumptions"], "properties": {"quantity_tonnes": {"$ref": "#/$defs/Positive"}, "distance_km": {"$ref": "#/$defs/NonNegative"}, "currency": {"type": "string", "pattern": "^[A-Z]{3}$", "default": "EUR"}, "assumptions": {"type": "array", "minItems": 1, "items": {"type": "string"}}}},
    "RouteRequest": {"type": "object", "required": ["origin", "destination"], "properties": {"origin": {"$ref": "#/$defs/Facility"}, "destination": {"$ref": "#/$defs/Facility"}}},
    "AnalysisResult": {"type": "object", "properties": {"status": {"type": "string", "default": "not_implemented"}, "evidence": {"type": "array", "items": {"$ref": "#/$defs/Evidence"}}, "limitations": {"type": "array", "items": {"type": "string"}}}},
    "RouteResult": {"allOf": [{"$ref": "#/$defs/AnalysisResult"}, {"type": "object", "properties": {"distance_km": {"$ref": "#/$defs/NonNegativeDecimalOrNull"}, "duration_seconds": {"$ref": "#/$defs/NonNegativeDecimalOrNull"}}}]},
    "Opportunity": {"allOf":[{"$ref":"#/$defs/AnalysisResult"},{"type":"object","required":["producer_id","consumer_id","rule_id","explanation"],"properties":{"producer_id":{"type":"string"},"consumer_id":{"type":"string"},"rule_id":{"type":"string"},"explanation":{"type":"string"},"evaluation":{"anyOf":[{"$ref":"#/$defs/EvaluationResult"},{"type":"null"}]},"id":{"type":"string","pattern":"^opp-[0-9a-f]{24}$"},"confidence":{"const":"low"},"material_key":{"type":"string","pattern":"^[a-z][a-z0-9_]{0,63}$"},"material_code":{"type":"string","pattern":"^[0-9]{6}$"},"geographic_distance_km":{"type":"string","pattern":"^[0-9]+(?:\\.[0-9]+)?$"}}}]},
    "EvaluationParameters": {
      "type": "object",
      "required": ["period", "disposal_per_tonne", "virgin_material_per_tonne", "processing_per_tonne", "transport_per_tonne_km", "transfer_per_tonne", "extra_cost", "processing_yield", "substitution_ratio", "transport_payer", "processing_payer", "baseline_transport_km", "emission_factor_kg_co2e_per_tonne_km", "evidence"],
      "properties": {
        "period": {"enum": ["month", "year", "batch"]},
        "disposal_per_tonne": {"$ref": "#/$defs/InputOrNull"}, "virgin_material_per_tonne": {"$ref": "#/$defs/InputOrNull"}, "processing_per_tonne": {"$ref": "#/$defs/InputOrNull"}, "transport_per_tonne_km": {"$ref": "#/$defs/InputOrNull"}, "transfer_per_tonne": {"$ref": "#/$defs/InputOrNull"}, "extra_cost": {"$ref": "#/$defs/InputOrNull"},
        "processing_yield": {"anyOf": [{"type": "number", "exclusiveMinimum": 0, "maximum": 1}, {"type": "null"}]}, "substitution_ratio": {"anyOf": [{"$ref": "#/$defs/Positive"}, {"type": "null"}]},
        "transport_payer": {"enum": ["producer", "consumer"]}, "processing_payer": {"enum": ["producer", "consumer"]}, "baseline_transport_km": {"$ref": "#/$defs/InputOrNull"}, "emission_factor_kg_co2e_per_tonne_km": {"$ref": "#/$defs/InputOrNull"}, "evidence": {"type": "array", "items": {"$ref": "#/$defs/Evidence"}}
      }
    },
    "EvaluationInput": {"allOf": [{"$ref": "#/$defs/ScenarioInput"}, {"type": "object", "required": ["route", "parameters"], "properties": {"route": {"$ref": "#/$defs/RouteResult"}, "parameters": {"$ref": "#/$defs/EvaluationParameters"}}}]},
    "Economics": {"type": "object", "required": ["currency", "producer_net", "consumer_net", "system_net"], "properties": {"currency": {"type": "string", "pattern": "^[A-Z]{3}$"}, "producer_net": {"$ref": "#/$defs/DecimalOrNull"}, "consumer_net": {"$ref": "#/$defs/DecimalOrNull"}, "system_net": {"$ref": "#/$defs/DecimalOrNull"}}},
    "Environment": {"type": "object", "required": ["recovered_tonnes", "baseline_transport_kg_co2e", "proposed_transport_kg_co2e", "transport_delta_kg_co2e"], "properties": {"recovered_tonnes": {"$ref": "#/$defs/NonNegativeDecimalOrNull"}, "baseline_transport_kg_co2e": {"$ref": "#/$defs/NonNegativeDecimalOrNull"}, "proposed_transport_kg_co2e": {"$ref": "#/$defs/NonNegativeDecimalOrNull"}, "transport_delta_kg_co2e": {"$ref": "#/$defs/DecimalOrNull"}}},
    "EvaluationResult": {"allOf": [{"$ref": "#/$defs/AnalysisResult"}, {"type": "object", "required": ["status", "route", "economics", "environment", "assumptions", "evidence", "limitations"], "properties": {"status": {"enum": ["complete", "incomplete", "not_implemented"]}, "route": {"$ref": "#/$defs/RouteResult"}, "economics": {"$ref": "#/$defs/Economics"}, "environment": {"$ref": "#/$defs/Environment"}, "assumptions": {"type": "array", "items": {"type": "string"}}}}]}
  }
}
```

Current ScenarioInput limits are quantity > 0 and ≤ 1,000,000 tonnes, distance 0–20,000 km. Enforce these in implementations even when accepting decimal strings. Target routes use `complete|incomplete|not_implemented`, nonnegative distances/durations, and evidence identifying provider/profile/date; never substitute geodesics for road routes. Missing inputs keep dependent results null/incomplete. Material quantities cannot be negative. An unknown/hazardous flow cannot activate a compatibility rule.

For planned evaluation: money fields use the request currency. Recovered tonnes = input tonnes × yield; avoided disposal applies only to recovered tonnes (residual disposal remains), and avoided virgin material = recovered tonnes × substitution ratio. Processing/transfer rates apply to input tonnes. Incremental transport cost = input tonnes × (proposed road km − baseline km) × transport rate, allocated by `transport_payer`; allocate processing by `processing_payer`. Proposed road km must match the complete RouteResult; otherwise return incomplete. `extra_cost` is the producer's additional total for the period. Transfer is paid by consumer to producer and cancels from `system_net = producer_net + consumer_net`. `transport_delta_kg_co2e` is **proposed minus baseline**, so a negative value indicates a modeled reduction. Compare the same input quantity/period/boundary; factor evidence must state its unit/year/geography. This minimal target covers transport impacts only; differing residual-treatment costs, lifecycle impacts or other extensions need explicit reviewed inputs, not invented defaults. Person 2 must publish reference cases and validate this input extension before replacing the live 501 stub; Person 1 consumes outputs rather than duplicating these calculations.

## Non-production fixtures and independent work

Every example below is **synthetic development data, not production data**. Keep `meta.fixture: true`, `reliability: fixture`, null source URLs, a visible UI fixture banner and explicit limitations. Use local adapter/test fixtures for planned endpoints; a mock does not make an endpoint live. API fixtures require `FIXTURE_MODE=true` in development; production forbids it. The UI's client fixture switch is independent. Do not insert these examples into the source dataset or silently fall back to them after a source request fails.

Facility response (the first client/API fixture, current shape):

```json
{"data":[{"id":"fixture-0","name":"Demo · Rhine Materials","sector":"Metals","latitude":51.45,"longitude":6.74,"evidence":{"source_url":null,"reporting_date":null,"reliability":"fixture","limitations":["Synthetic development fixture; no supply, demand or quality claim"]}}],"meta":{"request_id":"00000000-0000-4000-8000-000000000001","fixture":true,"api_version":"v1"}}
```

ScenarioInput (accepted input shape, but current endpoint still returns 501; numbers are user/test assumptions):

```json
{"quantity_tonnes":10,"distance_km":30,"currency":"EUR","assumptions":["Synthetic development inputs; not a validated exchange"]}
```

Planned opportunity response; `fixture-1` refers to the existing Demo · Ruhr Paperworks fixture. The rule is synthetic, **not** an activated candidate from the research ledger:

```json
{"data":[{"producer_id":"fixture-0","consumer_id":"fixture-1","rule_id":"fixture-rule-1","explanation":"Synthetic UI contract example; compatibility is not established","status":"not_implemented","evidence":[{"source_url":null,"reporting_date":null,"reliability":"fixture","limitations":["No real match or commercial claim"]}],"limitations":["Awaiting reviewed rules, route and economics"],"evaluation":null}],"meta":{"request_id":"00000000-0000-4000-8000-000000000002","fixture":true,"api_version":"v1"}}
```

Planned evaluation response, safe for UI/matcher development without a running engine:

```json
{"data":{"status":"not_implemented","route":{"status":"not_implemented","distance_km":null,"duration_seconds":null,"evidence":[],"limitations":["No road route calculated"]},"economics":{"currency":"EUR","producer_net":null,"consumer_net":null,"system_net":null},"environment":{"recovered_tonnes":null,"baseline_transport_kg_co2e":null,"proposed_transport_kg_co2e":null,"transport_delta_kg_co2e":null},"assumptions":["Synthetic contract fixture only"],"evidence":[{"source_url":null,"reporting_date":null,"reliability":"fixture","limitations":["No calculated or verified results"]}],"limitations":["Calculation engines not implemented"]},"meta":{"request_id":"00000000-0000-4000-8000-000000000003","fixture":true,"api_version":"v1"}}
```

Source storage stays a JSON **array**, not an API envelope. CSV columns remain `id,name,sector,latitude,longitude,source_url,reporting_date,reliability,limitations` (semicolon-separated limitations; blank optional date/URL becomes null). `data/processed/facilities.json` is initially `[]`; other processed files/raw data are ignored. Person 1 handles source-file publication; Person 2 reads through the API/fixture adapter. Refresh live OpenAPI snapshots only when implementing agreed API changes, not for this documentation handoff.
