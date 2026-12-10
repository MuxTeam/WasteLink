# WasteLink: Finding potentially avoidable kilometres in industrial waste transport

**2027 WFEO Hackathon on Sustainable Transport Engineering**

**Challenge 3 — Smart, Digital and Data-Driven Transport**

**Team:** MuxTeam · **Prototype evidence:** commit `4950dfe` · 10 December 2026

## 1. Executive Summary

Factories and recyclers can evaluate nearby material exchanges only when they can compare the proposed freight journey with what happens today. WasteLink is an industrial freight decision-support prototype that uses public waste-transfer records and explainable sector rules to find candidates, then compares baseline and proposed road distance, travel time, cost and transport emissions. The Rhine–Ruhr pilot contains 486 facilities and yields 620 low-confidence research leads. An **illustrative scenario** using 10 tonnes and road-network estimates compares 49.1384 km with 42.1024 km and models 8.30248 kg less transport CO₂e. The bilingual interface shows evidence and assumptions, and a local fallback estimates distance when routing is unavailable. The intended users are factory engineers, recyclers and industrial-park coordinators. Operators retain approval and verify material, vehicle, route and acceptance conditions before any shipment.

### The transport problem

A waste destination and a potential material user can be managed by different organisations, with their records dispersed across reporting systems and operational files. This makes it difficult for a planner to identify comparable journeys before spending time on calls, sampling and carrier quotes. A nearby site can still require a longer drive because of the road network. WasteLink uses material matching to generate places to investigate. Its transport decision is whether the alternative journey is worth investigating against an explicit baseline and a common analysis boundary.

## 2. Technical Design

```mermaid
flowchart LR
    PRTR["Pinned German PRTR archive"] --> Import["Checksum-verified pilot import"]
    Import --> Store["Local facility and transfer files"]
    Store --> API["FastAPI: profiles and leads"]
    Rules["Reviewed material rules and NACE mappings"] --> API
    API --> UI["Bilingual browser: map, profiles, leads"]
    UI --> Eval["Scenario evaluator"]
    Eval -->|"Coordinate pairs and fixed options"| OSRM["OSRM driving profile"]
    OSRM -->|"Distance and duration"| Eval
    Fallback["Haversine distance × assumed road factor"] --> Eval
    Inputs["User assumptions and dated emissions factor"] --> Eval
    Eval --> Results["Distance, time, cost and transport CO₂e"]
    Results --> Human["Engineer and operator review"]
    Tiles["OpenStreetMap tiles"] --> UI
```

**Data flow.** The PowerShell import checks a pinned archive checksum, selects the reporting year and geographic bounds, validates records and writes a local generation. Facility identifiers, location, reported sector and available source metadata travel with the data. The pilot has 486 facility profiles and 1,157 historical aggregate waste transfers for 2024. The browser uses FastAPI responses to show records and leads. Its map uses MapLibre with a separately fetched base layer. The evaluator receives selected endpoints and explicit scenario inputs. Typed payloads preserve units and distinguish sourced, estimated, unverified and fixture evidence. [Data sources](DATA_SOURCES.md) · [API contract](API_CONTRACT.md)

**Candidate generation.** Ten conditional material rules connect exact NACE sector codes in producer and receiver roles. The engine uses positive historical non-hazardous transfers as producer evidence, applies a Haversine radius filter and sorts by geographic distance. At the default 50 km radius it yields 620 unique leads. Stable identifiers and rule explanations make repeat runs comparable. A historical aggregate establishes neither the current stock nor the identity or grade of an individual stream. A receiver's sector indicates a potential application with demand still unknown. Missing identity, uncertain hazard, unsuitable grade or incomplete checks prevent physical compatibility from being established. All pilot leads are low confidence. The approved-exchange count is zero. [Matching implementation](../backend/app/matching/engine.py) · [Material rules](../backend/app/intelligence/material_rules.json)

**Road and emissions comparison.** The user supplies a baseline journey and a proposed journey. The comparison uses the same quantity, period and transport boundary. OSRM returns road-network metres and seconds. WasteLink divides these by 1,000 and 60 for kilometres and minutes. The change is proposed minus baseline. When OSRM is unreachable, the simulator can use Haversine distance multiplied by 1.3, an assumed road factor. If both legs are usable, the comparison uses the same method for both. The fallback has no travel-time output. An explicit no-route result stays incomplete.

The equations use quantity **Q** in tonnes, route distance **d** in kilometres, freight rate **r** in currency per tonne-kilometre and factor **f** in kg CO₂e per tonne-kilometre.

- Transport work = **Q × d**
- Transport cost change = **Q × (d proposed − d baseline) × r**
- Transport CO₂e = **Q × d × f** for each leg
- Transport CO₂e change = **Q × (d proposed − d baseline) × f**

The model charges freight differences to the nominated payer. It estimates recovered mass as input mass times yield and checks residual mass against that balance. The economic comparison combines avoided disposal on recovered material, virgin-material displacement, processing, incremental freight and extra costs. Transfer payments are shown for the parties and cancel in the system total. An unavailable input remains unknown. Any economic rank is limited to comparable, explicitly evaluated scenarios in the current browser session. Offline estimates are excluded from ranking. [Scenario engine](../backend/app/economics/calculation.py) · [Economic calculation](../backend/app/economics/prototype.py)

**Explainability and oversight.** The prototype uses auditable engineering rules and deterministic calculations. Each lead can be traced to its facility records, sector mapping, candidate material and verification checklist. No trained model or generative AI makes routing, matching or approval decisions at runtime. AI coding assistance was used during development. An engineer and the participating operators decide whether to request more evidence, obtain a carrier quote or reject an opportunity. Any operational approval remains with the responsible parties.

## 3. Prototype

The Industrial Map supports facility search and sector filtering. Factory Intelligence shows source metadata and separates historical transfers from material hypotheses. The Opportunity Explorer lists conditional candidates and filters by facility, material and radius. A selected candidate can open the Impact Simulator with the proposed facilities preselected. Quantity, rates and other scenario assumptions require user input or explicit selection of the labelled illustrative example. The results expose the two journeys, their duration and CO₂e differences, and separate producer, receiver and system economics. The prototype performs real route requests when configured. The fixed example uses illustrative quantities and prices.

| Repository location | Role |
|---|---|
| `frontend/src/` | React and TypeScript views, MapLibre, EN/TR text and simulator |
| `backend/app/` | FastAPI, import and profile logic, matching, OSRM, economics and emissions |
| `scripts/` and `data/` | Pinned import, HTTP verification and local source generations |
| `backend/tests/`, `frontend/src/` and `frontend/e2e/` | Backend, frontend unit and browser checks |

Run the following from the repository root in PowerShell with uv and Docker Compose available. The OSRM line is optional. The import requires initial internet access for the pinned archive if it is absent.

```powershell
$env:OSRM_BASE_URL = 'https://router.project-osrm.org'
./scripts/import_prtr.ps1 -Compose
uv run --project backend python scripts/verify_pilot.py
```

Open the browser at `http://localhost:5173`. Search for a facility, inspect its evidence, open its candidate list and select **Evaluate opportunity**. For the fixed reference, open **Impact Simulator** and choose **Load hypothetical pilot demonstration**, then **Calculate scenario**. With plain startup and the tracked empty source file, the UI shows the pilot command and readiness reports HTTP 200 with `status: degraded` and `data_loaded: false`. Local development without Docker is documented in the README. [Startup instructions](../README.md)

**Observed verification for the Challenge 3 prototype.**

| Check | Observed result |
|---|---|
| `pytest backend/tests -q` using the installed backend environment | 63 passed |
| `npm test` from `frontend/` | 10 passed |
| `npm run test:e2e` from `frontend/` | 22 passed using the local app, real pilot and live routing for the journey tests |
| Separate 390 px Turkish browser check with the routing provider unreachable | Offline label, unavailable travel times, three sensitivity rows and viewport fit verified |
| `python scripts/verify_pilot.py` against the local API | 486 facilities and profiles, 1,157 historical transfers, 620 unique low-confidence leads and zero approved exchanges |
| Ruff lint and format, frontend typecheck, ESLint and Vite production build | Passed. Vite reported a large MapLibre chunk. The optional whole-frontend Prettier check flagged an unchanged test file. |

The latest browser tests used local Uvicorn and Vite. Docker was unavailable for that rerun. The earlier feasibility checkpoint records a successful Compose build and browser run. Both test sets apply to their recorded revisions and environments. The latest test results cover workflow behaviour and reproducibility on the local test setup. Carrier suitability and field performance still require a supervised trial. [Latest verification record](PERSON_2.md) · [Earlier feasibility checkpoint](FEASIBILITY_STUDY.md)

## 4. Feasibility Study

**Technical feasibility.** The core work runs in a browser and a small API with CSV/JSON storage. Reproducible import and comparison logic make a single-region deployment practical on an existing machine. This keeps administration simple when a coordinator and a few analysts share the task. Regional deployment adds recurring data refresh, operating support, route service availability and stronger access controls. A city or industrial park should first confirm whether its registry can identify sites and sectors at sufficient resolution.

**Cost basis.** The prototype requires no paid API account or software licence fee for the demonstrated local configuration. This assumes an existing computer, an existing internet connection for the initial import and use of public services within their terms during demonstrations. It leaves electricity, connectivity, equipment, labour and the possibility of a paid routing service as deployment costs. The repository contains no hosting quote, operating budget or maintenance time log. Currency totals for those items therefore remain unpriced.

| Cost area | Estimation basis and assumptions |
|---|---|
| Infrastructure | Start on an existing device. For a shared deployment, price the required compute, regional routing or managed service, storage, backups and network traffic using the intended data size and request volume. |
| Operation | Estimate analyst time for source refresh, candidate review and carrier coordination using logged hours and a local agreed rate. Obtain dated freight and material-handling quotes before budgeting exchanges. |
| Maintenance | Budget for dependency updates, rule review, data quality checks, support and recovery tests. Estimate from observed effort in the supervised pilot and the required coverage period. |

For a regional estimate, add equipment and setup costs, recurring hosting and routing charges for the selected operating period, and the hours of analyst and maintenance work multiplied by their respective local rates. Record provider usage limits and the number of sites served alongside the estimate. This gives the operator a cost per participating site to compare with its current planning process. Keep software operating costs separate from per-shipment handling and freight costs.

**Implementation and decision gates.** First, confirm the available material, receiver acceptance and existing destinations with willing operators. Establish a documented baseline from dispatch records and use the same boundary for the alternative. Before physical transport, require material safety review and a vehicle-appropriate route check, including legal access and site constraints. For any authorised trial, record actual kilometres, time, payload, trips, costs and any exceptions. The coordinator can then compare predicted and observed results. Expand regionally only after partner data quality, safety reviews and recurring operating costs are acceptable.

| Risk | Mitigation |
|---|---|
| Outdated records, missing small facilities or misleading matches | Track data dates and coverage, review each rule locally, and accept corroborating operator records through a governed process. |
| Public routing outage or a misleading driving profile | Use the labelled local distance estimate for screening. Obtain a checked truck route for any dispatch and arrange a suitable routing service for recurring operations. |
| An incomplete or economically misleading baseline | Use the same period, payload boundary and rate basis. Review residuals, empty movements and carrier costs and compare actual trip records. |
| Lack of permission or unclear adoption costs | Require operator consent and applicable approvals. Observe analyst workload and obtain written source, service and commercial quotes before expansion. |

## 5. Affordability & Sustainability

The prototype combines data on disk, an open-source browser stack and a small API. A locally running app with an imported pilot can continue scenario calculations during an OSRM outage. A missing basemap may limit map context because public tiles are fetched separately. The fallback supports initial screening on limited internet and leaves journey times unknown. It is different from a packaged, offline street network.

**Illustrative scenario.** The reference uses 10 tonnes per batch, one loaded leg per alternative, a yield of 0.8 and a substitution ratio of 0.5. Residual waste is 2 tonnes. Assumed rates are EUR 12/t disposal, EUR 40/t virgin material, EUR 3/t processing, EUR 0.50/t-km freight, EUR 2/t transfer and EUR 4 producer extra cost per batch. The producer pays freight and the receiver pays processing. Baseline and proposed OSRM distances were 49.1384 and 42.1024 km. These were driving-profile estimates from the documented run and may change with network data. [Input and output reference](FEASIBILITY_STUDY.md)

With the UBA 2024 German truck-fleet proxy of **0.118 kg CO₂e/t-km**, the model returns 57.983312 kg CO₂e for the baseline and 49.680832 kg for the proposal. The result is **7.0360 km shorter** and **−8.30248 kg CO₂e** for the stated transport boundary. The model gives EUR 147.18 producer net, EUR 110.00 receiver net and EUR 257.18 total system benefit. UBA includes energy supply and conversion in the factor. Vehicle and infrastructure provision, and material lifecycle effects, are outside the comparison. [UBA freight factors](https://www.umweltbundesamt.de/system/files/medien/366/bilder/dateien/vtv_2024_gv_tab_pdf_0.pdf)

**Illustrative scenario sensitivity.** The repository evaluator reproduced these values using the recorded OSRM distances and the same scenario inputs. The emissions and freight input levels are varied together by the table. Each affects its respective output independently in this model. Currency and CO₂e outputs below are rounded for display. The levels show sensitivity to assumptions and do not establish a statistical interval.

| Input level | Freight (EUR/t-km) | Factor (kg CO₂e/t-km) | Modelled system benefit (EUR) | Modelled CO₂e change (kg) |
|---|---:|---:|---:|---:|
| 80% | 0.40 | 0.0944 | 250.14 | −6.641984 |
| 100% | 0.50 | 0.1180 | 257.18 | −8.302480 |
| 120% | 0.60 | 0.1416 | 264.22 | −9.962976 |

The shorter leg increases the modelled value of avoided freight as the per-tonne-kilometre rate rises. A higher emissions factor increases the absolute modelled difference. An actual alternative might need additional journeys, involve empty running or use different vehicles. These conditions should be recorded before using the model for an operational decision.

## 6. Inclusiveness, Scalability & Societal Impact

Small factories and recyclers can inspect leads without buying a commercial dataset or connecting an enterprise system to the current prototype. An industrial-park coordinator could run analysis on behalf of operators with limited staff or internet access. English and Turkish interfaces, keyboard navigation, mobile layouts and visible missing-data states were exercised in the prototype. The interface uses explicit currencies and metric units. Further languages, local currency conventions and accessibility testing with intended users are needed for deployment in other regions.

Public registries can underrepresent small operators or areas with sparse reporting. A region with limited public data could start with a consented facility list, approximate screening and analyst-assisted review. Comparable deployment requires an attributable registry or partner-supplied records, verified coordinates, local sector and material mappings, relevant transport constraints and regional emissions factors. Lack of evidence should stay visible so that an unlisted operator is never treated as an unsuitable one.

The pilot validates a bounded regional dataset. The facility endpoint limits one response to 500 items, files are read and validated, and matching scans producer–receiver pairs within applicable rules. To support larger regions, measure candidate generation and map loading on target devices, then introduce pagination, spatial indexing or precomputed candidates where justified. Confirm source refresh procedures, route coverage and rules with local partners before attempting multi-region operation.

If field trials demonstrate fewer vehicle-kilometres on comparable routes, potential benefits include lower local road traffic, emissions and exposure to some freight-related pollutants. A route change can also move traffic onto a more sensitive corridor. Location and time of travel need separate assessment. Coordinators could spend less effort locating counterparties, with potential demand for trained local reviewers and data stewards. Air quality, congestion and employment effects have not been measured. A regional trial should track who participates, which locations are missing and whether shorter trips shift burdens to other communities.

## 7. Data Governance, Cybersecurity & Ethics

The pilot uses Germany's Thru.de PRTR archive, with checksum, source attribution and reporting year documented. The original archive and generated records stay outside Git. Thru.de terms apply to use and redistribution. OSM data and public tiles have separate attribution and usage rules, and the OSRM provider sets its service terms. MuxTeam's MIT licence applies to WasteLink software. Before external hosting or redistribution, confirm data and provider rights for the intended use. [Thru.de terms](https://thru.de/nutzungsbedingungen/) · [OpenStreetMap copyright and licensing](https://www.openstreetmap.org/copyright)

The browser sends scenario inputs to the WasteLink API. Only longitude and latitude pairs with fixed routing options are sent to OSRM. Facility names, identifiers, assumptions and rates stay within WasteLink. Coordinates can still reveal sites to the provider. The API calculates in memory, while results and ranks are held in the browser session and clear on reload. Application logs include request metadata, and infrastructure logs can record addresses. The two live calculation endpoints share a limit of 30 requests per 60-second window per API process and client address. A blocked request receives HTTP 429 with `Retry-After`. Public deployment would need HTTPS, suitable authentication and authorisation for private data, trusted proxy configuration, log retention rules and an edge quota. [Security and privacy notes](SECURITY_PRIVACY.md)

Sector-level rules can create false positives and miss genuine opportunities. Reporting bias can make a well-documented cluster appear more promising. WasteLink exposes the evidence, uncertainty and low-confidence label, and keeps approval with humans. A review should record material composition and hazard, receiving specifications, legal and contractual obligations, and route and vehicle suitability. A mismatch or an unresolved safety question stops the shipment decision.

## 8. Limitations & Honest Assessment

The sourced pilot records describe facilities and historical aggregate transfers. The material rules produce conditional leads. Development fixtures are synthetic and explicitly labelled. The illustrative scenario uses real facility coordinates and recorded road-network estimates with assumed quantity, rates, yield, substitution and residuals. Fleet-average CO₂e factors are proxies. The software has no verified site inventory, supplier offers, operator demand, actual prices or approved exchanges.

The current comparison has one loaded leg per alternative and omits dispatch scheduling, vehicle capacity optimisation, empty returns and impacts beyond the specified transport boundary. The OSRM driving profile is an estimate and does not establish truck access, restriction clearance or live traffic conditions. The fallback applies a fixed factor and can be misleading where barriers or the road network force long detours. Its distance is for screening. The prototype evidence supports a small local decision-support demonstration. Operational use requires independently verified routes, granular demand and supply data, material assessment, local permissions, observed trip economics and review of distributional effects.

## 9. Roadmap and Team

The following 6–12 month plan is proposed work, conditional on operators agreeing to participate and on the applicable approvals.

| Phase | Deliverable and gate |
|---|---|
| Months 1–3 | Recruit willing facilities, carriers and a coordinator. Confirm data rights and collect baseline journeys, quotes and material specifications. Agree on stop conditions and who signs off. |
| Months 4–6 | Conduct supervised desktop comparisons. If approvals permit a shipment, record measured vehicle-kilometres, duration and costs. Compare observations with model outputs and document rejected candidates. |
| Months 7–12 | Evaluate a neighbouring region. Check coverage and representation, adapt the rule catalogue and emissions inputs, benchmark performance and assess recurring costs before choosing a deployment model. |

**Team.** The names and competition roles below are pending confirmation. The repository records the software responsibilities.

| Member | Role |
|---|---|
| [TODO] Full name and affiliation | Person 1 — data ingestion, source evidence, profiles and matching |
| [TODO] Full name and affiliation | Person 2 — interface, routing, economics, environmental analysis and integration |
| [TODO] Full name, affiliation and agreed responsibilities | Additional competition participant |
| [TODO] Identify the eligible engineering-student lead from the registered roster | Competition registration and team coordination |

## 10. References

1. WFEO, [Challenge 3: Smart, Digital and Data-Driven Transport](https://worldengineeringday.net/hackathon/2027-challenge-3/) and [hackathon criteria and submission requirements](https://worldengineeringday.net/hackathon/).
2. Umweltbundesamt, Thru.de, [PRTR archive used in the pilot](https://thru.de/wp-content/uploads/2026/03/CSV_PRTR-Exprot_2007-2024_2026-03-20.zip) and [terms of use](https://thru.de/nutzungsbedingungen/). [Pinned importer](../scripts/import_prtr.ps1)
3. Umweltbundesamt, [German freight emissions by mode, reporting year 2024](https://www.umweltbundesamt.de/system/files/medien/366/bilder/dateien/vtv_2024_gv_tab_pdf_0.pdf), TREMOD 6.71B.
4. Project OSRM, [Route API](https://project-osrm.org/docs/v5.24.0/api/) and [public routing service usage policy](https://github.com/Project-OSRM/osrm-backend/wiki/Api-usage-policy).
5. OpenStreetMap, [copyright and data licence](https://www.openstreetmap.org/copyright) and [tile usage policy](https://operations.osmfoundation.org/policies/tiles/).
6. WasteLink, [feasibility reference](FEASIBILITY_STUDY.md), [API contract](API_CONTRACT.md), [source inventory](DATA_SOURCES.md), [security and privacy](SECURITY_PRIVACY.md) and [verification record](PERSON_2.md).

### Submission checks

**Word count:** 3,128 words for sections 1–10, excluding fenced code and the Mermaid diagram.

**[TODO] before upload**

- Confirm team members, affiliations, roles, eligibility, consent and individual registrations.
- Add the team photo and five-minute video. Include English subtitles if the video is recorded in another language.
- Check the authenticated Zealous form for field and attachment limits, final deadline display and whether the written report should be pasted or uploaded. If exporting Markdown to PDF, render the Mermaid diagram and confirm that tables and references fit.

**Claims requiring further verification**

- Current availability, grade and hazard, receiver acceptance, commercial rates, baseline dispatch records and legal permissions.
- Truck-appropriate routability, measured time and load, empty legs, pollutant factors and actual transport and economic effects.
- Operating and maintenance costs, data and provider permissions, coverage of smaller operators, performance in other regions and any community or employment effect.
