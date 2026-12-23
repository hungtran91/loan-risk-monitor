// Reads docs/RULES.md, the one list of approved rules, so the Methodology page can never drift from it.
import { readFileSync } from "node:fs";
import path from "node:path";

export interface Rule {
  id: string;
  name: string;
  choice: string;
}

export interface RuleSection {
  title: string;
  rules: Rule[];
}

/**
 * Public wording: the rules file records who approved each rule and when; the site shows the rule only.
 * Notes in brackets on who approved, changed or added a rule are removed (N34), the owner's initial becomes "the site owner" and the owner's city is left out.
 */
export function publicWording(text: string): string {
  return text
    .replace(/\s*\([^()]*\b(?:approved|changed|added|chosen|decided) by H\b[^()]*\)/g, "")
    .replace(/\s*\(9 AM Saigon\)/g, "")
    .replace(/\bH\b/g, "the site owner")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** The "##" sections of the rules file that hold a rules table, in file order. */
export function parseRules(markdown: string): RuleSection[] {
  const sections: RuleSection[] = [];
  let current: RuleSection | null = null;
  for (const line of markdown.split(/\r?\n/)) {
    const heading = /^##\s+(.+)$/.exec(line);
    if (heading) {
      current = { title: heading[1].trim(), rules: [] };
      sections.push(current);
      continue;
    }
    const row = /^\|\s*([RN]\d+)\s*\|(.*)\|\s*$/.exec(line);
    if (row && current) {
      const cells = row[2].split("|").map((c) => c.trim());
      if (cells.length < 2) throw new Error(`rule ${row[1]} has too few columns`);
      current.rules.push({ id: row[1], name: publicWording(cells[0]), choice: publicWording(cells[1]) });
    }
  }
  return sections.filter((s) => s.rules.length > 0);
}

export function loadRules(): RuleSection[] {
  return parseRules(readFileSync(path.join(process.cwd(), "docs", "RULES.md"), "utf8"));
}
