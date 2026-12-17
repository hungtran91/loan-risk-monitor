"use client";

import { useMemo, useState } from "react";
import { formatCount, formatRate } from "@/lib/format";
import { pointsLabel } from "@/lib/states";
import {
  OUTCOME_WORDS,
  PAGE_SIZE,
  SORTS,
  filterRows,
  sortRows,
  type LenderRow,
  type Outcome,
  type SortKey,
} from "@/lib/lenders";

const SHOW: { key: Outcome | "all"; label: string }[] = [
  { key: "all", label: "All lenders" },
  { key: "above", label: OUTCOME_WORDS.above },
  { key: "close", label: OUTCOME_WORDS.close },
  { key: "below", label: OUTCOME_WORDS.below },
];

export default function LenderTable({ rows }: { rows: LenderRow[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("loans");
  const [only, setOnly] = useState<Outcome | "all">("all");
  const [shown, setShown] = useState(PAGE_SIZE);

  const list = useMemo(() => sortRows(filterRows(rows, query, only), sort), [rows, query, only, sort]);
  const visible = list.slice(0, shown);

  return (
    <div className="ltable">
      <div className="ltable-controls">
        <label className="ltable-field">
          <span>Find a lender</span>
          <input
            className="input"
            type="search"
            value={query}
            placeholder="Name, e.g. Wells Fargo"
            onChange={(e) => {
              setQuery(e.target.value);
              setShown(PAGE_SIZE);
            }}
          />
        </label>
        <label className="ltable-field">
          <span>Show</span>
          <select
            className="select"
            value={only}
            onChange={(e) => {
              setOnly(e.target.value as Outcome | "all");
              setShown(PAGE_SIZE);
            }}
          >
            {SHOW.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="ltable-field">
          <span>Order</span>
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            {SORTS.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="ltable-count muted" aria-live="polite">
        {list.length === rows.length
          ? `${formatCount(rows.length)} lenders`
          : `${formatCount(list.length)} of ${formatCount(rows.length)} lenders`}
        {list.length > visible.length && `, showing the first ${formatCount(visible.length)}`}
      </p>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Lender table">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Lender</th>
              <th scope="col" className="r">Loans</th>
              <th scope="col" className="r">Charged off</th>
              <th scope="col" className="r">Charge-off rate</th>
              <th scope="col" className="r">Expected for its years</th>
              <th scope="col" className="r">Gap</th>
              <th scope="col">Against expected</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.id}>
                <th scope="row">
                  {r.name}
                  {r.state && <span className="muted"> ({r.state})</span>}
                </th>
                <td className="r">{formatCount(r.loans)}</td>
                <td className="r">{formatCount(r.chargeoffs)}</td>
                <td className="r">{formatRate(r.rate)}</td>
                <td className="r">{formatRate(r.expected)}</td>
                <td className="r">{pointsLabel(r.gap)}</td>
                <td>
                  <span className={`chip chip-${r.outcome}`}>{OUTCOME_WORDS[r.outcome]}</span>
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={7} className="muted">
                  No lender in the table matches.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {list.length > visible.length && (
        <button type="button" className="btn ltable-more" onClick={() => setShown((n) => n + PAGE_SIZE)}>
          Show {formatCount(Math.min(PAGE_SIZE, list.length - visible.length))} more
        </button>
      )}
    </div>
  );
}
