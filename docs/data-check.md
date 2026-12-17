# Data check (M3)

SBA 7(a) files as of 2026-09-30. Written by pipeline/ingest.py; the checks at the end by pipeline/validate.py.
All counts are disbursed 7(a) loans after the rules in docs/RULES.md. Money is nominal (R15).

## 1. Rows

| Step | Rows |
|---|---:|
| Rows in the 3 files | 1,639,728 |
| Dropped: exact duplicate row (N7) | 1,810 |
| Dropped: not 7(a) (R1) | 0 |
| Dropped: approved before FY2000 (R2) | 0 |
| Dropped: cancelled (CANCLD, R3) | 200,652 |
| Dropped: committed, never disbursed (COMMIT, R3) | 21,517 |
| Kept: disbursed 7(a) loans, FY2000 on | 1,415,749 |

Charge-offs with no date: 26; dated before approval: 0. Both count in the headline rates and are left out of the curves (N10). Charge-offs dated after the as-of date: 20.

## 2. Headline

| Loans | Count | Approved | Charge-offs | Charge-off rate | Loss rate |
|---|---:|---:|---:|---:|---:|
| All cohorts | 1,415,749 | $466.27bn | 187,006 | 13.21% | 4.42% |
| Mature cohorts only (N11) | 1,168,225 | $339.25bn | 181,841 | 15.57% | 5.89% |

## 3. Cohorts (approval fiscal year, N6)

| FY | Loans | Approved | Charge-offs | Charge-off rate | Loss rate | Open share | Flags |
|---|---:|---:|---:|---:|---:|---:|---|
| 2000 | 37,600 | $9.00bn | 5,555 | 14.77% | 9.36% | 0.2% |  |
| 2001 | 37,320 | $8.55bn | 5,445 | 14.59% | 8.95% | 0.2% |  |
| 2002 | 45,184 | $10.57bn | 6,073 | 13.44% | 7.20% | 0.3% |  |
| 2003 | 59,108 | $9.69bn | 9,096 | 15.39% | 7.31% | 0.3% |  |
| 2004 | 71,282 | $11.77bn | 13,162 | 18.46% | 8.61% | 0.4% |  |
| 2005 | 84,425 | $13.21bn | 20,675 | 24.49% | 13.45% | 0.5% |  |
| 2006 | 86,565 | $12.75bn | 27,788 | 32.10% | 19.85% | 0.6% | crisis |
| 2007 | 88,262 | $12.58bn | 32,407 | 36.72% | 23.92% | 0.6% | crisis |
| 2008 | 61,607 | $11.10bn | 18,657 | 30.28% | 18.59% | 1.1% | crisis |
| 2009 | 36,629 | $8.14bn | 5,392 | 14.72% | 8.04% | 1.3% |  |
| 2010 | 39,909 | $10.18bn | 3,668 | 9.19% | 4.74% | 1.5% |  |
| 2011 | 45,586 | $16.20bn | 3,147 | 6.90% | 3.31% | 2.1% |  |
| 2012 | 38,854 | $13.22bn | 2,444 | 6.29% | 3.03% | 2.7% |  |
| 2013 | 40,385 | $15.45bn | 2,422 | 6.00% | 2.76% | 3.9% |  |
| 2014 | 45,908 | $16.84bn | 2,942 | 6.41% | 2.84% | 4.3% |  |
| 2015 | 55,372 | $20.31bn | 3,812 | 6.88% | 3.04% | 5.5% |  |
| 2016 | 56,745 | $21.60bn | 4,111 | 7.24% | 2.89% | 8.0% |  |
| 2017 | 56,062 | $23.05bn | 4,398 | 7.84% | 3.00% | 15.0% |  |
| 2018 | 54,172 | $22.81bn | 4,403 | 8.13% | 2.78% | 20.8% |  |
| 2019 | 45,658 | $20.55bn | 3,207 | 7.02% | 2.31% | 28.9% |  |
| 2020 | 36,443 | $19.50bn | 1,590 | 4.36% | 1.20% | 35.4% | pandemic |
| 2021 | 45,149 | $32.18bn | 1,447 | 3.20% | 0.82% | 49.4% | pandemic |
| 2022 | 41,766 | $23.23bn | 1,953 | 4.68% | 1.15% | 66.4% | still maturing |
| 2023 | 50,244 | $24.49bn | 2,150 | 4.28% | 0.97% | 77.0% | still maturing |
| 2024 | 60,121 | $27.19bn | 882 | 1.47% | 0.30% | 87.6% | still maturing |
| 2025 | 60,738 | $31.43bn | 177 | 0.29% | 0.05% | 95.0% | still maturing |
| 2026 | 34,655 | $20.68bn | 3 | 0.01% | 0.00% | 99.3% | still maturing, latest |

## 4. Vintage curves (charge-off rate after 4, 12, 20 and 40 quarters, N9)

| FY | 1 year | 3 years | 5 years | 10 years | Last point |
|---|---:|---:|---:|---:|---|
| 2000 | 0.02% | 3.23% | 6.30% | 12.97% | 14.77% at 104 quarters |
| 2001 | 0.02% | 2.89% | 5.84% | 12.76% | 14.59% at 100 quarters |
| 2002 | 0.05% | 1.47% | 6.44% | 11.47% | 13.44% at 96 quarters |
| 2003 | 0.15% | 2.88% | 7.62% | 13.70% | 15.39% at 92 quarters |
| 2004 | 0.11% | 3.86% | 9.26% | 16.54% | 18.46% at 88 quarters |
| 2005 | 0.14% | 4.93% | 13.17% | 22.47% | 24.48% at 84 quarters |
| 2006 | 0.17% | 8.38% | 22.27% | 30.77% | 32.10% at 80 quarters |
| 2007 | 0.39% | 13.17% | 27.54% | 35.73% | 36.71% at 76 quarters |
| 2008 | 0.35% | 12.80% | 21.26% | 29.34% | 30.28% at 72 quarters |
| 2009 | 0.12% | 5.04% | 8.38% | 14.03% | 14.71% at 68 quarters |
| 2010 | 0.04% | 2.34% | 4.89% | 8.72% | 9.18% at 64 quarters |
| 2011 | 0.05% | 1.52% | 3.65% | 6.38% | 6.87% at 60 quarters |
| 2012 | 0.02% | 1.36% | 3.28% | 5.83% | 6.25% at 56 quarters |
| 2013 | 0.05% | 1.27% | 3.07% | 5.59% | 5.96% at 52 quarters |
| 2014 | 0.07% | 1.39% | 3.51% | 6.07% | 6.37% at 48 quarters |
| 2015 | 0.05% | 1.65% | 3.85% | 6.59% | 6.80% at 44 quarters |
| 2016 | 0.05% | 2.02% | 3.86% | 7.08% | 7.08% at 40 quarters |
| 2017 | 0.04% | 1.89% | 4.30% | – | 7.58% at 36 quarters |
| 2018 | 0.11% | 1.66% | 4.65% | – | 7.67% at 32 quarters |
| 2019 | 0.06% | 1.52% | 3.89% | – | 6.36% at 28 quarters |
| 2020 | 0.01% | 0.82% | 2.57% | – | 3.65% at 24 quarters |
| 2021 | 0.01% | 0.73% | 2.60% | – | 2.60% at 20 quarters |
| 2022 | 0.06% | 1.90% | – | – | 3.62% at 16 quarters |
| 2023 | 0.04% | 2.88% | – | – | 2.88% at 12 quarters |
| 2024 | 0.05% | – | – | – | 0.69% at 8 quarters |
| 2025 | 0.03% | – | – | – | 0.03% at 4 quarters |
| 2026 | – | – | – | – | – |

## 5. Risk drivers (all cohorts, and mature cohorts only)

### Express against standard (N14)

| Group | Loans | Charge-off rate | Loss rate | Mature: loans | Mature: charge-off rate |
|---|---:|---:|---:|---:|---:|
| Express | 731,113 | 16.67% | 9.24% | 640,566 | 18.49% |
| Standard | 684,636 | 9.52% | 3.84% | 527,659 | 12.02% |

### Loan size (R13, N19)

| Group | Loans | Charge-off rate | Loss rate | Mature: loans | Mature: charge-off rate |
|---|---:|---:|---:|---:|---:|
| Up to $50k | 535,220 | 18.65% | 15.25% | 475,111 | 20.44% |
| $50k to $150k | 334,584 | 12.64% | 9.05% | 275,830 | 14.79% |
| $150k to $350k | 228,079 | 9.75% | 6.41% | 179,892 | 12.01% |
| $350k to $1M | 202,878 | 8.33% | 4.97% | 155,770 | 10.70% |
| Over $1M | 114,988 | 5.02% | 2.25% | 81,622 | 6.97% |

### Term (N12)

| Group | Loans | Charge-off rate | Loss rate | Mature: loans | Mature: charge-off rate |
|---|---:|---:|---:|---:|---:|
| Up to 5 years | 318,900 | 35.11% | 18.34% | 299,644 | 37.05% |
| 5 to 10 years | 825,073 | 7.53% | 4.87% | 643,457 | 9.02% |
| 10 to 20 years | 118,431 | 7.75% | 4.78% | 101,966 | 8.93% |
| Over 20 years | 153,345 | 2.42% | 1.04% | 123,158 | 3.00% |

### Business age (N13)

| Group | Loans | Charge-off rate | Loss rate | Mature: loans | Mature: charge-off rate |
|---|---:|---:|---:|---:|---:|
| New (under 2 years) | 384,002 | 13.14% | 5.00% | 300,202 | 16.05% |
| Existing (2 years or more) | 914,294 | 13.67% | 4.78% | 776,523 | 15.74% |
| Change of ownership | 46,214 | 1.91% | 0.85% | 20,543 | 3.52% |
| Not recorded | 71,239 | 15.03% | 5.03% | 70,957 | 15.09% |

### Fixed or variable rate, FY2010 on (N25)

| Group | Loans | Charge-off rate | Loss rate | Mature: loans | Mature: charge-off rate |
|---|---:|---:|---:|---:|---:|
| Fixed | 157,511 | 3.77% | 1.19% | 120,904 | 4.39% |
| Variable | 650,250 | 5.66% | 1.93% | 439,339 | 7.35% |
| Not recorded | 6 | – | – | 0 | – |

### Industry sector (R12, N15)

| Group | Loans | Charge-off rate | Loss rate | Mature: loans | Mature: charge-off rate |
|---|---:|---:|---:|---:|---:|
| 44-45 Retail trade | 214,976 | 16.52% | 5.42% | 185,923 | 18.73% |
| 72 Accommodation and food services | 174,777 | 13.42% | 4.57% | 143,576 | 15.99% |
| 23 Construction | 147,052 | 13.32% | 5.06% | 113,888 | 16.58% |
| 81 Other services (except public administration) | 135,997 | 13.53% | 4.68% | 111,658 | 16.07% |
| 54 Professional, scientific, and technical services | 135,989 | 11.73% | 3.72% | 111,933 | 13.76% |
| 62 Health care and social assistance | 118,828 | 7.20% | 2.62% | 95,212 | 8.74% |
| 31-33 Manufacturing | 108,249 | 12.19% | 4.51% | 93,650 | 13.87% |
| 42 Wholesale trade | 74,296 | 15.81% | 4.45% | 63,812 | 17.98% |
| 56 Administrative and support and waste management services | 72,401 | 13.08% | 4.69% | 57,773 | 15.96% |
| 48-49 Transportation and warehousing | 65,191 | 14.02% | 4.66% | 51,568 | 16.28% |
| 71 Arts, entertainment, and recreation | 37,840 | 12.57% | 4.77% | 28,666 | 16.00% |
| 53 Real estate and rental and leasing | 31,064 | 14.82% | 3.08% | 25,412 | 17.58% |
| 52 Finance and insurance | 23,833 | 12.55% | 2.72% | 19,454 | 15.07% |
| 51 Information | 18,800 | 16.62% | 5.23% | 16,468 | 18.59% |
| 61 Educational services | 18,426 | 11.87% | 3.63% | 14,451 | 14.62% |
| Not recorded | 16,922 | 16.00% | 10.61% | 16,922 | 16.00% |
| 11 Agriculture, forestry, fishing and hunting | 15,776 | 7.40% | 3.08% | 13,424 | 8.48% |
| 21 Mining, quarrying, and oil and gas extraction | 3,040 | 7.93% | 3.70% | 2,669 | 8.92% |
| 22 Utilities | 1,337 | 9.95% | 3.46% | 1,033 | 11.81% |
| 55 Management of companies and enterprises | 681 | 5.43% | 0.74% | 532 | 6.95% |
| 92 Public administration | 274 | 14.60% | 2.58% | 201 | 19.40% |

## 6. States (R11, N16)

### Five highest mature charge-off rates

| Group | Loans | Charge-off rate | Loss rate | Mature: loans | Mature: charge-off rate |
|---|---:|---:|---:|---:|---:|
| FL | 79,448 | 18.25% | 5.80% | 60,190 | 23.20% |
| NV | 12,230 | 18.49% | 6.06% | 9,664 | 22.62% |
| GA | 38,390 | 16.43% | 4.22% | 31,196 | 19.82% |
| DC | 2,724 | 16.59% | 4.83% | 2,192 | 19.53% |
| IL | 46,847 | 15.97% | 5.68% | 38,449 | 19.00% |

### Five lowest mature charge-off rates

| Group | Loans | Charge-off rate | Loss rate | Mature: loans | Mature: charge-off rate |
|---|---:|---:|---:|---:|---:|
| AK | 2,540 | 7.17% | 2.71% | 2,133 | 8.49% |
| WY | 2,718 | 7.21% | 3.05% | 2,329 | 8.16% |
| VT | 5,485 | 6.98% | 3.37% | 4,830 | 7.76% |
| MT | 7,580 | 6.40% | 2.55% | 6,774 | 6.98% |
| ND | 4,861 | 6.27% | 2.69% | 4,392 | 6.88% |

### Territories

| Group | Loans | Charge-off rate | Loss rate | Mature: loans | Mature: charge-off rate |
|---|---:|---:|---:|---:|---:|
| AS | 11 | – | – | 11 | – |
| GU | 870 | 6.32% | 2.30% | 838 | 6.56% |
| MP | 21 | – | – | 21 | – |
| PR | 13,342 | 10.79% | 6.23% | 11,196 | 12.78% |
| VI | 325 | 12.00% | 3.49% | 258 | 14.73% |

Left out of the map and the territory table (N16): PW 6, FM 4, MH 3, AE 2.

## 7. Lenders (R10, N17, N18)

874 lenders have at least 100 loans and hold 1,349,108 loans. Lender identities found, by type: fdic 3,442, name 896, ncua 549.
18 names belong to more than one lender; those show the lender's home state (N31).

Ten largest by loans:

| Lender | ID type | Loans | Charge-off rate | Expected | Gap |
|---|---|---:|---:|---:|---:|
| Wells Fargo Bank National Association | fdic | 84,038 | 13.43% | 13.19% | 0.24% |
| The Huntington National Bank | fdic | 80,080 | 6.12% | 7.48% | -1.36% |
| JPMorgan Chase Bank, National Association | fdic | 76,029 | 18.17% | 16.81% | 1.36% |
| Bank of America, National Association | fdic | 75,897 | 28.10% | 21.74% | 6.36% |
| U.S. Bank, National Association | fdic | 60,980 | 12.48% | 14.07% | -1.59% |
| PNC Bank, National Association | fdic | 43,513 | 17.04% | 17.92% | -0.88% |
| Citizens Bank, National Association | fdic | 39,913 | 18.59% | 20.96% | -2.37% |
| TD Bank, National Association | fdic | 36,029 | 12.30% | 8.49% | 3.80% |
| Bank of Hope | fdic | 35,332 | 35.64% | 22.12% | 13.52% |
| Manufacturers and Traders Trust Company | fdic | 33,558 | 9.93% | 10.82% | -0.88% |

## 8. Checks (pipeline/validate.py)

| Check | Result | Detail |
|---|---|---|
| Rows reconcile: rows in = kept + dropped | pass | 1,639,728 = 1,415,749 + 223,979 |
| Rows read match the three files | pass | 1,639,728 |
| Cohorts add up to all kept loans | pass | 1,415,749 |
| Charge-offs add up across cohorts | pass | 187,006 |
| Status mix adds up in every cohort | pass |  |
| All rates are between 0% and 100% | pass |  |
| Curves never fall | pass |  |
| Each curve ends at or below its cohort's charge-off rate | pass |  |
| Driver 'sector' splits all its loans | pass | 1,415,749 of 1,415,749 |
| Driver 'size' splits all its loans | pass | 1,415,749 of 1,415,749 |
| Driver 'term' splits all its loans | pass | 1,415,749 of 1,415,749 |
| Driver 'business_age' splits all its loans | pass | 1,415,749 of 1,415,749 |
| Driver 'express' splits all its loans | pass | 1,415,749 of 1,415,749 |
| Driver 'rate_type' splits all its loans | pass | 807,767 of 807,767 |
| States + territories + left out = all kept loans | pass | 1,415,749 |
| Groups under 30 loans show no rate (R9) | pass |  |
| Lender table holds only lenders with 100+ loans (R10) | pass |  |
| Every data file is under 250 KB (N23) | pass |  |
| No borrower column in any output | pass |  |
| Recount FY2005 matches (N22) | pass | 84,425 loans, 20,675 charge-offs, $13,206,850,776.01 approved, $1,775,834,852.89 charged off |
| Recount FY2015 matches (N22) | pass | 55,372 loans, 3,812 charge-offs, $20,314,682,100.00 approved, $617,233,831.25 charged off |
| Recount FY2026 matches (N22) | pass | 34,655 loans, 3 charge-offs, $20,682,664,818.00 approved, $80,057.53 charged off |
| No output text equals a borrower name | pass | 854 texts checked against 1,320,476 names; 1 of the code's own labels (such as a state code) are also used as a borrower name |

23 of 23 checks passed.
