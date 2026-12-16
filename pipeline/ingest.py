"""Pipeline (milestone M3): SBA 7(a) files -> small JSON totals for the site.

Applies the rules in docs/RULES.md, in this order:

1. Load the three 7(a) files through the column map (pipeline/schema.py). Borrower name,
   street, city, ZIP and SBA location ID are dropped at once (R14). Before they go, each row
   gets a fingerprint of all its columns, kept in memory only, so exact duplicates can be found.
2. Drop exact duplicate rows (N7), rows outside 7(a) (R1), approval years before FY2000 (R2),
   and cancelled or never-disbursed loans, CANCLD and COMMIT (R3). Each drop is counted.
3. Status groups (R4): P I F = repaid, CHGOFF = charged off, EXEMPT = still open.
4. Totals per cohort, the approval fiscal year (N6): loans, dollars approved, charge-offs,
   charge-off rate (R5), loss rate (R6), status mix and open share (R8), still maturing (N11),
   latest cohort (N26), pandemic (N20) and crisis (N21) flags.
5. Vintage curves (R7, N8, N9, N10).
6. States (R11, N16), risk drivers (R12, R13, N12 to N15, N19, N25) and lenders (R10, N17, N18).
   Any rate for a group under 30 loans is left blank (R9). Money is nominal (R15).
7. Write data/*.json, data/meta.json and docs/data-check.md for H's review.

Run from the repo root: python pipeline/ingest.py --raw data/raw --out data --report docs/data-check.md
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import date, datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd

import schema

SEVEN_A_FILE = re.compile(r"^FOIA_7a_FY(?P<start>\d{4})_(?:FY\d{4}|Present)_asof_(?P<asof>\d{6})\.csv$", re.I)
CHUNK_ROWS = 200_000

FIRST_FY = 2000  # R2
MIN_LOANS = 30  # R9
LENDER_MIN_LOANS = 100  # R10
MATURE_YEARS = 5  # N11
PANDEMIC_FYS = [2020, 2021]  # N20
CRISIS_FYS = [2006, 2007, 2008]  # N21
RATE_TYPE_FROM_FY = 2010  # N25

# R3 and R4. Status codes are compared with spaces removed, so "P I F" and "PIF" match.
STATUS_GROUP = {"PIF": "repaid", "CHGOFF": "chargedoff", "EXEMPT": "open"}
STATUS_DROP = {"CANCLD": "cancelled (CANCLD, R3)", "COMMIT": "committed, never disbursed (COMMIT, R3)"}

# N14 (approved by H after M2): Express against standard, from the processing method.
EXPRESS_METHODS = {
    "SBA Express Program",
    "Community Express",
    "Patriot Express Loans",
    "Export Express",
    "SBA Express Bridge Loan",
}

# N13 (approved by H after M2): four groups across all years.
AGE_GROUPS = {
    "New, Less than 1 Year old": "New (under 2 years)",
    "New Business or 2 years or less": "New (under 2 years)",
    "Startup, Loan Funds will Open Business": "New (under 2 years)",
    "Less than 3 years old but at least 2": "Existing (2 years or more)",
    "Less than 4 years old but at least 3": "Existing (2 years or more)",
    "Less than 5 years old but at least 4": "Existing (2 years or more)",
    "Existing, 5 or more years": "Existing (2 years or more)",
    "Existing or more than 2 years old": "Existing (2 years or more)",
    "Change of Ownership": "Change of ownership",
    "Unanswered": "Not recorded",
    "": "Not recorded",
}
AGE_ORDER = ["New (under 2 years)", "Existing (2 years or more)", "Change of ownership", "Not recorded"]

# R11, N16: 50 states and DC on the map; US territories in a table; other codes left out.
MAP_STATES = (
    "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ "
    "NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY"
).split()
TERRITORIES = ["PR", "GU", "VI", "MP", "AS"]

# R12, N15: NAICS 2-digit sectors with the Census joins.
SECTORS = {
    "11": "Agriculture, forestry, fishing and hunting",
    "21": "Mining, quarrying, and oil and gas extraction",
    "22": "Utilities",
    "23": "Construction",
    "31-33": "Manufacturing",
    "42": "Wholesale trade",
    "44-45": "Retail trade",
    "48-49": "Transportation and warehousing",
    "51": "Information",
    "52": "Finance and insurance",
    "53": "Real estate and rental and leasing",
    "54": "Professional, scientific, and technical services",
    "55": "Management of companies and enterprises",
    "56": "Administrative and support and waste management services",
    "61": "Educational services",
    "62": "Health care and social assistance",
    "71": "Arts, entertainment, and recreation",
    "72": "Accommodation and food services",
    "81": "Other services (except public administration)",
    "92": "Public administration",
}
SECTOR_JOIN = {"31": "31-33", "32": "31-33", "33": "31-33", "44": "44-45", "45": "44-45", "48": "48-49", "49": "48-49"}

# R13, N19: the upper edge belongs to the lower band.
SIZE_BANDS = [(50_000, "Up to $50k"), (150_000, "$50k to $150k"), (350_000, "$150k to $350k"), (1_000_000, "$350k to $1M")]
SIZE_TOP = "Over $1M"
# N12, in months.
TERM_BANDS = [(60, "Up to 5 years"), (120, "5 to 10 years"), (240, "10 to 20 years")]
TERM_TOP = "Over 20 years"


# ---------------------------------------------------------------- loading


def seven_a_files(raw: Path) -> list[Path]:
    files = sorted(p for p in raw.iterdir() if SEVEN_A_FILE.match(p.name))
    if len(files) != 3:
        raise schema.SchemaError(f"Expected 3 SBA 7(a) files in {raw}, found {len(files)} (N5)")
    asofs = {SEVEN_A_FILE.match(p.name)["asof"] for p in files}
    if len(asofs) != 1:
        raise schema.SchemaError(f"The 7(a) files have different as-of dates: {sorted(asofs)} (N5)")
    return files


def read_chunks(path: Path):
    """Yield chunks of the file as text, trying utf-8 first, then cp1252."""
    for enc in ("utf-8", "cp1252"):
        try:
            for chunk in pd.read_csv(
                path, dtype=str, keep_default_na=False, na_filter=False, encoding=enc, chunksize=CHUNK_ROWS
            ):
                yield chunk
            return
        except UnicodeDecodeError:
            continue
    raise schema.SchemaError(f"{path.name}: not readable as utf-8 or cp1252")


def load(raw: Path) -> tuple[pd.DataFrame, list[dict]]:
    """All rows of the three files, needed columns only, plus a fingerprint of each whole row."""
    parts: list[pd.DataFrame] = []
    files: list[dict] = []
    for path in seven_a_files(raw):
        rows = 0
        for chunk in read_chunks(path):
            cols = schema.resolve(chunk.columns)
            # Fingerprint of every column, private ones included, taken before they are dropped.
            fingerprint = pd.util.hash_pandas_object(chunk, index=False).to_numpy()
            keep = chunk[[cols[f] for f in schema.FIELDS]].copy()
            keep.columns = list(schema.FIELDS)
            keep["row_fingerprint"] = fingerprint
            keep["source_file"] = path.name
            parts.append(keep)
            rows += len(chunk)
            del chunk
        files.append({"name": path.name, "rows": rows})
    df = pd.concat(parts, ignore_index=True)
    for c in schema.FIELDS:
        df[c] = df[c].str.strip()
    return df, files


# ---------------------------------------------------------------- rules


def months_between(start: pd.Series, end: pd.Series) -> pd.Series:
    """Whole calendar months from start to end (a month counts once its day is reached)."""
    m = (end.dt.year - start.dt.year) * 12 + (end.dt.month - start.dt.month)
    return m - (end.dt.day < start.dt.day).astype(int)


def months_from(d: date, asof: date) -> int:
    return (asof.year - d.year) * 12 + (asof.month - d.month) - (1 if asof.day < d.day else 0)


def parse_dates(s: pd.Series, what: str, required: bool) -> pd.Series:
    out = pd.to_datetime(s.where(s != ""), format="%Y-%m-%d", errors="coerce")
    bad = int(((s != "") & out.isna()).sum())
    if bad:
        raise schema.SchemaError(f"{bad:,} {what} values are not dates in the YYYY-MM-DD form")
    if required and int(out.isna().sum()):
        raise schema.SchemaError(f"{int(out.isna().sum()):,} rows have no {what}")
    return out


def parse_money(s: pd.Series, what: str, blank_is_zero: bool) -> pd.Series:
    out = pd.to_numeric(s.where(s != ""), errors="coerce")
    bad = int(((s != "") & out.isna()).sum())
    if bad:
        raise schema.SchemaError(f"{bad:,} {what} values are not numbers")
    if blank_is_zero:
        return out.fillna(0.0)
    if int(out.isna().sum()):
        raise schema.SchemaError(f"{int(out.isna().sum()):,} rows have no {what}")
    return out


def apply_rules(df: pd.DataFrame) -> tuple[pd.DataFrame, dict]:
    """Drops in rule order, each counted. Returns the kept loans and the drop counts."""
    dropped: dict[str, int] = {}

    dup = df.duplicated("row_fingerprint", keep="first")
    dropped["exact duplicate row (N7)"] = int(dup.sum())
    df = df[~dup]

    is_7a = df["program"].str.upper().str.replace(r"[^0-9A-Z]", "", regex=True) == "7A"
    dropped["not 7(a) (R1)"] = int((~is_7a).sum())
    df = df[is_7a]

    fy = pd.to_numeric(df["fy"], errors="coerce")
    if int(fy.isna().sum()):
        raise schema.SchemaError(f"{int(fy.isna().sum()):,} rows have no readable approval fiscal year")
    df = df.assign(fy=fy.astype(int))
    early = df["fy"] < FIRST_FY
    dropped[f"approved before FY{FIRST_FY} (R2)"] = int(early.sum())
    df = df[~early]

    code = df["status"].str.upper().str.replace(" ", "", regex=False)
    unknown = sorted(set(code) - set(STATUS_GROUP) - set(STATUS_DROP))
    if unknown:
        raise schema.SchemaError(f"Loan status codes the rules do not cover (R4): {unknown}")
    for c, label in STATUS_DROP.items():
        dropped[label] = int((code == c).sum())
    keep = code.isin(list(STATUS_GROUP))
    df = df[keep].assign(group=code[keep].map(STATUS_GROUP))

    df = df.assign(
        approval_date=parse_dates(df["approval_date"], "approval date", required=True),
        chargeoff_date=parse_dates(df["chargeoff_date"], "charge-off date", required=False),
        as_of_date=parse_dates(df["as_of"], "as-of date", required=True),
        gross_approval=parse_money(df["gross_approval"], "gross approval", blank_is_zero=False),
        chargeoff_amount=parse_money(df["chargeoff_amount"], "charge-off amount", blank_is_zero=True),
        term=parse_money(df["term"], "term in months", blank_is_zero=False),
    )
    return df.drop(columns=["row_fingerprint", "status", "as_of", "program"]).reset_index(drop=True), dropped


def size_band(v: pd.Series) -> pd.Series:
    out = pd.Series(SIZE_TOP, index=v.index, dtype=object)
    for edge, label in reversed(SIZE_BANDS):
        out[v <= edge] = label
    return out


def term_band(v: pd.Series) -> pd.Series:
    out = pd.Series(TERM_TOP, index=v.index, dtype=object)
    for edge, label in reversed(TERM_BANDS):
        out[v <= edge] = label
    return out


def sector(naics: pd.Series) -> pd.Series:
    two = naics.str.extract(r"^(\d{2})", expand=False)
    key = two.map(lambda t: SECTOR_JOIN.get(t, t) if isinstance(t, str) else None)
    unknown = sorted(set(key.dropna()) - set(SECTORS))
    if unknown:
        raise schema.SchemaError(f"NAICS sectors the rules do not cover (N15): {unknown}")
    bad = int(((naics != "") & two.isna()).sum())
    if bad:
        raise schema.SchemaError(f"{bad:,} NAICS codes do not start with two digits")
    return key.map(lambda k: f"{k} {SECTORS[k]}" if isinstance(k, str) else "Not recorded")


def business_age(v: pd.Series) -> pd.Series:
    unknown = sorted(set(v) - set(AGE_GROUPS))
    if unknown:
        raise schema.SchemaError(f"Business age answers the rules do not cover (N13): {unknown}")
    return v.map(AGE_GROUPS)


def rate_type(v: pd.Series) -> pd.Series:
    up = v.str.upper()
    unknown = sorted(set(up) - {"F", "V", ""})
    if unknown:
        raise schema.SchemaError(f"Rate type codes the rules do not cover (N25): {unknown}")
    return up.map({"F": "Fixed", "V": "Variable", "": "Not recorded"})


def lender_key(df: pd.DataFrame) -> pd.Series:
    """N17: FDIC number, else NCUA number, else a cleaned lender name."""
    clean = df["bank_name"].str.upper().str.replace(r"[^0-9A-Z]+", " ", regex=True).str.strip()
    key = "name:" + clean
    key = key.where(df["ncua"] == "", "ncua:" + df["ncua"])
    key = key.where(df["fdic"] == "", "fdic:" + df["fdic"])
    return key


def add_groups(df: pd.DataFrame, asof: date) -> pd.DataFrame:
    mature_fys = {fy for fy in df["fy"].unique() if months_from(date(int(fy), 9, 30), asof) >= MATURE_YEARS * 12}
    return df.assign(
        mature=df["fy"].isin(mature_fys),
        size_band=size_band(df["gross_approval"]),
        term_band=term_band(df["term"]),
        sector=sector(df["naics"]),
        age_group=business_age(df["business_age"]),
        express=np.where(df["processing_method"].isin(EXPRESS_METHODS), "Express", "Standard"),
        rate_type=rate_type(df["rate_type"]),
        lender=lender_key(df),
    )


# ---------------------------------------------------------------- totals


def r6(x: float) -> float:
    return round(float(x), 6)


def money(x: float) -> float:
    return round(float(x), 2)


def stats(g: pd.DataFrame) -> dict:
    loans = int(len(g))
    approved = float(g["gross_approval"].sum())
    chargeoffs = int((g["group"] == "chargedoff").sum())
    lost = float(g["chargeoff_amount"].sum())
    big_enough = loans >= MIN_LOANS
    return {
        "loans": loans,
        "approved": money(approved),
        "chargeoffs": chargeoffs,
        "chargeoff_dollars": money(lost),
        "chargeoff_rate": r6(chargeoffs / loans) if big_enough else None,
        "loss_rate": r6(lost / approved) if big_enough and approved > 0 else None,
    }


def cohorts(df: pd.DataFrame, asof: date) -> list[dict]:
    latest = int(df["fy"].max())
    out = []
    for fy, g in df.groupby("fy", sort=True):
        fy = int(fy)
        s = stats(g)
        repaid = int((g["group"] == "repaid").sum())
        open_ = int((g["group"] == "open").sum())
        fy_end = date(fy, 9, 30)
        s.update(
            fy=fy,
            repaid=repaid,
            open=open_,
            open_share=r6(open_ / s["loans"]),
            maturing=months_from(fy_end, asof) < MATURE_YEARS * 12,  # N11, R8
            latest=fy == latest,  # N26
            partial_year=asof < fy_end,  # N26: data stops before the fiscal year ends
            pandemic=fy in PANDEMIC_FYS,  # N20
            crisis=fy in CRISIS_FYS,  # N21
        )
        out.append({k: s[k] for k in ["fy"] + [k for k in s if k != "fy"]})
    return out


def vintage(df: pd.DataFrame, asof: date) -> tuple[list[dict], dict]:
    """R7, N8, N9, N10: cumulative charge-off rate by quarters since approval."""
    co = df[df["group"] == "chargedoff"]
    dated = co[co["chargeoff_date"].notna()]
    months = months_between(dated["approval_date"], dated["chargeoff_date"]).astype(int)
    before = months < 0
    usable = dated[~before].assign(quarter=(months[~before] // 3 + 1).astype(int))
    n10 = {"no_chargeoff_date": int(len(co) - len(dated)), "dated_before_approval": int(before.sum())}

    loans = df.groupby("fy").size()
    out = []
    for fy, n in loans.items():
        fy = int(fy)
        last_q = months_from(date(fy, 9, 30), asof) // 3  # N9: every loan on the books this long
        q = usable.loc[usable["fy"] == fy, "quarter"].to_numpy()
        points: list[float] = []
        if last_q > 0 and n >= MIN_LOANS:
            counts = np.bincount(q[q <= last_q], minlength=last_q + 1)
            points = [r6(c / n) for c in np.cumsum(counts)[1:]]
        out.append({"fy": fy, "loans": int(n), "quarters_complete": max(last_q, 0), "points": points})
    return out, n10


def dimension(df: pd.DataFrame, col: str, order: list[str] | None = None) -> list[dict]:
    rows = []
    for key, g in df.groupby(col, sort=True):
        s = stats(g)
        m = stats(g[g["mature"]])
        rows.append({"group": str(key), **s, "mature": m})
    if order:
        rank = {k: i for i, k in enumerate(order)}
        rows.sort(key=lambda r: rank.get(r["group"], len(rank)))
    return rows


def states(df: pd.DataFrame) -> dict:
    st = df["state"].str.upper()
    on_map = df[st.isin(MAP_STATES)]
    terr = df[st.isin(TERRITORIES)]
    left = st[~st.isin(MAP_STATES + TERRITORIES)].replace("", "(blank)").value_counts()
    return {
        "states": dimension(on_map.assign(state=st), "state"),
        "territories": dimension(terr.assign(state=st), "state"),
        "left_out": {str(k): int(v) for k, v in left.items()},
    }


def drivers(df: pd.DataFrame) -> dict:
    sizes = [label for _, label in SIZE_BANDS] + [SIZE_TOP]
    terms = [label for _, label in TERM_BANDS] + [TERM_TOP]
    recent = df[df["fy"] >= RATE_TYPE_FROM_FY]
    return {
        "sector": dimension(df, "sector"),
        "size": dimension(df, "size_band", sizes),
        "term": dimension(df, "term_band", terms),
        "business_age": dimension(df, "age_group", AGE_ORDER),
        "express": dimension(df, "express", ["Express", "Standard"]),
        "rate_type": dimension(recent, "rate_type", ["Fixed", "Variable", "Not recorded"]),
        "rate_type_from_fy": RATE_TYPE_FROM_FY,
    }


def lenders(df: pd.DataFrame, national: dict[int, float]) -> dict:
    """R10, N17, N18. Columns are stored once to keep the file small (N23)."""
    latest = df.sort_values("approval_date").groupby("lender")[["bank_name", "bank_state"]].last()
    latest_name = latest["bank_name"]
    by = df.groupby("lender")
    size = by.size()
    big = size[size >= LENDER_MIN_LOANS].index
    sub = df[df["lender"].isin(big)]
    mix = sub.groupby(["lender", "fy"]).size().rename("n").reset_index()
    mix["expected"] = mix["n"] * mix["fy"].map(national)
    expected = mix.groupby("lender")["expected"].sum() / mix.groupby("lender")["n"].sum()
    clean = latest_name[big].str.upper().str.replace(r"[^0-9A-Z]+", " ", regex=True).str.strip()
    repeated = set(clean[clean.duplicated(keep=False)].index)  # N31
    rows = []
    for key, g in sub.groupby("lender"):
        s = stats(g)
        rows.append(
            [
                latest_name[key],
                latest.at[key, "bank_state"].upper() if key in repeated else "",
                key.split(":", 1)[0],
                s["loans"],
                s["chargeoffs"],
                s["chargeoff_rate"],
                r6(expected[key]),
                r6(s["chargeoff_rate"] - expected[key]),
                s["loss_rate"],
            ]
        )
    rows.sort(key=lambda r: (-r[3], r[0]))
    return {
        "min_loans": LENDER_MIN_LOANS,
        "columns": ["name", "state_if_name_repeats", "id_type", "loans", "chargeoffs", "chargeoff_rate", "expected_rate", "gap", "loss_rate"],
        "rows": rows,
        "keys_by_type": {t: int(n) for t, n in size.index.str.split(":", n=1).str[0].value_counts().items()},
        "loans_in_table": int(len(sub)),
        "names_shared": int(len({clean[k] for k in repeated})),
    }


# ---------------------------------------------------------------- report


def pct(x: float | None, digits: int = 1) -> str:
    return "–" if x is None else f"{x * 100:.{digits}f}%"


def usd(x: float) -> str:
    return f"${x / 1e9:,.2f}bn" if x >= 1e9 else f"${x / 1e6:,.1f}m"


def report(meta: dict, overview: dict, vint: list[dict], st: dict, drv: dict, lend: dict) -> str:
    L = ["# Data check (M3)", ""]
    L.append(f"SBA 7(a) files as of {meta['asof_date']}. Written by pipeline/ingest.py; the checks at the end by pipeline/validate.py.")
    L.append("All counts are disbursed 7(a) loans after the rules in docs/RULES.md. Money is nominal (R15).")
    L += ["", "## 1. Rows", "", "| Step | Rows |", "|---|---:|"]
    L.append(f"| Rows in the 3 files | {meta['rows_in']:,} |")
    for reason, n in meta["dropped"].items():
        L.append(f"| Dropped: {reason} | {n:,} |")
    L.append(f"| Kept: disbursed 7(a) loans, FY{FIRST_FY} on | {meta['rows_kept']:,} |")
    n10 = meta["n10"]
    L += [
        "",
        f"Charge-offs with no date: {n10['no_chargeoff_date']:,}; dated before approval: {n10['dated_before_approval']:,}. "
        "Both count in the headline rates and are left out of the curves (N10). "
        f"Charge-offs dated after the as-of date: {meta['chargeoff_after_asof']:,}.",
    ]
    t = overview["total"]
    m = overview["total_mature"]
    L += ["", "## 2. Headline", "", "| Loans | Count | Approved | Charge-offs | Charge-off rate | Loss rate |", "|---|---:|---:|---:|---:|---:|"]
    L.append(f"| All cohorts | {t['loans']:,} | {usd(t['approved'])} | {t['chargeoffs']:,} | {pct(t['chargeoff_rate'], 2)} | {pct(t['loss_rate'], 2)} |")
    L.append(f"| Mature cohorts only (N11) | {m['loans']:,} | {usd(m['approved'])} | {m['chargeoffs']:,} | {pct(m['chargeoff_rate'], 2)} | {pct(m['loss_rate'], 2)} |")
    L += [
        "",
        "## 3. Cohorts (approval fiscal year, N6)",
        "",
        "| FY | Loans | Approved | Charge-offs | Charge-off rate | Loss rate | Open share | Flags |",
        "|---|---:|---:|---:|---:|---:|---:|---|",
    ]
    for c in overview["cohorts"]:
        flags = [f for f, on in [("still maturing", c["maturing"]), ("latest", c["latest"]), ("partial year", c["partial_year"]), ("pandemic", c["pandemic"]), ("crisis", c["crisis"])] if on]
        L.append(
            f"| {c['fy']} | {c['loans']:,} | {usd(c['approved'])} | {c['chargeoffs']:,} | {pct(c['chargeoff_rate'], 2)} | "
            f"{pct(c['loss_rate'], 2)} | {pct(c['open_share'])} | {', '.join(flags)} |"
        )
    L += ["", "## 4. Vintage curves (charge-off rate after 4, 12, 20 and 40 quarters, N9)", "", "| FY | 1 year | 3 years | 5 years | 10 years | Last point |", "|---|---:|---:|---:|---:|---|"]
    for v in vint:
        p = v["points"]

        def at(q: int) -> str:
            return pct(p[q - 1], 2) if len(p) >= q else "–"

        last = f"{pct(p[-1], 2)} at {len(p)} quarters" if p else "–"
        L.append(f"| {v['fy']} | {at(4)} | {at(12)} | {at(20)} | {at(40)} | {last} |")

    def table(title: str, rows: list[dict], note: str = "") -> None:
        L.extend(["", f"### {title}", ""])
        if note:
            L.extend([note, ""])
        L.extend(["| Group | Loans | Charge-off rate | Loss rate | Mature: loans | Mature: charge-off rate |", "|---|---:|---:|---:|---:|---:|"])
        for r in rows:
            L.append(
                f"| {r['group']} | {r['loans']:,} | {pct(r['chargeoff_rate'], 2)} | {pct(r['loss_rate'], 2)} | "
                f"{r['mature']['loans']:,} | {pct(r['mature']['chargeoff_rate'], 2)} |"
            )

    L += ["", "## 5. Risk drivers (all cohorts, and mature cohorts only)"]
    table("Express against standard (N14)", drv["express"])
    table("Loan size (R13, N19)", drv["size"])
    table("Term (N12)", drv["term"])
    table("Business age (N13)", drv["business_age"])
    table(f"Fixed or variable rate, FY{drv['rate_type_from_fy']} on (N25)", drv["rate_type"])
    table("Industry sector (R12, N15)", sorted(drv["sector"], key=lambda r: -r["loans"]))

    L += ["", "## 6. States (R11, N16)"]
    ranked = [s for s in st["states"] if s["mature"]["chargeoff_rate"] is not None]
    ranked.sort(key=lambda s: -s["mature"]["chargeoff_rate"])
    table("Five highest mature charge-off rates", ranked[:5])
    table("Five lowest mature charge-off rates", ranked[-5:])
    table("Territories", st["territories"])
    left = ", ".join(f"{k} {v:,}" for k, v in st["left_out"].items()) or "none"
    L += ["", f"Left out of the map and the territory table (N16): {left}."]

    L += ["", "## 7. Lenders (R10, N17, N18)", ""]
    kinds = ", ".join(f"{k} {v:,}" for k, v in lend["keys_by_type"].items())
    L.append(
        f"{len(lend['rows']):,} lenders have at least {lend['min_loans']} loans and hold {lend['loans_in_table']:,} loans. "
        f"Lender identities found, by type: {kinds}."
    )
    L.append(f"{lend['names_shared']} names belong to more than one lender; those show the lender's home state (N31).")
    L += ["", "Ten largest by loans:", "", "| Lender | ID type | Loans | Charge-off rate | Expected | Gap |", "|---|---|---:|---:|---:|---:|"]
    for r in lend["rows"][:10]:
        name = f"{r[0]} ({r[1]})" if r[1] else r[0]
        L.append(f"| {name} | {r[2]} | {r[3]:,} | {pct(r[5], 2)} | {pct(r[6], 2)} | {pct(r[7], 2)} |")
    return "\n".join(L) + "\n"


# ---------------------------------------------------------------- main


def write_json(path: Path, obj) -> int:
    text = json.dumps(obj, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
    path.write_text(text + "\n", encoding="utf-8")
    return len(text.encode("utf-8")) + 1


def run(raw: Path, out: Path, report_path: Path) -> dict:
    df, files = load(raw)
    rows_in = len(df)
    df, dropped = apply_rules(df)
    asofs = df["as_of_date"].dropna().unique()
    if len(asofs) != 1:
        raise schema.SchemaError(f"The rows carry {len(asofs)} different as-of dates")
    asof = pd.Timestamp(asofs[0]).date()
    df = add_groups(df, asof)

    cohort_rows = cohorts(df, asof)
    national = {c["fy"]: c["chargeoffs"] / c["loans"] for c in cohort_rows}
    vint, n10 = vintage(df, asof)
    overview = {"total": stats(df), "total_mature": stats(df[df["mature"]]), "cohorts": cohort_rows}
    st = states(df)
    drv = drivers(df)
    lend = lenders(df, national)

    meta = {
        "asof": asof.strftime("%y%m%d"),
        "asof_date": asof.isoformat(),
        "generated_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "files": files,
        "rows_in": rows_in,
        "dropped": dropped,
        "rows_kept": int(len(df)),
        "n10": n10,
        "chargeoff_after_asof": int((df["chargeoff_date"] > pd.Timestamp(asof)).sum()),
        "first_fy": FIRST_FY,
        "latest_fy": int(df["fy"].max()),
        "min_loans": MIN_LOANS,
        "mature_years": MATURE_YEARS,
        "pandemic_fys": PANDEMIC_FYS,
        "crisis_fys": CRISIS_FYS,
        "rules": "docs/RULES.md: R1 to R15, N1 to N32",
    }

    out.mkdir(parents=True, exist_ok=True)
    sizes = {}
    for name, obj in [
        ("overview.json", overview),
        ("vintage.json", {"quarter_months": 3, "cohorts": vint}),
        ("states.json", st),
        ("drivers.json", drv),
        ("lenders.json", lend),
    ]:
        sizes[name] = write_json(out / name, obj)
    meta["file_bytes"] = sizes
    write_json(out / "meta.json", meta)

    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(report(meta, overview, vint, st, drv, lend), encoding="utf-8")
    return meta


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--raw", type=Path, default=Path("data/raw"))
    ap.add_argument("--out", type=Path, default=Path("data"))
    ap.add_argument("--report", type=Path, default=Path("docs/data-check.md"))
    args = ap.parse_args(argv)
    try:
        meta = run(args.raw, args.out, args.report)
    except schema.SchemaError as e:
        print(f"Pipeline stopped: {e}", file=sys.stderr)
        return 1
    print(f"Pipeline done: {meta['rows_in']:,} rows in, {meta['rows_kept']:,} loans kept, as of {meta['asof_date']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
