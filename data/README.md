# data/

Page data only: small JSON files of totals written by the pipeline (from M3), plus `meta.json`
with the as-of date and row counts.

Nothing loan-level is ever stored here. The SBA raw files hold borrower names and addresses,
so they stay on the GitHub runner during the download job and are deleted with it
(rules R14 and N4). `data/raw/` is ignored by git, and `pipeline/guard.py` fails CI if a raw
file is committed anyway.
