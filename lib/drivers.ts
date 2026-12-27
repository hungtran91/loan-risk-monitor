// Risk drivers page (M7): one bar chart per loan feature, mature cohorts only (N28).
import type { Cohort, DriverGroup, Drivers, Totals } from "@/lib/data";

// Loan term stays in the data but has no chart (N46): SBA's file appears to change a loan's length after a write-off.
export type DriverKey = keyof Omit<Drivers, "rate_type_from_fy" | "term">;

export interface DriverSection {
  key: DriverKey;
  title: string;
  /** "data" keeps the pipeline's order (sizes run low to high); "rate" sorts highest first. */
  order: "data" | "rate";
}

// Proposed N46: the charts, their order and the order of groups within each.
export const SECTIONS: DriverSection[] = [
  { key: "size", title: "Loan size", order: "data" },
  { key: "business_age", title: "Business age", order: "data" },
  { key: "express", title: "Express or standard", order: "data" },
  { key: "rate_type", title: "Fixed or variable interest rate", order: "data" },
  { key: "sector", title: "Industry sector", order: "rate" },
];

export interface DriverRow {
  group: string;
  loans: number;
  rate: number | null;
  /** Gap to the rate for all loans in the same years, in percentage points; null when too few loans. */
  vsUs: number | null;
}

const NOT_RECORDED = "Not recorded";

/** Charge-off rate of mature cohorts within a span of fiscal years. */
export function matureRate(cohorts: Cohort[], fromFy: number): Totals & { chargeoff_rate: number } {
  const picked = cohorts.filter((c) => !c.maturing && c.fy >= fromFy);
  if (picked.length === 0) throw new Error(`no mature cohorts from FY${fromFy}`);
  const sum = (k: "loans" | "approved" | "chargeoffs" | "chargeoff_dollars") => picked.reduce((s, c) => s + c[k], 0);
  const loans = sum("loans");
  const chargeoffs = sum("chargeoffs");
  return {
    loans,
    approved: sum("approved"),
    chargeoffs,
    chargeoff_dollars: sum("chargeoff_dollars"),
    chargeoff_rate: chargeoffs / loans,
    loss_rate: null,
  };
}

export function driverRows(groups: DriverGroup[], us: number, order: DriverSection["order"]): DriverRow[] {
  // A group with no mature loans at all (rate type "Not recorded": 6 recent loans) has nothing to show.
  const rows = groups.filter((g) => g.mature.loans > 0).map((g) => {
    const rate = g.mature.chargeoff_rate;
    return { group: g.group, loans: g.mature.loans, rate, vsUs: rate === null ? null : (rate - us) * 100 };
  });
  if (order === "data") return rows;
  // Highest rate first; "Not recorded" and groups with too few loans go last.
  const rank = (r: DriverRow) => (r.group === NOT_RECORDED || r.rate === null ? 1 : 0);
  return [...rows].sort((a, b) => rank(a) - rank(b) || (b.rate ?? 0) - (a.rate ?? 0) || a.group.localeCompare(b.group));
}

/** The pipeline labels sectors "44-45 Retail trade"; the page shows the name and keeps the code beside it. */
export function splitSector(group: string): { code: string; name: string } {
  const m = /^(\d{2}(?:-\d{2})?) (.+)$/.exec(group);
  return m ? { code: m[1], name: m[2] } : { code: "", name: group };
}

/** Bar length as a share of the chart's scale, which ends at the next 5% above the highest rate. */
export function scaleMax(rates: (number | null)[], us: number): number {
  const top = Math.max(us, ...rates.filter((r): r is number => r !== null));
  return Math.ceil(top * 20 - 1e-9) / 20;
}
