# WasteLink agent rules

Read all of `Roadmap.md` before changing code. It is the source of truth. Preserve its 65 FR and 20 NFR IDs, priorities, assignments and roadmap. Never mark a requirement verified from scaffolding alone. The current user is Person 1. Sprint 0 is shared; stop at its acceptance checkpoint. Starting Sprint 1 requires a new instruction.

## Ownership and coordination

Person 1 owns ingestion, intelligence, matching, database, facility/source/material schemas, identity and enterprise API infrastructure. Person 2 owns frontend, logistics, economics, environmental analysis, product, CI and release coordination. Exact per-requirement assignments in Roadmap override these summaries. Respect other developers' branches and changes. Do not delegate to agents unless the user requests it.

Coordinate changes to schemas, OpenAPI, root configuration, shared UI, design tokens and CI through the PR. Person 1 allocates Alembic revisions; never rewrite a migration already merged. Keep migration snapshots independent of mutable ORM models. Use in-process typed engine ports. Matching consumes logistics and economic results; frontend consumes REST contracts. Domain engines must not import each other’s implementation modules or frontend code.

## Product and visual quality

Visual quality is a permanent acceptance requirement, equal to software quality. Follow `docs/DESIGN_SYSTEM.md` and `docs/BRAND_GUIDELINES.md`. Reuse tokens and components. Maintain restrained industrial visual language, readable typography, compact grids, light/dark themes and English defaults with localization seams. Do not add leaf logos, emoji, invented success metrics, unnecessary gradients or decorative animations.

Run the actual interface after UI changes. Capture and inspect Playwright screenshots at 1920×1080, 1440×900, 768×1024 and 390×844. Verify all four screens, keyboard focus, overflow, navigation, selected details, map resizing and loading/error/empty states. Document what was actually inspected. No visual validation claims without real screenshots.

## Evidence and security

Every industrial fact needs provenance, reporting date where available, reliability, scope and limitations. Keep synthetic fixtures visibly labeled and separate from source data. Null means unknown, never zero. Total waste transfers are not material-specific available stock. Do not invent demand, quantity, material quality, financial savings, emissions, partnerships or customers. Unknown or hazardous materials fail closed. No straight-line distance labeled as road distance. Calculations must specify units, currency, date, baseline, substitution/yield and uncertainty; use decimal money and source-backed emission factors.

Never commit secrets, `.env`, private company records, authentication material, restricted datasets or bulk raw data. Do not log request bodies, costs, credentials or personal information. Keep database and development ports bound to loopback. Production requires authentication, TLS, secrets rotation and privacy controls before handling enterprise data. Do not change repository visibility or select an open source licence without the owner's decision.

## Verification and delivery

Use `chore/sprint-0-*`, `feat/p1-*`, `feat/p2-*`, `fix/*` branches. Inspect status and diff before commits. Never force push, discard others' changes or bypass controls. Commit and push verified meaningful checkpoints and open a PR. Merge only with authorization and passing checks; fetch and verify main afterwards. Keep CI read permissions minimal. Distinguish actual Docker runtime, external probes and configuration checks. Report unavailable services and plan restrictions honestly.

Run backend Ruff, pytest, Alembic and PostGIS integration checks; frontend typecheck, ESLint, Vitest, production build and Playwright smoke tests when relevant. Critical engine acceptance later requires meaningful coverage toward NFR-013, not tests mirroring code. Include evidence and limitations in PRs. Avoid unnecessary dependencies; preserve lockfiles.

## Documentation and workspace

Work inside this repository; use `.tools/` only for ignored local helpers. Keep root README, architecture, contract/OpenAPI, traceability, source registry and completion report synchronized. Do not duplicate the root roadmap into another authoritative roadmap. Use repository-relative assets. License status remains pending. Re-run `scripts/requirements.py` only when intentionally regenerating the foundation ledger; it resets statuses and must not overwrite later sprint evidence.

Sprint acceptance requires working frontend/backend/database communication, reviewed responsive screenshots, verified tests, documented data access/licensing/pilot scope, competition investigation and GitHub delivery where accessible. Clearly identify unmet criteria and conclude the report READY or NOT READY based on evidence. Never start individual feature development to conceal a foundation blocker.
