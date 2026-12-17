// Takes review screenshots of the built site running on the runner (http://localhost:3000).
// Nothing is published: each picture is printed into this job's own log as base64 between markers,
// so the repo's owner can review the pages before the site goes online.
import { chromium } from "playwright-core";

const BASE = "http://localhost:3000";
const PAGES = [
  { path: "/", name: "overview" },
  { path: "/vintage", name: "vintage" },
  { path: "/methodology", name: "methodology" },
];
const WIDTHS = [1440, 390];
const THEMES = ["dark", "light"];

const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const theme of THEMES) {
    for (const width of WIDTHS) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
      await context.addInitScript((t) => localStorage.setItem("lrm-theme", t), theme);
      const page = await context.newPage();
      for (const p of PAGES) {
        const res = await page.goto(BASE + p.path, { waitUntil: "networkidle" });
        if (!res || !res.ok()) throw new Error(`${p.path} answered ${res ? res.status() : "nothing"}`);
        const shown = await page.evaluate(() => document.documentElement.dataset.theme);
        if (shown !== theme) throw new Error(`${p.path} shows the ${shown} theme, not ${theme}`);
        const jpg = await page.screenshot({ fullPage: true, type: "jpeg", quality: 80 });
        const file = `${p.name}-${width}-${theme}.jpg`;
        console.log(`----- BEGIN ${file} -----`);
        console.log(jpg.toString("base64").match(/.{1,4000}/g).join("\n"));
        console.log(`----- END ${file} -----`);
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
}
