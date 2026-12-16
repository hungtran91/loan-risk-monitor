"""Column map for the SBA 7(a) files (milestone M3).

The field check (M2) showed that all three 7(a) files share the same 42 columns, and that
some names differ from the public guides (ApprovalFY, not ApprovalFiscalYear; no Subprogram
column). Each field the pipeline needs is listed here with the spellings it accepts, so a
renamed column in a later SBA release stops the job with a clear message instead of a wrong
number.

Privacy (R14): the borrower name, street, city, ZIP and SBA location ID columns are named here
only so they can be dropped at once. No output file may hold them.
"""

from __future__ import annotations

import re

# Our name -> accepted spellings in the SBA files (case and punctuation ignored).
FIELDS: dict[str, tuple[str, ...]] = {
    "as_of": ("AsOfDate",),
    "program": ("Program",),
    "fy": ("ApprovalFY", "ApprovalFiscalYear"),
    "approval_date": ("ApprovalDate",),
    "status": ("LoanStatus",),
    "gross_approval": ("GrossApproval",),
    "chargeoff_amount": ("GrossChargeOffAmount", "GrossChargeoffAmount"),
    "chargeoff_date": ("ChargeOffDate", "ChargeoffDate"),
    "state": ("BorrState",),
    "naics": ("NaicsCode", "NAICSCode"),
    "term": ("TermInMonths",),
    "business_age": ("BusinessAge",),
    "processing_method": ("ProcessingMethod",),
    "rate_type": ("FixedorVariableInterestInd",),
    "bank_name": ("BankName",),
    "bank_state": ("BankState",),
    "fdic": ("BankFDICNumber",),
    "ncua": ("BankNCUANumber",),
}

# R14: dropped at load; never written anywhere.
PRIVATE = ("BorrName", "BorrStreet", "BorrCity", "BorrZip", "LocationID")
PRIVATE_HINTS = ("borrname", "borrstreet", "borrcity", "borrzip", "borraddress", "locationid")


class SchemaError(RuntimeError):
    """The files do not match what the rules expect. The job stops."""


def norm(name: str) -> str:
    return re.sub(r"[^a-z0-9]", "", name.lower())


def is_private(column: str) -> bool:
    n = norm(column)
    return any(h in n for h in PRIVATE_HINTS)


def resolve(columns) -> dict[str, str]:
    """Our field name -> the file's column name. Stops if any field is missing."""
    by_norm = {norm(c): c for c in columns}
    found: dict[str, str] = {}
    missing: list[str] = []
    for field, spellings in FIELDS.items():
        hit = next((by_norm[norm(s)] for s in spellings if norm(s) in by_norm), None)
        if hit is None:
            missing.append(f"{field} ({' or '.join(spellings)})")
        else:
            found[field] = hit
    if missing:
        raise SchemaError("Columns not found in the SBA file: " + "; ".join(missing))
    return found


def borrower_name_column(columns) -> str | None:
    by_norm = {norm(c): c for c in columns}
    return by_norm.get("borrname")
