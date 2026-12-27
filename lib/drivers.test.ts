import { describe, expect, it } from "vitest";
import { drivers, overview } from "@/lib/data";
import { SECTIONS, driverRows, matureRate, scaleMax, splitSector } from "@/lib/drivers";

describe("driver sections", () => {
  it("cover every driver in the data once, except loan term (N46)", () => {
    const keys = SECTIONS.map((s) => s.key).sort();
    expect(keys).toEqual(Object.keys(drivers).filter((k) => k !== "rate_type_from_fy" && k !== "term").sort());
  });

  it("each driver's mature loans add up to the mature total (rate type from FY2010 only)", () => {
    const total = overview.total_mature.loans;
    for (const s of SECTIONS) {
      const sum = drivers[s.key].reduce((n, g) => n + g.mature.loans, 0);
      if (s.key === "rate_type") expect(sum).toBe(matureRate(overview.cohorts, drivers.rate_type_from_fy).loans);
      else expect(sum).toBe(total);
    }
  });
});

describe("driverRows", () => {
  const us = overview.total_mature.chargeoff_rate ?? 0;
  it("sorts sectors highest rate first with Not recorded last", () => {
    const rows = driverRows(drivers.sector, us, "rate");
    expect(rows[rows.length - 1].group).toBe("Not recorded");
    const rates = rows.slice(0, -1).map((r) => r.rate ?? -1);
    expect([...rates].sort((a, b) => b - a)).toEqual(rates);
  });
  it("keeps size bands in their own order and gives the gap in points", () => {
    const rows = driverRows(drivers.size, us, "data");
    expect(rows.map((r) => r.group)).toEqual(drivers.size.map((g) => g.group));
    expect(rows[0].vsUs).toBeCloseTo(((rows[0].rate ?? 0) - us) * 100, 6);
  });
  it("drops a group with no mature loans and leaves a group with too few without a gap", () => {
    expect(driverRows(drivers.rate_type, 0.07, "data").map((r) => r.group)).toEqual(["Fixed", "Variable"]);
    const few = driverRows([{ ...drivers.size[0], mature: { ...drivers.size[0].mature, loans: 12, chargeoff_rate: null } }], 0.1, "data");
    expect(few[0].rate).toBeNull();
    expect(few[0].vsUs).toBeNull();
  });
});

describe("helpers", () => {
  it("splits a sector label", () => {
    expect(splitSector("44-45 Retail trade")).toEqual({ code: "44-45", name: "Retail trade" });
    expect(splitSector("Not recorded")).toEqual({ code: "", name: "Not recorded" });
  });
  it("rounds the scale up to the next 5%", () => {
    expect(scaleMax([0.37, 0.1, null], 0.156)).toBe(0.4);
    expect(scaleMax([0.2], 0.156)).toBe(0.2);
  });
  it("finds the FY2010 to FY2021 rate from mature cohorts", () => {
    const r = matureRate(overview.cohorts, 2010);
    expect(r.chargeoff_rate).toBeGreaterThan(0.05);
    expect(r.chargeoff_rate).toBeLessThan(0.09);
  });
});
