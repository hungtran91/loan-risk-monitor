// Shapes the vintage curves (R7, N8, N9, N30) for the Vintage curves page.
import type { Cohort, VintageCohort } from "@/lib/data";

/** How a curve is drawn: crisis years stand out (N21), pandemic years are marked (N20), young ones are greyed (R8, N11). */
export type CurveKind = "crisis" | "pandemic" | "maturing" | "mature";

export interface Curve {
  fy: number;
  loans: number;
  kind: CurveKind;
  /** Cumulative charge-off rate after quarter 1, 2, 3 … (index 0 is quarter 1). */
  points: number[];
}

/** Years since approval read off the curves in the table. */
export const MILESTONE_YEARS = [1, 3, 5, 10] as const;

/**
 * Joins the curves with the cohort flags from the Overview data and checks them.
 * Stops the build if a curve is missing, longer than its complete quarters, or falls (a cumulative rate never falls).
 */
export function buildCurves(vintage: VintageCohort[], cohorts: Cohort[]): Curve[] {
  const flags = new Map(cohorts.map((c) => [c.fy, c]));
  if (vintage.length !== cohorts.length) {
    throw new Error(`vintage has ${vintage.length} cohorts, overview has ${cohorts.length}`);
  }
  return vintage.map((v) => {
    const c = flags.get(v.fy);
    if (!c) throw new Error(`FY${v.fy}: no cohort in the overview data`);
    if (c.loans !== v.loans) throw new Error(`FY${v.fy}: ${v.loans} loans in vintage, ${c.loans} in overview`);
    if (v.points.length > v.quarters_complete) {
      throw new Error(`FY${v.fy}: ${v.points.length} points for ${v.quarters_complete} complete quarters`);
    }
    v.points.forEach((p, i) => {
      if (p < 0 || p > 1) throw new Error(`FY${v.fy}: rate ${p} out of range`);
      if (i > 0 && p < v.points[i - 1]) throw new Error(`FY${v.fy}: rate falls at quarter ${i + 1}`);
    });
    const kind: CurveKind = c.crisis ? "crisis" : c.pandemic ? "pandemic" : c.maturing ? "maturing" : "mature";
    return { fy: v.fy, loans: v.loans, kind, points: v.points };
  });
}

/** Rate after a number of whole years, or null when the curve hasn't reached it yet (N9). */
export function rateAfterYears(points: number[], years: number): number | null {
  const q = years * 4;
  return points.length >= q ? points[q - 1] : null;
}

/** "3 months", "1 year", "1 year 3 months", "19 years". */
export function quartersLabel(quarters: number): string {
  const years = Math.floor(quarters / 4);
  const months = (quarters % 4) * 3;
  const y = years === 0 ? "" : `${years} year${years === 1 ? "" : "s"}`;
  const m = months === 0 ? "" : `${months} months`;
  return [y, m].filter(Boolean).join(" ") || "0 months";
}

/** Top of the rate axis: the highest point rounded up to the next step (10% steps, 5% when everything is low). */
export function axisMax(curves: Curve[]): { max: number; step: number } {
  const top = Math.max(0, ...curves.flatMap((c) => c.points));
  const step = top > 0.2 ? 0.1 : 0.05;
  const max = Math.max(step, Math.ceil(top / step - 1e-9) * step);
  return { max: Math.round(max * 1000) / 1000, step };
}

/** SVG path through a curve's points, starting at 0% at approval. x and y map quarters and rates to pixels. */
export function curvePath(points: number[], x: (q: number) => number, y: (r: number) => number): string {
  if (points.length === 0) return "";
  const parts = [`M${x(0).toFixed(1)},${y(0).toFixed(1)}`];
  points.forEach((p, i) => parts.push(`L${x(i + 1).toFixed(1)},${y(p).toFixed(1)}`));
  return parts.join("");
}
