import { describe, expect, it } from "vitest";
import { meta, overview, type Cohort } from "./data";
import { fyRange, openShareFrom, statusMix } from "./overview";

function cohort(fy: number, loans: number, chargeoffs: number, repaid: number, open: number): Cohort {
  return {
    fy,
    loans,
    approved: loans * 100_000,
    chargeoffs,
    chargeoff_dollars: chargeoffs * 40_000,
    chargeoff_rate: chargeoffs / loans,
    loss_rate: 0.04,
    repaid,
    open,
    open_share: open / loans,
    maturing: false,
    latest: false,
    partial_year: false,
    pandemic: fy === 2020 || fy === 2021,
    crisis: false,
  };
}

describe("statusMix", () => {
  it("turns counts into shares that add up to 1", () => {
    const [m] = statusMix([cohort(2005, 200, 30, 150, 20)]);
    expect(m.shares).toEqual({ chargedoff: 0.15, repaid: 0.75, open: 0.1 });
  });
  it("stops when a cohort's statuses don't add up to its loans", () => {
    expect(() => statusMix([cohort(2005, 200, 30, 150, 19)])).toThrow(/FY2005/);
  });
});

describe("openShareFrom", () => {
  it("adds up the open loans from a year on", () => {
    const r = openShareFrom([cohort(2019, 100, 10, 80, 10), cohort(2020, 100, 5, 45, 50), cohort(2021, 100, 0, 20, 80)], 2020);
    expect(r).toEqual({ loans: 200, open: 130, share: 0.65 });
  });
});

describe("fyRange", () => {
  it("names a run of fiscal years", () => {
    expect(fyRange([2022, 2023, 2026])).toBe("FY2022 to FY2026");
    expect(fyRange([2020, 2021])).toBe("FY2020 and FY2021");
    expect(fyRange([2020])).toBe("FY2020");
    expect(fyRange([])).toBe("");
  });
});

// The real page data, so the Overview can't be built from numbers that don't add up.
describe("real overview data", () => {
  it("covers every cohort from the first to the latest fiscal year", () => {
    expect(overview.cohorts.map((c) => c.fy)).toEqual(
      Array.from({ length: meta.latest_fy - meta.first_fy + 1 }, (_, i) => meta.first_fy + i),
    );
  });
  it("adds up to the loans kept", () => {
    expect(overview.cohorts.reduce((a, c) => a + c.loans, 0)).toBe(meta.rows_kept);
    expect(overview.total.loans).toBe(meta.rows_kept);
    expect(() => statusMix(overview.cohorts)).not.toThrow();
  });
  it("keeps rows in = kept + dropped", () => {
    const dropped = Object.values(meta.dropped).reduce((a, n) => a + n, 0);
    expect(meta.rows_kept + dropped).toBe(meta.rows_in);
  });
});
