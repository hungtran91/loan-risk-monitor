import type { Metadata } from "next";
import type { ReactNode } from "react";
import PageHeader from "@/components/PageHeader";
import { meta, overview } from "@/lib/data";
import { formatCount, formatDate, formatRate } from "@/lib/format";
import { fyRange, openShareFrom } from "@/lib/overview";
import { loadRules } from "@/lib/rules";

export const metadata: Metadata = {
  title: "Methodology · Loan Risk Monitor",
};

const SOURCE_URL = "https://data.sba.gov/dataset/7a-504-foia";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="card" aria-labelledby={id}>
      <div className="card-h">
        <h2 className="card-t" id={id}>
          {title}
        </h2>
      </div>
      <div className="card-b prose">{children}</div>
    </section>
  );
}

function sentenceCase(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default function MethodologyPage() {
  const rules = loadRules();
  const ruleCount = rules.reduce((a, s) => a + s.rules.length, 0);
  const dropped = Object.entries(meta.dropped);
  const totalDropped = dropped.reduce((a, [, n]) => a + n, 0);
  const recent = openShareFrom(overview.cohorts, 2020);
  const maturing = fyRange(overview.cohorts.filter((c) => c.maturing).map((c) => c.fy));
  const mature = fyRange(overview.cohorts.filter((c) => !c.maturing).map((c) => c.fy));
  const asof = formatDate(meta.asof_date);

  return (
    <div className="page">
      <PageHeader title="Methodology">
        Where the data comes from, which loans are counted, how each rate is worked out and every rule the site
        follows.
      </PageHeader>

      <div className="method">
        <Section id="m-data" title="The data">
          <p>
            The figures come from the U.S. Small Business Administration&apos;s <a href={SOURCE_URL}>7(a) loan data</a>,
            published on data.sba.gov in three files by approval decade. This build uses the files dated{" "}
            <b>{asof}</b>: SBA&apos;s data runs to that day. A job checks for new files every week and the site is
            rebuilt when SBA publishes them.
          </p>
          <ul>
            {meta.files.map((f) => (
              <li key={f.name}>
                <span className="mono">{f.name}</span>: {formatCount(f.rows)} rows
              </li>
            ))}
          </ul>
          <p>
            The files name each borrower and their address. Those columns are dropped as soon as a file is read, the
            raw files are never stored with the site, and only totals are published.
          </p>
        </Section>

        <Section id="m-rows" title="Which loans are counted">
          <p>
            Every row read is either kept or dropped for a stated reason, and the two always add up. A loan counts
            once it was disbursed: loans that were cancelled, or committed but never paid out, are left out.
          </p>
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Which loans are counted">
            <table className="table">
              <tbody>
                <tr>
                  <th scope="row">Rows read</th>
                  <td className="r">{formatCount(meta.rows_in)}</td>
                </tr>
                {dropped.map(([reason, n]) => (
                  <tr key={reason}>
                    <th scope="row">Dropped: {reason}</th>
                    <td className="r">{n === 0 ? "none" : `−${formatCount(n)}`}</td>
                  </tr>
                ))}
                <tr className="total">
                  <th scope="row">Loans kept</th>
                  <td className="r">{formatCount(meta.rows_kept)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="subtle">
            {formatCount(totalDropped)} rows dropped in all. Codes in brackets are the rules listed at the end of this
            page.
          </p>
        </Section>

        <Section id="m-rates" title="How the rates are worked out">
          <p>
            Loans are grouped by the fiscal year SBA approved them (October to September), called a cohort. Every
            kept loan has one of three statuses: <b>charged off</b> (the lender wrote it off as a loss),{" "}
            <b>repaid in full</b>, or <b>still open</b> (SBA doesn&apos;t say yet how it will end).
          </p>
          <p className="formula">Charge-off rate = loans charged off ÷ disbursed loans, to the as-of date</p>
          <p className="formula">Loss rate = dollars charged off ÷ dollars approved</p>
          <p>
            Both are cumulative, so a young cohort&apos;s rate keeps rising as its loans age. A cohort less than{" "}
            {meta.mature_years} full years past the end of its fiscal year is shown lighter and marked{" "}
            <b>still maturing</b> ({maturing} today). Mature cohorts are {mature}.
          </p>
          <p>
            A group with fewer than {meta.min_loans} disbursed loans shows <b>too few loans</b> instead of a rate,
            never zero. Dollars are nominal: they are not adjusted for inflation.
          </p>
        </Section>

        <Section id="m-dates" title="Charge-off dates">
          <ul>
            <li>
              {formatCount(meta.n10.no_chargeoff_date)} charged-off loans have no charge-off date and{" "}
              {meta.n10.dated_before_approval === 0 ? "none" : formatCount(meta.n10.dated_before_approval)} are dated
              before their approval. They count in the headline
              rates and are left out of the charge-off timing curves.
            </li>
            <li>
              {formatCount(meta.chargeoff_after_asof)} charged-off loans carry a date after {asof}. They count in the
              headline rates.
            </li>
          </ul>
        </Section>

        <Section id="m-gaps" title="Known gaps">
          <ul>
            <li>
              A charge-off is not the same as a missed payment. SBA&apos;s files say how a loan ended, not whether the
              borrower fell behind along the way.
            </li>
            <li>
              Recent cohorts are mostly unresolved: {formatRate(recent.share, 0)} of loans approved from FY2020 on (
              {formatCount(recent.open)} of {formatCount(recent.loans)}) are still open, so their rates will rise.
            </li>
            <li>
              {fyRange(meta.pandemic_fys)} loans were made during the COVID-19 pandemic, when federal relief changed
              how small businesses borrowed and repaid. They are marked on every chart; compare them with care.
            </li>
            <li>
              Loan term is not shown, because the file appears to change a loan&apos;s length after a write-off. SBA has
              not confirmed this.
            </li>
            <li>Places are borrower states only. The site shows no county, city or ZIP code.</li>
          </ul>
        </Section>

        <Section id="m-rules" title={`Rules (${ruleCount})`}>
          <p>
            Every figure follows these rules. Scope rules set what the site covers; build rules set how the data is
            handled and shown.
          </p>
          {rules.map((s) => (
            <div key={s.title} className="table-wrap rules" tabIndex={0} role="region" aria-label={s.title}>
              <table className="table">
                <caption>{sentenceCase(s.title)}</caption>
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Rule</th>
                    <th scope="col">What the site does</th>
                  </tr>
                </thead>
                <tbody>
                  {s.rules.map((r) => (
                    <tr key={r.id} id={r.id}>
                      <th scope="row" className="mono">
                        {r.id}
                      </th>
                      <td>{r.name}</td>
                      <td>{r.choice}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </Section>
      </div>
    </div>
  );
}
