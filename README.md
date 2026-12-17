# Loan Risk Monitor

How US small business loans backed by the SBA 7(a) programme have performed: which approval years
lost the most, how fast losses built up after approval, and how charge-off rates differ by state,
industry, loan size, term, business age and lender.

**Live site:** https://loan-risk-monitor.vercel.app

**Status:** live since 17 December 2026. Figures are as of 30 September 2026, the SBA's
latest quarterly file. See [docs/PLAN.md](docs/PLAN.md) for the milestones and
[docs/RULES.md](docs/RULES.md) for every rule the numbers follow.

![Overview page, dark theme](docs/screenshots/overview-1440-dark.jpg)

## Pages

| Page | What it shows |
| --- | --- |
| Overview | Loans, dollars, charge-off and loss rates, and what happened to each approval year's loans |
| Vintage curves | How each year's charge-offs built up quarter by quarter after approval |
| States | A map and table of the charge-off rate by the borrower's state |
| Risk drivers | Charge-off rates by loan size, term, business age, Express or standard, rate type and industry |
| Lenders | Each lender with 100 or more loans against the rate expected for its approval years |
| Methodology | Which loans are counted, how each rate is worked out, and every rule |

| Vintage curves | States |
| --- | --- |
| ![Vintage curves](docs/screenshots/vintage-1440-dark.jpg) | ![States](docs/screenshots/states-1440-light.jpg) |
| **Risk drivers** | **Lenders** |
| ![Risk drivers](docs/screenshots/drivers-1440-light.jpg) | ![Lenders](docs/screenshots/lenders-1440-dark.jpg) |

## Data and privacy

SBA "7(a) & 504 FOIA" files from data.sba.gov, a US Government Work in the public domain, refreshed
every quarter. The files record each loan's final outcome (paid in full, charged off, or still open),
not missed payments or balances, so a charge-off rate here is not a default or delinquency rate.

The files also hold borrower names and street addresses. They are dropped on load and never stored,
committed or published: the raw files stay on the GitHub runner that downloads them, and
`pipeline/guard.py` fails CI if one is ever tracked. Only totals appear on the site.

## How it works

1. **Download and check** (`.github/workflows/sba-refresh.yml`, Mondays): fetches the files when a
   new as-of date appears, checks every field against the expected layout, and runs the pipeline.
2. **Pipeline** (`pipeline/`, Python and pandas): applies the rules, builds the totals in `data/*.json`,
   and recounts three approval years from the raw CSV in plain Python; any mismatch stops the job.
   New data arrives as a pull request for review.
3. **Site** (`app/`, Next.js, static): every page is prerendered from `data/*.json`.

## Checks

- **CI** (`ci.yml`): pytest for the pipeline; Vitest, TypeScript and ESLint for the site; the raw-file guard.
- **Preview screenshots** (`preview-screenshots.yml`): every page at 1440 and 390 px in both themes.
- **QA checks** (`qa.yml`): every page at 1440, 1100, 1024, 768 and 390 px in both themes for layout
  problems, the WCAG 2.1 A and AA rules (axe-core), keyboard use of the tabs, theme switch, year picker,
  state map and lender table, and Lighthouse mobile scores.

## Run it locally

```bash
npm ci
npm run dev        # http://localhost:3000, using the committed data/*.json
npm test           # site tests
python -m pip install -r requirements.txt
python -m pytest   # pipeline tests (made-up fixtures, no SBA download needed)
```

## Stack

Next.js (static), TypeScript, Recharts, d3-geo; Python and pandas pipeline; Vitest and pytest.

## Licence

Code: MIT. Data: US Government Works (public domain), from the US Small Business Administration.
This site is independent and not affiliated with the SBA.
