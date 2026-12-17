import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import StatusMixChart from "@/components/StatusMixChart";
import { meta, overview } from "@/lib/data";
import { formatCount, formatGroupRate, formatRate, formatUsd } from "@/lib/format";
import { fyRange } from "@/lib/overview";

function Kpi({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="card kpi">
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-meta">{note}</div>
    </div>
  );
}

export default function OverviewPage() {
  const { total, total_mature: mature, cohorts } = overview;
  const years = `FY${meta.first_fy} to FY${meta.latest_fy}`;
  const matureYears = fyRange(cohorts.filter((c) => !c.maturing).map((c) => c.fy));
  const pandemic = fyRange(meta.pandemic_fys);

  return (
    <div className="page">
      <PageHeader title="How SBA 7(a) small business loans performed">
        {formatCount(total.loans)} loans approved and disbursed from {years}, followed to the data&apos;s as-of
        date. A charge-off means the lender wrote the loan off as a loss; it is not the same as a missed payment.
      </PageHeader>

      <section className="kpi-row" aria-label="Headline figures">
        <Kpi label="Disbursed loans" value={formatCount(total.loans)} note={`${formatCount(mature.loans)} in mature cohorts (${matureYears})`} />
        <Kpi label="Dollars approved" value={formatUsd(total.approved)} note={`Nominal dollars · ${formatUsd(mature.approved)} in mature cohorts`} />
        <Kpi
          label="Charge-off rate"
          value={formatGroupRate(total.chargeoff_rate)}
          note={`Loans charged off ÷ disbursed loans · ${formatGroupRate(mature.chargeoff_rate)} in mature cohorts`}
        />
        <Kpi
          label="Loss rate"
          value={formatGroupRate(total.loss_rate)}
          note={`Dollars charged off ÷ dollars approved · ${formatGroupRate(mature.loss_rate)} in mature cohorts`}
        />
      </section>

      <section className="card" aria-labelledby="mix-t">
        <div className="card-h">
          <div className="titles">
            <h2 className="card-t" id="mix-t">
              What happened to each year&apos;s loans
            </h2>
            <span className="card-s">Share of disbursed loans by status, by approval fiscal year (October to September)</span>
          </div>
        </div>
        <div className="card-b">
          <StatusMixChart cohorts={cohorts} />
        </div>
        <div className="card-f">
          <span>
            {pandemic} loans were made during the COVID-19 pandemic, when federal relief changed how small businesses
            borrowed and repaid; compare them with care.
          </span>
          <Link href="/methodology">How these figures are made</Link>
        </div>
      </section>

      <section className="card" aria-labelledby="cohort-t">
        <div className="card-h">
          <div className="titles">
            <h2 className="card-t" id="cohort-t">
              Each approval year in figures
            </h2>
            <span className="card-s">Newest first. Rates are to the as-of date, so recent years will rise.</span>
          </div>
        </div>
        <div className="card-b table-wrap" tabIndex={0} role="region" aria-labelledby="cohort-t">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Approval year</th>
                <th scope="col" className="r">Loans</th>
                <th scope="col" className="r">Dollars approved</th>
                <th scope="col" className="r">Charged off</th>
                <th scope="col" className="r">Charge-off rate</th>
                <th scope="col" className="r">Loss rate</th>
                <th scope="col" className="r">Still open</th>
              </tr>
            </thead>
            <tbody>
              {[...cohorts].reverse().map((c) => (
                <tr key={c.fy} className={c.maturing ? "is-maturing" : undefined}>
                  <th scope="row">
                    FY{c.fy}
                    {c.maturing && <span className="tag">still maturing</span>}
                    {c.pandemic && <span className="tag">pandemic</span>}
                  </th>
                  <td className="r">{formatCount(c.loans)}</td>
                  <td className="r">{formatUsd(c.approved)}</td>
                  <td className="r">{formatCount(c.chargeoffs)}</td>
                  <td className="r">{formatGroupRate(c.chargeoff_rate)}</td>
                  <td className="r">{formatGroupRate(c.loss_rate)}</td>
                  <td className="r">{formatRate(c.open_share)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
