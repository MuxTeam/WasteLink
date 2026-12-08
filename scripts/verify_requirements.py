"""CI preservation check without regenerating or resetting requirement evidence."""

import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
expected = {f"FR-{n:03}" for n in range(1, 66)} | {f"NFR-{n:03}" for n in range(1, 21)}
for relative in ["Roadmap.md", "docs/REQUIREMENTS.md", "docs/TRACEABILITY_MATRIX.md"]:
    content = (root / relative).read_text(encoding="utf-8")
    rows = re.findall(r"^\| ((?:NFR|FR)-\d{3}) \|", content, re.MULTILINE)
    assert set(rows) == expected and len(rows) == 85, relative
print("PASS: all 85 IDs preserved in roadmap, register and traceability matrix")
