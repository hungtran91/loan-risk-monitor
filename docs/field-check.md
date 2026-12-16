# Field check: SBA 7(a) files

Written by `pipeline/field_check.py` from the real files, as of 2026-09-30. Milestone M2 (gate): H approves this report
and any rule change it calls for before M3.

Privacy (R14): borrower name, street, city, ZIP and SBA location ID show blank share only. Other columns list
their values only when they have at most 100 distinct values.

## 1. Files

| File | Rows | Columns | Exact duplicate rows (N7) | Encoding |
|---|---:|---:|---:|---|
| FOIA_7a_FY2000_FY2009_asof_260930.csv | 690,333 | 42 | 278 | utf-8 |
| FOIA_7a_FY2010_FY2019_asof_260930.csv | 545,751 | 42 | 1,136 | utf-8 |
| FOIA_7a_FY2020_Present_asof_260930.csv | 403,644 | 42 | 396 | utf-8 |

Total rows: 1,639,728.

## 2. Columns that differ between files

None: all 3 files have the same 42 columns.

## 3. Columns

### FY2000–2009

| Column | Type | Blank | Distinct | Min | Max |
|---|---|---:|---:|---|---|
| AsOfDate | date (%Y-%m-%d) | 0% | 1 | 2026-09-30 | 2026-09-30 |
| Program | text | 0% | 1 |  |  |
| LocationID | private (R14) | <0.1% | – | – | – |
| BorrName | private (R14) | 0% | – | – | – |
| BorrStreet | private (R14) | 0% | – | – | – |
| BorrCity | private (R14) | 0% | – | – | – |
| BorrState | text | 0% | 60 |  |  |
| BorrZip | private (R14) | 0% | – | – | – |
| BankName | text | <0.1% | 3,733 |  |  |
| BankFDICNumber | code (digits) | 10.2% | 3,045 | 35 | 91,359 |
| BankNCUANumber | code (digits) | 98.5% | 291 | 28 | 97,109 |
| BankStreet | text | <0.1% | 4,192 |  |  |
| BankCity | text | <0.1% | 2,686 |  |  |
| BankState | text | <0.1% | 60 |  |  |
| BankZip | code (digits) | <0.1% | 3,442 | 677 | 99,901 |
| GrossApproval | decimal | 0% | 14,878 | 55 | 3,400,000 |
| SBAGuaranteedApproval | decimal | 0% | 22,188 | 46.75 | 1,800,000 |
| ApprovalDate | date (%Y-%m-%d) | 0% | 2,915 | 1999-10-01 | 2009-09-30 |
| ApprovalFY | integer | 0% | 10 | 2000 | 2009 |
| FirstDisbursementDate | date (%Y-%m-%d) | 12.1% | 1,833 | 1999-10-31 | 2028-06-18 |
| ProcessingMethod | text | 0% | 21 |  |  |
| InitialInterestRate | decimal | 94.7% | 573 | 0 | 56 |
| FixedorVariableInterestInd | text | 94.7% | 2 |  |  |
| TermInMonths | decimal | 0% | 358 | 0 | 569 |
| NaicsCode | integer | 2.9% | 1,303 | 111110 | 928120 |
| NaicsDescription | text | 2.9% | 1,434 |  |  |
| FranchiseCode | mixed (99.9% numeric) | 94.3% | 2,276 |  |  |
| FranchiseName | text | 94.3% | 2,222 |  |  |
| ProjectCounty | text | <0.1% | 1,925 |  |  |
| ProjectState | text | 0% | 59 |  |  |
| SBADistrictOffice | text | 0% | 73 |  |  |
| CongressionalDistrict | code (digits) | 0.3% | 54 | 0 | 53 |
| BusinessType | text | <0.1% | 3 |  |  |
| BusinessAge | text | <0.1% | 8 |  |  |
| LoanStatus | text | 0% | 4 |  |  |
| PaidInFullDate | date (%Y-%m-%d) | 33.3% | 256 | 2005-05-31 | 2026-08-31 |
| ChargeOffDate | date (%Y-%m-%d) | 79.1% | 5,130 | 2000-08-01 | 2026-09-17 |
| GrossChargeOffAmount | decimal | 0% | 129,352 | 0 | 2.106e+06 |
| RevolverStatus | text | 0% | 2 |  |  |
| JobsSupported | decimal | 0% | 408 | 0 | 9,500 |
| CollateralInd | text | 0% | 2 |  |  |
| SoldSecMrktInd | text | 79.5% | 2 |  |  |

### FY2010–2019

| Column | Type | Blank | Distinct | Min | Max |
|---|---|---:|---:|---|---|
| AsOfDate | date (%Y-%m-%d) | 0% | 1 | 2026-09-30 | 2026-09-30 |
| Program | text | 0% | 1 |  |  |
| LocationID | private (R14) | <0.1% | – | – | – |
| BorrName | private (R14) | 0% | – | – | – |
| BorrStreet | private (R14) | 0% | – | – | – |
| BorrCity | private (R14) | 0% | – | – | – |
| BorrState | text | 0% | 58 |  |  |
| BorrZip | private (R14) | 0% | – | – | – |
| BankName | text | <0.1% | 2,853 |  |  |
| BankFDICNumber | code (digits) | 7.2% | 2,431 | 35 | 91,280 |
| BankNCUANumber | code (digits) | 96.8% | 452 | 28 | 97,103 |
| BankStreet | text | <0.1% | 3,012 |  |  |
| BankCity | text | <0.1% | 2,136 |  |  |
| BankState | text | <0.1% | 55 |  |  |
| BankZip | code (digits) | <0.1% | 2,607 | 613 | 99,901 |
| GrossApproval | decimal | 0% | 20,014 | 1,000 | 5,000,000 |
| SBAGuaranteedApproval | decimal | 0% | 26,978 | 500 | 4,500,000 |
| ApprovalDate | date (%Y-%m-%d) | 0% | 3,407 | 2009-10-01 | 2019-09-30 |
| ApprovalFY | integer | 0% | 10 | 2010 | 2019 |
| FirstDisbursementDate | date (%Y-%m-%d) | 12.3% | 3,677 | 2009-10-01 | 2026-06-17 |
| ProcessingMethod | text | 0% | 24 |  |  |
| InitialInterestRate | decimal | 0% | 1,799 | 0 | 13.5 |
| FixedorVariableInterestInd | text | 0% | 2 |  |  |
| TermInMonths | decimal | 0% | 342 | 0 | 847 |
| NaicsCode | integer | <0.1% | 1,268 | 111110 | 928120 |
| NaicsDescription | text | <0.1% | 1,256 |  |  |
| FranchiseCode | mixed (72.5% numeric) | 91.3% | 5,073 |  |  |
| FranchiseName | text | 91.3% | 4,444 |  |  |
| ProjectCounty | text | 0% | 1,899 |  |  |
| ProjectState | text | 0% | 58 |  |  |
| SBADistrictOffice | text | 0% | 67 |  |  |
| CongressionalDistrict | code (digits) | <0.1% | 54 | 0 | 53 |
| BusinessType | text | <0.1% | 3 |  |  |
| BusinessAge | text | 0.3% | 10 |  |  |
| LoanStatus | text | 0% | 5 |  |  |
| PaidInFullDate | date (%Y-%m-%d) | 27.1% | 202 | 2009-11-01 | 2026-08-31 |
| ChargeOffDate | date (%Y-%m-%d) | 93.7% | 3,655 | 2010-06-15 | 2026-10-01 |
| GrossChargeOffAmount | decimal | 0% | 33,386 | 0 | 4.706e+06 |
| RevolverStatus | text | 0% | 2 |  |  |
| JobsSupported | decimal | <0.1% | 312 | 0 | 2,150 |
| CollateralInd | text | 0% | 2 |  |  |
| SoldSecMrktInd | text | 76.5% | 2 |  |  |

### FY2020–Present

| Column | Type | Blank | Distinct | Min | Max |
|---|---|---:|---:|---|---|
| AsOfDate | date (%Y-%m-%d) | 0% | 1 | 2026-09-30 | 2026-09-30 |
| Program | text | 0% | 1 |  |  |
| LocationID | private (R14) | 0% | – | – | – |
| BorrName | private (R14) | 0% | – | – | – |
| BorrStreet | private (R14) | 0% | – | – | – |
| BorrCity | private (R14) | 0% | – | – | – |
| BorrState | text | 0% | 54 |  |  |
| BorrZip | private (R14) | 0% | – | – | – |
| BankName | text | 0% | 2,185 |  |  |
| BankFDICNumber | code (digits) | 10.6% | 1,872 | 58 | 91,005 |
| BankNCUANumber | code (digits) | 97.1% | 324 | 28 | 97,103 |
| BankStreet | text | 0% | 2,285 |  |  |
| BankCity | text | 0% | 1,671 |  |  |
| BankState | text | 0% | 54 |  |  |
| BankZip | code (digits) | 0% | 1,998 | 613 | 99,701 |
| GrossApproval | decimal | 0% | 21,687 | 1,000 | 5,000,000 |
| SBAGuaranteedApproval | decimal | 0% | 29,987 | 0 | 4,500,000 |
| ApprovalDate | date (%Y-%m-%d) | 0% | 2,367 | 2019-10-01 | 2026-09-30 |
| ApprovalFY | integer | 0% | 7 | 2020 | 2026 |
| FirstDisbursementDate | date (%Y-%m-%d) | 18.4% | 2,447 | 1996-10-04 | 2027-04-05 |
| ProcessingMethod | text | 0% | 19 |  |  |
| InitialInterestRate | decimal | <0.1% | 1,690 | 0 | 16.5 |
| FixedorVariableInterestInd | text | <0.1% | 2 |  |  |
| TermInMonths | decimal | 0% | 348 | 0 | 420 |
| NaicsCode | integer | 0% | 1,159 | 111110 | 928120 |
| NaicsDescription | text | <0.1% | 1,132 |  |  |
| FranchiseCode | text | 87.9% | 3,792 |  |  |
| FranchiseName | text | 88.0% | 3,631 |  |  |
| ProjectCounty | text | 0% | 1,860 |  |  |
| ProjectState | text | 0% | 54 |  |  |
| SBADistrictOffice | text | 0% | 67 |  |  |
| CongressionalDistrict | code (digits) | <0.1% | 54 | 0 | 53 |
| BusinessType | text | <0.1% | 3 |  |  |
| BusinessAge | text | <0.1% | 5 |  |  |
| LoanStatus | text | 0% | 5 |  |  |
| PaidInFullDate | date (%Y-%m-%d) | 81.5% | 81 | 2019-12-31 | 2026-08-31 |
| ChargeOffDate | date (%Y-%m-%d) | 98.0% | 1,064 | 2020-07-06 | 2026-10-01 |
| GrossChargeOffAmount | decimal | 0% | 7,700 | 0 | 4.633e+06 |
| RevolverStatus | text | 0% | 2 |  |  |
| JobsSupported | decimal | <0.1% | 288 | 0 | 650 |
| CollateralInd | text | 0% | 2 |  |  |
| SoldSecMrktInd | text | 69.9% | 1 |  |  |

## 4. Code values

Every value of each column with at most 100 distinct values, counted per file.

### AsOfDate

| Value | FY2000–2009 | FY2010–2019 | FY2020–Present | All |
|---|---:|---:|---:|---:|
| 2026-09-30 | 690,333 | 545,751 | 403,644 | 1,639,728 |

### Program

| Value | FY2000–2009 | FY2010–2019 | FY2020–Present | All |
|---|---:|---:|---:|---:|
| 7A | 690,333 | 545,751 | 403,644 | 1,639,728 |

### BorrState

| Value | FY2000–2009 | FY2010–2019 | FY2020–Present | All |
|---|---:|---:|---:|---:|
| CA | 94,994 | 68,069 | 47,019 | 210,082 |
| TX | 52,096 | 41,841 | 30,991 | 124,928 |
| NY | 48,734 | 35,267 | 25,127 | 109,128 |
| FL | 36,283 | 26,347 | 30,228 | 92,858 |
| OH | 25,558 | 30,880 | 22,187 | 78,625 |
| PA | 32,213 | 17,552 | 13,699 | 63,464 |
| MI | 18,697 | 21,267 | 15,144 | 55,108 |
| IL | 23,058 | 17,994 | 13,842 | 54,894 |
| NJ | 24,035 | 15,248 | 13,806 | 53,089 |
| MA | 20,905 | 19,617 | 10,233 | 50,755 |
| GA | 17,404 | 14,916 | 12,054 | 44,374 |
| MN | 16,729 | 15,408 | 10,836 | 42,973 |
| WA | 16,841 | 14,524 | 11,282 | 42,647 |
| CO | 14,937 | 13,395 | 10,648 | 38,980 |
| WI | 14,812 | 14,540 | 7,302 | 36,654 |
| AZ | 14,788 | 11,078 | 8,075 | 33,941 |
| UT | 15,115 | 10,922 | 6,888 | 32,925 |
| IN | 11,636 | 12,011 | 7,909 | 31,556 |
| NC | 10,932 | 10,762 | 9,308 | 31,002 |
| MO | 12,758 | 9,964 | 6,736 | 29,458 |
| MD | 11,058 | 7,802 | 6,981 | 25,841 |
| VA | 10,341 | 8,369 | 6,973 | 25,683 |
| OR | 8,452 | 7,858 | 6,374 | 22,684 |
| CT | 10,672 | 6,145 | 5,212 | 22,029 |
| NH | 8,641 | 5,050 | 3,253 | 16,944 |
| TN | 6,983 | 4,881 | 4,903 | 16,767 |
| PR | 7,653 | 4,659 | 3,427 | 15,739 |
| ID | 6,445 | 5,222 | 3,779 | 15,446 |
| OK | 6,620 | 4,799 | 3,564 | 14,983 |
| NV | 5,917 | 4,158 | 4,109 | 14,184 |
| LA | 6,722 | 4,332 | 3,055 | 14,109 |
| KY | 5,777 | 4,985 | 3,258 | 14,020 |
| SC | 4,690 | 4,165 | 4,622 | 13,477 |
| KS | 6,034 | 4,348 | 3,025 | 13,407 |
| IA | 5,975 | 4,342 | 2,544 | 12,861 |
| RI | 7,549 | 3,345 | 1,455 | 12,349 |
| MS | 5,314 | 4,718 | 2,271 | 12,303 |
| AL | 4,313 | 3,867 | 2,879 | 11,059 |
| NE | 4,223 | 3,777 | 2,191 | 10,191 |
| ME | 4,123 | 3,318 | 2,115 | 9,556 |
| AR | 3,829 | 3,052 | 2,190 | 9,071 |
| MT | 4,028 | 2,984 | 1,424 | 8,436 |
| NM | 3,624 | 2,596 | 1,712 | 7,932 |
| HI | 2,824 | 3,082 | 1,000 | 6,906 |
| VT | 2,731 | 2,327 | 1,126 | 6,184 |
| ND | 2,665 | 1,870 | 861 | 5,396 |
| WV | 2,066 | 1,489 | 1,258 | 4,813 |
| DE | 1,866 | 1,473 | 1,348 | 4,687 |
| SD | 2,006 | 1,388 | 1,015 | 4,409 |
| DC | 1,497 | 903 | 873 | 3,273 |
| WY | 1,367 | 1,081 | 688 | 3,136 |
| AK | 1,027 | 1,190 | 705 | 2,922 |
| GU | 524 | 449 | 46 | 1,019 |
| VI | 206 | 104 | 94 | 404 |
| MP | 19 | 16 | 0 | 35 |
| AS | 13 | 1 | 0 | 14 |
| PW | 8 | 0 | 0 | 8 |
| MH | 3 | 1 | 0 | 4 |
| FM | 1 | 3 | 0 | 4 |
| AE | 2 | 0 | 0 | 2 |

### BankState

| Value | FY2000–2009 | FY2010–2019 | FY2020–Present | All |
|---|---:|---:|---:|---:|
| OH | 105,345 | 119,200 | 87,957 | 312,502 |
| NC | 95,162 | 21,363 | 20,504 | 137,029 |
| CA | 55,833 | 35,178 | 25,202 | 116,213 |
| SD | 44,057 | 48,534 | 15,133 | 107,724 |
| DE | 43,769 | 36,512 | 24,515 | 104,796 |
| NY | 29,820 | 29,512 | 23,686 | 83,018 |
| UT | 22,481 | 20,721 | 15,150 | 58,352 |
| RI | 42,776 | 8,620 | 1,302 | 52,698 |
| TX | 20,756 | 16,229 | 8,678 | 45,663 |
| FL | 3,441 | 10,780 | 30,172 | 44,393 |
| VA | 35,776 | 4,825 | 3,323 | 43,924 |
| NJ | 21,559 | 6,753 | 13,295 | 41,607 |
| IL | 11,807 | 12,498 | 10,447 | 34,752 |
| MA | 6,979 | 19,193 | 7,869 | 34,041 |
| MO | 10,170 | 12,242 | 9,140 | 31,552 |
| WI | 9,363 | 12,088 | 6,243 | 27,694 |
| MN | 7,453 | 12,295 | 7,652 | 27,400 |
| ME | 4,897 | 5,892 | 16,114 | 26,903 |
| PA | 7,728 | 9,191 | 7,705 | 24,624 |
| IN | 6,937 | 8,943 | 8,334 | 24,214 |
| OR | 9,507 | 7,608 | 4,248 | 21,363 |
| AR | 6,302 | 10,325 | 3,991 | 20,618 |
| PR | 7,410 | 4,686 | 3,458 | 15,554 |
| WA | 4,489 | 5,966 | 4,365 | 14,820 |
| MT | 6,676 | 5,624 | 1,905 | 14,205 |
| GA | 2,167 | 6,295 | 5,376 | 13,838 |
| SC | 8,689 | 2,501 | 1,862 | 13,052 |
| MS | 4,568 | 4,873 | 3,222 | 12,663 |
| OK | 4,624 | 4,666 | 3,154 | 12,444 |
| TN | 4,592 | 3,883 | 3,895 | 12,370 |
| MI | 2,607 | 3,846 | 3,126 | 9,579 |
| IA | 4,185 | 3,034 | 1,546 | 8,765 |
| NE | 2,885 | 3,109 | 1,779 | 7,773 |
| AL | 3,517 | 2,494 | 1,685 | 7,696 |
| KS | 3,309 | 2,428 | 1,886 | 7,623 |
| LA | 2,665 | 2,685 | 1,911 | 7,261 |
| ND | 2,785 | 2,594 | 1,505 | 6,884 |
| CT | 3,311 | 1,587 | 1,145 | 6,043 |
| KY | 1,574 | 2,242 | 2,044 | 5,860 |
| HI | 2,283 | 2,940 | 571 | 5,794 |
| DC | 5,232 | 285 | 80 | 5,597 |
| CO | 2,038 | 1,408 | 1,303 | 4,749 |
| NM | 1,393 | 1,308 | 739 | 3,440 |
| AZ | 736 | 1,852 | 733 | 3,321 |
| VT | 1,191 | 1,364 | 566 | 3,121 |
| NH | 784 | 1,349 | 922 | 3,055 |
| MD | 891 | 1,142 | 817 | 2,850 |
| ID | 807 | 1,015 | 987 | 2,809 |
| WV | 1,231 | 574 | 893 | 2,698 |
| NV | 569 | 320 | 1,047 | 1,936 |
| AK | 406 | 428 | 258 | 1,092 |
| WY | 419 | 376 | 141 | 936 |
| GU | 329 | 372 | 44 | 745 |
| VI | 15 | 0 | 19 | 34 |
| (blank) | 20 | 1 | 0 | 21 |
| Java | 5 | 0 | 0 | 5 |
| ON | 3 | 1 | 0 | 4 |
| Maharashtra | 3 | 0 | 0 | 3 |
| Tel Aviv | 3 | 0 | 0 | 3 |
| Gujarat | 3 | 0 | 0 | 3 |
| Istanbul | 1 | 1 | 0 | 2 |

### ApprovalFY

| Value | FY2000–2009 | FY2010–2019 | FY2020–Present | All |
|---|---:|---:|---:|---:|
| 2007 | 99,606 | 0 | 0 | 99,606 |
| 2006 | 97,291 | 0 | 0 | 97,291 |
| 2005 | 95,900 | 0 | 0 | 95,900 |
| 2004 | 81,133 | 0 | 0 | 81,133 |
| 2025 | 0 | 0 | 78,078 | 78,078 |
| 2024 | 0 | 0 | 70,242 | 70,242 |
| 2008 | 69,437 | 0 | 0 | 69,437 |
| 2003 | 67,306 | 0 | 0 | 67,306 |
| 2016 | 0 | 64,074 | 0 | 64,074 |
| 2015 | 0 | 63,461 | 0 | 63,461 |
| 2017 | 0 | 62,430 | 0 | 62,430 |
| 2018 | 0 | 60,354 | 0 | 60,354 |
| 2023 | 0 | 0 | 57,362 | 57,362 |
| 2026 | 0 | 0 | 56,130 | 56,130 |
| 2011 | 0 | 53,710 | 0 | 53,710 |
| 2014 | 0 | 52,044 | 0 | 52,044 |
| 2019 | 0 | 51,907 | 0 | 51,907 |
| 2021 | 0 | 0 | 51,856 | 51,856 |
| 2002 | 51,666 | 0 | 0 | 51,666 |
| 2022 | 0 | 0 | 47,678 | 47,678 |
| 2010 | 0 | 47,000 | 0 | 47,000 |
| 2013 | 0 | 46,395 | 0 | 46,395 |
| 2012 | 0 | 44,376 | 0 | 44,376 |
| 2000 | 43,748 | 0 | 0 | 43,748 |
| 2001 | 42,958 | 0 | 0 | 42,958 |
| 2020 | 0 | 0 | 42,298 | 42,298 |
| 2009 | 41,288 | 0 | 0 | 41,288 |

### ProcessingMethod

| Value | FY2000–2009 | FY2010–2019 | FY2020–Present | All |
|---|---:|---:|---:|---:|
| SBA Express Program | 368,092 | 262,847 | 151,548 | 782,487 |
| Preferred Lenders Program | 152,964 | 175,693 | 222,815 | 551,472 |
| 7a General | 57,211 | 41,697 | 22,727 | 121,635 |
| Low Documentation Program | 49,105 | 0 | 0 | 49,105 |
| Community Express | 39,452 | 5,468 | 0 | 44,920 |
| Small Loan Advantage Initiative | 0 | 31,522 | 0 | 31,522 |
| Certified Lenders Program | 8,691 | 2,653 | 0 | 11,344 |
| Patriot Express Loans | 4,454 | 6,247 | 0 | 10,701 |
| Community Advantage Initiative | 0 | 5,853 | 2,614 | 8,467 |
| International Trade Loans | 3,078 | 1,530 | 1,253 | 5,861 |
| Working Capital CAPLine | 33 | 3,205 | 1,121 | 4,359 |
| Rural Loan Initiative | 1,128 | 3,096 | 0 | 4,224 |
| Gulf Opportunity Pilot Loan Program | 1,565 | 1,720 | 0 | 3,285 |
| Export Express | 1,253 | 1,419 | 196 | 2,868 |
| 7a with EWCP | 1,415 | 1,002 | 199 | 2,616 |
| Preferred Lenders with EWCP | 571 | 658 | 337 | 1,566 |
| Contract CAPLine | 440 | 572 | 221 | 1,233 |
| Builders CAPLine | 243 | 154 | 140 | 537 |
| Seasonal CAPLine | 162 | 221 | 113 | 496 |
| Small Asset Base Line of Credit (CAPLine) | 352 | 48 | 0 | 400 |
| 7(a) WCP | 0 | 0 | 155 | 155 |
| Dealer Floor Plan Loans | 14 | 125 | 0 | 139 |
| Export Import Harmonization  (EXIM) | 61 | 11 | 0 | 72 |
| Community Advantage Recovery Loan | 0 | 0 | 67 | 67 |
| Preferred Lenders with WCP | 0 | 0 | 65 | 65 |
| Certified Lenders Program with EWCP | 49 | 3 | 0 | 52 |
| PLP MARC | 0 | 0 | 47 | 47 |
| Community Advantage International Trade | 0 | 5 | 9 | 14 |
| MARC 7a General | 0 | 0 | 12 | 12 |
| Community Advantage RLOC | 0 | 0 | 5 | 5 |
| SBA Express Bridge Loan | 0 | 2 | 0 | 2 |

### FixedorVariableInterestInd

| Value | FY2000–2009 | FY2010–2019 | FY2020–Present | All |
|---|---:|---:|---:|---:|
| V | 32,091 | 430,002 | 341,387 | 803,480 |
| (blank) | 653,699 | 0 | 8 | 653,707 |
| F | 4,543 | 115,749 | 62,249 | 182,541 |

### ProjectState

| Value | FY2000–2009 | FY2010–2019 | FY2020–Present | All |
|---|---:|---:|---:|---:|
| CA | 95,030 | 68,083 | 47,037 | 210,150 |
| TX | 52,033 | 41,789 | 30,967 | 124,789 |
| NY | 48,793 | 35,314 | 25,118 | 109,225 |
| FL | 36,237 | 26,285 | 30,217 | 92,739 |
| OH | 25,577 | 30,909 | 22,194 | 78,680 |
| PA | 32,220 | 17,553 | 13,696 | 63,469 |
| MI | 18,707 | 21,275 | 15,150 | 55,132 |
| IL | 23,067 | 18,009 | 13,848 | 54,924 |
| NJ | 24,019 | 15,235 | 13,808 | 53,062 |
| MA | 20,902 | 19,623 | 10,244 | 50,769 |
| GA | 17,387 | 14,917 | 12,048 | 44,352 |
| MN | 16,742 | 15,410 | 10,838 | 42,990 |
| WA | 16,828 | 14,511 | 11,288 | 42,627 |
| CO | 14,956 | 13,403 | 10,651 | 39,010 |
| WI | 14,828 | 14,555 | 7,308 | 36,691 |
| AZ | 14,767 | 11,072 | 8,073 | 33,912 |
| UT | 15,157 | 10,927 | 6,886 | 32,970 |
| IN | 11,644 | 12,020 | 7,909 | 31,573 |
| NC | 10,922 | 10,743 | 9,304 | 30,969 |
| MO | 12,759 | 9,965 | 6,734 | 29,458 |
| MD | 11,054 | 7,798 | 6,977 | 25,829 |
| VA | 10,314 | 8,381 | 6,973 | 25,668 |
| OR | 8,458 | 7,850 | 6,369 | 22,677 |
| CT | 10,683 | 6,150 | 5,213 | 22,046 |
| NH | 8,654 | 5,056 | 3,252 | 16,962 |
| TN | 6,968 | 4,861 | 4,896 | 16,725 |
| PR | 7,653 | 4,662 | 3,427 | 15,742 |
| ID | 6,440 | 5,216 | 3,787 | 15,443 |
| OK | 6,614 | 4,796 | 3,562 | 14,972 |
| NV | 5,921 | 4,168 | 4,108 | 14,197 |
| LA | 6,729 | 4,334 | 3,058 | 14,121 |
| KY | 5,775 | 4,984 | 3,259 | 14,018 |
| SC | 4,659 | 4,161 | 4,623 | 13,443 |
| KS | 6,037 | 4,355 | 3,026 | 13,418 |
| IA | 5,970 | 4,340 | 2,546 | 12,856 |
| RI | 7,564 | 3,345 | 1,452 | 12,361 |
| MS | 5,316 | 4,721 | 2,273 | 12,310 |
| AL | 4,307 | 3,863 | 2,877 | 11,047 |
| NE | 4,219 | 3,778 | 2,191 | 10,188 |
| ME | 4,120 | 3,322 | 2,112 | 9,554 |
| AR | 3,841 | 3,046 | 2,189 | 9,076 |
| MT | 4,027 | 2,985 | 1,423 | 8,435 |
| NM | 3,613 | 2,595 | 1,712 | 7,920 |
| HI | 2,822 | 3,085 | 1,001 | 6,908 |
| VT | 2,733 | 2,327 | 1,125 | 6,185 |
| ND | 2,659 | 1,874 | 864 | 5,397 |
| WV | 2,070 | 1,488 | 1,258 | 4,816 |
| DE | 1,869 | 1,471 | 1,349 | 4,689 |
| SD | 2,002 | 1,391 | 1,014 | 4,407 |
| DC | 1,503 | 906 | 875 | 3,284 |
| WY | 1,363 | 1,076 | 691 | 3,130 |
| AK | 1,026 | 1,194 | 705 | 2,925 |
| GU | 524 | 450 | 46 | 1,020 |
| VI | 207 | 103 | 93 | 403 |
| MP | 19 | 16 | 0 | 35 |
| AS | 13 | 1 | 0 | 14 |
| PW | 8 | 0 | 0 | 8 |
| MH | 3 | 1 | 0 | 4 |
| FM | 1 | 3 | 0 | 4 |

### SBADistrictOffice

| Value | FY2000–2009 | FY2010–2019 | FY2020–Present | All |
|---|---:|---:|---:|---:|
| COLUMBUS DISTRICT OFFICE | 25,579 | 30,913 | 22,189 | 78,681 |
| LOS ANGELES DISTRICT OFFICE | 35,775 | 23,077 | 15,289 | 74,141 |
| NEW YORK DISTRICT OFFICE | 31,189 | 20,957 | 18,369 | 70,515 |
| SOUTH FLORIDA DISTRICT OFFICE | 25,727 | 18,753 | 22,142 | 66,622 |
| MICHIGAN DISTRICT OFFICE | 18,681 | 21,273 | 15,145 | 55,099 |
| ILLINOIS DISTRICT OFFICE | 23,043 | 18,014 | 13,848 | 54,905 |
| NEW JERSEY DISTRICT OFFICE | 24,032 | 15,223 | 13,795 | 53,050 |
| MASSACHUSETTS DISTRICT OFFICE | 20,898 | 19,630 | 10,245 | 50,773 |
| DALLAS / FT WORTH DISTRICT OFFICE | 21,127 | 16,566 | 12,774 | 50,467 |
| GEORGIA DISTRICT OFFICE | 17,251 | 14,915 | 12,045 | 44,211 |
| SEATTLE DISTRICT OFFICE | 17,396 | 15,024 | 11,224 | 43,644 |
| MINNESOTA DISTRICT OFFICE | 16,715 | 15,409 | 10,838 | 42,962 |
| SANTA ANA DISTRICT OFFICE | 17,285 | 14,151 | 10,595 | 42,031 |
| PHILADELPHIA DISTRICT OFFICE | 19,360 | 12,758 | 9,631 | 41,749 |
| COLORADO DISTRICT OFFICE | 14,923 | 13,396 | 10,655 | 38,974 |
| SAN FRANCISCO DISTRICT OFFICE | 16,960 | 12,788 | 8,189 | 37,937 |
| WISCONSIN DISTRICT OFFICE | 14,825 | 14,557 | 7,309 | 36,691 |
| HOUSTON DISTRICT OFFICE | 14,997 | 12,511 | 9,118 | 36,626 |
| ARIZONA DISTRICT OFFICE | 14,744 | 11,073 | 8,073 | 33,890 |
| UTAH DISTRICT OFFICE | 15,215 | 10,945 | 6,889 | 33,049 |
| INDIANA DISTRICT OFFICE | 11,630 | 12,016 | 7,911 | 31,557 |
| NORTH CAROLINA DISTRICT OFFICE | 10,920 | 10,740 | 9,298 | 30,958 |
| NORTH FLORIDA DISTRICT OFFICE | 10,496 | 7,523 | 8,080 | 26,099 |
| PORTLAND DISTRICT OFFICE | 9,435 | 8,689 | 7,118 | 25,242 |
| SAN ANTONIO DISTRICT OFFICE | 8,494 | 8,125 | 6,443 | 23,062 |
| KANSAS CITY DISTRICT OFFICE | 9,586 | 7,945 | 5,421 | 22,952 |
| CONNECTICUT DISTRICT OFFICE | 10,688 | 6,149 | 5,210 | 22,047 |
| PITTSBURGH DISTRICT OFFICE | 12,840 | 4,794 | 4,056 | 21,690 |
| BUFFALO DISTRICT OFFICE | 9,152 | 7,660 | 3,704 | 20,516 |
| SAN DIEGO DISTRICT OFFICE | 9,028 | 6,569 | 4,750 | 20,347 |
| WASHINGTON DISTRICT OFFICE | 8,392 | 6,121 | 5,485 | 19,998 |
| SACRAMENTO DISTRICT OFFICE | 7,861 | 6,269 | 4,892 | 19,022 |
| SYRACUSE DISTRICT OFFICE | 8,431 | 6,709 | 3,062 | 18,202 |
| BALTIMORE DISTRICT OFFICE | 7,219 | 5,499 | 4,892 | 17,610 |
| RICHMOND DISTRICT OFFICE | 7,251 | 5,457 | 4,452 | 17,160 |
| NEW HAMPSHIRE DISTRICT OFFICE | 8,638 | 5,052 | 3,255 | 16,945 |
| TENNESSEE DISTRICT OFFICE | 7,001 | 4,864 | 4,889 | 16,754 |
| FRESNO DISTRICT OFFICE | 8,142 | 5,242 | 3,333 | 16,717 |
| PUERTO RICO AND USVI DISTRICT OFFICE | 7,860 | 4,767 | 3,520 | 16,147 |
| OKLAHOMA DISTRICT OFFICE | 6,619 | 4,793 | 3,560 | 14,972 |
| NEVADA DISTRICT OFFICE | 5,914 | 4,159 | 4,110 | 14,183 |
| LOUISIANA DISTRICT OFFICE | 6,707 | 4,335 | 3,056 | 14,098 |
| ST. LOUIS DISTRICT OFFICE | 6,432 | 4,612 | 3,043 | 14,087 |
| KENTUCKY DISTRICT OFFICE | 5,782 | 4,988 | 3,261 | 14,031 |
| SOUTH CAROLINA DISTRICT OFFICE | 4,671 | 4,162 | 4,622 | 13,455 |
| DES MOINES DISTRICT OFFICE | 5,978 | 4,343 | 2,546 | 12,867 |
| RHODE ISLAND DISTRICT OFFICE | 7,579 | 3,343 | 1,448 | 12,370 |
| MISSISSIPPI DISTRICT OFFICE | 5,315 | 4,717 | 2,275 | 12,307 |
| BOISE DISTRICT OFFICE | 4,884 | 3,857 | 3,100 | 11,841 |
| ALABAMA DISTRICT OFFICE | 4,360 | 3,864 | 2,876 | 11,100 |
| NEBRASKA DISTRICT OFFICE | 4,232 | 3,782 | 2,192 | 10,206 |
| MAINE DISTRICT OFFICE | 4,125 | 3,322 | 2,113 | 9,560 |
| ARKANSAS DISTRICT OFFICE | 3,943 | 3,048 | 2,187 | 9,178 |
| MONTANA DISTRICT OFFICE | 4,025 | 2,984 | 1,425 | 8,434 |
| HAWAII DISTRICT OFFICE | 3,385 | 3,560 | 1,046 | 7,991 |
| NEW MEXICO DISTRICT OFFICE | 3,623 | 2,594 | 1,712 | 7,929 |
| VERMONT DISTRICT OFFICE | 2,746 | 2,327 | 1,125 | 6,198 |
| WICHITA DISTRICT OFFICE | 2,782 | 1,755 | 1,299 | 5,836 |
| LUBBOCK DISTRICT OFFICE | 2,852 | 1,832 | 1,141 | 5,825 |
| NORTH DAKOTA DISTRICT OFFICE | 2,709 | 1,874 | 864 | 5,447 |
| WEST VIRGINIA DISTRICT OFFICE | 2,069 | 1,488 | 1,261 | 4,818 |
| DELAWARE DISTRICT OFFICE | 1,868 | 1,473 | 1,351 | 4,692 |
| LOWER RIO GRANDE VALLEY DISTRICT OFFICE | 2,141 | 1,641 | 882 | 4,664 |
| SOUTH DAKOTA DISTRICT OFFICE | 2,009 | 1,392 | 1,014 | 4,415 |
| EL PASO DISTRICT OFFICE | 2,351 | 1,113 | 604 | 4,068 |
| WYOMING DISTRICT OFFICE | 1,365 | 1,077 | 694 | 3,136 |
| ALASKA DISTRICT OFFICE | 1,023 | 1,193 | 704 | 2,920 |
| HAZARD LOWDOC PROCESSING CENTER | 44 | 0 | 0 | 44 |
| SACRAMENTO LOWDOC PROCESSING CENTER | 10 | 0 | 0 | 10 |
| FRESNO COMMERCIAL LOAN SERVICING CENTER | 1 | 0 | 0 | 1 |
| LITTLE ROCK COMMERCIAL LOAN SERVICING CENTER | 1 | 0 | 0 | 1 |
| PHILADELPHIA REGIONAL OFFICE | 1 | 0 | 0 | 1 |
| MILWAUKEE | 1 | 0 | 0 | 1 |

### CongressionalDistrict

| Value | FY2000–2009 | FY2010–2019 | FY2020–Present | All |
|---|---:|---:|---:|---:|
| 01 | 88,326 | 69,556 | 49,459 | 207,341 |
| 02 | 73,396 | 58,601 | 40,229 | 172,226 |
| 03 | 61,370 | 51,559 | 38,853 | 151,782 |
| 04 | 50,656 | 40,909 | 32,733 | 124,298 |
| 06 | 41,016 | 34,336 | 25,423 | 100,775 |
| 07 | 40,052 | 34,281 | 25,279 | 99,612 |
| 05 | 40,431 | 32,497 | 24,636 | 97,564 |
| 08 | 27,018 | 22,652 | 17,786 | 67,456 |
| 00 | 25,358 | 18,314 | 11,551 | 55,223 |
| 09 | 21,018 | 18,394 | 13,942 | 53,354 |
| 10 | 16,866 | 14,274 | 10,981 | 42,121 |
| 11 | 15,126 | 13,647 | 10,905 | 39,678 |
| 12 | 14,082 | 11,846 | 8,659 | 34,587 |
| 14 | 11,122 | 8,488 | 6,729 | 26,339 |
| 13 | 11,490 | 7,653 | 5,881 | 25,024 |
| 24 | 10,955 | 7,588 | 5,547 | 24,090 |
| 17 | 8,761 | 6,196 | 5,587 | 20,544 |
| 16 | 9,419 | 6,013 | 4,567 | 19,999 |
| 25 | 7,873 | 5,731 | 4,620 | 18,224 |
| 18 | 7,742 | 5,475 | 4,697 | 17,914 |
| 20 | 7,379 | 5,587 | 4,121 | 17,087 |
| 27 | 7,560 | 5,590 | 3,791 | 16,941 |
| 21 | 6,504 | 5,444 | 4,310 | 16,258 |
| 26 | 6,887 | 4,872 | 3,860 | 15,619 |
| 15 | 6,132 | 4,343 | 3,504 | 13,979 |
| 28 | 6,019 | 3,863 | 2,503 | 12,385 |
| 22 | 5,228 | 3,893 | 2,606 | 11,727 |
| 19 | 4,684 | 3,517 | 2,896 | 11,097 |
| 23 | 4,660 | 3,533 | 2,594 | 10,787 |
| 33 | 4,937 | 3,101 | 1,913 | 9,951 |
| 34 | 4,404 | 2,655 | 1,266 | 8,325 |
| 45 | 3,067 | 2,598 | 1,807 | 7,472 |
| 30 | 3,315 | 2,330 | 1,649 | 7,294 |
| 49 | 2,969 | 2,448 | 1,709 | 7,126 |
| 38 | 2,645 | 1,967 | 1,328 | 5,940 |
| 32 | 2,603 | 1,924 | 1,186 | 5,713 |
| 31 | 1,952 | 1,657 | 1,511 | 5,120 |
| 39 | 1,962 | 1,659 | 1,097 | 4,718 |
| 51 | 2,110 | 1,447 | 1,003 | 4,560 |
| 29 | 2,149 | 1,342 | 898 | 4,389 |
| 52 | 1,771 | 1,375 | 1,054 | 4,200 |
| 42 | 1,544 | 1,294 | 1,094 | 3,932 |
| 36 | 1,481 | 1,363 | 1,062 | 3,906 |
| 35 | 1,469 | 1,314 | 915 | 3,698 |
| 50 | 1,724 | 1,051 | 797 | 3,572 |
| 37 | 1,744 | 1,073 | 649 | 3,466 |
| 47 | 1,576 | 1,066 | 742 | 3,384 |
| 46 | 1,461 | 1,133 | 727 | 3,321 |
| 48 | 1,302 | 939 | 689 | 2,930 |
| 41 | 1,036 | 876 | 722 | 2,634 |
| 40 | 1,207 | 818 | 487 | 2,512 |
| (blank) | 2,357 | 29 | 30 | 2,416 |
| 43 | 1,123 | 778 | 448 | 2,349 |
| 44 | 725 | 467 | 324 | 1,516 |
| 53 | 570 | 395 | 288 | 1,253 |

### BusinessType

| Value | FY2000–2009 | FY2010–2019 | FY2020–Present | All |
|---|---:|---:|---:|---:|
| CORPORATION | 504,203 | 476,420 | 379,918 | 1,360,541 |
| INDIVIDUAL | 166,358 | 59,086 | 19,366 | 244,810 |
| PARTNERSHIP | 19,245 | 10,213 | 4,315 | 33,773 |
| (blank) | 527 | 32 | 45 | 604 |

### BusinessAge

| Value | FY2000–2009 | FY2010–2019 | FY2020–Present | All |
|---|---:|---:|---:|---:|
| Less than 4 years old but at least 3 | 334,215 | 33,448 | 0 | 367,663 |
| Existing, 5 or more years | 112,363 | 216,519 | 0 | 328,882 |
| Existing or more than 2 years old | 7 | 51,889 | 224,715 | 276,611 |
| New, Less than 1 Year old | 156,577 | 52,801 | 0 | 209,378 |
| Startup, Loan Funds will Open Business | 23,720 | 81,721 | 65,291 | 170,732 |
| Unanswered | 26,227 | 47,927 | 4,273 | 78,427 |
| New Business or 2 years or less | 0 | 26 | 66,205 | 66,231 |
| Change of Ownership | 0 | 10,387 | 42,968 | 53,355 |
| Less than 3 years old but at least 2 | 23,320 | 28,254 | 0 | 51,574 |
| Less than 5 years old but at least 4 | 13,828 | 20,918 | 0 | 34,746 |
| (blank) | 76 | 1,861 | 192 | 2,129 |

### LoanStatus

| Value | FY2000–2009 | FY2010–2019 | FY2020–Present | All |
|---|---:|---:|---:|---:|
| P I F | 460,536 | 397,721 | 74,600 | 932,857 |
| EXEMPT | 3,271 | 46,688 | 246,422 | 296,381 |
| CANCLD | 82,276 | 66,746 | 52,939 | 201,961 |
| CHGOFF | 144,250 | 34,554 | 8,202 | 187,006 |
| COMMIT | 0 | 42 | 21,481 | 21,523 |

### RevolverStatus

| Value | FY2000–2009 | FY2010–2019 | FY2020–Present | All |
|---|---:|---:|---:|---:|
| N | 487,496 | 377,567 | 296,990 | 1,162,053 |
| Y | 202,837 | 168,184 | 106,654 | 477,675 |

### CollateralInd

| Value | FY2000–2009 | FY2010–2019 | FY2020–Present | All |
|---|---:|---:|---:|---:|
| Y | 100,357 | 392,913 | 331,300 | 824,570 |
| N | 589,976 | 152,838 | 72,344 | 815,158 |

### SoldSecMrktInd

| Value | FY2000–2009 | FY2010–2019 | FY2020–Present | All |
|---|---:|---:|---:|---:|
| (blank) | 548,850 | 417,762 | 281,994 | 1,248,606 |
| Y | 137,508 | 127,878 | 121,650 | 387,036 |
| N | 3,975 | 111 | 0 | 4,086 |

## 5. Data dictionary against the files

Field names read from: sheet '7(a) Data Dictionary', column 1; sheet '504 Data Dictionary', column 1.

- In the files but not in the dictionary (0): none
- In the dictionary but not in the 7(a) files (9): CDC_Name, CDC_Street, CDC_City, CDC_State, CDC_Zip, ThirdPartyLender_Name, ThirdPartyLender_City, ThirdPartyLender_State, ThirdPartyDollars
  (the dictionary also covers the 504 files, so some of these are 504-only fields)

## 6. Expected field names

Names from the public guides that the scope relied on.

| Field | In the files | In the dictionary |
|---|---|---|
| AsOfDate | yes | yes |
| Program | yes | yes |
| BorrName | yes | yes |
| BorrStreet | yes | yes |
| BorrCity | yes | yes |
| BorrState | yes | yes |
| BorrZip | yes | yes |
| LocationID | yes | yes |
| BankName | yes | yes |
| BankFDICNumber | yes | yes |
| BankNCUANumber | yes | yes |
| BankStreet | yes | yes |
| BankCity | yes | yes |
| BankState | yes | yes |
| BankZip | yes | yes |
| GrossApproval | yes | yes |
| SBAGuaranteedApproval | yes | yes |
| ApprovalDate | yes | yes |
| ApprovalFiscalYear | **missing** | no |
| FirstDisbursementDate | yes | yes |
| ProcessingMethod | yes | yes |
| Subprogram | **missing** | no |
| InitialInterestRate | yes | yes |
| FixedorVariableInterestInd | yes | yes |
| TermInMonths | yes | yes |
| NAICSCode | yes | yes |
| NAICSDescription | yes | yes |
| FranchiseCode | yes | yes |
| FranchiseName | yes | yes |
| ProjectCounty | yes | yes |
| ProjectState | yes | yes |
| SBADistrictOffice | yes | yes |
| CongressionalDistrict | yes | yes |
| BusinessType | yes | yes |
| BusinessAge | yes | yes |
| LoanStatus | yes | yes |
| PaidinFullDate | yes | yes |
| ChargeoffDate | yes | yes |
| GrossChargeoffAmount | yes | yes |
| RevolverStatus | yes | yes |
| JobsSupported | yes | yes |
| CollateralInd | yes | yes |
| SoldSecMrktInd | yes | yes |

Columns in the files that the guides did not list: ApprovalFY.

## 7. Loan status codes

| Code | Expected | Rows |
|---|---|---:|
| P I F | yes | 932,857 |
| PIF | yes | 0 |
| CHGOFF | yes | 187,006 |
| CANCLD | yes | 201,961 |
| COMMIT | yes | 21,523 |
| EXEMPT | yes | 296,381 |

## 8. Checks for the rules

### FY2000–2009

| Check | Result |
|---|---|
| Approval fiscal years | 2000 to 2009 |
| AsOfDate values | 2026-09-30 |
| CHGOFF rows | 144,250 |
| CHGOFF rows with no charge-off date (N10) | 5 |
| CHGOFF rows dated before approval (N10) | 0 |
| Rows with a charge-off amount above 0 but status not CHGOFF | 0 |
| CHGOFF rows with no or zero charge-off amount | 7 |
| First disbursement date after the as-of date | 1 |
| Term of 0 months | 909 |
| EXEMPT (open) share by approval year | 2000: 0%; 2001: 0%; 2002: 0%; 2003: 0%; 2004: 0%; 2005: 0%; 2006: 1%; 2007: 1%; 2008: 1%; 2009: 1% |

### FY2010–2019

| Check | Result |
|---|---|
| Approval fiscal years | 2010 to 2019 |
| AsOfDate values | 2026-09-30 |
| CHGOFF rows | 34,554 |
| CHGOFF rows with no charge-off date (N10) | 10 |
| CHGOFF rows dated before approval (N10) | 0 |
| Rows with a charge-off amount above 0 but status not CHGOFF | 0 |
| CHGOFF rows with no or zero charge-off amount | 11 |
| First disbursement date after the as-of date | 0 |
| Term of 0 months | 231 |
| EXEMPT (open) share by approval year | 2010: 1%; 2011: 2%; 2012: 2%; 2013: 3%; 2014: 4%; 2015: 5%; 2016: 7%; 2017: 13%; 2018: 19%; 2019: 25% |

### FY2020–Present

| Check | Result |
|---|---|
| Approval fiscal years | 2020 to 2026 |
| AsOfDate values | 2026-09-30 |
| CHGOFF rows | 8,202 |
| CHGOFF rows with no charge-off date (N10) | 11 |
| CHGOFF rows dated before approval (N10) | 0 |
| Rows with a charge-off amount above 0 but status not CHGOFF | 0 |
| CHGOFF rows with no or zero charge-off amount | 12 |
| First disbursement date after the as-of date | 5 |
| Term of 0 months | 18 |
| EXEMPT (open) share by approval year | 2020: 30%; 2021: 43%; 2022: 58%; 2023: 67%; 2024: 75%; 2025: 74%; 2026: 61% |
