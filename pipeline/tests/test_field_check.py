"""Tests for pipeline/field_check.py on small made-up files (no real SBA data)."""

from __future__ import annotations

from pathlib import Path

import pandas as pd
import pytest

import field_check

FAKE_NAMES = ["Zebulon Quarkwright LLC", "Ottoline Fenwhistle Bakery"]
FAKE_STREETS = ["17 Imaginary Lane", "99 Nowhere Road"]


def make_rows(n: int, fy: int, status_cycle=("P I F", "CHGOFF", "EXEMPT", "CANCLD")) -> list[dict]:
    rows = []
    for i in range(n):
        status = status_cycle[i % len(status_cycle)]
        rows.append(
            {
                "AsOfDate": "9/30/2026",
                "Program": "7A",
                "BorrName": FAKE_NAMES[i % 2],
                "BorrStreet": FAKE_STREETS[i % 2],
                "BorrCity": "Faketown",
                "BorrState": ["CA", "TX", "NY"][i % 3],
                "BorrZip": f"{90000 + i}",
                "LocationID": f"{500000 + i}",
                "GrossApproval": f"{(i + 1) * 10000}",
                "ApprovalDate": f"0{1 + i % 9}/15/{fy}",
                "ApprovalFiscalYear": str(fy),
                "Subprogram": ["Guaranty", "FA$TRK (Small Loan Express)"][i % 2],
                "LoanStatus": status,
                "ChargeoffDate": (f"06/30/{fy + 3}" if status == "CHGOFF" and i % 8 == 5 else ""),
                "GrossChargeoffAmount": ("5000" if status == "CHGOFF" else "0"),
                "NAICSCode": f"{311000 + i}",
            }
        )
    return rows


@pytest.fixture
def raw(tmp_path: Path) -> Path:
    d = tmp_path / "raw"
    d.mkdir()
    pd.DataFrame(make_rows(40, 2005)).to_csv(d / "FOIA_7a_FY2000_FY2009_asof_260930.csv", index=False)
    rows = make_rows(40, 2015)
    rows.append(dict(rows[0]))  # one exact duplicate
    pd.DataFrame(rows).to_csv(d / "FOIA_7a_FY2010_FY2019_asof_260930.csv", index=False)
    late = pd.DataFrame(make_rows(20, 2022))
    late["JobsSupported"] = "3"  # a column only this file has
    late.to_csv(d / "FOIA_7a_FY2020_Present_asof_260930.csv", index=False)
    pd.DataFrame(
        {"Field Name": ["AsOfDate", "BorrName", "LoanStatus", "ThirdPartyLender_Name"], "Description": ["a", "b", "c", "d"]}
    ).to_excel(d / "7a_504_foia_data_dictionary.xlsx", index=False)
    return d


@pytest.fixture
def report(raw: Path, tmp_path: Path, monkeypatch) -> str:
    monkeypatch.setattr(field_check, "CODE_MAX_DISTINCT", 10)
    out = tmp_path / "field-check.md"
    assert field_check.main(["--raw", str(raw), "--out", str(out)]) == 0
    return out.read_text(encoding="utf-8")


def test_never_prints_private_values(report):
    for secret in FAKE_NAMES + FAKE_STREETS + ["Faketown", "90003", "500003"]:
        assert secret not in report
    assert "| BorrName | private (R14) |" in report


def test_counts_rows_and_duplicates(report):
    assert "| FOIA_7a_FY2010_FY2019_asof_260930.csv | 41 | 16 | 1 |" in report
    assert "Total rows: 101." in report


def test_lists_code_values_per_file(report):
    assert "### LoanStatus" in report
    assert "| CHGOFF | 10 | 10 | 5 | 25 |" in report
    assert "### Subprogram" in report
    assert "FA$TRK (Small Loan Express)" in report


def test_high_cardinality_column_has_no_value_list(report):
    assert "### GrossApproval" not in report
    assert "### NAICSCode" not in report


def test_flags_columns_that_differ(report):
    assert "| JobsSupported | no | no | yes |" in report


def test_detects_types_and_ranges(report):
    assert "| ApprovalDate | date (%m/%d/%Y) |" in report
    assert "| GrossApproval | integer | 0% | 40 | 10000 | 400000 |" in report


def test_dictionary_comparison(report):
    assert "sheet 'Sheet1', column 1" in report
    assert "In the dictionary but not in the 7(a) files (1): ThirdPartyLender_Name" in report


def test_expected_fields_and_new_status_codes(report):
    assert "| BankName | **missing** |" in report
    assert "| CANCLD | yes | 25 |" in report


def test_rule_checks(report):
    assert "| CHGOFF rows with no charge-off date (N10) | 5 |" in report
    assert "| Approval fiscal years | 2005 to 2005 |" in report
    assert "| EXEMPT (open) share by approval year | 2005: 25% |" in report


def test_finds_the_real_fiscal_year_name(tmp_path):
    df = pd.DataFrame({"ApprovalFY": ["2001", "2002"], "LoanStatus": ["EXEMPT", "CHGOFF"]})
    checks = dict(field_check.rule_checks(df))
    assert checks["Approval fiscal years"] == "2001 to 2002"


def test_private_column_detection():
    assert field_check.is_private("BorrName")
    assert field_check.is_private("Borr Zip")
    assert field_check.is_private("LOCATIONID")
    assert not field_check.is_private("BorrState")
    assert not field_check.is_private("BankName")


def test_stops_without_files(tmp_path):
    assert field_check.main(["--raw", str(tmp_path), "--out", str(tmp_path / "x.md")]) == 1
