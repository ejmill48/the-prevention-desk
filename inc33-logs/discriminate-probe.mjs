// Inc33 discriminating probe: which URL classes throw #418?
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { chromium } from "/home/hatch/workspace/batch21-item2-tools/node_modules/playwright-core/index.mjs";
const WEBAPP = "/home/hatch/workspace/website-construction-2026-12-19/webapp";
const PORT = 3145, BASE = `http://127.0.0.1:${PORT}`;
const CHROME = "/home/hatch/workspace/batch20-item2-tools/browsers/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell";
const server = spawn(`${WEBAPP}/node_modules/.bin/next`, ["start", "-p", String(PORT)], { cwd: WEBAPP, env: { ...process.env, GATE_ENABLED: "0" }, stdio: "pipe" });
async function waitReady() { for (let i = 0; i < 90; i++) { try { const r = await fetch(`${BASE}/`); if (r.status) return; } catch {} await new Promise(r => setTimeout(r, 1000)); } throw new Error("not ready"); }
await waitReady();
const browser = await chromium.launch({ executablePath: CHROME });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
let errs = [];
page.on("pageerror", e => errs.push(e.message.slice(0, 120)));
const paths = [
  "/", "/nonexistent-xyz", "/kids-corner", "/kids-corner/certificate",
  "/start-here/kids-corner/certificate", "/cert/bogus-cert",
  "/junior-fire-academy", "/cadet",
  "/practice/fi1/study-plan", "/practice/ff1/study-plan", "/practice/fi2/study-plan",
  "/practice/fi1/system", "/practice/ff1/system", "/practice/fi1",
  "/practice/fi1/system", "/practice/fi1/system", "/practice/fi1/study-plan",
];
const out = [];
for (const p of paths) {
  errs = [];
  const r = await page.goto(BASE + p, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(2000);
  const finalUrl = page.url().replace(BASE, "");
  out.push({ path: p, finalUrl, status: r.status(), pageErrors: errs.length });
  console.log(`${p} -> ${finalUrl} HTTP ${r.status()} pageErr=${errs.length}`);
}
await browser.close(); server.kill("SIGTERM");
writeFileSync("/home/hatch/workspace/website-construction-2026-12-19/inc33-logs/discriminate.json", JSON.stringify(out, null, 2));
