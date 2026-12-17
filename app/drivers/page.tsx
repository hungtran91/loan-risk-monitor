import type { Metadata } from "next";
import Link from "next/link";
import DriverChart from "@/components/DriverChart";
import PageHeader from "@/components/PageHeader";
import { drivers, overview } from "@/lib/data";
import { SECTIONS, driverRows, matureRate, scaleMax } from "@/lib/drivers";
import { formatRate, formatUsd } from "@/lib/format";
import { fyRange } from "@/lib/overview";

export const metadata: Metadata = { title: "Risk drivers · Loan Risk Monitor" };

export default function DriversPage() {
  const matureFys = overview.cohorts.filter((c) => !c.maturing).map((c) => c.fy);
  const years = fyRange(matureFys);
  const lastMature = Math.max(...matureFys);
  const usAll = overview.total_mature.chargeoff_rate ?? 0;
  const rateFrom = drivers.rate_type_from_fy;
  const usRate = matureRate(overview.cohorts, rateFrom).chargeoff_rate;
  const rateYears = `FY${rateFrom} to FY${lastMature}`;

  const sections = SECTIONS.map((s) => {
    const us = s.key === "rate_type" ? usRate : usAll;
    const rows = driverRows(drivers[s.key], us, s.order);
    return { ...s, us, rows, span: s.key === "rate_type" ? rateYears : years };
  });
  const max = scaleMax(
    sections.filter((s) => s.key !== "rate_type").flatMap((s) => s.rows.map((r) => r.rate)),
    usAll,
  );

  const express = drivers.express.find((g) => g.group === "Express");
  const standard = drivers.express.find((g) => g.group === "Standard");
  const avg = (g: typeof express) => (g ? g.approved / g.loans : null);

  const size = sections.find((s) => s.key === "size")!.rows;
  const term = sections.find((s) => s.key === "term")!.rows;

  const card = (s: (typeof sections)[number]) => (
    <section key={s.key} className={`card${s.key === "sector" ? " dgrid-wide" : ""}`} aria-labelledby={`d-${s.key}`}>
      <div className="card-h">
        <div className="titles">
          <h2 className="card-t" id={`d-${s.key}`}>
            {s.title}
          </h2>
          <span className="card-s">Charge-off rate, loans approved in {s.span}</span>
        </div>
      </div>
      <div className="card-b">
        <DriverChart
          rows={s.rows}
          us={s.us}
          usLabel={`All loans, ${s.span}`}
          max={s.key === "rate_type" ? scaleMax(s.rows.map((r) => r.rate), s.us) : max}
          sectors={s.key === "sector"}
        />
      </div>
      {s.key === "rate_type" && (
        <div className="card-f">
          <span>
            From FY{rateFrom} only: the rate type is blank for most older loans. Compared with all loans in the same
            years.
          </span>
        </div>
      )}
      {s.key === "sector" && (
        <div className="card-f">
          <span>NAICS sectors, highest rate first. Loans with no industry code are shown last.</span>
        </div>
      )}
    </section>
  );

  return (
    <div className="page">
      <PageHeader title="What went with higher charge-offs">
        The share of loans that charged off, split one loan feature at a time. Rates use loans approved in {years},
        which have all had at least 5 years to show how they turned out. Smaller and shorter loans charged off most:{" "}
        {formatRate(size[0].rate)} of loans {size[0].group.toLowerCase()} and {formatRate(term[0].rate)} of loans{" "}
        {term[0].group.toLowerCase()}, against {formatRate(usAll)} for all loans.
      </PageHeader>

      <div className="dgrid">
        {sections.filter((s) => s.key !== "sector").map(card)}
        <section className="card" aria-labelledby="d-read">
          <div className="card-h">
            <div className="titles">
              <h2 className="card-t" id="d-read">
                Reading these charts
              </h2>
            </div>
          </div>
          <div className="card-b prose">
            <p>
              Each chart looks at one feature on its own, and the features overlap. Express loans are much smaller on
              average ({formatUsd(avg(express))} against {formatUsd(avg(standard))} for standard loans), so the Express and
              loan size charts partly show the same loans. A higher rate goes with a feature; it does not show the feature
              caused the charge-offs.
            </p>
            <p>
              <Link href="/methodology">How these figures are made</Link>
            </p>
          </div>
        </section>
        {sections.filter((s) => s.key === "sector").map(card)}
      </div>

    </div>
  );
}
