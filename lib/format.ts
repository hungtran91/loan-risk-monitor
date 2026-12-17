// Number formatting shared by every page.
// A missing value (too few loans under rule R9, or no data) is never shown as zero.

export const NO_VALUE = "–";
export const TOO_FEW = "too few loans";

/** A share between 0 and 1 as a percentage, e.g. 0.0734 -> "7.3%". */
export function formatRate(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return NO_VALUE;
  if (value < 0 || value > 1) throw new RangeError(`rate out of range: ${value}`);
  return `${(value * 100).toFixed(digits)}%`;
}

/** A group's rate, or "too few loans" when rule R9 blanked it. Never zero for a missing rate. */
export function formatGroupRate(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return TOO_FEW;
  return formatRate(value, digits);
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

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** An ISO date as words, e.g. "2026-09-30" -> "30 September 2026". Read as written, with no time zone. */
export function formatDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const month = m ? MONTHS[Number(m[2]) - 1] : undefined;
  if (!m || !month) throw new RangeError(`not a date: ${iso}`);
  return `${Number(m[3])} ${month} ${m[1]}`;
}
