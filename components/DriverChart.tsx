// One horizontal bar per group, with a marker for the rate of all loans in the same years.
// Server-rendered HTML and CSS only: readable without JavaScript and by screen readers as a list.
import { formatCount, formatGroupRate, formatRate } from "@/lib/format";
import { pointsLabel } from "@/lib/states";
import { splitSector, type DriverRow } from "@/lib/drivers";

interface Props {
  rows: DriverRow[];
  us: number;
  usLabel: string;
  max: number;
  sectors?: boolean;
}

export default function DriverChart({ rows, us, usLabel, max, sectors = false }: Props) {
  const pct = (v: number) => `${Math.min(100, (v / max) * 100).toFixed(2)}%`;
  return (
    <div className="dchart" style={{ "--us": pct(us) } as React.CSSProperties}>
      <ul className="dchart-rows">
        {rows.map((r) => {
          const s = sectors ? splitSector(r.group) : { code: "", name: r.group };
          return (
            <li key={r.group} className="dchart-row">
              <span className="dchart-label">
                <span>
                  {s.name}
                  {s.code && <span className="dchart-code"> · NAICS {s.code}</span>}
                </span>
                <span className="dchart-n">{formatCount(r.loans)} loans</span>
              </span>
              <span className="dchart-track" aria-hidden="true">
                {r.rate !== null && (
                  <span className={`dchart-bar${r.rate > us ? " is-above" : ""}`} style={{ width: pct(r.rate) }} />
                )}
                <span className="dchart-us" />
              </span>
              <span className="dchart-val">
                <strong>{formatGroupRate(r.rate)}</strong>
                {r.vsUs !== null && <span className="dchart-gap">{pointsLabel(r.vsUs)}</span>}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="dchart-key">
        <span className="dchart-key-us" aria-hidden="true" /> {usLabel}: {formatRate(us)}
      </p>
    </div>
  );
}
