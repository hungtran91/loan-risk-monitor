"""Checks on the pipeline's output (milestone M3). Any failed check stops the job.

1. Rows reconcile: rows in the files = loans kept + every counted drop.
2. Rates sit between 0 and 1; curves never fall, and each curve ends at or below its
   cohort's headline charge-off rate.
3. Every risk driver splits all kept loans (the rate split covers FY2010 on, N25);
   states + territories + left out = all kept loans (N16).
4. Any rate for a group under 30 loans is blank (R9).
5. N22: an independent recount, with Python's csv module and exact decimals, of loans,
   charge-offs and dollars for three cohorts: FY2005, FY2015 and the latest.
6. Privacy (R14, N4): no output holds a borrower column, and no output text equals any
   borrower name in the files. Names are held in memory only and never printed.
7. N23: each JSON file is under 250 KB.

The result is appended to docs/data-check.md.
Run from the repo root: python pipeline/validate.py --raw data/raw --out data --report docs/data-check.md
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import re
import sys
from decimal import Decimal
from pathlib import Path

import ingest
import schema

MAX_BYTES = 250 * 1024  # N23
RECOUNT_FYS = (2005, 2015)  # N22, plus the latest cohort


class CheckFailed(RuntimeError):
    pass


def load_outputs(out: Path) -> dict:
    return {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted(out.glob("*.json"))}


def strings(obj):
    if isinstance(obj, str):
        yield obj
    elif isinstance(obj, dict):
        for k, v in obj.items():
            yield str(k)
            yield from strings(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from strings(v)


def rates(obj, path=""):
    if isinstance(obj, dict):
        for k, v in obj.items():
            p = f"{path}.{k}"
            if k in ("chargeoff_rate", "loss_rate", "open_share", "expected_rate") and v is not None:
                yield p, v
            yield from rates(v, p)
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            yield from rates(v, f"{path}[{i}]")


NUMBERISH = re.compile(r"^[\d.,:%$+\-– ]*$")


def code_labels(o: dict) -> set[str]:
    """Texts the pipeline writes itself, never taken from a borrower field."""
    labels = set(ingest.MAP_STATES) | set(ingest.TERRITORIES) | set(ingest.AGE_ORDER)
    labels |= {label for _, label in ingest.SIZE_BANDS} | {ingest.SIZE_TOP}
    labels |= {label for _, label in ingest.TERM_BANDS} | {ingest.TERM_TOP}
    labels |= {f"{k} {v}" for k, v in ingest.SECTORS.items()}
    labels |= {"Express", "Standard", "Fixed", "Variable", "Not recorded", "(blank)", "fdic", "ncua", "name"}
    labels |= set(ingest.STATUS_DROP.values()) | set(ingest.STATUS_GROUP.values())
    for name in o:
        for t in strings(o[name]):
            if NUMBERISH.match(t) or re.fullmatch(r"[A-Z]{2}", t):
                labels.add(t)
    labels |= _keys(o)
    return labels


def _keys(obj) -> set[str]:
    if isinstance(obj, dict):
        return set(map(str, obj)) | set().union(*(_keys(v) for v in obj.values()))
    if isinstance(obj, list):
        return set().union(*(_keys(v) for v in obj)) if obj else set()
    return set()


def open_text(path: Path):
    raw = path.read_bytes()
    for enc in ("utf-8", "cp1252"):
        try:
            return io.StringIO(raw.decode(enc), newline="")
        except UnicodeDecodeError:
            continue
    raise CheckFailed(f"{path.name}: not readable as utf-8 or cp1252")


def recount(raw: Path, fys: set[int]) -> tuple[dict[int, dict], set[str]]:
    """N22 recount without pandas, and the set of borrower names (memory only)."""
    counts = {fy: {"loans": 0, "chargeoffs": 0, "approved": Decimal(0), "chargeoff_dollars": Decimal(0)} for fy in fys}
    names: set[str] = set()
    seen: set[int] = set()
    for path in ingest.seven_a_files(raw):
        with open_text(path) as fh:
            reader = csv.reader(fh)
            header = next(reader)
            cols = schema.resolve(header)
            i = {f: header.index(c) for f, c in cols.items()}
            name_col = schema.borrower_name_column(header)
            n = header.index(name_col) if name_col else None
            for row in reader:
                if n is not None and row[n].strip():
                    names.add(row[n].strip())
                h = hash(tuple(row))
                if h in seen:
                    continue
                seen.add(h)
                if re.sub(r"[^0-9A-Z]", "", row[i["program"]].upper()) != "7A":
                    continue
                try:
                    fy = int(row[i["fy"]].strip())
                except ValueError:
                    continue
                if fy not in counts:
                    continue
                status = row[i["status"]].strip().upper().replace(" ", "")
                if status not in ingest.STATUS_GROUP:
                    continue
                c = counts[fy]
                c["loans"] += 1
                c["approved"] += Decimal(row[i["gross_approval"]].strip())
                amount = row[i["chargeoff_amount"]].strip()
                c["chargeoff_dollars"] += Decimal(amount) if amount else Decimal(0)
                if status == "CHGOFF":
                    c["chargeoffs"] += 1
    return counts, names


def check(raw: Path | None, out: Path) -> list[tuple[str, bool, str]]:
    res: list[tuple[str, bool, str]] = []

    def ok(name: str, cond: bool, detail: str = "") -> None:
        res.append((name, bool(cond), detail))

    o = load_outputs(out)
    meta, ov, vint, st, drv, lend = o["meta"], o["overview"], o["vintage"], o["states"], o["drivers"], o["lenders"]
    kept = meta["rows_kept"]

    # 1. Rows reconcile.
    dropped = sum(meta["dropped"].values())
    ok("Rows reconcile: rows in = kept + dropped", meta["rows_in"] == kept + dropped, f"{meta['rows_in']:,} = {kept:,} + {dropped:,}")
    file_rows = sum(f["rows"] for f in meta["files"])
    ok("Rows read match the three files", file_rows == meta["rows_in"], f"{file_rows:,}")
    cohort_loans = sum(c["loans"] for c in ov["cohorts"])
    ok("Cohorts add up to all kept loans", cohort_loans == kept == ov["total"]["loans"], f"{cohort_loans:,}")
    ok(
        "Charge-offs add up across cohorts",
        sum(c["chargeoffs"] for c in ov["cohorts"]) == ov["total"]["chargeoffs"],
        f"{ov['total']['chargeoffs']:,}",
    )
    ok(
        "Status mix adds up in every cohort",
        all(c["repaid"] + c["open"] + c["chargeoffs"] == c["loans"] for c in ov["cohorts"]),
    )

    # 2. Rates and curves.
    bad = [(p, v) for name in ("overview", "states", "drivers") for p, v in rates(o[name], name) if not 0 <= v <= 1]
    ok("All rates are between 0% and 100%", not bad, f"{len(bad)} outside" if bad else "")
    headline = {c["fy"]: c["chargeoff_rate"] for c in ov["cohorts"]}
    falling = [v["fy"] for v in vint["cohorts"] if any(b < a for a, b in zip(v["points"], v["points"][1:]))]
    ok("Curves never fall", not falling, f"falls in {falling}" if falling else "")
    above = [v["fy"] for v in vint["cohorts"] if v["points"] and v["points"][-1] > headline[v["fy"]] + 1e-9]
    ok("Each curve ends at or below its cohort's charge-off rate", not above, f"above in {above}" if above else "")

    # 3. Splits add up.
    recent = sum(c["loans"] for c in ov["cohorts"] if c["fy"] >= drv["rate_type_from_fy"])
    for key in ("sector", "size", "term", "business_age", "express", "rate_type"):
        total = sum(r["loans"] for r in drv[key])
        want = recent if key == "rate_type" else kept
        ok(f"Driver '{key}' splits all its loans", total == want, f"{total:,} of {want:,}")
    placed = sum(s["loans"] for s in st["states"]) + sum(s["loans"] for s in st["territories"]) + sum(st["left_out"].values())
    ok("States + territories + left out = all kept loans", placed == kept, f"{placed:,}")

    # 4. R9.
    small = []
    for name in ("states", "drivers"):
        for rows in (o[name].values() if isinstance(o[name], dict) else []):
            if not isinstance(rows, list):
                continue
            for r in rows:
                for s in (r, r.get("mature", {})):
                    if s and s.get("loans", 0) < ingest.MIN_LOANS and s.get("chargeoff_rate") is not None:
                        small.append(r["group"])
    ok("Groups under 30 loans show no rate (R9)", not small, ", ".join(small[:5]))
    ok("Lender table holds only lenders with 100+ loans (R10)", all(r[lend["columns"].index("loans")] >= ingest.LENDER_MIN_LOANS for r in lend["rows"]))

    # 7. N23.
    big = {p.name: p.stat().st_size for p in out.glob("*.json") if p.stat().st_size >= MAX_BYTES}
    ok("Every data file is under 250 KB (N23)", not big, ", ".join(f"{k} {v:,} bytes" for k, v in big.items()))

    # 6a. No borrower column names in any output.
    keys = {k for name in o for k in strings(o[name])}
    leaked_cols = [k for k in keys if schema.is_private(k)]
    ok("No borrower column in any output", not leaked_cols)

    if raw is not None:
        # 5. N22 recount.
        fys = set(RECOUNT_FYS) | {meta["latest_fy"]}
        counts, names = recount(raw, fys)
        cohort = {c["fy"]: c for c in ov["cohorts"]}
        for fy in sorted(fys):
            c, r = cohort.get(fy), counts[fy]
            same = (
                c is not None
                and c["loans"] == r["loans"]
                and c["chargeoffs"] == r["chargeoffs"]
                and Decimal(str(c["approved"])) == r["approved"].quantize(Decimal("0.01"))
                and Decimal(str(c["chargeoff_dollars"])) == r["chargeoff_dollars"].quantize(Decimal("0.01"))
            )
            ok(
                f"Recount FY{fy} matches (N22)",
                same,
                f"{r['loans']:,} loans, {r['chargeoffs']:,} charge-offs, ${r['approved']:,.2f} approved, ${r['chargeoff_dollars']:,.2f} charged off",
            )
        # 6b. No output text equals a borrower name. Labels the code writes itself (state codes,
        # group names, field names) and numbers are not borrower data, so they are set aside;
        # every other text in the data files, such as lender names, is compared with every
        # borrower name. The report is built from the same values. Names are never printed.
        labels = code_labels(o)
        texts = {name: {t.strip() for t in strings(o[name])} for name in o}
        hits = {name: len((t - labels) & names) for name, t in texts.items() if (t - labels) & names}
        label_hits = len(set().union(*texts.values()) & labels & names)
        checked = len(set().union(*texts.values()) - labels)
        ok(
            "No output text equals a borrower name",
            not hits,
            ("matches in " + ", ".join(f"{k} ({v})" for k, v in hits.items()) + "; values not shown")
            if hits
            else f"{checked:,} texts checked against {len(names):,} names"
            + (f"; {label_hits} of the code's own labels (such as a state code) are also used as a borrower name" if label_hits else ""),
        )
    return res


def section(res: list[tuple[str, bool, str]]) -> str:
    lines = ["", "## 8. Checks (pipeline/validate.py)", "", "| Check | Result | Detail |", "|---|---|---|"]
    for name, passed, detail in res:
        lines.append(f"| {name} | {'pass' if passed else 'FAIL'} | {detail} |")
    passed = sum(1 for _, p, _ in res if p)
    lines += ["", f"{passed} of {len(res)} checks passed."]
    return "\n".join(lines) + "\n"


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--raw", type=Path, default=Path("data/raw"))
    ap.add_argument("--out", type=Path, default=Path("data"))
    ap.add_argument("--report", type=Path, default=Path("docs/data-check.md"))
    ap.add_argument("--no-raw", action="store_true", help="skip the recount and the name scan")
    args = ap.parse_args(argv)
    res = check(None if args.no_raw else args.raw, args.out)
    with args.report.open("a", encoding="utf-8") as fh:
        fh.write(section(res))
    failed = [n for n, p, _ in res if not p]
    for name, passed, detail in res:
        print(f"{'pass' if passed else 'FAIL'}: {name} {detail}")
    if failed:
        print(f"{len(failed)} check(s) failed", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
