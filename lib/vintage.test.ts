import { describe, expect, it } from "vitest";
import { overview, vintage } from "@/lib/data";
import { axisMax, buildCurves, curvePath, quartersLabel, rateAfterYears } from "@/lib/vintage";

describe("vintage curves", () => {
  const curves = buildCurves(vintage.cohorts, overview.cohorts);

  it("has one curve per cohort, with the right kinds", () => {
    expect(curves.map((c) => c.fy)).toEqual(overview.cohorts.map((c) => c.fy));
    const kind = (fy: number) => curves.find((c) => c.fy === fy)?.kind;
    expect(kind(2007)).toBe("crisis");
    expect(kind(2020)).toBe("pandemic");
    expect(kind(2023)).toBe("maturing");
    expect(kind(2015)).toBe("mature");
  });

  it("never ends above the cohort's headline rate (charge-offs with no date are left out, N10)", () => {
    for (const c of curves) {
      const head = overview.cohorts.find((o) => o.fy === c.fy)!.chargeoff_rate ?? 0;
      if (c.points.length) expect(c.points[c.points.length - 1]).toBeLessThanOrEqual(head + 1e-9);
    }
  });

  it("stops the build when a curve falls", () => {
    const bad = vintage.cohorts.map((v, i) => (i === 0 ? { ...v, points: [0.02, 0.01] } : v));
    expect(() => buildCurves(bad, overview.cohorts)).toThrow(/falls/);
  });

  it("reads rates at whole years only once reached", () => {
    expect(rateAfterYears([0.1, 0.2, 0.3, 0.4], 1)).toBe(0.4);
    expect(rateAfterYears([0.1, 0.2, 0.3], 1)).toBeNull();
  });

  it("labels quarters in plain words", () => {
    expect(quartersLabel(1)).toBe("3 months");
    expect(quartersLabel(4)).toBe("1 year");
    expect(quartersLabel(5)).toBe("1 year 3 months");
    expect(quartersLabel(76)).toBe("19 years");
  });

  it("rounds the axis up to the next step", () => {
    const c = (p: number) => ({ fy: 2000, loans: 1, kind: "mature" as const, points: [p] });
    expect(axisMax([c(0.367)])).toEqual({ max: 0.4, step: 0.1 });
    expect(axisMax([c(0.03)])).toEqual({ max: 0.05, step: 0.05 });
    expect(axisMax([c(0.3)])).toEqual({ max: 0.3, step: 0.1 });
  });

  it("draws a path from 0% at approval", () => {
    expect(curvePath([0.5], (q) => q * 10, (r) => 100 - r * 100)).toBe("M0.0,100.0L10.0,50.0");
    expect(curvePath([], (q) => q, (r) => r)).toBe("");
  });
});
