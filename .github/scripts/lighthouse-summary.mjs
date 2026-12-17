// Reads the Lighthouse reports in /tmp/lh and prints each page's mobile performance and
// accessibility scores, the main speed figures and any failed accessibility audits.
import { readFileSync, readdirSync } from "node:fs";

const out = [];
for (const f of readdirSync("/tmp/lh").filter((x) => x.endsWith(".json")).sort()) {
  const r = JSON.parse(readFileSync(`/tmp/lh/${f}`, "utf8"));
  const a = r.audits;
  const failed = Object.values(r.categories.accessibility.auditRefs)
    .map((ref) => a[ref.id])
    .filter((x) => x && x.score !== null && x.score < 1)
    .map((x) => x.id);
  out.push({
    page: f.replace(".json", ""),
    performance: Math.round(r.categories.performance.score * 100),
    accessibility: Math.round(r.categories.accessibility.score * 100),
    lcp: a["largest-contentful-paint"]?.displayValue,
    tbt: a["total-blocking-time"]?.displayValue,
    cls: a["cumulative-layout-shift"]?.displayValue,
    fcp: a["first-contentful-paint"]?.displayValue,
    weight: a["total-byte-weight"]?.displayValue,
    failedAccessibility: failed,
  });
}
console.log("----- LIGHTHOUSE SUMMARY -----");
console.log(JSON.stringify(out, null, 1));
console.log("----- END LIGHTHOUSE SUMMARY -----");
