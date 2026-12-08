# Development workflow

Read Roadmap and AGENTS. Person 1 owns data/profiles/matching; Person 2 owns UI/routing/calculations. Work on scoped feature branches and coordinate shared API/UI edits.

Use CSV/JSON fixtures and source records without a database. Preserve evidence and label synthetic data. Run essential local checks, inspect status/diff, commit a meaningful checkpoint and push. Do not poll/repeatedly run remote CI or create documentation-only PRs. Merge only when required checks pass. Never force push or overwrite another developer's changes.

Local commands are in README. Reuse existing tests; use a focused browser smoke for UI changes. Keep documentation concise. Source acquisition and pilot selection are Sprint 1 tasks, not shared-foundation blockers.
