import type { Metadata } from "next";
import Link from "next/link";
import LenderTable from "@/components/LenderTable";
import PageHeader from "@/components/PageHeader";
import { lenders, meta } from "@/lib/data";
import { formatCount } from "@/lib/format";
import { GAP_POINTS, OUTCOME_WORDS, countOutcomes, lenderRows } from "@/lib/lenders";

export const metadata: Metadata = { title: "Lenders · Loan Risk Monitor" };

export default function LendersPage() {
  const rows = lenderRows(lenders.rows, lenders.min_loans);
  const counts = countOutcomes(rows);
  const share = lenders.loans_in_table / meta.rows_kept;

  return (
    <div className="page">
      <PageHeader title="How each lender's loans turned out">
        Every lender that made at least {lenders.min_loans} of these loans: {formatCount(rows.length)} lenders with{" "}
        {Math.round(share * 100)}% of all loans. Each lender&apos;s charge-off rate is set against the rate expected for
        the years its loans were approved, since loans from some years charged off far more than others.
      </PageHeader>

      <section className="kpi-row" aria-label="Lenders by outcome">
        {(["above", "close", "below"] as const).map((k) => (
          <div key={k} className="card kpi">
            <div className="kpi-label">{OUTCOME_WORDS[k]}</div>
            <div className="kpi-value">{formatCount(counts[k])}</div>
            <div className="kpi-meta">
              {k === "close"
                ? `Gap under ${GAP_POINTS} points, or small enough to be chance`
                : `${k === "above" ? "Higher" : "Lower"} rate than expected, by ${GAP_POINTS} points or more and beyond chance`}
            </div>
          </div>
        ))}
      </section>

      <section className="card" aria-labelledby="l-t">
        <div className="card-h">
          <div className="titles">
            <h2 className="card-t" id="l-t">
              Lenders with {lenders.min_loans} or more loans, FY{meta.first_fy} to FY{meta.latest_fy}
            </h2>
            <span className="card-s">
              Charge-offs are counted to the data date, so lenders with mostly recent loans have had less time to see
              them. The expected rate allows for that.
            </span>
          </div>
        </div>
        <div className="card-b">
          <LenderTable rows={rows} />
        </div>
        <div className="card-f">
          <span>
            &ldquo;Expected for its years&rdquo; is the national charge-off rate for each approval year, weighted by how
            many loans the lender made in each year. A lender is marked as above or below expected only when the gap is{" "}
            {GAP_POINTS} points or more and too large to be chance for its number of loans. Most lenders come in below
            expected because a few lenders with many loans charged off well above it, and their loans are part of the
            national rate. These are outcomes of past lending, not a rating of any lender. Where two lenders share a
            name, the lender&apos;s home state follows it.
          </span>
          <Link href="/methodology">How these figures are made</Link>
        </div>
      </section>
    </div>
  );
}
