// Number formatting shared by every page.
// A missing value (too few loans under rule R9, or no data) is never shown as zero.

export const NO_VALUE = "–";

/** A share between 0 and 1 as a percentage, e.g. 0.0734 -> "7.3%". */
export function formatRate(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return NO_VALUE;
  if (value < 0 || value > 1) throw new RangeError(`rate out of range: ${value}`);
  return `${(value * 100).toFixed(digits)}%`;
}

/** Nominal US dollars (rule R15), compact: $950, $12.4k, $3.10M, $2.05B. */
export function formatUsd(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return NO_VALUE;
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toPrecision(3)}B`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toPrecision(3)}M`;
  if (abs >= 1e3) return `${sign}$${(abs / 1e3).toPrecision(3)}k`;
  return `${sign}$${Math.round(abs)}`;
}

/** A whole count with thousands separators, e.g. 545751 -> "545,751". */
export function formatCount(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return NO_VALUE;
  return Math.round(value).toLocaleString("en-US");
}
