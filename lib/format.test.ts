import { describe, expect, it } from "vitest";
import { NO_VALUE, formatCount, formatDate, formatGroupRate, formatRate, formatUsd } from "./format";

describe("formatGroupRate", () => {
  it("says too few loans instead of zero for a blanked group (R9)", () => {
    expect(formatGroupRate(null)).toBe("too few loans");
    expect(formatGroupRate(0)).toBe("0.0%");
    expect(formatGroupRate(0.155656)).toBe("15.6%");
  });
});

describe("formatDate", () => {
  it("writes the as-of date in words without shifting the day", () => {
    expect(formatDate("2026-09-30")).toBe("30 September 2026");
    expect(formatDate("2027-01-01")).toBe("1 January 2027");
  });
  it("refuses anything that is not a date", () => {
    expect(() => formatDate("260930")).toThrow(RangeError);
    expect(() => formatDate("2026-13-01")).toThrow(RangeError);
  });
});

describe("formatRate", () => {
  it("shows a share as a percentage", () => {
    expect(formatRate(0.0734)).toBe("7.3%");
    expect(formatRate(0)).toBe("0.0%");
    expect(formatRate(1, 0)).toBe("100%");
  });
  it("never turns a missing value into zero", () => {
    expect(formatRate(null)).toBe(NO_VALUE);
    expect(formatRate(undefined)).toBe(NO_VALUE);
    expect(formatRate(Number.NaN)).toBe(NO_VALUE);
  });
  it("refuses a rate outside 0 to 1", () => {
    expect(() => formatRate(1.2)).toThrow(RangeError);
    expect(() => formatRate(-0.1)).toThrow(RangeError);
  });
});

describe("formatUsd", () => {
  it("uses compact nominal dollars", () => {
    expect(formatUsd(950)).toBe("$950");
    expect(formatUsd(12_400)).toBe("$12.4k");
    expect(formatUsd(3_100_000)).toBe("$3.10M");
    expect(formatUsd(2_050_000_000)).toBe("$2.05B");
  });
  it("keeps the sign", () => {
    expect(formatUsd(-12_400)).toBe("-$12.4k");
  });
  it("never turns a missing value into zero", () => {
    expect(formatUsd(null)).toBe(NO_VALUE);
  });
});

describe("formatCount", () => {
  it("adds thousands separators", () => {
    expect(formatCount(545_751)).toBe("545,751");
  });
  it("never turns a missing value into zero", () => {
    expect(formatCount(undefined)).toBe(NO_VALUE);
  });
});
