import type { Metadata } from "next";
import Link from "next/link";
import usStates from "us-atlas/states-albers-10m.json";
import type { Topology } from "topojson-specification";
import PageHeader from "@/components/PageHeader";
import StateMap from "@/components/StateMap";
import { overview, states } from "@/lib/data";
import { formatCount, formatGroupRate, formatRate } from "@/lib/format";
import { fyRange } from "@/lib/overview";
import {
  LEFT_OUT_NAMES,
  classLabels,
  pointsLabel,
  stateRows,
  stateShapes,
  territoryRows,
  type StateRow,
} from "@/lib/states";

export const metadata: Metadata = { title: "States · Loan Risk Monitor" };

function Rows({ rows }: { rows: StateRow[] }) {
  return (
    <>
      {rows.map((r) => (
        <tr key={r.code}>
          <th scope="row">{r.name}</th>
          <td className="r">{formatCount(r.loans)}</td>
          <td className="r">{formatGroupRate(r.rate)}</td>
          <td className="r">
            {r.vsNational === null ? <span className="muted">–</span> : pointsLabel(r.vsNational)}
          </td>
          <td className="r">{formatCount(r.allLoans)}</td>
          <td className="r">{formatGroupRate(r.allRate)}</td>
        </tr>
      ))}
    </>
  );
}

function Head({ first, years }: { first: string; years: string }) {
  return (
    <thead>
      <tr>
        <th scope="col">{first}</th>
        <th scope="col" className="r">Loans, {years}</th>
        <th scope="col" className="r">Charge-off rate, {years}</th>
        <th scope="col" className="r">Compared with the US</th>
        <th scope="col" className="r">Loans, all years</th>
        <th scope="col" className="r">Charge-off rate, all years</th>
      </tr>
    </thead>
  );
}

export default function StatesPage() {
  const national = overview.total_mature;
  const rows = stateRows(states.states, national);
  const territories = territoryRows(states.territories, national);
  const { width, height, shapes } = stateShapes(usStates as unknown as Topology);
  const years = fyRange(overview.cohorts.filter((c) => !c.maturing).map((c) => c.fy));
  const highest = rows[0];
  const lowest = rows[rows.length - 1];
  const leftOut = Object.entries(states.left_out);
  const leftOutTotal = leftOut.reduce((s, [, n]) => s + n, 0);

  return (
    <div className="page">
      <PageHeader title="Where loans charged off most">
        The share of loans that charged off, by the state where the borrower is based. Rates use loans approved in{" "}
        {years}, which have all had at least 5 years to show how they turned out. {highest.name} had the highest rate at{" "}
        {formatRate(highest.rate)} and {lowest.name} the lowest at {formatRate(lowest.rate)}, against{" "}
        {formatRate(national.chargeoff_rate)} for the whole country.
      </PageHeader>

      <section className="card" aria-labelledby="smap-t">
        <div className="card-h">
          <div className="titles">
            <h2 className="card-t" id="smap-t">
              Charge-off rate by borrower state, {years}
            </h2>
            <span className="card-s">Share of disbursed loans charged off; 50 states and the District of Columbia</span>
          </div>
        </div>
        <div className="card-b">
          <StateMap
            width={width}
            height={height}
            shapes={shapes}
            rows={rows}
            national={national.chargeoff_rate ?? 0}
            classes={classLabels()}
          />
        </div>
        <div className="card-f">
          <span>
            A state&apos;s rate reflects the mix of loans made there (industries, loan sizes, lenders) as well as its
            economy, so a high rate is not by itself a judgment on the state. Alaska and Hawaii are moved and not to
            scale.
          </span>
          <Link href="/methodology">How these figures are made</Link>
        </div>
      </section>

      <section className="card" aria-labelledby="stable-t">
        <div className="card-h">
          <div className="titles">
            <h2 className="card-t" id="stable-t">
              All states, highest rate first
            </h2>
            <span className="card-s">
              &ldquo;Compared with the US&rdquo; is the gap to the national rate of {formatRate(national.chargeoff_rate)}{" "}
              for {years}. The all-years columns add the younger loans, which have had less time to charge off.
            </span>
          </div>
        </div>
        <div className="card-b table-wrap" tabIndex={0} role="region" aria-labelledby="stable-t">
          <table className="table">
            <Head first="State" years={years} />
            <tbody>
              <Rows rows={rows} />
            </tbody>
          </table>
        </div>
      </section>

      <section className="card" aria-labelledby="terr-t">
        <div className="card-h">
          <div className="titles">
            <h2 className="card-t" id="terr-t">
              U.S. territories
            </h2>
            <span className="card-s">Not on the map. No rate is shown for a group with fewer than 30 loans.</span>
          </div>
        </div>
        <div className="card-b table-wrap" tabIndex={0} role="region" aria-labelledby="terr-t">
          <table className="table">
            <Head first="Territory" years={years} />
            <tbody>
              <Rows rows={territories} />
            </tbody>
          </table>
        </div>
        {leftOutTotal > 0 && (
          <div className="card-f">
            <span>
              {formatCount(leftOutTotal)} loans with a borrower code for{" "}
              {leftOut.map(([code]) => LEFT_OUT_NAMES[code] ?? code).join(", ").replace(/, ([^,]*)$/, " or $1")} are
              left out of this page.
            </span>
          </div>
        )}
      </section>
    </div>
  );
}
