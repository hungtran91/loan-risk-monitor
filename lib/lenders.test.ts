import { describe, expect, it } from "vitest";
import { lenders } from "@/lib/data";
import { countOutcomes, filterRows, lenderRows, outcome, sortRows } from "@/lib/lenders";

const rows = lenderRows(lenders.rows, lenders.min_loans);

describe("outcome", () => {
  it("needs a gap of 2 points and more than chance", () => {
    // 100 loans, 10% expected: 14 charge-offs is 4 points above but only 1.3 standard errors.
    expect(outcome(100, 14, 0.1)).toBe("close");
    // 10,000 loans, 10% expected: 1,250 is 2.5 points above and far beyond chance.
    expect(outcome(10000, 1250, 0.1)).toBe("above");
    expect(outcome(10000, 750, 0.1)).toBe("below");
    // Large lender, 1 point off: beyond chance but under 2 points.
    expect(outcome(80000, 8800, 0.1)).toBe("close");
  });
});

describe("the real lender data", () => {
  it("has only lenders with 100+ loans", () => {
    expect(rows.length).toBeGreaterThan(500);
    expect(rows.every((r) => r.loans >= 100)).toBe(true);
  });
  it("counts every lender in one outcome", () => {
    const c = countOutcomes(rows);
    expect(c.above + c.close + c.below).toBe(rows.length);
  });
  it("shows a home state only for names that repeat", () => {
    const withState = rows.filter((r) => r.state);
    for (const r of withState) {
      expect(rows.filter((o) => o.name.toUpperCase().replace(/[^0-9A-Z]+/g, " ").trim() === r.name.toUpperCase().replace(/[^0-9A-Z]+/g, " ").trim()).length).toBeGreaterThan(1);
    }
  });
});

describe("search and order", () => {
  it("finds a name without case or punctuation", () => {
    const hits = filterRows(rows, "wells fargo", "all");
    expect(hits.some((r) => r.name.startsWith("Wells Fargo"))).toBe(true);
  });
  it("filters by outcome", () => {
    expect(filterRows(rows, "", "above").every((r) => r.outcome === "above")).toBe(true);
  });
  it("sorts by loans and by gap", () => {
    const byLoans = sortRows(rows, "loans");
    expect(byLoans[0].loans).toBeGreaterThanOrEqual(byLoans[1].loans);
    const above = sortRows(rows, "above");
    expect(above[0].gap).toBeGreaterThanOrEqual(above[1].gap);
    const below = sortRows(rows, "below");
    expect(below[0].gap).toBeLessThanOrEqual(below[1].gap);
  });
});
