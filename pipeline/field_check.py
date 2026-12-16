"""Field check report from the real SBA 7(a) files (milestone M2).

Reads the files that pipeline/fetch.py downloaded and writes docs/field-check.md:
rows and columns per file, columns that differ between files, each column's type,
blank share, distinct count and range, every value of the code columns, the data
dictionary against the files, the expected field names, and checks that later
rules depend on.

Privacy (R14): values from the borrower name, street, city, ZIP and SBA location
ID columns are never read into the report; for those it shows blank share only.
Other columns list values only when they have few distinct values (code columns).

Run from the repo root: python pipeline/field_check.py --raw data/raw --out docs/field-check.md
"""

from __future__ import annotations

import argparse
import gc
import re
import sys
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path

import pandas as pd

SEVEN_A_FILE = re.compile(r"^FOIA_7a_FY(?P<start>\d{4})_(?P<end>FY\d{4}|Present)_asof_(?P<asof>\d{6})\.csv$", re.I)
DICTIONARY_GLOB = "*dictionary*.xlsx"

# R14: never show a value from these columns. Matched on the name with case and
# non-letters ignored, so "Borr Name" or "BORRNAME" are caught too.
PRIVATE_COLUMNS = {"borrname", "borrstreet", "borrcity", "borrzip", "locationid"}
PRIVATE_HINTS = ("borrname", "borrstreet", "borrcity", "borrzip", "borraddress", "locationid")

CODE_MAX_DISTINCT = 100  # list every value for columns with at most this many
TYPE_SAMPLE = 200_000
TYPE_THRESHOLD = 0.999  # share of non-blank values that must parse to call a type
DATE_FORMATS = ("%m/%d/%Y", "%Y-%m-%d", "%m/%d/%Y %H:%M:%S", "%Y-%m-%d %H:%M:%S", "%m/%d/%y")

# Column names the public guides give for the 7(a) files (the scope listed the
# fields in words). The report marks each one found or missing in the real files.
EXPECTED_COLUMNS = [
    "AsOfDate", "Program", "BorrName", "BorrStreet", "BorrCity", "BorrState", "BorrZip",
    "LocationID", "BankName", "BankFDICNumber", "BankNCUANumber", "BankStreet", "BankCity",
    "BankState", "BankZip", "GrossApproval", "SBAGuaranteedApproval", "ApprovalDate",
    "ApprovalFiscalYear", "FirstDisbursementDate", "ProcessingMethod", "Subprogram",
    "InitialInterestRate", "FixedorVariableInterestInd", "TermInMonths", "NAICSCode",
    "NAICSDescription", "FranchiseCode", "FranchiseName", "ProjectCounty", "ProjectState",
    "SBADistrictOffice", "CongressionalDistrict", "BusinessType", "BusinessAge", "LoanStatus",
    "PaidinFullDate", "ChargeoffDate", "GrossChargeoffAmount", "RevolverStatus",
    "JobsSupported", "CollateralInd", "SoldSecMrktInd",
]
EXPECTED_STATUSES = ["P I F", "PIF", "CHGOFF", "CANCLD", "COMMIT", "EXEMPT"]


def norm(name: str) -> str:
    return re.sub(r"[^a-z0-9]", "", name.lower())


def is_private(column: str) -> bool:
    n = norm(column)
    return n in PRIVATE_COLUMNS or any(h in n for h in PRIVATE_HINTS)


@dataclass
class ColumnProfile:
    name: str
    private: bool
    blank_share: float
    distinct: int | None = None
    kind: str = "text"
    low: str = ""
    high: str = ""
    values: Counter = field(default_factory=Counter)


@dataclass
class FileProfile:
    name: str
    label: str
    encoding: str
    rows: int
    duplicates: int
    columns: list[ColumnProfile]
    checks: list[tuple[str, str]]


def detect_type(nonblank: pd.Series) -> tuple[str, str, str]:
    """Return (kind, min, max) for a column's non-blank values."""
    if nonblank.empty:
        return "empty", "", ""
    sample = nonblank.sample(min(len(nonblank), TYPE_SAMPLE), random_state=0) if len(nonblank) > TYPE_SAMPLE else nonblank
    cleaned = sample.str.replace(",", "", regex=False).str.replace("$", "", regex=False).str.strip()
    numeric = pd.to_numeric(cleaned, errors="coerce")
    if numeric.notna().mean() >= TYPE_THRESHOLD:
        full = pd.to_numeric(
            nonblank.str.replace(",", "", regex=False).str.replace("$", "", regex=False).str.strip(), errors="coerce"
        )
        whole = cleaned.str.fullmatch(r"-?\d+").mean() >= TYPE_THRESHOLD
        kind = "integer" if whole else "decimal"
        # Long digit strings with leading zeros (codes, ZIPs) are codes, not numbers.
        if whole and cleaned.str.match(r"0\d").any():
            kind = "code (digits)"
        if kind == "integer":
            return kind, f"{full.min():.0f}", f"{full.max():.0f}"
        return kind, fmt_num(full.min()), fmt_num(full.max())
    best, best_share = None, 0.0
    for f in DATE_FORMATS:
        share = pd.to_datetime(sample, format=f, errors="coerce").notna().mean()
        if share > best_share:
            best, best_share = f, share
    if best and best_share >= TYPE_THRESHOLD:
        dates = pd.to_datetime(nonblank, format=best, errors="coerce")
        return f"date ({best})", str(dates.min().date()), str(dates.max().date())
    if best and best_share >= 0.5:
        return f"mixed ({best_share:.1%} dates as {best})", "", ""
    if numeric.notna().mean() >= 0.5:
        return f"mixed ({numeric.notna().mean():.1%} numeric)", "", ""
    return "text", "", ""


def fmt_num(x) -> str:
    if pd.isna(x):
        return ""
    return f"{x:,.0f}" if float(x).is_integer() else f"{x:,.4g}"


def read_csv(path: Path) -> tuple[pd.DataFrame, str]:
    for enc in ("utf-8", "cp1252"):
        try:
            df = pd.read_csv(path, dtype=str, keep_default_na=False, na_filter=False, encoding=enc, low_memory=False)
            return df, enc
        except UnicodeDecodeError:
            continue
    df = pd.read_csv(path, dtype=str, keep_default_na=False, na_filter=False, encoding="latin-1", low_memory=False)
    return df, "latin-1"


def find(df: pd.DataFrame, *wanted: str) -> str | None:
    """The file's name for a column, trying each wanted spelling in turn."""
    for w in wanted:
        for c in df.columns:
            if norm(c) == norm(w):
                return c
    return None


def rule_checks(df: pd.DataFrame) -> list[tuple[str, str]]:
    """Facts that rules N6, N7, N10, R3 and R4 depend on."""
    out: list[tuple[str, str]] = []
    status, fy = find(df, "LoanStatus"), find(df, "ApprovalFY", "ApprovalFiscalYear")
    appr, chg = find(df, "ApprovalDate"), find(df, "ChargeoffDate")
    amt, asof = find(df, "GrossChargeoffAmount"), find(df, "AsOfDate")
    if fy:
        years = pd.to_numeric(df[fy], errors="coerce")
        out.append(("Approval fiscal years", f"{years.min():.0f} to {years.max():.0f}" if years.notna().any() else "none"))
    if asof:
        out.append(("AsOfDate values", ", ".join(sorted(set(df[asof].str.strip()) - {""}))[:200]))
    if status and chg:
        co = df[status].str.strip().str.upper() == "CHGOFF"
        blank = co & (df[chg].str.strip() == "")
        out.append(("CHGOFF rows", f"{int(co.sum()):,}"))
        out.append(("CHGOFF rows with no charge-off date (N10)", f"{int(blank.sum()):,}"))
        if appr:
            a = parse_dates(df.loc[co, appr])
            c = parse_dates(df.loc[co, chg])
            before = (c < a).sum()
            out.append(("CHGOFF rows dated before approval (N10)", f"{int(before):,}"))
    if status and amt:
        money = pd.to_numeric(df[amt].str.replace(",", "", regex=False).str.replace("$", "", regex=False), errors="coerce")
        not_co = df[status].str.strip().str.upper() != "CHGOFF"
        out.append(("Rows with a charge-off amount above 0 but status not CHGOFF", f"{int(((money > 0) & not_co).sum()):,}"))
        co_zero = (~not_co) & ~(money > 0)
        out.append(("CHGOFF rows with no or zero charge-off amount", f"{int(co_zero.sum()):,}"))
    disb, term = find(df, "FirstDisbursementDate"), find(df, "TermInMonths")
    if disb and asof:
        d = parse_dates(df[disb])
        a_ = parse_dates(df[asof])
        out.append(("First disbursement date after the as-of date", f"{int((d > a_).sum()):,}"))
    if term:
        t = pd.to_numeric(df[term], errors="coerce")
        out.append(("Term of 0 months", f"{int((t == 0).sum()):,}"))
    if status and fy:
        years = pd.to_numeric(df[fy], errors="coerce")
        st = df[status].str.strip().str.upper()
        open_share = (
            pd.DataFrame({"fy": years, "open": st == "EXEMPT"}).groupby("fy")["open"].mean().sort_index()
        )
        out.append(("EXEMPT (open) share by approval year", "; ".join(f"{int(y)}: {s:.0%}" for y, s in open_share.items())))
    return out


def parse_dates(s: pd.Series) -> pd.Series:
    best = None
    for f in DATE_FORMATS:
        d = pd.to_datetime(s, format=f, errors="coerce")
        if best is None or d.notna().sum() > best.notna().sum():
            best = d
    return best


def profile_file(path: Path) -> FileProfile:
    m = SEVEN_A_FILE.match(path.name)
    label = f"FY{m['start']}–{m['end'].replace('FY', '')}" if m else path.stem
    df, enc = read_csv(path)
    duplicates = int(df.duplicated().sum())
    cols: list[ColumnProfile] = []
    for c in df.columns:
        s = df[c].str.strip()
        blank = s == ""
        private = is_private(c)
        cp = ColumnProfile(c, private, float(blank.mean()) if len(s) else 0.0)
        if not private:
            nonblank = s[~blank]
            cp.distinct = int(nonblank.nunique())
            cp.kind, cp.low, cp.high = detect_type(nonblank)
            if cp.distinct <= CODE_MAX_DISTINCT:
                cp.values = Counter(nonblank.value_counts().to_dict())
                if blank.any():
                    cp.values["(blank)"] = int(blank.sum())
        cols.append(cp)
    checks = rule_checks(df)
    rows = len(df)
    del df
    gc.collect()
    return FileProfile(path.name, label, enc, rows, duplicates, cols, checks)


def dictionary_names(path: Path) -> tuple[list[str], str]:
    """Field names from the dictionary: the first column whose header mentions a field or column name."""
    sheets = pd.read_excel(path, sheet_name=None, dtype=str, header=None)
    found: list[str] = []
    where = []
    for sheet, raw in sheets.items():
        raw = raw.fillna("")
        for r in range(min(len(raw), 10)):
            row = [str(v).strip().lower() for v in raw.iloc[r]]
            hits = [i for i, v in enumerate(row) if re.search(r"(field|column|variable|data element)\s*(name)?", v)]
            if hits:
                col = hits[0]
                names = [str(v).strip() for v in raw.iloc[r + 1 :, col] if str(v).strip()]
                found.extend(names)
                where.append(f"sheet '{sheet}', column {col + 1}")
                break
    return list(dict.fromkeys(found)), "; ".join(where) or "no field-name column found"


def pct(x: float) -> str:
    return "0%" if x == 0 else ("<0.1%" if x < 0.001 else f"{x:.1%}")


def esc(v: str) -> str:
    return str(v).replace("|", "\\|").replace("\n", " ")


def render(files: list[FileProfile], dict_names: list[str], dict_where: str, asof: str) -> str:
    L: list[str] = []
    a = lambda *xs: L.extend(xs)  # noqa: E731
    a(
        "# Field check: SBA 7(a) files",
        "",
        f"Written by `pipeline/field_check.py` from the real files, as of {asof}. Milestone M2 (gate): H approves this report",
        "and any rule change it calls for before M3.",
        "",
        "Privacy (R14): borrower name, street, city, ZIP and SBA location ID show blank share only. Other columns list",
        f"their values only when they have at most {CODE_MAX_DISTINCT} distinct values.",
        "",
        "## 1. Files",
        "",
        "| File | Rows | Columns | Exact duplicate rows (N7) | Encoding |",
        "|---|---:|---:|---:|---|",
    )
    for f in files:
        a(f"| {f.name} | {f.rows:,} | {len(f.columns)} | {f.duplicates:,} | {f.encoding} |")
    a("", f"Total rows: {sum(f.rows for f in files):,}.", "")

    all_cols = list(dict.fromkeys(c.name for f in files for c in f.columns))
    differ = [c for c in all_cols if not all(any(x.name == c for x in f.columns) for f in files)]
    a("## 2. Columns that differ between files", "")
    if differ:
        a("| Column | " + " | ".join(f.label for f in files) + " |", "|---|" + "---|" * len(files))
        for c in differ:
            a(f"| {c} | " + " | ".join("yes" if any(x.name == c for x in f.columns) else "no" for f in files) + " |")
    else:
        a(f"None: all {len(files)} files have the same {len(all_cols)} columns.")
    order = [[x.name for x in f.columns] for f in files]
    if not differ and any(o != order[0] for o in order):
        a("", "The column order differs between files (names match).")
    a("")

    a("## 3. Columns", "")
    for f in files:
        a(f"### {f.label}", "", "| Column | Type | Blank | Distinct | Min | Max |", "|---|---|---:|---:|---|---|")
        for c in f.columns:
            if c.private:
                a(f"| {c.name} | private (R14) | {pct(c.blank_share)} | – | – | – |")
            else:
                a(f"| {c.name} | {c.kind} | {pct(c.blank_share)} | {c.distinct:,} | {esc(c.low)} | {esc(c.high)} |")
        a("")

    a("## 4. Code values", "", f"Every value of each column with at most {CODE_MAX_DISTINCT} distinct values, counted per file.", "")
    for col in all_cols:
        per = [next((x for x in f.columns if x.name == col), None) for f in files]
        present = [p for p in per if p is not None]
        if not present or any(p.private or not p.values for p in present):
            continue
        total = Counter()
        for p in per:
            if p is not None:
                total.update(p.values)
        a(f"### {col}", "", "| Value | " + " | ".join(f.label for f in files) + " | All |", "|---|" + "---:|" * (len(files) + 1))
        for value, n in total.most_common():
            cells = [f"{p.values.get(value, 0):,}" if p is not None else "–" for p in per]
            a(f"| {esc(value)} | " + " | ".join(cells) + f" | {n:,} |")
        a("")

    a("## 5. Data dictionary against the files", "", f"Field names read from: {dict_where}.", "")
    file_norm = {norm(c): c for c in all_cols}
    dict_norm = {norm(d): d for d in dict_names}
    only_files = [c for c in all_cols if norm(c) not in dict_norm]
    only_dict = [d for d in dict_names if norm(d) not in file_norm]
    a(f"- In the files but not in the dictionary ({len(only_files)}): " + (", ".join(only_files) or "none"))
    a(f"- In the dictionary but not in the 7(a) files ({len(only_dict)}): " + (", ".join(only_dict) or "none"))
    a("  (the dictionary also covers the 504 files, so some of these are 504-only fields)", "")

    a("## 6. Expected field names", "", "Names from the public guides that the scope relied on.", "")
    a("| Field | In the files | In the dictionary |", "|---|---|---|")
    for e in EXPECTED_COLUMNS:
        a(f"| {e} | {'yes' if norm(e) in file_norm else '**missing**'} | {'yes' if norm(e) in dict_norm else 'no'} |")
    extra = [c for c in all_cols if norm(c) not in {norm(e) for e in EXPECTED_COLUMNS}]
    a("", f"Columns in the files that the guides did not list: {', '.join(extra) or 'none'}.", "")

    a("## 7. Loan status codes", "")
    status_col = next((c for c in all_cols if norm(c) == "loanstatus"), None)
    if status_col:
        seen = Counter()
        for f in files:
            for c in f.columns:
                if c.name == status_col:
                    seen.update(c.values)
        a("| Code | Expected | Rows |", "|---|---|---:|")
        for code in list(dict.fromkeys(EXPECTED_STATUSES + list(seen))):
            a(f"| {esc(code)} | {'yes' if code in EXPECTED_STATUSES else '**new**'} | {seen.get(code, 0):,} |")
    else:
        a("**No LoanStatus column found.**")
    a("")

    a("## 8. Checks for the rules", "")
    for f in files:
        a(f"### {f.label}", "", "| Check | Result |", "|---|---|")
        for k, v in f.checks:
            a(f"| {k} | {esc(v)} |")
        a("")
    return "\n".join(L).rstrip() + "\n"


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--raw", type=Path, default=Path("data/raw"))
    ap.add_argument("--out", type=Path, default=Path("docs/field-check.md"))
    args = ap.parse_args(argv)

    paths = sorted((p for p in args.raw.glob("*.csv") if SEVEN_A_FILE.match(p.name)), key=lambda p: p.name)
    if not paths:
        print(f"STOP: no 7(a) files in {args.raw}", file=sys.stderr)
        return 1
    asofs = {SEVEN_A_FILE.match(p.name)["asof"] for p in paths}
    asof = asofs.pop() if len(asofs) == 1 else "mixed"
    asof_label = f"20{asof[0:2]}-{asof[2:4]}-{asof[4:6]}" if asof != "mixed" else "mixed dates"

    files = []
    for p in paths:
        print(f"Profiling {p.name}", flush=True)
        files.append(profile_file(p))
        print(f"  {files[-1].rows:,} rows, {len(files[-1].columns)} columns", flush=True)

    dicts = sorted(args.raw.glob(DICTIONARY_GLOB))
    names, where = dictionary_names(dicts[0]) if dicts else ([], "dictionary file not found")

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(render(files, names, where, asof_label), encoding="utf-8")
    print(f"Wrote {args.out}", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
