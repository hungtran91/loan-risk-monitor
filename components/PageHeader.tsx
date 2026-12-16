import type { ReactNode } from "react";
import { meta } from "@/lib/data";
import { formatDate } from "@/lib/format";

/** Page title and lead, with the data's as-of date on every page (M4 acceptance). */
export default function PageHeader({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="page-h">
      <div className="lead">
        <h1 className="h1">{title}</h1>
        <p className="page-sub muted">{children}</p>
      </div>
      <span className="chip" title="The date SBA's files run to">
        <span className="dot" aria-hidden="true" />
        Data as of {formatDate(meta.asof_date)}
      </span>
    </div>
  );
}
