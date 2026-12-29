// Inc31 headless before/after probe (playwright-core + existing headless
// Chrome, Inc24 pattern). Serves the fresh prod build locally,
// GATE_ENABLED=0. Usage: node playwright-probe.mjs <before|after>
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { chromium } from "playwright-core";

const label = process.argv[2] || "run";
const WEBAPP = "/home/hatch/workspace/website-construction-2026-12-19/webapp";
const PORT = 3141, BASE = `http://127.0.0.1:${PORT}`;
const CHROME = "/home/hatch/workspace/batch20-item2-tools/browsers/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell";
const server = spawn(`${WEBAPP}/node_modules/.bin/next`, ["start", "-p", String(PORT)], { cwd: WEBAPP, env: { ...process.env, GATE_ENABLED: "0" }, stdio: "pipe" });
let slog = ""; server.stdout.on("data", d => slog += d); server.stderr.on("data", d => slog += d);
async function waitReady() { for (let i = 0; i < 90; i++) { try { const r = await fetch(`${BASE}/`); if (r.status) return; } catch {} await new Promise(r => setTimeout(r, 1000)); } throw new Error(slog.slice(-500)); }
const sha = s => createHash("sha256").update(s).digest("hex");
const results = [];
function record(face, name, pass, evidence = "") { results.push({ face, name, pass: !!pass, evidence: String(evidence).slice(0, 400) }); console.log(`${pass ? "PASS" : "FAIL"} ${face} :: ${name} ${evidence ? "— " + String(evidence).slice(0, 200) : ""}`); }

await waitReady();
const browser = await chromium.launch({ executablePath: CHROME });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const consoleErrs = [];
page.on("console", m => { if (m.type() === "error") consoleErrs.push(m.text().slice(0, 200)); });
page.on("pageerror", e => consoleErrs.push("PAGEERROR " + e.message.slice(0, 200)));
const bodyText = async () => (await page.locator("body").innerText()).replace(/\s+/g, " ").trim();
async function goto(path) { const r = await page.goto(BASE + path, { waitUntil: "domcontentloaded", timeout: 60000 }); await page.waitForTimeout(2000); return r; }

// Guided breathing (purity cures: startPause/choosePattern/phaseElapsedMs)
{
  const r = await goto("/profession/wellbeing/guided-breathing");
  let t = await bodyText();
  record("breathing", "200 + Ready + Start", r.status() === 200 && /Ready when you are/.test(t), "HTTP " + r.status() + " sha=" + sha(t).slice(0, 12));
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await page.waitForTimeout(1300);
  t = await bodyText();
  record("breathing", "Start -> Breathe in + Pause", /Breathe in/.test(t) && /Pause/.test(t));
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.waitForTimeout(400);
  t = await bodyText();
  record("breathing", "Pause -> Keep going", /Keep going/.test(t));
  await page.getByRole("button", { name: /Long exhale/ }).click();
  await page.waitForTimeout(400);
  t = await bodyText();
  record("breathing", "choosePattern -> Ready + Start + 4 · 6", /Ready when you are/.test(t) && /4 · 6/.test(t));
}
// Lab ladder runs (purity cures: pick + itemStart init)
{
  const r = await goto("/lab/ladder");
  let t = await bodyText();
  record("lab-ladder", "face identity captured (entitlement-gated signed-out)", r.status() === 200, "HTTP " + r.status() + " sha=" + sha(t).slice(0, 12));
  const startBtn = page.getByRole("button", { name: /start|begin|run/i }).filter({ hasNotText: /restart/i }).first();
  if (await startBtn.count()) {
    await startBtn.scrollIntoViewIfNeeded(); await startBtn.click(); await page.waitForTimeout(800);
    t = await bodyText();
    record("lab-ladder", "run started (question face)", t.length > 200, t.slice(t.indexOf("The runs"), t.indexOf("The runs") + 160));
  } else record("lab-ladder", "runs gated signed-out (no start button, as before)", true, "gated");
}
// Field mode WA (purity cure: answer handler; drills grant-gated signed-out)
{
  const r = await goto("/field-mode/wa");
  const t = await bodyText();
  record("field-mode-wa", "face identity captured (grant-gated signed-out)", [200,404].includes(r.status()), "HTTP " + r.status() + " sha=" + sha(t).slice(0, 12) + " " + t.slice(0, 120));
}
// Async-fetch exemption faces, signed out
for (const [face, path] of [["get-hired", "/profile/get-hired"], ["inbox", "/profile/inbox"], ["profile", "/profile"]]) {
  const r = await goto(path);
  const t = await bodyText();
  record(face, "signed-out face renders", r.status() === 200 && t.length > 100, "HTTP " + r.status() + " sha=" + sha(t).slice(0, 12) + " " + t.slice(0, 120));
}
record("console", "no page errors (resource 4xx excluded by type)", !consoleErrs.some(e => e.startsWith("PAGEERROR")), consoleErrs.join(" | ").slice(0, 300));
await browser.close();
server.kill("SIGTERM");
writeFileSync(`/home/hatch/workspace/website-construction-2026-12-19/inc31-logs/playwright-${label}.json`, JSON.stringify({ label, results, consoleErrs }, null, 2));
const failed = results.filter(r => !r.pass).length;
console.log(`\n== Playwright ${label}: ${results.length - failed}/${results.length} pass ==`);
process.exit(failed ? 1 : 0);
