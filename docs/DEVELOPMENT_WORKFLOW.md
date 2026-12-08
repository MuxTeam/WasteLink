# Development workflow

1. Read Roadmap and AGENTS; pick a scoped requirement under your ownership. Sprint 1 has not been started.
2. Fetch main; create `feat/p1-<scope>` or `feat/p2-<scope>`. Shared foundation uses `chore/sprint-0-*`. Never reset another developer's work.
3. Agree contract changes in the PR before consumers depend on them. Person 1 allocates a new Alembic revision after checking both branches. Do not edit merged migration history; reconcile heads explicitly.
4. Use labeled fixtures against typed boundaries. Keep source URL, date, units and limitations attached to derived results. No undocumented defaults for money or emissions.
5. Run relevant checks locally. UI changes require the four viewport captures and inspection; engine changes require meaningful boundary, missing-data and unit tests.
6. Update OpenAPI, README, traceability and source registry as applicable. Inspect `git status`, `git diff --check`, and the staged diff. Stage explicit files and exclude secrets/raw datasets.
7. Commit descriptively, push, and open a PR describing behavior, FR/NFR scope, exact validation and limitations. A review by the other owner is the normal integration gate. Merge only with authorization and green checks. GitHub branch protection may be unavailable under the current private-repository plan; that is not permission to skip CI/review.
8. After merge fetch main, verify merged commit and fast-forward or merge main into your clean branch. Never force push or bypass protections. Coordinate conflicts in shared contracts rather than overwriting them.

## Commands

Backend: `cd backend`, `uv sync --frozen`, `uv run alembic upgrade head`, `uv run ruff check .`, `uv run ruff format --check .`, `uv run pytest`.

Frontend: `cd frontend`, `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npx playwright install chromium`, `npm run test:e2e` (running backend and frontend required).

Database integration from root: `uv run --project backend python scripts/check_database.py` after starting and migrating an empty development DB. It deliberately asserts empty source storage for Sprint 0; revise for seeded future integration fixtures.

`scripts/github.ps1` is an optional Windows helper that supplies Git Credential Manager's existing GitHub credential to a local ignored CLI without printing it. On other platforms use authenticated `gh` directly. It never grants permissions or stores tokens. Never paste credentials into commands or logs.
