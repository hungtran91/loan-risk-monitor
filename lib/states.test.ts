import { describe, expect, it } from "vitest";
import usStates from "us-atlas/states-albers-10m.json";
import type { Topology } from "topojson-specification";
import { overview, states } from "@/lib/data";
import {
  RATE_BREAKS,
  STATE_NAMES,
  classLabels,
  gapWords,
  pointsLabel,
  rateClass,
  stateRows,
  stateShapes,
  territoryRows,
} from "@/lib/states";

describe("map colour classes", () => {
  it("puts each break in the class above it", () => {
    expect(rateClass(0.0999)).toBe(0);
    expect(rateClass(0.1)).toBe(1);
    expect(rateClass(0.2249)).toBe(5);
    expect(rateClass(0.225)).toBe(6);
    expect(rateClass(0.9)).toBe(RATE_BREAKS.length);
  });
  it("labels 7 classes", () => {
    expect(classLabels()).toEqual([
      "under 10%",
      "10 to 12.5%",
      "12.5 to 15%",
      "15 to 17.5%",
      "17.5 to 20%",
      "20 to 22.5%",
      "22.5% and over",
    ]);
  });
});

describe("the real state data", () => {
  const rows = stateRows(states.states, overview.total_mature);
  it("has the 50 states and DC once each, highest rate first", () => {
    expect(rows.map((r) => r.code).sort()).toEqual(Object.keys(STATE_NAMES).sort());
    for (let i = 1; i < rows.length; i++) expect(rows[i - 1].rate!).toBeGreaterThanOrEqual(rows[i].rate!);
  });
  it("has loans that add up to no more than the national mature total", () => {
    const sum = rows.reduce((s, r) => s + r.loans, 0);
    expect(sum).toBeLessThanOrEqual(overview.total_mature.loans);
    expect(sum).toBeGreaterThan(overview.total_mature.loans * 0.98);
  });
  it("shows no rate for a territory under 30 loans (R9)", () => {
    for (const t of territoryRows(states.territories, overview.total_mature)) {
      if (t.loans < 30) expect(t.rate).toBeNull();
    }
  });
});

describe("helpers", () => {
  it("words the gap to the national rate", () => {
    expect(pointsLabel(7.64)).toBe("+7.6 points");
    expect(pointsLabel(-0.31)).toBe("−0.3 points");
    expect(pointsLabel(0.02)).toBe("level");
    expect(gapWords(7.64)).toBe("7.6 points above");
    expect(gapWords(-0.31)).toBe("0.3 points below");
    expect(gapWords(0)).toBe("level with");
  });
  it("throws when a state is missing", () => {
    expect(() => stateRows(states.states.slice(1), overview.total_mature)).toThrow();
  });
  it("draws one shape per state and DC", () => {
    const { shapes } = stateShapes(usStates as unknown as Topology);
    expect(shapes).toHaveLength(51);
    expect(new Set(shapes.map((s) => s.code)).size).toBe(51);
  });
});
