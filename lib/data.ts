// Typed access to the page data the pipeline writes (data/*.json). Totals only, never borrower rows (R14).
import driversJson from "@/data/drivers.json";
import lendersJson from "@/data/lenders.json";
import metaJson from "@/data/meta.json";
import overviewJson from "@/data/overview.json";
import statesJson from "@/data/states.json";
import vintageJson from "@/data/vintage.json";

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

export interface VintageCohort {
  fy: number;
  loans: number;
  /** Whole quarters every loan in the cohort has been on the books (N9). */
  quarters_complete: number;
  /** Cumulative charge-off rate after 1, 2, 3 … quarters (R7, N8, N30); empty when no quarter is complete. */
  points: number[];
}

export interface Vintage {
  quarter_months: number;
  cohorts: VintageCohort[];
}

export const meta = metaJson as Meta;
export const overview = overviewJson as Overview;
export const vintage = vintageJson as Vintage;

export interface StateGroup extends Totals {
  /** Two-letter postal code of the borrower's state or territory (R11). */
  group: string;
  /** The same totals for mature cohorts only (N11), which the States page ranks by (N28). */
  mature: Totals;
}

export interface States {
  /** 50 states and DC (N16). */
  states: StateGroup[];
  territories: StateGroup[];
  /** Loans whose state code is neither, by code (N16). */
  left_out: Record<string, number>;
}

export const states = statesJson as States;

export interface DriverGroup extends Totals {
  group: string;
  mature: Totals;
}

export interface Drivers {
  sector: DriverGroup[];
  size: DriverGroup[];
  term: DriverGroup[];
  business_age: DriverGroup[];
  express: DriverGroup[];
  rate_type: DriverGroup[];
  /** First fiscal year the rate type is shown for (N25). */
  rate_type_from_fy: number;
}

export const drivers = driversJson as Drivers;

/** One lender row, stored as a list to keep the file small (N23): see Lenders.columns. */
export type LenderTuple = [string, string, string, number, number, number, number, number, number | null];

export interface Lenders {
  min_loans: number;
  columns: string[];
  rows: LenderTuple[];
  keys_by_type: Record<string, number>;
  loans_in_table: number;
  names_shared: number;
}

export const lenders = lendersJson as unknown as Lenders;
