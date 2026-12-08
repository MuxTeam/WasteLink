# WasteLink agent rules

- Read Roadmap.md. Preserve all 65 FR / 20 NFR identifiers, priorities and owners.
- Current user: Person 1. Person 1 owns data, source evidence, profiles and matching; Person 2 owns UI, routing, economics and environmental analysis. Shared foundation is complete after essential local checks. Do not start Sprint 1 without instruction.
- Deadline-first architecture: existing React + TypeScript + Vite + Tailwind + MapLibre, FastAPI and small CSV/JSON files. Keep EN/TR localization and the existing professional UI. No database, ORM, migrations, new frameworks or extra architectural layers without an actual feature need and user instruction.
- EEA access, real records, pilot selection and reviewed compatibility rules are Person 1's Sprint 1 work, not shared-foundation blockers.
- Never fabricate industrial records, quantities, demand, savings or emissions. Keep fixtures visibly labeled; preserve source/date/reliability. Unknown remains unknown. Hazardous or uncertain materials require review.
- Preserve user changes. Work within this repository. Never commit secrets, private records, restricted/bulk raw data or .env. Never delete existing database volumes as part of simplification.
- Reuse existing tokens/components; maintain readable responsive layouts, accessible controls, light/dark themes and English/Turkish text. Inspect actual UI after relevant changes; do not regenerate every screenshot for minor text edits.
- Run essential local checks appropriate to the change: backend pytest/Ruff; frontend typecheck/lint/build and a focused browser smoke when needed. Reuse existing tests; do not add extensive tests or documents for reversible edits.
- Inspect status/diff, make a meaningful checkpoint commit and push. No force push, CI polling loops, repeated remote runs or documentation-only PRs. Merge only when required checks pass. Preserve owner boundaries through focused PRs.
- Keep README, Roadmap and this file concise and current. Existing source audits and screenshots are historical evidence unless explicitly refreshed; do not treat them as current-architecture specifications.
