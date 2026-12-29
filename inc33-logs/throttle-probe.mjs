// Inc33 race-widening probe: CPU-throttled fresh contexts.
import { writeFileSync } from "node:fs";
import { chromium } from "/home/hatch/workspace/batch21-item2-tools/node_modules/playwright-core/index.mjs";
const BASE = "http://127.0.0.1:3147";
const CHROME = "/home/hatch/workspace/batch20-item2-tools/browsers/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await chromium.launch({ executablePath: CHROME });
const out = [];
for (const [path, rate] of [
  ["/practice/fi2/study-plan", 4], ["/practice/fi2/study-plan", 10],
  ["/practice/fi1/system", 4], ["/practice/fi1/system", 10],
  ["/practice/fi1/study-plan", 10], ["/cert/fi1/tab-map", 10],
]) {
  for (let i = 0; i < 4; i++) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate });
    let n = 0; page.on("pageerror", () => n++);
    const r = await page.goto(BASE + path, { waitUntil: "domcontentloaded", timeout: 90000 });
    await page.waitForTimeout(3500);
    out.push({ path, rate, i, status: r.status(), pageErrors: n });
    console.log(`${path} cpu=${rate}x #${i} HTTP ${r.status()} pageErr=${n}`);
    await ctx.close();
  }
}
await browser.close();
writeFileSync("/home/hatch/workspace/website-construction-2026-12-19/inc33-logs/throttle.json", JSON.stringify(out, null, 2));
