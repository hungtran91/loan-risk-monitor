# Rules

Approved by H on 16 December 2026: R1 to R15 in the scope, N1 to N24 in the build plan, all as
recommended. After the field check (M2), H approved the same day the changes to N13 and N14 and the
new rules N25 and N26. After the data check (M3), H approved the same day the new rules N27 to N32. After the site shell (M4), H approved the new rules N33 to N37. After the Vintage curves page (M5), H approved the new rules N38 to N41. After the State map (M6), H approved the new rules N42 to N45. After the Risk drivers and Lenders pages (M7), H approved the new rules N46 to N49. After the checks (M8), H approved the new rule N50. Before the launch, H approved the version updates and the change to N24. On 23 December 2026, H approved adding TypeScript to N24. On 27 December 2026, H approved taking the loan term chart out of N46, retiring N12 with its loan term totals, and a Methodology note on why loan term is not shown. Every pipeline step, page and test follows these. A change to any rule, or a new
rule, threshold or assumption, needs H's approval first and is added here before any code uses it.

Sources: the scope doc "Loan Risk Monitor: scope and data check" and the doc
"Loan Risk Monitor: build plan" (both Claude Docs in H's account).

## Scope rules

| # | Rule | Approved choice | Alternative not taken |
| --- | --- | --- | --- |
| R1 | Programme | 7(a) only in v1 | Add 504 as its own tab later |
| R2 | Cohorts | Approval FY2000 to latest, so the 2008 crisis cohorts are in | FY2010 onward |
| R3 | Base population | Disbursed loans only: drop CANCLD and COMMIT | Keep them |
| R4 | Status groups | CHGOFF = loss; PIF (written "P I F" in 7(a)) = repaid; EXEMPT = still open, outcome unknown | |
| R5 | Headline rate | Cumulative charge-off rate = charged-off loans ÷ all disbursed loans in the cohort, to date | Resolved-only rate CHGOFF ÷ (CHGOFF + PIF) |
| R6 | Loss rate | Sum of gross charge-off ÷ sum of gross approval, per cohort | SBA guaranteed amount as the base |
| R7 | Vintage curves | Cumulative charge-off rate by time since approval (charge-off date minus approval date), one line per cohort, cut at the as-of date | |
| R8 | Young cohorts | Shown greyed, labelled "still maturing", with their open share | Hide cohorts under 3 years old |
| R9 | Minimum size | No rate shown for any group under 30 disbursed loans | 10 or 100 |
| R10 | Lender table | Named lenders with at least 100 disbursed loans in the window, worded as outcomes, not ratings | Show no lender names |
| R11 | Geography | Borrower state; states only, no county or ZIP | Project state |
| R12 | Industry | NAICS 2-digit sector | 3-digit |
| R13 | Loan size bands | Up to $50k, $50–150k, $150–350k, $350k–1M, over $1M | |
| R14 | Privacy | Drop borrower name, street, city, ZIP and SBA location ID at ingest; raw files never committed; only totals published | |
| R15 | Money | Nominal dollars, no inflation adjustment | Adjust to 2026 dollars |

## Build rules

| # | Rule | Approved choice | Alternative not taken |
| --- | --- | --- | --- |
| N1 | Repo visibility | Private while building; H makes it public at launch (M9) | Public from the start |
| N2 | Download schedule | Weekly check, Mondays 02:00 UTC (9 AM Saigon); download only when the as-of date changes. Also a test run on any pull request that changes the job's own code, which never commits or opens a pull request (added and approved by H, 16 Dec 2026) | Fixed quarterly dates |
| N3 | Job output | Branch data/asof-YYMMDD plus a pull request for H to merge (needs the repo setting that lets Actions open pull requests) | Branch only, Claude opens the pull request |
| N4 | Raw files | Stay on the runner: no commit, no artifact, no cache | Cache raw files between runs |
| N5 | Files used | Only FOIA_7a_FY2000_FY2009, FOIA_7a_FY2010_FY2019, FOIA_7a_FY2020_Present and the data dictionary; all must share one as-of date or the job stops | Also download FY1991–99 |
| N6 | Cohort year | SBA's approval fiscal year field (October to September) | Calendar year of the approval date |
| N7 | Exact duplicate rows | Drop, count on Methodology | Keep all rows |
| N8 | Vintage time step | Quarters since approval | Whole years |
| N9 | Where a curve stops | A point is drawn only when every loan in the cohort has been on the books that long | Draw to the as-of date and mark partial points |
| N10 | Charge-offs with no date, or dated before approval | Counted in headline rates, left out of curves, counted on Methodology | Dropped everywhere |
| N11 | "Still maturing" (R8) | Cohort less than 5 full years past its fiscal year end | Open share above 20% |
| N12 | Term bands | Not used: loans are not grouped by term (retired; the change was approved by H, 27 Dec 2026, because SBA's file appears to change a loan's length after a write-off; first approved as up to 5 years, 5–10, 10–20 and over 20 years) | SBA's common terms as their own groups |
| N13 | Business age | Four groups across all years, because SBA's answers changed over time. New (under 2 years, startups included): "New, Less than 1 Year old", "New Business or 2 years or less", "Startup, Loan Funds will Open Business". Existing (2 years or more): "Less than 3 years old but at least 2", "Less than 4 years old but at least 3", "Less than 5 years old but at least 4", "Existing, 5 or more years", "Existing or more than 2 years old". Change of ownership. Not recorded: "Unanswered" and blank. (changed and approved by H after M2, 16 Dec 2026) | SBA's own answers, shown separately for each period |
| N14 | Express against standard | From the processing method (the files have no sub-programme column). Express: "SBA Express Program", "Community Express", "Patriot Express Loans", "Export Express", "SBA Express Bridge Loan". Every other method: Standard (approved by H after M2, 16 Dec 2026) | SBA Express alone against the rest |
| N15 | Industry sectors | Census sector joins (31–33, 44–45, 48–49); blank NAICS as "Not recorded" | Each 2-digit code separate |
| N16 | States | 50 states and DC on the map; territories in a table; blank or invalid codes left out and counted | Drop territories |
| N17 | Lender identity | FDIC/NCUA number where present, else a cleaned lender name; shown under its latest name | Name only |
| N18 | Lender comparison | Expected rate = national rate for the lender's own mix of cohorts; show actual, expected and gap | Plain national rate over all cohorts |
| N19 | Loan size band edges | The upper edge belongs to the lower band (exactly $50,000 is "Up to $50k") | Lower edge belongs to the lower band |
| N20 | Pandemic cohorts | FY2020 and FY2021 marked on every chart with a note | Leave them out of comparisons |
| N21 | Crisis highlight | FY2006 to FY2008 drawn in a stronger colour on Vintage curves | No highlight |
| N22 | Independent recount | validate.py recounts loans, charge-offs and dollars for FY2005, FY2015 and the latest cohort from the raw CSV with plain Python (no pandas); must match exactly or the job fails | H spot-checks one cohort by hand |
| N23 | Speed and size | Each page's data under 250 KB; PageSpeed mobile performance and accessibility at least 90 | 400 KB and at least 85 |
| N24 | Map and stack | us-atlas state boundaries (Census data, ISC licence); pinned versions Next 16.5.2, React 19.3.1, Recharts 3.11.3, pandas 3.1.2, eslint 9, Node 24, Python 3.14; the weekly update job skips new eslint major versions for now, since Next.js's lint add-ons support eslint 9 only, and TypeScript 6.1 and newer for now, since the lint tools support TypeScript below 6.1 only (eslint and versions changed by H before launch, 17 Dec 2026; TypeScript added by H on 23 Dec 2026; first approved as the same versions as UK Crime Atlas) | Census boundary file through mapshaper; the same versions as UK Crime Atlas |
| N25 | Fixed or variable rate | Shown for FY2010 onward only, because it is blank for 95% of FY2000 to 2009 loans; blanks from FY2010 as "Not recorded" (approved by H after M2, 16 Dec 2026) | All years with a "Not recorded" bar |
| N26 | Latest partial fiscal year | The latest cohort (FY2026 today, data to the as-of date) is shown greyed as still maturing (N11), marked as a partial year (approved by H after M2, 16 Dec 2026). The partial-year mark applies only when the data stops before the fiscal year ends; FY2026 runs to 30 Sep 2026, so it is not marked | Left out until the next data update |
| N27 | Values the rules don't cover | A loan status, business age answer, rate type or NAICS sector that no rule covers stops the job instead of being guessed (approved by H after M3, 16 Dec 2026) | Count it as "Not recorded" and note it |
| N28 | Rates on Risk drivers and States | Use mature cohorts only (N11), so young cohorts don't pull rates down; all-cohort figures stay in the data (approved by H after M3, 16 Dec 2026) | All cohorts |
| N29 | Territory table (N16) | PR, GU, VI, MP and AS; PW, FM and MH (independent countries) and AE (military mail) are left out and counted (approved by H after M3, 16 Dec 2026) | All of them in the table |
| N30 | Vintage quarter (N8) | 3 calendar months from each loan's approval date (approved by H after M3, 16 Dec 2026) | Fiscal quarters |
| N31 | Lenders with the same name | Lenders keep separate identities (N17); where a name belongs to more than one lender, the lender's home state is shown next to it (approved by H after M3, 16 Dec 2026) | Merge lenders by name |
| N32 | Borrower name scan (R14) | Labels the code writes itself (state codes, group names, field names) and numbers are set aside; every other output text is compared with every borrower name, and a match stops the job (approved by H after M3, 16 Dec 2026) | Compare every text, labels included |
| N33 | Overview headline numbers | All cohorts (FY2000 to the latest) as the big number, with the mature-cohort figure (N11) underneath (approved by H after M4, 16 Dec 2026) | Lead with the mature-cohort figure |
| N34 | Rules on Methodology | Each rule's approved choice in public wording, without approval notes, the owner's initial or city, and without the alternative not taken (approved by H after M4, 16 Dec 2026) | Show this file word for word, alternatives included |
| N35 | Navigation tabs | Only pages that are built get a tab; tabs are added milestone by milestone (approved by H after M4, 16 Dec 2026) | All six tabs now, unbuilt ones marked coming soon |
| N36 | Look | Same design as UK Crime Atlas, dark by default with a light switch (approved by H after M4, 16 Dec 2026) | Light by default |
| N37 | Page review before launch | The Preview screenshots job builds the site on GitHub and prints desktop and phone screenshots, dark and light, into the private job log; it is the review path and a build check until Vercel is connected at launch (approved by H after M4, 16 Dec 2026) | Wait for Vercel previews at launch |
| N38 | Vintage chart time axis | Labelled in years since approval with a tick every 5 years; the lines keep one point per quarter (N30) (approved by H after M5, 17 Dec 2026) | Label quarters |
| N39 | Vintage line styles | Solid red for FY2006 to FY2008, amber dashes for the pandemic years, grey dots for years less than 5 full years old, thin blue for all other years; year labels beside the red lines on wide screens only (approved by H after M5, 17 Dec 2026) | One colour shaded by year |
| N40 | Vintage milestone table | Each year's charge-off rate after 1, 3, 5 and 10 years, its latest point and its rate to date, newest first, with a dash where the year's loans have not all been on the books that long (approved by H after M5, 17 Dec 2026) | Chart only, no table |
| N41 | Picking a year on the vintage chart | Pointing at a line, tapping it, or choosing it from a Highlight a year menu brings that year forward and shows its figures (approved by H after M5, 17 Dec 2026) | A chart that does not respond |
| N42 | State map colours | 7 fixed bands of the FY2000 to FY2021 charge-off rate, 2.5 points wide, from under 10% to 22.5% and over, so a band means the same after each data refresh (approved by H after M6, 17 Dec 2026) | Bands that each hold the same number of states |
| N43 | Reading a state on the map | Pointing at a state, tapping it or moving to it with the Tab key shows its rate, loans and gap to the US rate; the full state table covers small states that are hard to tap (approved by H after M6, 17 Dec 2026) | A map that does not respond |
| N44 | State table | All 50 states and DC, highest FY2000 to FY2021 rate first, with those years' loans and rate, the gap to the US rate in points, and the loans and rate for all years (approved by H after M6, 17 Dec 2026) | A to Z order with FY2000 to FY2021 figures only |
| N45 | State page notes | A line under the map says a state's rate reflects the kinds of loans made there as well as its economy; territories get their own table, off the map; a note says the loans coded to Palau, Micronesia, the Marshall Islands or armed forces mail are left out (approved by H after M6, 17 Dec 2026) | No line about the kinds of loans |
| N46 | Risk drivers charts | One bar chart per feature (loan size, business age, Express or standard, fixed or variable rate, industry sector) for FY2000 to FY2021 loans, with the all-loans rate marked; bars above it red, below it blue; one shared scale, except the rate type chart, which covers FY2010 to FY2021 with its own scale and all-loans rate; size and age keep their natural order, sectors run highest rate first with loans that have no industry code last; groups with no FY2000 to FY2021 loans are left out (approved by H after M7, 17 Dec 2026; loan term taken out by H, 27 Dec 2026, because SBA's file appears to change a loan's length after a write-off) | One table of all features |
| N47 | Lender results | A lender is called "more charge-offs than expected" only when its rate is 2 points or more above the rate expected for its approval years and the gap is beyond chance (2 standard errors); "fewer than expected" the same way below; every other lender is "about as expected" (approved by H after M7, 17 Dec 2026) | The 2-point gap alone, with no chance test |
| N48 | Lender table | All lenders with 100 or more loans, with a search box and a filter by result, most loans first by default (also furthest above, furthest below, A to Z), 50 at a time (approved by H after M7, 17 Dec 2026) | The top 50 lenders by loans only |
| N49 | Risk drivers and Lenders notes | The Risk drivers page says each chart looks at one feature alone, that features overlap, and that a higher rate goes with a feature but does not show it caused the charge-offs; the Lenders page says the results describe past loans, are not a rating of any lender, and why most lenders come in below expected (approved by H after M7, 17 Dec 2026) | No notes |
| N50 | Speed check before launch | For M8, Lighthouse mobile scores run on GitHub's own server against the built site count for N23 (performance and accessibility at least 90); PageSpeed is checked again on the live site at launch (M9); no preview link goes online before launch (approved by H after M8, 17 Dec 2026) | A preview link online before launch |
