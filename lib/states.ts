// The States page (M6): rows for the map and tables, the map's colour classes and its shapes.
// Rates are for mature cohorts only (N28); all-year figures sit beside them.
import { geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import type { StateGroup, Totals } from "@/lib/data";

/** Postal code to name: 50 states and DC on the map, territories in their own table (N16). */
export const STATE_NAMES: Record<string, string> = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado",
  CT: "Connecticut", DE: "Delaware", DC: "District of Columbia", FL: "Florida", GA: "Georgia", HI: "Hawaii",
  ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana",
  ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi",
  MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey",
  NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma",
  OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota",
  TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia", WA: "Washington",
  WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};

export const TERRITORY_NAMES: Record<string, string> = {
  AS: "American Samoa", GU: "Guam", MP: "Northern Mariana Islands", PR: "Puerto Rico", VI: "U.S. Virgin Islands",
};

/** Codes the pipeline leaves out (N16), named for the note under the territories table. */
export const LEFT_OUT_NAMES: Record<string, string> = {
  PW: "Palau", FM: "Micronesia", MH: "the Marshall Islands", AE: "armed forces mail",
};

/** Upper-exclusive class breaks for the map: fixed steps of 2.5 points, 7 classes (proposed N42). */
export const RATE_BREAKS = [0.1, 0.125, 0.15, 0.175, 0.2, 0.225] as const;

export function rateClass(rate: number): number {
  const i = RATE_BREAKS.findIndex((b) => rate < b);
  return i === -1 ? RATE_BREAKS.length : i;
}

/** The legend's label for each class, e.g. "under 10%", "10 to 12.5%", "22.5% and over". */
export function classLabels(): string[] {
  const pct = (b: number) => `${+(b * 100).toFixed(1)}%`;
  return [
    `under ${pct(RATE_BREAKS[0])}`,
    ...RATE_BREAKS.slice(1).map((b, i) => `${pct(RATE_BREAKS[i]).replace("%", "")} to ${pct(b)}`),
    `${pct(RATE_BREAKS[RATE_BREAKS.length - 1])} and over`,
  ];
}

export interface StateRow {
  code: string;
  name: string;
  /** Mature cohorts (N28). */
  loans: number;
  rate: number | null;
  /** Points above (+) or below (-) the national mature rate, or null with no rate. */
  vsNational: number | null;
  /** Every cohort, young ones included. */
  allLoans: number;
  allRate: number | null;
  cls: number | null;
}

function toRow(g: StateGroup, names: Record<string, string>, national: number): StateRow {
  const name = names[g.group];
  if (!name) throw new Error(`no name for state code ${g.group}`);
  const rate = g.mature.chargeoff_rate;
  return {
    code: g.group,
    name,
    loans: g.mature.loans,
    rate,
    vsNational: rate === null ? null : (rate - national) * 100,
    allLoans: g.loans,
    allRate: g.chargeoff_rate,
    cls: rate === null ? null : rateClass(rate),
  };
}

const byRate = (a: StateRow, b: StateRow) => (b.rate ?? -1) - (a.rate ?? -1) || a.name.localeCompare(b.name);

/** The 51 map rows, highest mature rate first. Throws if a state is missing, repeated or has no rate. */
export function stateRows(groups: StateGroup[], nationalMature: Totals): StateRow[] {
  const national = nationalMature.chargeoff_rate;
  if (national === null) throw new Error("no national mature rate");
  const codes = groups.map((g) => g.group).sort();
  const want = Object.keys(STATE_NAMES).sort();
  if (codes.join() !== want.join()) throw new Error(`states differ from the 50 states and DC: ${codes.join()}`);
  const rows = groups.map((g) => toRow(g, STATE_NAMES, national));
  const blank = rows.filter((r) => r.rate === null);
  if (blank.length) throw new Error(`no mature rate for ${blank.map((r) => r.code).join()}`);
  return rows.sort(byRate);
}

/** Territory rows, highest mature rate first; a rate is null under the minimum size (R9). */
export function territoryRows(groups: StateGroup[], nationalMature: Totals): StateRow[] {
  const national = nationalMature.chargeoff_rate;
  if (national === null) throw new Error("no national mature rate");
  return groups.map((g) => toRow(g, TERRITORY_NAMES, national)).sort(byRate);
}

/** "+7.6 points", "-0.3 points", "level". */
export function pointsLabel(points: number): string {
  const r = Math.round(points * 10) / 10;
  if (r === 0) return "level";
  return `${r > 0 ? "+" : "−"}${Math.abs(r).toFixed(1)} points`;
}

/** The gap as words for a sentence: "7.6 points above", "0.3 points below", "level with". */
export function gapWords(points: number): string {
  const r = Math.round(points * 10) / 10;
  if (r === 0) return "level with";
  return `${Math.abs(r).toFixed(1)} points ${r > 0 ? "above" : "below"}`;
}

export interface StateShape {
  code: string;
  d: string;
}

/** SVG paths for the 50 states and DC from us-atlas's pre-projected Albers USA file (N24). */
export function stateShapes(topology: Topology): { width: number; height: number; shapes: StateShape[] } {
  const byName = new Map(Object.entries(STATE_NAMES).map(([code, name]) => [name, code]));
  const geo = feature(topology, topology.objects.states as GeometryCollection<{ name: string }>);
  const path = geoPath().digits(1); // one decimal of a pixel is plenty at 975 wide
  const shapes = geo.features.map((f) => {
    const code = byName.get(f.properties.name);
    if (!code) throw new Error(`map shape with no state code: ${f.properties.name}`);
    const d = path(f);
    if (!d) throw new Error(`empty map shape: ${code}`);
    return { code, d };
  });
  if (shapes.length !== byName.size) throw new Error(`map has ${shapes.length} shapes, expected ${byName.size}`);
  return { width: 975, height: 610, shapes };
}
