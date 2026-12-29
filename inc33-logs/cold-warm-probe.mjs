// Inc33 cold/warm probe: fresh-context vs same-context repeats.
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { chromium } from "/home/hatch/workspace/batch21-item2-tools/node_modules/playwright-core/index.mjs";
const WEBAPP = "/home/hatch/workspace/website-construction-2026-12-19/webapp";
const PORT = 3146, BASE = `http://127.0.0.1:${PORT}`;
const CHROME = "/home/hatch/workspace/batch20-item2-tools/browsers/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell";
const server = spawn(`${WEBAPP}/node_modules/.bin/next`, ["start", "-p", String(PORT)], { cwd: WEBAPP, env: { ...process.env, GATE_ENABLED: "0" }, stdio: "pipe" });
async function waitReady() { for (let i = 0; i < 90; i++) { try { const r = await fetch(`${BASE}/`); if (r.status) return; } catch {} await new Promise(r => setTimeout(r, 1000)); } throw new Error("not ready"); }
await waitReady();
const browser = await chromium.launch({ executablePath: CHROME });
const out = [];
async function visit(page, path, tag) {
  let n = 0; const h = () => n++;
  page.on("pageerror", h);
  const t0 = Date.now();
  const r = await page.goto(BASE + path, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(2500);
  page.off("pageerror", h);
  out.push({ tag, path, status: r.status(), pageErrors: n, ms: Date.now() - t0 });
  console.log(`${tag} ${path} HTTP ${r.status()} pageErr=${n} ${Date.now() - t0}ms`);
}
for (const path of ["/practice/fi1/study-plan", "/practice/fi1/system", "/practice/fi2/study-plan"]) {
  for (let i = 0; i < 4; i++) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    await visit(page, path, `fresh${i}`);
    await visit(page, path, `same-ctx-repeat${i}`);
    await ctx.close();
  }
}
// control: fresh contexts on a clean dynamic face + corner 404
for (const path of ["/cert/fi1/tab-map", "/kids-corner/certificate", "/nonexistent-xyz"]) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await visit(page, path, "fresh-control");
  await visit(page, path, "repeat-control");
  await ctx.close();
}
await browser.close(); server.kill("SIGTERM");
writeFileSync("/home/hatch/workspace/website-construction-2026-12-19/inc33-logs/cold-warm.json", JSON.stringify(out, null, 2));
