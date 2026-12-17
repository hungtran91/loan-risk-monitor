import type { Cohort } from "@/lib/data";
import { formatCount, formatRate } from "@/lib/format";
import { STATUS_LABEL, fyRange, statusMix, type Status } from "@/lib/overview";

// Charged off sits on the baseline so its height compares across years; still-open loans sit on top.
const ORDER: Status[] = ["chargedoff", "repaid", "open"];
const TICKS = [0, 0.25, 0.5, 0.75, 1];

/** On a phone only every tenth year and the latest are labelled, so the labels don't run together. */
function yearClass(fy: number, last: number) {
  if (fy === last) return "y-last";
  // A label one or two columns before the latest year runs into it on a medium screen.
  const near = last - fy <= 2 ? " y-near" : "";
  return (fy % 10 === 0 ? "y-10" : "y-5") + near;
}

/**
 * Status mix by cohort as 100% columns, drawn in HTML so it renders on the server and reflows on a phone.
 * Still-maturing cohorts (R8, N11) are drawn lighter under a label; pandemic cohorts (N20) are marked.
 */
export default function StatusMixChart({ cohorts }: { cohorts: Cohort[] }) {
  const mix = statusMix(cohorts);
  const first = mix[0].fy;
  const col = (fy: number) => fy - first + 1;
  const maturing = mix.filter((m) => m.maturing).map((m) => m.fy);
  const pandemic = mix.filter((m) => m.pandemic).map((m) => m.fy);

  return (
    <figure className="mix">
      <div
        className="mix-grid"
        style={{ gridTemplateColumns: `repeat(${mix.length}, minmax(0, 1fr))` }}
        role="img"
        aria-label={`Share of loans charged off, repaid in full and still open for each approval year from FY${first} to FY${mix[mix.length - 1].fy}. The table below has the figures.`}
      >
        {maturing.length > 0 && (
          <div className="mix-band maturing" style={{ gridColumn: `${col(maturing[0])} / ${col(maturing[maturing.length - 1]) + 1}` }}>
            Still maturing
          </div>
        )}
        {pandemic.length > 0 && (
          <div className="mix-band pandemic" style={{ gridColumn: `${col(pandemic[0])} / ${col(pandemic[pandemic.length - 1]) + 1}` }}>
            Pandemic
          </div>
        )}
        <div className="mix-axis" style={{ gridColumn: `1 / ${mix.length + 1}` }} aria-hidden="true">
          {TICKS.map((t) => (
            <span key={t} style={{ bottom: `${t * 100}%` }}>
              <i>{formatRate(t, 0)}</i>
            </span>
          ))}
        </div>
        {mix.map((m) => (
          <div
            key={m.fy}
            className={`mix-col${m.maturing ? " is-maturing" : ""}`}
            style={{ gridColumn: col(m.fy) }}
            title={`FY${m.fy}: ${formatCount(m.loans)} loans · ${ORDER.map((s) => `${STATUS_LABEL[s].toLowerCase()} ${formatRate(m.shares[s])}`).join(" · ")}`}
          >
            {ORDER.map((s) => (
              <span key={s} className={`seg-${s}`} style={{ height: `${m.shares[s] * 100}%` }} />
            ))}
          </div>
        ))}
        {mix.map((m) => (
          <div key={m.fy} className={`mix-year ${yearClass(m.fy, mix[mix.length - 1].fy)}`} style={{ gridColumn: col(m.fy) }} aria-hidden="true">
            {m.fy % 5 === 0 || m.fy === mix[mix.length - 1].fy ? m.fy : ""}
          </div>
        ))}
      </div>
      <figcaption className="legend-row mix-legend">
        {ORDER.map((s) => (
          <span key={s} className="legend-item">
            <span className={`sw seg-${s}`} aria-hidden="true" />
            {STATUS_LABEL[s]}
          </span>
        ))}
        {pandemic.length > 0 && (
          <span className="legend-item subtle phone-only">Pandemic: {fyRange(pandemic)}</span>
        )}
        {maturing.length > 0 && (
          <span className="legend-item subtle">
            Lighter: {fyRange(maturing)}, less than 5 full years old, so most outcomes aren&apos;t known yet
          </span>
        )}
      </figcaption>
    </figure>
  );
}
