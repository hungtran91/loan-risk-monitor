// M8 checks of the built site running on the runner (http://localhost:3000). Nothing is published.
// 1. Layout: every page at 1440, 1100, 1024, 768 and 390 px, dark and light: no page-wide sideways
//    scroll, nothing cut off past the screen edge outside a box that scrolls on purpose.
// 2. Accessibility rules (axe-core, WCAG 2 A and AA) on every page in both themes.
// 3. Keyboard: the tabs, theme switch, year picker, state map and lender filters work without a mouse,
//    and focus is always visible.
// 4. Screenshots at 1100, 1024 and 768 px for review, printed into this job's log as base64.
// The summary is printed between QA SUMMARY markers. Findings do not fail the job; a crash does.
import { chromium } from "playwright-core";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const AXE = require.resolve("axe-core/axe.min.js");
const BASE = "http://localhost:3000";
const PAGES = ["/", "/vintage", "/states", "/drivers", "/lenders", "/methodology"];
const NAMES = { "/": "overview", "/vintage": "vintage", "/states": "states", "/drivers": "drivers", "/lenders": "lenders", "/methodology": "methodology" };
const WIDTHS = [1440, 1100, 1024, 768, 390];
const THEMES = ["dark", "light"];
const SHOT_WIDTHS = [1100, 1024, 768];

const summary = { layout: [], axe: [], keyboard: [], errors: [] };
const browser = await chromium.launch({ channel: "chrome" });

async function openPage(width, theme) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
  await context.addInitScript((t) => localStorage.setItem("lrm-theme", t), theme);
  const page = await context.newPage();
  page.on("pageerror", (e) => summary.errors.push(`${width} ${theme}: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && summary.errors.push(`${width} ${theme}: ${m.text()}`));
  return { context, page };
}

// Elements whose right edge passes the screen edge, unless a parent scrolls sideways on purpose.
function layoutProblems() {
  const vw = document.documentElement.clientWidth;
  const out = [];
  if (document.documentElement.scrollWidth > vw + 1) out.push(`page scrolls sideways (${document.documentElement.scrollWidth}px wide)`);
  const scrolls = (el) => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const ox = getComputedStyle(p).overflowX;
      if (ox === "auto" || ox === "scroll" || ox === "hidden" || ox === "clip") return true;
    }
    return false;
  };
  const name = (el) => el.tagName.toLowerCase() + (el.id ? `#${el.id}` : "") + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if ((r.right > vw + 1 || r.left < -1) && !scrolls(el)) out.push(`${name(el)} runs past the edge (${Math.round(r.left)} to ${Math.round(r.right)})`);
    // Text cut off inside a box that hides overflow, with no ellipsis.
    const cs = getComputedStyle(el);
    if ((cs.overflowX === "hidden" || cs.overflowX === "clip") && cs.textOverflow !== "ellipsis" && el.scrollWidth > el.clientWidth + 1 && el.children.length === 0)
      out.push(`${name(el)} cuts off its text`);
    if (out.length >= 8) break;
  }
  return out;
}

try {
  // 1, 2 and 4: layout, axe and screenshots.
  for (const theme of THEMES) {
    for (const width of WIDTHS) {
      const { context, page } = await openPage(width, theme);
      for (const path of PAGES) {
        const res = await page.goto(BASE + path, { waitUntil: "networkidle" });
        if (!res || !res.ok()) throw new Error(`${path} answered ${res ? res.status() : "nothing"}`);
        const problems = await page.evaluate(layoutProblems);
        if (problems.length) summary.layout.push({ path, width, theme, problems });
        if (width === 1440 || width === 390) {
          await page.addScriptTag({ path: AXE });
          const result = await page.evaluate(async () => {
            const r = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } });
            return r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, first: v.nodes[0]?.target?.join(" "), text: v.nodes[0]?.failureSummary?.slice(0, 220) }));
          });
          for (const v of result) summary.axe.push({ path, width, theme, ...v });
        }
        if (SHOT_WIDTHS.includes(width) && theme === "dark") {
          const jpg = await page.screenshot({ fullPage: true, type: "jpeg", quality: 60 });
          const file = `${NAMES[path]}-${width}-${theme}.jpg`;
          console.log(`----- BEGIN ${file} -----`);
          console.log(jpg.toString("base64").match(/.{1,4000}/g).join("\n"));
          console.log(`----- END ${file} -----`);
        }
      }
      await context.close();
    }
  }

  // 3: keyboard, at 1440 px in the dark theme.
  const { context, page } = await openPage(1440, "dark");
  const check = (name, ok, detail = "") => summary.keyboard.push({ name, ok, detail });
  const focused = () =>
    page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const cs = getComputedStyle(el);
      const visible = (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== "none";
      return { tag: el.tagName.toLowerCase(), text: (el.getAttribute("aria-label") || el.textContent || el.getAttribute("placeholder") || "").trim().slice(0, 40), visible };
    });
  async function tabUntil(match, limit = 80) {
    for (let i = 0; i < limit; i++) {
      await page.keyboard.press("Tab");
      const f = await focused();
      if (f && match(f)) return { f, presses: i + 1 };
    }
    return null;
  }

  // Tabs and focus rings on the Overview page.
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  const seen = [];
  let hidden = [];
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press("Tab");
    const f = await focused();
    if (f) {
      seen.push(`${f.tag}:${f.text}`);
      if (!f.visible) hidden.push(`${f.tag}:${f.text}`);
    }
  }
  for (const label of ["Overview", "Vintage curves", "States", "Risk drivers", "Lenders", "Methodology"])
    check(`Tab reaches the ${label} tab`, seen.some((s) => s.endsWith(":" + label)));
  check("Focus ring shows on every stop in the header", hidden.length === 0, hidden.join(", "));
  check("First Tab stops", true, seen.slice(0, 14).join(" | "));

  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  const toLenders = await tabUntil((f) => f.text === "Lenders");
  if (toLenders) {
    await page.keyboard.press("Enter");
    await page.waitForURL("**/lenders", { timeout: 5000 }).catch(() => {});
  }
  check("Enter on the Lenders tab opens the page", page.url().endsWith("/lenders"));

  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  const toLight = await tabUntil((f) => f.text === "Light");
  if (toLight) await page.keyboard.press("Enter");
  check("Enter on Light switches the theme", (await page.evaluate(() => document.documentElement.dataset.theme)) === "light");

  // Lender table: search, filter, order and Show more, all by keyboard.
  await page.goto(BASE + "/lenders", { waitUntil: "networkidle" });
  const count = () => page.locator(".ltable-count").innerText();
  const rows = () => page.locator(".ltable-wrap tbody tr, .table tbody tr").count();
  const before = await count();
  const toSearch = await tabUntil((f) => f.tag === "input");
  if (toSearch) await page.keyboard.type("bank");
  await page.waitForTimeout(300);
  const afterSearch = await count();
  check("Typing in the lender search filters the table", !!toSearch && afterSearch !== before, `${before} -> ${afterSearch}; ${toSearch ? toSearch.presses : "?"} Tab presses to reach it`);
  for (let i = 0; i < 20; i++) await page.keyboard.press("Backspace");
  await page.keyboard.press("Tab");
  let f = await focused();
  if (f && f.tag === "select") {
    await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(300);
  }
  const afterShow = await count();
  check("Arrow keys on the Show filter change the table", !!f && f.tag === "select" && afterShow !== before, `${before} -> ${afterShow}`);
  await page.goto(BASE + "/lenders", { waitUntil: "networkidle" });
  const rowsBefore = await rows();
  const toMore = await tabUntil((x) => x.tag === "button" && x.text.startsWith("Show"), 200);
  if (toMore) await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  const rowsAfter = await rows();
  check("Enter on Show more adds rows", rowsAfter > rowsBefore, `${rowsBefore} -> ${rowsAfter}`);

  // State map: Tab moves onto a state and the figures line updates.
  await page.goto(BASE + "/states", { waitUntil: "networkidle" });
  const toState = await tabUntil((x) => x.tag === "path");
  const readout = toState ? await page.locator(".smap-readout").innerText() : "";
  check("Tab onto a state shows its figures", !!toState && !readout.startsWith("Point at"), readout.slice(0, 90));
  const pastMap = await page.evaluate(() => document.querySelectorAll(".smap-state[tabindex='0']").length);
  check("Tab stops on the map", true, `${pastMap} states each take one Tab press`);

  // Vintage curves: a year can be picked without a mouse.
  await page.goto(BASE + "/vintage", { waitUntil: "networkidle" });
  const toPicker = await tabUntil((x) => x.tag === "select" || x.tag === "button" || x.tag === "path", 40);
  let picked = false;
  let detail = toPicker ? `${toPicker.f.tag}:${toPicker.f.text}` : "no control reached";
  if (toPicker) {
    const before = await page.locator(".vint-readout").innerText();
    await page.keyboard.press(toPicker.f.tag === "select" ? "ArrowDown" : "Enter");
    await page.waitForTimeout(300);
    const after = await page.locator(".vint-readout").innerText();
    picked = after !== before;
    detail += ` | ${after.slice(0, 80)}`;
  }
  check("A year on Vintage curves can be picked by keyboard", picked, detail);
  await context.close();
} catch (e) {
  summary.errors.push(`QA script stopped: ${e.message}`);
  console.log("----- QA SUMMARY -----");
  console.log(JSON.stringify(summary, null, 1));
  console.log("----- END QA SUMMARY -----");
  await browser.close();
  process.exit(1);
}
console.log("----- QA SUMMARY -----");
console.log(JSON.stringify(summary, null, 1));
console.log("----- END QA SUMMARY -----");
await browser.close();
