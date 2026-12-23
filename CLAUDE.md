# Loan Risk Monitor

## Goal
Portfolio dashboard of how US small business loans backed by the SBA 7(a) programme performed:
charge-off and loss rates by approval year (vintage curves), state, industry, loan size, term,
business age and lender. Static Next.js site; Python/pandas pipeline; free Vercel hosting.
Second flagship after UK Crime Atlas (hungtran91/uk-crime-atlas), whose conventions this repo copies.

## Current status (updated 2026-12-16)
- M0 (repo and skeleton) and M1 (download job) merged into main on 16 Dec.
- M2 (field check) merged on 16 Dec with the rule changes H approved (N13, N14, N25, N26).
- M3 (pipeline) merged on 16 Dec with the rules H approved after the data check (N27 to N32).
- M4 (site shell, Overview and Methodology) merged on 16 Dec with the rules H approved after his review (N33 to N37). Screenshots come from the Preview screenshots job log (nothing goes online).
- M5 (Vintage curves page) merged on 17 Dec with the rules H approved after his review (N38 to N41).
- M6 (State map page) merged on 17 Dec with the rules H approved after his review (N42 to N45).
- M7 (Risk drivers and Lenders pages) merged on 17 Dec with the rules H approved after his review (N46 to N49).
- M8 (layout, keyboard, accessibility and speed checks; README) merged on 17 Dec with the rule H approved after his review (N50).

## Rules
- docs/RULES.md holds every approved rule (R1 to R15 from the scope, N1 to N50 from the build
  plan and the field check). Follow it exactly. Any new rule, threshold or assumption, or a change to one, needs H's
  approval before code uses it; add it to docs/RULES.md in the same change.
- docs/PLAN.md holds the milestones and their acceptance checks.

## Stop points
- One milestone at a time. At the end of each, report what was built and what the checks showed,
  then stop for H's yes before the next.
- Code goes to a branch with a pull request. Never merge, never publish, never spend money.
  H merges.
- M2 (field check against the real SBA files) is a gate: if the real files differ from the scope,
  bring the rule changes to H before M3.
- M3 numbers are reviewed by H before any page is built.
- M9 launched on 17 Dec: H made the repo public and deployed it on Vercel (https://loan-risk-monitor.vercel.app); live Lighthouse mobile scores 97 to 100 performance, 100 accessibility on all 6 pages (N50). To score the live site again, run the QA checks workflow by hand with live_url set.

## Privacy (R14, N4)
- The SBA files hold borrower names and street addresses. They are dropped at ingest.
- Raw files never leave the GitHub runner: no commit, no artifact, no cache. data/raw/ and all
  .csv/.xlsx/.zip/.parquet files are git-ignored, and pipeline/guard.py fails CI if one is tracked
  (made-up test CSVs under 50 KB in pipeline/tests/fixtures/ are the only exception).
- Reports and logs never print values from the borrower name, street, city, ZIP or SBA location ID
  columns; at most their blank share.
- Only totals are published.

## Data source
- data.sba.gov dataset "7(a) & 504 FOIA" (US Government Works, public domain). Quarterly, about a
  month after quarter end. Latest as of 30 September 2026 (asof_260930 in the file names).
- data.sba.gov is blocked from Claude's cloud sessions, so the download runs as a GitHub Actions
  job (M1). The field list in the scope is second-hand until the M2 field check confirms it.

## Stack (N24, same as UK Crime Atlas)
Next.js 16.5.1 static site, React 19.3.1, TypeScript strict, Recharts 3.11.3, d3-geo SVG map,
Vitest, eslint 9, TypeScript below 6.1; Python 3.14 + pandas 3.1.2 pipeline, pytest; Node 24; Vercel Hobby.

## Commands
- `npm ci`, `npm test`, `npm run lint`, `npm run build`
- `python -m pip install -r requirements-dev.txt`, `python -m pytest`
- `python pipeline/guard.py` (raw-file guard)
- `python pipeline/fetch.py --out data/raw [--force]` (download; data/raw is git-ignored, never commit it)
- `python pipeline/field_check.py --raw data/raw --out docs/field-check.md` (field check report; never prints private columns)

## Maintenance
- CI on every pull request: web (npm test, lint), python (pytest), raw-file guard.
- sba-refresh: manual run, Mondays 02:00 UTC, and on pull requests that change the job's code (N2).
  On manual or weekly runs with new files it pushes data/asof-YYMMDD and opens a pull request (N3).
  Raw files stay on the runner: never add a cache, artifact upload or commit step for them (N4).
- Dependabot weekly on Mondays (npm, pip, github-actions); next and eslint-config-next move together.
