"use client";

import { useEffect, useRef, useState } from "react";
import { formatRate } from "@/lib/format";
import { MILESTONE_YEARS, axisMax, curvePath, quartersLabel, rateAfterYears, type Curve, type CurveKind } from "@/lib/vintage";

// Drawing order: quiet lines first, so crisis and pandemic years sit on top (N20, N21).
const LAYER: CurveKind[] = ["mature", "maturing", "pandemic", "crisis"];
const PAD = { top: 12, right: 56, bottom: 34, left: 44 };

/**
 * Cumulative charge-off rate by time since approval, one line per approval year (R7).
 * Drawn as SVG at the card's real width so text stays readable on a phone; picking a year (hover, tap or the menu)
 * brings its line forward and shows its rate after 1, 3, 5 and 10 years.
 */
export default function VintageChart({ curves, labels }: { curves: Curve[]; labels: Record<CurveKind, string> }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(720);
  const [hover, setHover] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const narrow = width < 560;
  const height = narrow ? 300 : 380;
  const drawn = curves.filter((c) => c.points.length > 0);
  const maxQ = Math.max(...drawn.map((c) => c.points.length));
  const { max, step } = axisMax(drawn);
  const x = (q: number) => PAD.left + (q / maxQ) * (width - PAD.left - (narrow ? 12 : PAD.right));
  const y = (r: number) => PAD.top + (1 - r / max) * (height - PAD.top - PAD.bottom);
  const yTicks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);
  const xYears = Array.from({ length: Math.floor(maxQ / 4 / 5) + 1 }, (_, i) => i * 5);

  const active = hover ?? picked;
  const activeCurve = curves.find((c) => c.fy === active) ?? null;
  const ordered = [...drawn].sort((a, b) => LAYER.indexOf(a.kind) - LAYER.indexOf(b.kind) || a.fy - b.fy);
  const notDrawn = curves.filter((c) => c.points.length === 0);

  return (
    <figure className="vint">
      <div className="vint-controls">
        <label className="vint-pick">
          <span>Highlight a year</span>
          <select
            className="select"
            value={picked ?? ""}
            onChange={(e) => setPicked(e.target.value === "" ? null : Number(e.target.value))}
          >
            <option value="">None</option>
            {[...drawn].reverse().map((c) => (
              <option key={c.fy} value={c.fy}>
                FY{c.fy}
              </option>
            ))}
          </select>
        </label>
        <Readout curve={activeCurve} />
      </div>

      <div ref={wrap} className="vint-plot">
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={`Charge-off rate by time since approval for each approval year from FY${drawn[0].fy} to FY${drawn[drawn.length - 1].fy}. The table below has the figures.`}
          onMouseLeave={() => setHover(null)}
        >
          {yTicks.map((t) => (
            <g key={t}>
              <line className="vint-grid" x1={PAD.left} x2={width - (narrow ? 12 : PAD.right)} y1={y(t)} y2={y(t)} />
              <text className="vint-tick" x={PAD.left - 6} y={y(t)} dy="0.32em" textAnchor="end">
                {formatRate(t, 0)}
              </text>
            </g>
          ))}
          {xYears.map((yr) => (
            <text key={yr} className="vint-tick" x={x(yr * 4)} y={height - PAD.bottom + 16} textAnchor="middle">
              {yr}
            </text>
          ))}
          <text className="vint-tick" x={(PAD.left + width) / 2} y={height - 4} textAnchor="middle">
            Years since approval
          </text>

          <g className={active === null ? undefined : "has-active"}>
            {ordered.map((c) => (
              <path
                key={c.fy}
                className={`vint-line k-${c.kind}${c.fy === active ? " is-active" : ""}`}
                d={curvePath(c.points, x, y)}
              />
            ))}
            {activeCurve && (
              <path className={`vint-line k-${activeCurve.kind} is-active top`} d={curvePath(activeCurve.points, x, y)} />
            )}
          </g>

          {!narrow &&
            drawn
              .filter((c) => c.kind === "crisis")
              .map((c) => (
                <text
                  key={c.fy}
                  className="vint-end"
                  x={x(c.points.length) + 4}
                  y={y(c.points[c.points.length - 1])}
                  dy="0.32em"
                >
                  FY{c.fy}
                </text>
              ))}
          {activeCurve && activeCurve.points.length > 0 && (
            <circle
              className={`vint-dot k-${activeCurve.kind}`}
              cx={x(activeCurve.points.length)}
              cy={y(activeCurve.points[activeCurve.points.length - 1])}
              r={3.5}
            />
          )}

          {/* Wide invisible strokes make each line easy to hover or tap. */}
          {ordered.map((c) => (
            <path
              key={c.fy}
              className="vint-hit"
              d={curvePath(c.points, x, y)}
              onMouseEnter={() => setHover(c.fy)}
              onClick={() => setPicked(c.fy === picked ? null : c.fy)}
            >
              <title>FY{c.fy}</title>
            </path>
          ))}
        </svg>
      </div>

      <figcaption className="legend-row vint-legend">
        {LAYER.slice()
          .reverse()
          .map((k) => (
            <span key={k} className="legend-item">
              <svg width="22" height="8" aria-hidden="true">
                <line className={`vint-line k-${k}`} x1="1" x2="21" y1="4" y2="4" />
              </svg>
              {labels[k]}
            </span>
          ))}
        {notDrawn.length > 0 && (
          <span className="legend-item subtle">
            {notDrawn.map((c) => `FY${c.fy}`).join(", ")}: no full quarter on the books yet, so no line
          </span>
        )}
      </figcaption>
    </figure>
  );
}

function Readout({ curve }: { curve: Curve | null }) {
  if (!curve) {
    return <p className="vint-readout subtle">Point at a line, tap it, or pick a year to see its figures.</p>;
  }
  const last = curve.points.length;
  return (
    <p className="vint-readout" aria-live="polite">
      <strong>FY{curve.fy}</strong>
      {MILESTONE_YEARS.map((yr) => {
        const r = rateAfterYears(curve.points, yr);
        return r === null ? null : (
          <span key={yr}>
            after {yr} {yr === 1 ? "year" : "years"} <b>{formatRate(r)}</b>
          </span>
        );
      })}
      {!(last % 4 === 0 && (MILESTONE_YEARS as readonly number[]).includes(last / 4)) && (
        <span>
          after {quartersLabel(last)} <b>{formatRate(curve.points[last - 1])}</b>
        </span>
      )}
    </p>
  );
}
