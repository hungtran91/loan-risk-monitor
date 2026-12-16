// Typed access to the page data the pipeline writes (data/*.json). Totals only, never borrower rows (R14).
import metaJson from "@/data/meta.json";
import overviewJson from "@/data/overview.json";

export interface Meta {
  asof: string;
  asof_date: string;
  generated_utc: string;
  files: { name: string; rows: number }[];
  rows_in: number;
  /** Rows dropped before any total, by reason, in the order the rules apply. */
  dropped: Record<string, number>;
  rows_kept: number;
  n10: { no_chargeoff_date: number; dated_before_approval: number };
  chargeoff_after_asof: number;
  first_fy: number;
  latest_fy: number;
  min_loans: number;
  mature_years: number;
  pandemic_fys: number[];
  crisis_fys: number[];
  rules: string;
  file_bytes: Record<string, number>;
}

export interface Totals {
  loans: number;
  approved: number;
  chargeoffs: number;
  chargeoff_dollars: number;
  /** null when the group has fewer loans than the minimum (R9). */
  chargeoff_rate: number | null;
  loss_rate: number | null;
}

export interface Cohort extends Totals {
  fy: number;
  repaid: number;
  open: number;
  open_share: number | null;
  maturing: boolean;
  latest: boolean;
  partial_year: boolean;
  pandemic: boolean;
  crisis: boolean;
}

export interface Overview {
  total: Totals;
  total_mature: Totals;
  cohorts: Cohort[];
}

export const meta = metaJson as Meta;
export const overview = overviewJson as Overview;
