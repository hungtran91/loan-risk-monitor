"""docs/RULES.md is the rule book every later step follows.

These checks keep it complete: each approved rule appears exactly once as a table row,
and CLAUDE.md points to it.
"""

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RULES = (ROOT / "docs" / "RULES.md").read_text(encoding="utf-8")
EXPECTED = [f"R{i}" for i in range(1, 16)] + [f"N{i}" for i in range(1, 38)]


def rule_rows():
    return re.findall(r"^\| (R\d+|N\d+) \|", RULES, flags=re.MULTILINE)


def test_every_rule_has_one_row():
    rows = rule_rows()
    assert sorted(rows) == sorted(EXPECTED)
    assert len(rows) == len(set(rows))


def test_rules_are_marked_approved():
    assert "Approved by H on 16 December 2026" in RULES


def test_claude_md_points_to_rules():
    claude = (ROOT / "CLAUDE.md").read_text(encoding="utf-8")
    assert "docs/RULES.md" in claude
