// Inc33 sequence probe: does a prior face prime study-plan/system #418?
import { writeFileSync } from "node:fs";
import { chromium } from "/home/hatch/workspace/batch21-item2-tools/node_modules/playwright-core/index.mjs";
const BASE = "http://127.0.0.1:3147";
const CHROME = "/home/hatch/workspace/batch20-item2-tools/browsers/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: CHROME });
const out = [];
async function visit(page, path) {
  let n = 0; const h = () => n++; page.on("pageerror", h);
  await page.goto(BASE + path, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(1800);
  page.off("pageerror", h);
  return n;
}
const seqs = [
  ["/cert/hazmat-awareness/photo-id", "/practice/fi1/study-plan"],
  ["/start-here/kids-corner/coloring/fire-engine/color", "/practice/fi1/study-plan"],
  ["/profession/wellbeing/guided-breathing", "/practice/fi1/study-plan"],
  ["/practice/fi1/study-plan", "/practice/fi1/system"],
  ["/cert/fi1/tab-map?l=1", "/practice/fi1/system"],
];
for (const [a, b] of seqs) {
  for (let i = 0; i < 4; i++) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    await ctx.addInitScript(() => { try { localStorage.setItem("pd_shift_recovery_v1", JSON.stringify({ notes: "SEEDED" })); } catch {} });
    const page = await ctx.newPage();
    const ea = await visit(page, a);
    const eb = await visit(page, b);
    out.push({ a, b, i, ea, eb });
    console.log(`${a} (err=${ea}) -> ${b} (err=${eb}) #${i}`);
    await ctx.close();
  }
}
await browser.close();
writeFileSync("/home/hatch/workspace/website-construction-2026-12-19/inc33-logs/sequence.json", JSON.stringify(out, null, 2));
