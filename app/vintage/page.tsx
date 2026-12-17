import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import VintageChart from "@/components/VintageChart";
import { meta, overview, vintage } from "@/lib/data";
import { formatCount, formatGroupRate, formatRate } from "@/lib/format";
import { fyRange } from "@/lib/overview";
import { MILESTONE_YEARS, buildCurves, quartersLabel, rateAfterYears } from "@/lib/vintage";

export const metadata: Metadata = { title: "Vintage curves · Loan Risk Monitor" };

export default function VintagePage() {
  const curves = buildCurves(vintage.cohorts, overview.cohorts);
  const crisis = fyRange(meta.crisis_fys);
  const pandemic = fyRange(meta.pandemic_fys);
  const maturing = fyRange(overview.cohorts.filter((c) => c.maturing).map((c) => c.fy));
  const headline = new Map(overview.cohorts.map((c) => [c.fy, c.chargeoff_rate]));
  const undated = meta.n10.no_chargeoff_date + meta.n10.dated_before_approval;

  return (
    <div className="page">
      <PageHeader title="How each year's loans charged off over time">
        Each line follows the loans approved in one fiscal year: the share charged off by each quarter since approval.
        A line stops at the last quarter that every loan in that year has completed, so a young year&apos;s line is short
        and will keep rising.
      </PageHeader>

      <section className="card" aria-labelledby="vint-t">
        <div className="card-h">
          <div className="titles">
            <h2 className="card-t" id="vint-t">
              Charge-off rate by time since approval
            </h2>
            <span className="card-s">Cumulative share of disbursed loans charged off, one line per approval fiscal year</span>
          </div>
        </div>
        <div className="card-b">
          <VintageChart
            curves={curves}
            labels={{
              crisis: `${crisis}, approved just before the 2008 financial crisis`,
              pandemic: `${pandemic}, pandemic years`,
              maturing: `${maturing}, still maturing (less than 5 full years old)`,
              mature: "Other years",
            }}
          />
        </div>
        <div className="card-f">
          <span>
            {pandemic} loans were made during the COVID-19 pandemic, when federal relief changed how small businesses
            borrowed and repaid; compare them with care. {formatCount(undated)} charged-off loans with no usable charge-off
            date count in the headline rates but not in these lines.
          </span>
          <Link href="/methodology">How these figures are made</Link>
        </div>
      </section>

      <section className="card" aria-labelledby="vint-table-t">
        <div className="card-h">
          <div className="titles">
            <h2 className="card-t" id="vint-table-t">
              Charge-off rate after 1, 3, 5 and 10 years
            </h2>
            <span className="card-s">
              Newest first. A dash means the year&apos;s loans haven&apos;t all been on the books that long. The rate to
              date can be higher than the latest point, because loans approved early in the year have had longer to
              charge off.
            </span>
          </div>
        </div>
        <div className="card-b table-wrap" tabIndex={0} role="region" aria-labelledby="vint-table-t">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Approval year</th>
                <th scope="col" className="r">Loans</th>
                {MILESTONE_YEARS.map((yr) => (
                  <th key={yr} scope="col" className="r">
                    After {yr} {yr === 1 ? "year" : "years"}
                  </th>
                ))}
                <th scope="col" className="r">Latest point</th>
                <th scope="col" className="r">Charge-off rate to date</th>
              </tr>
            </thead>
            <tbody>
              {[...curves].reverse().map((c) => {
                const last = c.points.length;
                return (
                  <tr key={c.fy} className={c.kind === "maturing" ? "is-maturing" : undefined}>
                    <th scope="row">
                      FY{c.fy}
                      {c.kind === "maturing" && <span className="tag">still maturing</span>}
                      {c.kind === "pandemic" && <span className="tag">pandemic</span>}
                      {c.kind === "crisis" && <span className="tag tag-crisis">pre-crisis</span>}
                    </th>
                    <td className="r">{formatCount(c.loans)}</td>
                    {MILESTONE_YEARS.map((yr) => {
                      const r = rateAfterYears(c.points, yr);
                      return (
                        <td key={yr} className="r">
                          {r === null ? <span className="muted">–</span> : formatRate(r)}
                        </td>
                      );
                    })}
                    <td className="r">
                      {last === 0 ? (
                        <span className="muted">no full quarter yet</span>
                      ) : (
                        <>
                          {formatRate(c.points[last - 1])} <span className="muted">after {quartersLabel(last)}</span>
                        </>
                      )}
                    </td>
                    <td className="r">{formatGroupRate(headline.get(c.fy) ?? null)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
