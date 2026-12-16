# data/

Page data only: small JSON files of totals written by the pipeline (from M3), plus `meta.json`
with the as-of date and row counts.

Nothing loan-level is ever stored here. The SBA raw files hold borrower names and addresses,
so they stay on the GitHub runner during the download job and are deleted with it
(rules R14 and N4). `data/raw/` is ignored by git, and `pipeline/guard.py` fails CI if a raw
file is committed anyway.

Files written by `pipeline/ingest.py` (M3):

| File | What it holds |
|---|---|
| `meta.json` | As-of date, rows read, rows dropped by reason, flags and file sizes |
| `overview.json` | Totals for all loans and per approval fiscal year (cohort) |
| `vintage.json` | Cumulative charge-off rate per cohort by quarters since approval |
| `states.json` | Totals per state, territory table, codes left out |
| `drivers.json` | Totals by sector, loan size, term, business age, Express and rate type |
| `lenders.json` | Lenders with at least 100 loans: actual, expected and gap |

`pipeline/validate.py` checks them and appends the results to `docs/data-check.md`.
