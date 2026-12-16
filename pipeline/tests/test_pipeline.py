"""Tests for pipeline/ingest.py and pipeline/validate.py on small made-up files.

No real SBA data. Borrower names are invented and must never reach any output.
"""

from __future__ import annotations

import json
from pathlib import Path

import pandas as pd
import pytest

import ingest
import schema
import validate

FAKE_NAMES = ["Zebulon Quarkwright LLC", "Ottoline Fenwhistle Bakery", "Peregrine Muddlecombe Inc"]
ASOF = "2026-09-30"


def loan(i: int, fy: int, status: str, **over) -> dict:
    row = {
        "AsOfDate": ASOF,
        "Program": "7A",
        "LocationID": str(700000 + i),
        "BorrName": FAKE_NAMES[i % 3],
        "BorrStreet": f"{i} Imaginary Lane",
        "BorrCity": "Faketown",
        "BorrState": ["CA", "TX", "NY", "PR", "AE"][i % 5],
        "BorrZip": str(90000 + i),
        "BankName": ["Acme Bank, N.A.", "Credit Union of Nowhere", "Lenderly Capital"][i % 3],
        "BankState": "TX",
        "BankFDICNumber": ["1234", "", ""][i % 3],
        "BankNCUANumber": ["", "5678", ""][i % 3],
        "GrossApproval": str([40000, 150000, 900000, 2000000][i % 4]),
        "ApprovalDate": f"{fy - 1}-11-15",
        "ApprovalFY": str(fy),
        "ProcessingMethod": ["SBA Express Program", "Preferred Lenders Program", "Community Express"][i % 3],
        "FixedorVariableInterestInd": ["V", "F", ""][i % 3],
        "TermInMonths": str([60, 120, 240, 300][i % 4]),
        "NaicsCode": ["722511", "445110", "", "311811"][i % 4],
        "BusinessAge": ["Existing, 5 or more years", "Startup, Loan Funds will Open Business", "Unanswered", "Change of Ownership"][i % 4],
        "LoanStatus": status,
        "ChargeOffDate": "",
        "GrossChargeOffAmount": "",
    }
    if status == "CHGOFF":
        row["ChargeOffDate"] = f"{fy + 2}-03-01"
        row["GrossChargeOffAmount"] = "12345.67"
    row.update(over)
    return row


def cohort(fy: int, n: int, start: int = 0) -> list[dict]:
    statuses = ["P I F", "CHGOFF", "EXEMPT", "P I F", "P I F"]
    return [loan(start + i, fy, statuses[i % 5]) for i in range(n)]


@pytest.fixture
def raw(tmp_path: Path) -> Path:
    d = tmp_path / "raw"
    d.mkdir()
    early = cohort(2005, 60) + [loan(900, 1999, "P I F"), loan(901, 2005, "CANCLD"), loan(902, 2005, "COMMIT")]
    early.append(dict(early[0]))  # one exact duplicate (N7)
    pd.DataFrame(early).to_csv(d / "FOIA_7a_FY2000_FY2009_asof_260930.csv", index=False)
    mid = cohort(2015, 60, 100) + [loan(950, 2015, "CHGOFF", ChargeOffDate="")]  # no date (N10)
    mid.append(loan(951, 2015, "CHGOFF", ChargeOffDate="2010-01-01"))  # dated before approval (N10)
    pd.DataFrame(mid).to_csv(d / "FOIA_7a_FY2010_FY2019_asof_260930.csv", index=False)
    late = cohort(2024, 40, 200) + cohort(2026, 35, 300)
    pd.DataFrame(late).to_csv(d / "FOIA_7a_FY2020_Present_asof_260930.csv", index=False)
    return d


@pytest.fixture
def built(raw: Path, tmp_path: Path) -> tuple[Path, Path, dict]:
    out = tmp_path / "data"
    report = tmp_path / "docs" / "data-check.md"
    meta = ingest.run(raw, out, report)
    return out, report, meta


def load(out: Path, name: str):
    return json.loads((out / f"{name}.json").read_text(encoding="utf-8"))


def test_drops_are_counted_in_rule_order(built):
    _, _, meta = built
    d = meta["dropped"]
    assert d["exact duplicate row (N7)"] == 1
    assert d["approved before FY2000 (R2)"] == 1
    assert d["cancelled (CANCLD, R3)"] == 1
    assert d["committed, never disbursed (COMMIT, R3)"] == 1
    assert meta["rows_in"] == meta["rows_kept"] + sum(d.values())
    assert meta["rows_kept"] == 60 + 62 + 40 + 35
    assert meta["asof"] == "260930"


def test_cohort_rates_r5_r6(built):
    out, _, _ = built
    c = {x["fy"]: x for x in load(out, "overview")["cohorts"]}[2005]
    assert c["loans"] == 60 and c["chargeoffs"] == 12
    assert c["chargeoff_rate"] == pytest.approx(0.2)
    assert c["loss_rate"] == pytest.approx(12 * 12345.67 / c["approved"], abs=1e-6)
    assert c["repaid"] + c["open"] + c["chargeoffs"] == c["loans"]


def test_maturing_and_latest_flags(built):
    out, _, _ = built
    c = {x["fy"]: x for x in load(out, "overview")["cohorts"]}
    assert not c[2015]["maturing"]
    assert c[2024]["maturing"] and c[2026]["maturing"]  # N11
    assert c[2026]["latest"] and not c[2024]["latest"]  # N26
    assert not c[2026]["partial_year"]  # data runs to the last day of FY2026
    assert c[2005]["crisis"] is False and c[2026]["pandemic"] is False


def test_vintage_n10_and_n9(built):
    out, _, meta = built
    assert meta["n10"] == {"no_chargeoff_date": 1, "dated_before_approval": 1}
    v = {x["fy"]: x for x in load(out, "vintage")["cohorts"]}
    assert v[2026]["points"] == []  # no full quarter yet
    assert len(v[2024]["points"]) == 8  # Sep 2024 to Sep 2026
    p = v[2015]["points"]
    assert all(b >= a for a, b in zip(p, p[1:]))
    # Two undated or misdated charge-offs stay in the headline rate but not the curve.
    c = {x["fy"]: x for x in load(out, "overview")["cohorts"]}[2015]
    assert p[-1] == pytest.approx((c["chargeoffs"] - 2) / c["loans"], abs=1e-6)


def test_r9_small_groups_have_no_rate(built):
    out, _, _ = built
    st = load(out, "states")
    for s in st["states"] + st["territories"]:
        if s["loans"] < 30:
            assert s["chargeoff_rate"] is None
    assert set(st["left_out"]) == {"AE"}  # N16: not a state or territory
    assert {t["group"] for t in st["territories"]} == {"PR"}


def test_drivers_split_every_loan(built):
    out, _, meta = built
    d = load(out, "drivers")
    for key in ("sector", "size", "term", "business_age", "express"):
        assert sum(r["loans"] for r in d[key]) == meta["rows_kept"]
    groups = {r["group"] for r in d["business_age"]}
    assert groups <= set(ingest.AGE_ORDER)
    assert {r["group"] for r in d["express"]} == {"Express", "Standard"}
    assert "31-33 Manufacturing" in {r["group"] for r in d["sector"]}
    assert "Not recorded" in {r["group"] for r in d["sector"]}
    assert sum(r["loans"] for r in d["rate_type"]) == 40 + 35 + 62  # FY2010 on only (N25)


def test_size_and_term_band_edges():
    s = ingest.size_band(pd.Series([50000.0, 50000.01, 150000.0, 1000000.0, 1000000.5]))
    assert list(s) == ["Up to $50k", "$50k to $150k", "$50k to $150k", "$350k to $1M", "Over $1M"]
    t = ingest.term_band(pd.Series([60.0, 61.0, 240.0, 241.0]))
    assert list(t) == ["Up to 5 years", "5 to 10 years", "10 to 20 years", "Over 20 years"]


def test_lenders_use_fdic_then_ncua_then_name(raw, tmp_path, monkeypatch):
    monkeypatch.setattr(ingest, "LENDER_MIN_LOANS", 30)  # the made-up files are small
    out = tmp_path / "lend"
    ingest.run(raw, out, tmp_path / "lend.md")
    lend = load(out, "lenders")
    assert lend["keys_by_type"] == {"fdic": 1, "ncua": 1, "name": 1}
    assert {r[2] for r in lend["rows"]} == {"fdic", "ncua", "name"}
    names = {r[0] for r in lend["rows"]}
    assert names == {"Acme Bank, N.A.", "Credit Union of Nowhere", "Lenderly Capital"}
    for r in lend["rows"]:
        assert r[3] >= 30
        assert r[7] == pytest.approx(r[5] - r[6], abs=1e-6)  # gap = actual - expected (N18)
        assert r[1] == ""  # no name repeats here (N31)


def test_repeated_lender_names_show_home_state(raw, tmp_path, monkeypatch):
    monkeypatch.setattr(ingest, "LENDER_MIN_LOANS", 30)
    for f in raw.glob("FOIA_7a_*.csv"):
        df = pd.read_csv(f, dtype=str, keep_default_na=False)
        other = df["BankName"] == "Lenderly Capital"
        df.loc[other, "BankName"] = "Acme Bank, N.A."  # same name, but its own FDIC number
        df.loc[other, "BankFDICNumber"] = "9999"
        df.loc[other, "BankState"] = "OR"
        df.to_csv(f, index=False)
    out = tmp_path / "rep"
    ingest.run(raw, out, tmp_path / "rep.md")
    lend = load(out, "lenders")
    acme = sorted(r[1] for r in lend["rows"] if r[0] == "Acme Bank, N.A.")
    assert acme == ["OR", "TX"]  # N31
    assert lend["names_shared"] == 1


def test_lender_table_is_empty_below_100_loans(built):
    out, _, _ = built
    assert load(out, "lenders")["rows"] == []  # R10


def test_unknown_status_stops(raw):
    f = raw / "FOIA_7a_FY2020_Present_asof_260930.csv"
    df = pd.read_csv(f, dtype=str, keep_default_na=False)
    df.loc[0, "LoanStatus"] = "WEIRD"
    df.to_csv(f, index=False)
    with pytest.raises(schema.SchemaError, match="status"):
        ingest.run(raw, raw.parent / "o", raw.parent / "r.md")


def test_unknown_business_age_stops(raw):
    f = raw / "FOIA_7a_FY2020_Present_asof_260930.csv"
    df = pd.read_csv(f, dtype=str, keep_default_na=False)
    df.loc[0, "BusinessAge"] = "Something new"
    df.to_csv(f, index=False)
    with pytest.raises(schema.SchemaError, match="Business age"):
        ingest.run(raw, raw.parent / "o", raw.parent / "r.md")


def test_no_private_data_in_outputs(built):
    out, report, _ = built
    text = "".join(p.read_text(encoding="utf-8") for p in out.glob("*.json")) + report.read_text(encoding="utf-8")
    for secret in FAKE_NAMES + ["Imaginary Lane", "Faketown", "700001", "BorrName", "LocationID"]:
        assert secret not in text


def test_validate_passes_with_recount(built, raw):
    out, report, _ = built
    res = validate.check(raw, out)
    failed = [(n, d) for n, p, d in res if not p]
    assert not failed
    assert any(n.startswith("Recount FY2005") for n, _, _ in res)


def test_validate_catches_a_broken_total(built, raw):
    out, _, _ = built
    ov = load(out, "overview")
    ov["cohorts"][0]["loans"] += 1
    (out / "overview.json").write_text(json.dumps(ov), encoding="utf-8")
    res = dict((n, p) for n, p, _ in validate.check(raw, out))
    assert not res["Cohorts add up to all kept loans"]


def test_validate_catches_a_leaked_name(built, raw):
    out, _, _ = built
    drv = load(out, "drivers")
    drv["sector"][0]["group"] = FAKE_NAMES[1]
    (out / "drivers.json").write_text(json.dumps(drv), encoding="utf-8")
    res = dict((n, p) for n, p, _ in validate.check(raw, out))
    assert not res["No output text equals a borrower name"]


def test_a_borrower_named_like_a_state_code_is_not_a_leak(raw, tmp_path):
    f = raw / "FOIA_7a_FY2020_Present_asof_260930.csv"
    df = pd.read_csv(f, dtype=str, keep_default_na=False)
    df.loc[0, "BorrName"] = "TX"
    df.to_csv(f, index=False)
    out = tmp_path / "d2"
    ingest.run(raw, out, tmp_path / "d2.md")
    res = {n: (p, d) for n, p, d in validate.check(raw, out)}
    passed, detail = res["No output text equals a borrower name"]
    assert passed and "state code" in detail
