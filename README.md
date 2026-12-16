# Loan Risk Monitor

How US small business loans backed by the SBA 7(a) programme have performed: which approval years
lost the most, how fast losses built up after approval, and how charge-off rates differ by state,
industry, loan size, term, business age and lender.

**Status:** being built. No data is published yet. See [docs/PLAN.md](docs/PLAN.md) for the
milestones and [docs/RULES.md](docs/RULES.md) for every rule the numbers follow.

## Data

SBA "7(a) & 504 FOIA" files from data.sba.gov, a US Government Work in the public domain, refreshed
every quarter. The files record each loan's final outcome (paid in full, charged off, or still open),
not missed payments or balances. Borrower names and addresses are in the files; they are dropped on
load and never stored or published. Only totals appear on the site.

## Stack

Next.js (static), TypeScript, Recharts, d3-geo; Python and pandas pipeline; Vitest and pytest;
Vercel.

## Licence

Code: MIT. Data: US Government Works (public domain), from the US Small Business Administration.
