"""Generate requirement ledger from Roadmap without altering the source of truth."""

import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
roadmap = (root / "Roadmap.md").read_text(encoding="utf-8")
rows = []
for line in roadmap.splitlines():
    if re.match(r"\| (FR|NFR)-\d{3} \|", line):
        cells = [c.strip() for c in line.strip("|").split("|")]
        if cells[0].startswith("FR"):
            ident, description, priority, owner = cells
            n = int(ident[-3:])
            sprint = 1 if n <= 20 else 2 if n <= 48 else 3 if n <= 56 else 6
            if priority == "P2":
                sprint = 9
            elif priority == "P1":
                sprint = 5 if n <= 18 else 7 if n <= 48 else 6
        else:
            ident, category, description, owner = cells
            priority = "P0" if ident not in {"NFR-006", "NFR-008", "NFR-019"} else "P1"
            sprint = 6 if priority == "P1" else 4
        rows.append(
            (ident, description, priority, owner.replace("Kişi", "Person"), sprint)
        )
assert len(rows) == 85
assert len({r[0] for r in rows}) == 85
header = (
    "# Requirements register\n\nThe original Turkish requirement wording, priorities and owners "
    "are preserved from [Roadmap.md](../Roadmap.md). Target sprints below are planning "
    "allocations, not changes to the roadmap. NFR priorities are Sprint 0 planning priorities "
    "because the source does not assign them. Product requirements remain unfinished when only "
    "their foundation exists.\n\n"
)
(root / "docs/REQUIREMENTS.md").write_text(
    header
    + "| ID | Requirement | Priority | Owner | Target sprint |\n|---|---|---|---|---|\n"
    + "".join(f"| {i} | {d} | {p} | {o} | {s} |\n" for i, d, p, o, s in rows),
    encoding="utf-8",
)
partial = {
    "FR-009",
    "FR-019",
    "FR-049",
    "FR-050",
    "FR-051",
    "FR-052",
    "FR-053",
    "FR-056",
    "NFR-003",
    "NFR-005",
    "NFR-009",
    "NFR-011",
    "NFR-012",
    "NFR-014",
    "NFR-015",
    "NFR-016",
    "NFR-017",
    "NFR-020",
}
matrix = (
    "# Traceability matrix\n\nStatuses: NOT_STARTED, IN_PROGRESS, IMPLEMENTED_UNVERIFIED, "
    "VERIFIED, BLOCKED. No complete product requirement is asserted VERIFIED by foundation tests. "
    "See [Sprint 0 evidence](SPRINT_0_COMPLETION_REPORT.md). All source IDs and owners remain "
    "intact.\n\n| ID | Owner | Priority | Target sprint | Status | Evidence / remaining acceptance "
    "|\n|---|---|---|---|---|---|\n"
)
for ident, _, priority, owner, sprint in rows:
    status = "IN_PROGRESS" if ident in partial else "NOT_STARTED"
    evidence = (
        "Foundation only; see completion report. Full requirement acceptance remains in "
        "target sprint."
        if ident in partial
        else "No implementation or verification yet."
    )
    matrix += f"| {ident} | {owner} | {priority} | {sprint} | {status} | {evidence} |\n"
(root / "docs/TRACEABILITY_MATRIX.md").write_text(matrix, encoding="utf-8")
print("85 unique requirements preserved: 65 FR + 20 NFR")
