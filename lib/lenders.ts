// Lenders page (M7): lenders with 100+ loans, actual against expected (R10, N17, N18, N31).
import type { LenderTuple } from "@/lib/data";

export type Outcome = "above" | "below" | "close";

export interface LenderRow {
  id: number;
  name: string;
  /** Home state, only where another lender in the table has the same name (N31). */
  state: string;
  loans: number;
  chargeoffs: number;
  rate: number;
  expected: number;
  /** Actual minus expected, in percentage points. */
  gap: number;
  outcome: Outcome;
}

// Proposed N47: a lender is "above" or "below" expected only when the gap is at least
// 2 points and more than chance alone would give (2 standard errors for its number of loans).
export const GAP_POINTS = 2;
export const Z_LIMIT = 2;

export function outcome(loans: number, chargeoffs: number, expected: number): Outcome {
  const gapPts = (chargeoffs / loans - expected) * 100;
  const sd = Math.sqrt(loans * expected * (1 - expected));
  const z = sd > 0 ? (chargeoffs - loans * expected) / sd : 0;
  if (gapPts >= GAP_POINTS && z >= Z_LIMIT) return "above";
  if (gapPts <= -GAP_POINTS && z <= -Z_LIMIT) return "below";
  return "close";
}

export const OUTCOME_WORDS: Record<Outcome, string> = {
  above: "More charge-offs than expected",
  below: "Fewer charge-offs than expected",
  close: "About as expected",
};

export function lenderRows(rows: LenderTuple[], minLoans: number): LenderRow[] {
  return rows.map(([name, state, , loans, chargeoffs, rate, expected, gap], id) => {
    if (loans < minLoans) throw new Error(`lender under ${minLoans} loans in the table`);
    if (!(rate >= 0 && rate <= 1 && expected >= 0 && expected <= 1)) throw new Error(`bad rate for lender row ${id}`);
    return { id, name, state, loans, chargeoffs, rate, expected, gap: gap * 100, outcome: outcome(loans, chargeoffs, expected) };
  });
}

export type SortKey = "loans" | "above" | "below" | "name";

export const SORTS: { key: SortKey; label: string }[] = [
  { key: "loans", label: "Most loans" },
  { key: "above", label: "Furthest above expected" },
  { key: "below", label: "Furthest below expected" },
  { key: "name", label: "Name, A to Z" },
];

export function sortRows(rows: LenderRow[], key: SortKey): LenderRow[] {
  const out = [...rows];
  const byName = (a: LenderRow, b: LenderRow) => a.name.localeCompare(b.name) || a.state.localeCompare(b.state);
  if (key === "loans") out.sort((a, b) => b.loans - a.loans || byName(a, b));
  if (key === "above") out.sort((a, b) => b.gap - a.gap || byName(a, b));
  if (key === "below") out.sort((a, b) => a.gap - b.gap || byName(a, b));
  if (key === "name") out.sort(byName);
  return out;
}

/** Case- and punctuation-blind name search: "jp morgan" finds "JPMorgan Chase Bank, N.A.". */
export function normalise(s: string): string {
  return s.toLowerCase().replace(/[^0-9a-z]+/g, "");
}

export function filterRows(rows: LenderRow[], query: string, only: Outcome | "all"): LenderRow[] {
  const q = normalise(query);
  return rows.filter((r) => (only === "all" || r.outcome === only) && (q === "" || normalise(r.name).includes(q)));
}

export function countOutcomes(rows: LenderRow[]): Record<Outcome, number> {
  const c: Record<Outcome, number> = { above: 0, below: 0, close: 0 };
  for (const r of rows) c[r.outcome] += 1;
  return c;
}

export const PAGE_SIZE = 50;
