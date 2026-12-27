import { describe, expect, it } from "vitest";
import { loadRules, parseRules, publicWording } from "./rules";

describe("publicWording", () => {
  it("drops approval notes and the owner's initial", () => {
    expect(publicWording("Fiscal quarters (approved by H after M3, 16 Dec 2026)")).toBe("Fiscal quarters");
    expect(publicWording("Test run (added and approved by H, 16 Dec 2026)")).toBe("Test run");
    expect(publicWording("Eslint 9 only (eslint and versions changed by H before launch, 17 Dec 2026; TypeScript added by H on 23 Dec 2026; first approved as before)")).toBe("Eslint 9 only");
    expect(publicWording("Private; H makes it public at launch")).toBe("Private; the site owner makes it public at launch");
    expect(publicWording("Mondays 02:00 UTC (9 AM Saigon); download")).toBe("Mondays 02:00 UTC; download");
  });
  it("leaves other brackets and words alone", () => {
    expect(publicWording("CHGOFF ÷ (CHGOFF + PIF) in HTML")).toBe("CHGOFF ÷ (CHGOFF + PIF) in HTML");
  });
});

describe("parseRules", () => {
  it("reads each table under its heading", () => {
    const md = "# Rules\n\n## Scope rules\n\n| # | Rule | Choice | Alt |\n| --- | --- | --- | --- |\n| R1 | Programme | 7(a) only | 504 |\n\n## Notes\n\nText.\n";
    expect(parseRules(md)).toEqual([{ title: "Scope rules", rules: [{ id: "R1", name: "Programme", choice: "7(a) only" }] }]);
  });
});

// Acceptance for M4: Methodology lists every rule.
describe("the real rules file", () => {
  const ids = loadRules().flatMap((s) => s.rules.map((r) => r.id));
  it("has R1 to R15 and N1 to N50, each once", () => {
    const expected = [
      ...Array.from({ length: 15 }, (_, i) => `R${i + 1}`),
      ...Array.from({ length: 50 }, (_, i) => `N${i + 1}`),
    ];
    expect(ids).toEqual(expected);
  });
  it("shows no approval notes or the owner's initial", () => {
    const text = loadRules()
      .flatMap((s) => s.rules.flatMap((r) => [r.name, r.choice]))
      .join("\n");
    expect(text).not.toMatch(/\b(?:approved|changed|added|chosen|decided) (?:by|on|before|after)\b/i);
    expect(text).not.toMatch(/first approved/i);
    expect(text).not.toMatch(/\bH\b/);
    expect(text).not.toMatch(/Saigon/);
  });
});
