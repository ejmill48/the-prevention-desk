// Inc33 headless hydration probe (playwright-core + headless Chrome,
// Inc24/31/32 pattern). Serves prod build, GATE_ENABLED=0.
// Usage: node playwright-probe.mjs <label> [port]
// Both viewports (phone 390 + desktop 1280) x 18 Inc32 faces.
// Captures full pageerror messages + body-text SHA per face/viewport.
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { chromium } from "/home/hatch/workspace/batch21-item2-tools/node_modules/playwright-core/index.mjs";

const label = process.argv[2] || "run";
const WEBAPP = "/home/hatch/workspace/website-construction-2026-12-19/webapp";
const PORT = Number(process.argv[3] || 3143), BASE = `http://127.0.0.1:${PORT}`;
const CHROME = "/home/hatch/workspace/batch20-item2-tools/browsers/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell";
const server = spawn(`${WEBAPP}/node_modules/.bin/next`, ["start", "-p", String(PORT)], { cwd: WEBAPP, env: { ...process.env, GATE_ENABLED: "0" }, stdio: "pipe" });
let slog = ""; server.stdout.on("data", d => slog += d); server.stderr.on("data", d => slog += d);
async function waitReady() { for (let i = 0; i < 90; i++) { try { const r = await fetch(`${BASE}/`); if (r.status) return; } catch {} await new Promise(r => setTimeout(r, 1000)); } throw new Error(slog.slice(-500)); }
const sha = s => createHash("sha256").update(s).digest("hex");

const FACES = [
  ["breathing", "/profession/wellbeing/guided-breathing"],
  ["shift-recovery", "/profession/wellbeing/shift-recovery"],
  ["sleep-routine", "/profession/wellbeing/sleep-routine"],
  ["stress-reflection", "/profession/wellbeing/stress-reflection"],
  ["support-plan", "/profession/wellbeing/support-plan"],
  ["tab-map-ok", "/cert/fi1/tab-map?l=1"],
  ["tab-map-idle", "/cert/fi1/tab-map"],
  ["kids-certificate", "/start-here/kids-corner/certificate"],
  ["kids-passport", "/start-here/kids-corner/passport"],
  ["kids-spot-hazard", "/start-here/kids-corner/games/spot-the-fire-hazard"],
  ["kids-station-tour", "/start-here/kids-corner/station-tour"],
  ["kids-escape-plan", "/start-here/kids-corner/escape-plan"],
  ["kids-escape-game", "/start-here/kids-corner/games/escape-plan-challenge"],
  ["kids-lesson-1", "/start-here/kids-corner/lessons/lesson-1"],
  ["kids-coloring", "/start-here/kids-corner/coloring/fire-engine/color"],
  ["photo-id", "/cert/hazmat-awareness/photo-id"],
  ["study-plan", "/practice/fi1/study-plan"],
  ["exam-system", "/practice/fi1/system"],
];

await waitReady();
const browser = await chromium.launch({ executablePath: CHROME });
const results = [];
for (const vp of [{ name: "phone390", width: 390, height: 844 }, { name: "desktop1280", width: 1280, height: 900 }]) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, reducedMotion: "reduce" });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("pd_shift_recovery_v1", JSON.stringify({ notes: "SEEDED-SHIFT-NOTE" }));
      localStorage.setItem("pd_sleep_routine_v1", JSON.stringify({ steps: [], targetWindow: "SEEDED-SLEEP-WINDOW", windDownStart: "", caffeineCutoff: "", notes: "" }));
    } catch {}
  });
  const page = await ctx.newPage();
  let errs = [];
  page.on("console", m => { if (m.type() === "error") errs.push({ kind: "console", text: m.text() }); });
  page.on("pageerror", e => errs.push({ kind: "pageerror", text: e.message, stack: (e.stack || "").slice(0, 1500) }));
  for (const [name, path] of FACES) {
    errs = [];
    const r = await page.goto(BASE + path, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForTimeout(1800);
    const t = (await page.locator("body").innerText()).replace(/\s+/g, " ").trim();
    const vals = await page.evaluate(() => [...document.querySelectorAll("input,textarea")].map(e => e.value).join("|"));
    const pageErrs = errs.filter(e => e.kind === "pageerror");
    results.push({ viewport: vp.name, face: name, path, status: r.status(), bodySha: sha(t), bodyLen: t.length, valsSha: sha(vals), pageErrorCount: pageErrs.length, pageErrors: pageErrs, consoleErrorCount: errs.length });
    console.log(`${vp.name} ${name} HTTP ${r.status()} pageErr=${pageErrs.length} sha=${sha(t).slice(0, 16)}`);
  }
  await ctx.close();
}
await browser.close(); server.kill("SIGTERM");
const total = results.reduce((a, r) => a + r.pageErrorCount, 0);
writeFileSync(`/home/hatch/workspace/website-construction-2026-12-19/inc33-logs/playwright-${label}.json`, JSON.stringify({ label, totalPageErrors: total, results }, null, 2));
console.log(`\n== Playwright ${label}: total pageErrors=${total} across ${results.length} face-viewports ==`);
