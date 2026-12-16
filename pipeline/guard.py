"""Raw-file guard (rules R14 and N4).

SBA raw files hold borrower names and addresses. They must never enter the repo:
the download job keeps them on the runner, and only JSON totals are committed.
This check fails CI if a raw-looking file is tracked anyway.

Run from the repo root: python pipeline/guard.py
"""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path, PurePosixPath

# File types that could carry loan-level rows.
BLOCKED_SUFFIXES = {".csv", ".tsv", ".xlsx", ".xls", ".zip", ".gz", ".parquet", ".feather", ".pkl"}

# Made-up test files are allowed, but only small ones.
FIXTURE_DIR = PurePosixPath("pipeline/tests/fixtures")
FIXTURE_MAX_BYTES = 50_000

# No tracked file of any kind may be this large (the real 7(a) files are 100+ MB).
MAX_BYTES = 5_000_000


def problems(files: list[tuple[str, int]]) -> list[str]:
    """Return one message per tracked file that breaks the rules.

    files: (path relative to the repo root, size in bytes) for every tracked file.
    """
    found: list[str] = []
    for raw_path, size in files:
        path = PurePosixPath(raw_path)
        suffix = path.suffix.lower()
        if path.parts[:2] == ("data", "raw"):
            found.append(f"{path}: nothing under data/raw may be committed")
            continue
        if suffix in BLOCKED_SUFFIXES:
            in_fixtures = path.parent == FIXTURE_DIR and suffix == ".csv"
            if not in_fixtures:
                found.append(f"{path}: {suffix} files may only be small made-up test files in {FIXTURE_DIR}")
                continue
            if size > FIXTURE_MAX_BYTES:
                found.append(f"{path}: test file is {size:,} bytes; the limit is {FIXTURE_MAX_BYTES:,}")
                continue
        if size > MAX_BYTES:
            found.append(f"{path}: {size:,} bytes; no tracked file may exceed {MAX_BYTES:,}")
    return found


def tracked_files(root: Path) -> list[tuple[str, int]]:
    out = subprocess.run(
        ["git", "ls-files", "-z"], cwd=root, check=True, capture_output=True
    ).stdout.decode()
    names = [name for name in out.split("\0") if name]
    return [(name, (root / name).stat().st_size) for name in names if (root / name).is_file()]


def main() -> int:
    root = Path(__file__).resolve().parent.parent
    found = problems(tracked_files(root))
    if found:
        print("Raw-file guard failed:")
        for line in found:
            print(f"  {line}")
        return 1
    print("Raw-file guard passed: no raw SBA files are tracked.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
