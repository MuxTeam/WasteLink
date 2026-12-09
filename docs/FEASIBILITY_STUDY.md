# MVP feasibility — 9 December 2026

Current implementation: **9c8e395 / c0808b6**, building on the verified integration
in #13/#14. Architecture remains React/TypeScript/Vite/MapLibre, FastAPI, CSV/JSON and
two-service Docker Compose. No paid API/key is required for the tested prototype;
public tile/routing services provide no operational SLA. Historical Sprint 0 evidence remains in its completion report.

The real national PRTR pilot reproduces **486 facilities/profiles, 1,157 historical
aggregate transfers and 620 unique low-confidence candidate leads** at 50 km
geographic radius. These are not inventory, confirmed demand or approved exchanges.
Restricted source packages remain outside Git; use the pinned import script.

Economic scenario rates must come from dated facility/carrier quotes. The UI now
retains optional quote provenance in the existing assumptions array, with an
explicit unverified label. [Toll Collect](https://www.toll-collect.de/en/toll_collect/bezahlen/maut_tarife/p1745_mauttarife_07_2024.html)
lists EUR 0.348/vehicle-km for Euro VI, CO₂ class 1, >18 t, ≥5 axles from July 2024.
This covers toll only on applicable roads, not freight, fuel, labour or margin;
conversion to tonne-km would additionally require a known payload. It never fills
the simulator's transport rate. No facility quote or commercial profitability is verified.

The optional [UBA reference](https://www.umweltbundesamt.de/system/files/medien/366/bilder/dateien/vtv_2024_gv_tab_pdf_0.pdf)
is the German 2024 truck-fleet average, TREMOD 6.71B (10/2025):
**118 g/tkm ÷ 1,000 = 0.118 kg CO₂e/tkm**, including energy supply/conversion.
It excludes vehicle/infrastructure provision and does not validate a specific
truck, payload or trip. The dated-input contract is unchanged: `2024-12-31` is
explicitly identified as reporting-year-end convention, not publication date.
Only comparable transport legs are evaluated; no lifecycle benefit is asserted.

Verified model reference (all quantity/commercial inputs are **hypothetical**):
10 t, one batch, yield 0.8, substitution 0.5, residual 2 t; EUR disposal 12/t,
virgin 40/t, processing 3/t, transport 0.5/tkm, transfer 2/t, producer extra 4.
Producer pays transport; consumer pays processing. Live OSRM driving estimates
were 49.1384 km baseline / 42.1024 km proposed. Outputs: producer EUR 147.18,
consumer EUR 110.00, system EUR 257.18; transport 57.983312 / 49.680832 kg CO₂e,
delta −8.30248 kg. These are computed test estimates, **not realized savings**.
The deterministic 50/30 km unit reference independently gives EUR 322 system
benefit and −23.6 kg CO₂e with the UBA proxy. Transfer cancels between parties.

Target users are factories, recyclers and industrial-park coordinators. Paid pilot
analysis followed by subscriptions is a business hypothesis; no customer,
revenue, price or willingness-to-pay is established. Material sampling, receiver
approval, waste-law permissions, actual quotes and truck restrictions must precede
any exchange. Local software readiness does not establish operational readiness.

## Final P0 acceptance decisions

**Ready for a scoped local hackathon demonstration**, with real data, a reachable
OSRM provider and explicit hypothetical inputs; not ready for industrial exchanges
or production/private company data. Evaluate Opportunity preselects proposed IDs.
Only complete explicit economic scenarios in identical comparison groups receive
a session-only rank; other leads remain economically unranked. No API/data change.

61 backend tests, 10 frontend tests and 10 production Docker browser cases pass.
Final map bounds/visible markers and EN/TR controls were additionally checked in
three production-build browser cases using the same pinned pilot. A 39,950 px
map/list defect is fixed to a bounded 598 px map. Existing Compose was rebuilt
successfully and both services are healthy; no infrastructure changed.

| Remaining original P0 | Decision / evidence; no unverified acceptance claimed |
|---|---|
| FR-001 | EEA ingestion deferred under authorized national-PRTR MVP scope. |
| FR-006/009 | Bounds/source/year provenance work; exact CRS transformation and unknown reporting days remain unverified, never invented. |
| FR-008/012/013/014/021/026 | Conditional pathways, hypotheses and fail-closed checks are tested. Actual material identity/grade/quantity, receiver demand, physical compatibility and exchange approval require external evidence; all leads remain low confidence. |
| NFR-001/002/003 | 486-facility/local-browser measurements are limited evidence. 1,000-facility target, broad-network/device usability and 100,000-facility scaling are deferred, not benchmark claims. |
| NFR-005/007 | Input validation is tested, no SQL/database exists. Comprehensive security review and TLS for confidential/public deployment remain outside this localhost/public-data demo. |
| NFR-016 | Restricted source archives stay ignored and sources are attributed. Software/trademark clearance, commercial reuse rights and shipment/waste-law acceptance remain external validation. |
| NFR-017 | EN/TR, explicit EUR/TRY and metric units work. Automatic FX/alternative-unit conversion deferred. |
| NFR-020 | Git/check-controlled integration verified through PR history; public release, joint operational acceptance and human submission/media remain pending. |

Closed evidence gaps: FR-002 historical aggregate import (not inventory), FR-004
invalid-record rejection, FR-007 source NACE preservation, FR-019 reliability UI;
FR-024 conditional client ranking; NFR-009/011 provenance/missing-data safety,
NFR-012 independent module tests, NFR-013 critical computational coverage.
Stdlib `trace` executable-line counts: matching 94.70%, materials 93.75%, Person 2
calculation/environment/logistics modules 85.71–98.72%; aggregate including profiles
92.09%. Profiles alone are 65.33%: no application-wide per-module ≥85% or branch
coverage is claimed. Method/counts are retained in the existing evidence ledger.
