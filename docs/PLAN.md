# Build plan

Approved by H on 16 December 2026, with rules N1 to N24 as recommended (docs/RULES.md).
One milestone at a time; each ends with a report and stops for H's yes. Code goes to a branch
and a pull request; H merges. Nothing is published before M9 and H's yes.

## M0: Repo and skeleton
- Private repo hungtran91/loan-risk-monitor (N1); MIT licence; README
- CLAUDE.md with the rules, stop points and privacy rules; docs/RULES.md; this plan
- Next.js placeholder page with pinned versions (N24); lib/format.ts with Vitest tests
- pipeline/guard.py raw-file guard with pytest; .gitignore blocks data/raw and raw file types
- CI on pull requests: web (npm test, lint), python (pytest), raw-file guard; Dependabot
Acceptance:
- [ ] CI is green on the M0 pull request
- [ ] no data file is in the repo
- [ ] H reviews and merges

## M1: Download job
- .github/workflows/sba-refresh.yml: manual run plus weekly check, Mondays 02:00 UTC (N2),
  plus a test run on any pull request that changes the download code
- pipeline/fetch.py reads the dataset's file list (CKAN API behind the SBA dataset page),
  finds the 3 7(a) files and the dictionary,
  checks one shared as-of date (N5), stops early if the as-of date equals data/meta.json
- raw files on the runner only (N4); 60-minute timeout
Acceptance:
- [ ] a run on GitHub reaches data.sba.gov and downloads all 4 files
- [ ] the log shows each file's size and the as-of date
- [ ] nothing raw is committed, uploaded or cached
- [ ] if GitHub's runners are blocked too: stop, and H chooses the fallback

## M2: Field check (gate)
- pipeline/field_check.py writes docs/field-check.md: rows and columns per file, differences between
  files, type, blank share, min and max, every value of the code columns, dictionary against files,
  the scope's 42 fields and status codes marked confirmed or different
- never prints values from name, street, city, ZIP or SBA location ID; blank share only
- the job opens a pull request with the report (N3) on manual or weekly runs; on pull requests
  that change the job's code it writes the report to the run log only
Acceptance:
- [x] report covers all 3 files
- [x] Express grouping (N14) proposed from the real values
- [x] H approves the report and any rule change before M3 (16 Dec: N13, N14 changed; N25, N26 added)

## M3: Pipeline
- pipeline/schema.py column map; pipeline/ingest.py applies R1 to R15 and N5 to N22
- pipeline/validate.py: row reconciliation by drop reason, rates in 0 to 1, curves never fall,
  independent recount (N22), privacy scan, data budget (N23)
- pytest: one test per rule on a made-up sample file
- outputs: data/overview.json, vintage.json, states.json, drivers.json, lenders.json, meta.json,
  and docs/data-check.md for H's review
Acceptance:
- [ ] the job writes data/*.json and meta.json and opens a pull request
- [ ] every validate check passes
- [ ] H reviews the numbers before any page is built

## M4: Site shell, Overview and Methodology
Acceptance:
- [x] Overview: loans, dollars approved, charge-off rate, loss rate, status mix by cohort
- [x] Methodology lists every rule, the as-of date and dropped rows by reason
- [x] every page shows the as-of date; too-small groups never show zero

## M5: Vintage curves
Acceptance:
- [ ] one line per cohort by quarter since approval (N8, N9)
- [ ] FY2006 to 2008 highlighted (N21); FY2020 and 2021 noted (N20); young cohorts greyed (R8, N11)

## M6: State map
Acceptance:
- [ ] SVG map of charge-off rate by borrower state; territories in a table (N16)

## M7: Risk drivers and Lenders
Acceptance:
- [ ] rates by sector, size, term, business age, fixed or variable, Express (R12, R13, N12 to N15); the term chart (N46) and the term groups (N12) were taken out later, 27 Dec 2026
- [ ] lenders with 100+ loans: actual, expected and gap (R10, N17, N18), worded as outcomes

## M8: Tests and QA
Acceptance:
- [ ] layout at 1440, 1100, 1024, 768 and 390 px in both themes
- [ ] keyboard use of tabs and filters
- [x] PageSpeed mobile performance and accessibility at least 90 (N23): Lighthouse mobile on GitHub's server for M8, the live site again at launch (N50); live on 17 Dec: performance 97 to 100, accessibility 100
- [ ] README with screenshots

## M9: Launch (only on H's yes)
Acceptance:
- [x] H says yes (17 Dec)
- [x] H makes the repo public and connects it to Vercel (17 Dec)
- [x] live URL works: https://loan-risk-monitor.vercel.app, all 6 pages checked 17 Dec
