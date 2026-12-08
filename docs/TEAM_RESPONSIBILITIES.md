# Team responsibilities

The current user is **Person 1**. Sprint 0 is a shared foundation. Exact owners for all 85 requirements remain in [Roadmap.md](../Roadmap.md) and [the register](REQUIREMENTS.md); this document does not reassign them.

| Area | Primary | Reviewer |
|---|---|---|
| Data ingestion, CSV/JSON storage, intelligence, matching | Person 1 | Person 2 |
| Source/rule evidence and technical architecture | Person 1 | Person 2 |
| React/MapLibre, shared UI and design tokens | Person 2 | Person 1 |
| OSRM, economics, environmental impact | Person 2 | Person 1 |
| CI, Compose integration and release coordination | Person 2 | Person 1 |
| API contracts, data formats, sprint acceptance | Shared; Person 1 coordinates source-file schemas | Both |

Person 1 owns 32 FR and 10 NFR; Person 2 owns 33 FR and 10 NFR. Issue count is not an effort estimate. Contracts permit parallel implementation; changes to shared files require advance coordination. Person 1 supplies source/profile/match APIs; Person 2 supplies route/economic/environmental APIs. Match ranking remains Person 1's FR-024 responsibility. Provenance display needs both API evidence and UI handling.

Competition participation is separate from developer ownership: the official minimum is three team members. A third eligible participant or organizer-approved resolution is needed; developer assignments above remain unchanged.
