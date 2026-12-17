"use client";

import { useState } from "react";
import { formatCount, formatRate } from "@/lib/format";
import { gapWords, type StateRow, type StateShape } from "@/lib/states";

interface Props {
  width: number;
  height: number;
  shapes: StateShape[];
  rows: StateRow[];
  national: number;
  classes: string[];
}

// Choropleth of the mature charge-off rate by borrower state (M6). Point at a state, tap it or Tab to it to read its
// figures; the full list is in the table under the map, so small states stay reachable on a phone.
export default function StateMap({ width, height, shapes, rows, national, classes }: Props) {
  const [active, setActive] = useState<string | null>(null);
  const byCode = new Map(rows.map((r) => [r.code, r]));
  const row = active ? byCode.get(active) : undefined;

  return (
    <div className="smap">
      <p className="smap-readout" aria-live="polite">
        {row && row.rate !== null && row.vsNational !== null ? (
          <>
            <strong>{row.name}</strong>: {formatRate(row.rate)} of {formatCount(row.loans)} loans charged off,{" "}
            {gapWords(row.vsNational)} the US rate of {formatRate(national)}.
          </>
        ) : (
          <span className="muted">Point at a state, tap it, or move to it with the Tab key to see its figures.</span>
        )}
      </p>
      <svg
        className="smap-svg"
        viewBox={`0 0 ${width} ${height}`}
        role="group"
        aria-label="Map of the charge-off rate by borrower state"
        onMouseLeave={() => setActive(null)}
      >
        {shapes.map((s) => {
          const r = byCode.get(s.code);
          if (!r) throw new Error(`no row for ${s.code}`);
          return (
            <path
              key={s.code}
              d={s.d}
              className={`smap-state seq-fill-${(r.cls ?? 0) + 1}${active === s.code ? " is-active" : ""}`}
              tabIndex={0}
              role="img"
              aria-label={`${r.name}: ${formatRate(r.rate)}`}
              onMouseEnter={() => setActive(s.code)}
              onClick={() => setActive(s.code)}
              onFocus={() => setActive(s.code)}
              onBlur={() => setActive(null)}
            />
          );
        })}
        {active && (
          <path className="smap-outline" d={shapes.find((s) => s.code === active)?.d} aria-hidden="true" />
        )}
      </svg>
      <ul className="smap-legend" aria-label="Map colours">
        {classes.map((c, i) => (
          <li key={c}>
            <span className={`smap-swatch seq-fill-${i + 1}`} aria-hidden="true" />
            {c}
          </li>
        ))}
      </ul>
    </div>
  );
}
