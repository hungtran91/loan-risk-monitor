// Shapes the cohort totals for the Overview page.
import type { Cohort } from "@/lib/data";

export type Status = "chargedoff" | "repaid" | "open";

export const STATUS_LABEL: Record<Status, string> = {
  chargedoff: "Charged off",
  repaid: "Repaid in full",
  open: "Still open",
};

export interface StatusMix {
  fy: number;
  loans: number;
  /** Shares of the cohort's disbursed loans; they add up to 1 (R4: every kept loan has one of the three). */
  shares: Record<Status, number>;
  maturing: boolean;
  pandemic: boolean;
}

/** Status mix by cohort. Stops the build if a cohort's statuses don't add up to its loans. */
export function statusMix(cohorts: Cohort[]): StatusMix[] {
  return cohorts.map((c) => {
    if (c.chargeoffs + c.repaid + c.open !== c.loans) {
      throw new Error(`FY${c.fy}: statuses add up to ${c.chargeoffs + c.repaid + c.open}, not ${c.loans}`);
    }
    if (c.loans <= 0) throw new Error(`FY${c.fy}: no loans`);
    return {
      fy: c.fy,
      loans: c.loans,
      shares: { chargedoff: c.chargeoffs / c.loans, repaid: c.repaid / c.loans, open: c.open / c.loans },
      maturing: c.maturing,
      pandemic: c.pandemic,
    };
  });
}

/** Loans still open across cohorts from a fiscal year on, e.g. the share of FY2020+ loans with no outcome yet. */
export function openShareFrom(cohorts: Cohort[], fromFy: number): { loans: number; open: number; share: number } {
  const picked = cohorts.filter((c) => c.fy >= fromFy);
  const loans = picked.reduce((a, c) => a + c.loans, 0);
  const open = picked.reduce((a, c) => a + c.open, 0);
  if (loans === 0) throw new Error(`no cohorts from FY${fromFy}`);
  return { loans, open, share: open / loans };
}

/** "FY2022 to FY2026", "FY2020 and FY2021" for two years, "FY2022" for one. Expects the years in order. */
export function fyRange(years: number[]): string {
  if (years.length === 0) return "";
  const first = years[0];
  const last = years[years.length - 1];
  if (first === last) return `FY${first}`;
  return years.length === 2 ? `FY${first} and FY${last}` : `FY${first} to FY${last}`;
}
