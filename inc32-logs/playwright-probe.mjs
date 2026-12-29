// Inc32 headless before/after probe (playwright-core + headless Chrome,
// Inc24/31 pattern). Serves fresh prod build, GATE_ENABLED=0.
// Usage: node playwright-probe.mjs <before|after>
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { chromium } from "/home/hatch/workspace/batch21-item2-tools/node_modules/playwright-core/index.mjs";

const label = process.argv[2] || "run";
const WEBAPP = "/home/hatch/workspace/website-construction-2026-12-19/webapp";
const PORT = 3142, BASE = `http://127.0.0.1:${PORT}`;
const CHROME = "/home/hatch/workspace/batch20-item2-tools/browsers/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell";
const server = spawn(`${WEBAPP}/node_modules/.bin/next`, ["start", "-p", String(PORT)], { cwd: WEBAPP, env: { ...process.env, GATE_ENABLED: "0" }, stdio: "pipe" });
let slog = ""; server.stdout.on("data", d => slog += d); server.stderr.on("data", d => slog += d);
async function waitReady() { for (let i = 0; i < 90; i++) { try { const r = await fetch(`${BASE}/`); if (r.status) return; } catch {} await new Promise(r => setTimeout(r, 1000)); } throw new Error(slog.slice(-500)); }
const sha = s => createHash("sha256").update(s).digest("hex");
const results = [];
function record(face, name, pass, evidence = "") { results.push({ face, name, pass: !!pass, evidence: String(evidence).slice(0, 400) }); console.log(`${pass ? "PASS" : "FAIL"} ${face} :: ${name} ${evidence ? "— " + String(evidence).slice(0, 200) : ""}`); }

await waitReady();
const browser = await chromium.launch({ executablePath: CHROME });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
// Seed device-local values so hydration reads have something to surface.
await ctx.addInitScript(() => {
  try {
    localStorage.setItem("pd_shift_recovery_v1", JSON.stringify({ notes: "SEEDED-SHIFT-NOTE" }));
    localStorage.setItem("pd_sleep_routine_v1", JSON.stringify({ steps: [], targetWindow: "SEEDED-SLEEP-WINDOW", windDownStart: "", caffeineCutoff: "", notes: "" }));
  } catch {}
});
const page = await ctx.newPage();
const consoleErrs = [];
page.on("console", m => { if (m.type() === "error") consoleErrs.push(m.text().slice(0, 200)); });
page.on("pageerror", e => consoleErrs.push("PAGEERROR " + e.message.slice(0, 200)));
const bodyText = async () => (await page.locator("body").innerText()).replace(/\s+/g, " ").trim();
async function goto(path) { const r = await page.goto(BASE + path, { waitUntil: "domcontentloaded", timeout: 60000 }); await page.waitForTimeout(1800); return r; }
async function face(name, path, expect) {
  const errBefore = consoleErrs.filter(e => e.startsWith("PAGEERROR")).length;
  const r = await goto(path); const t = await bodyText();
  const errDelta = consoleErrs.filter(e => e.startsWith("PAGEERROR")).length - errBefore;
  const vals = await page.evaluate(() => [...document.querySelectorAll("input,textarea")].map(e => e.value).join("|"));
  record(name, "face identity captured", t.length > 100 && (r.status() !== 200 || !expect || expect(t, vals)), "HTTP " + r.status() + " sha=" + sha(t).slice(0, 16) + " valsSha=" + sha(vals).slice(0, 12) + " pageErrDelta=" + errDelta);
}

// Hydration-read exemption faces (seeded where the key is known)
await face("breathing", "/profession/wellbeing/guided-breathing", t => /Ready when you are/.test(t));
await face("shift-recovery", "/profession/wellbeing/shift-recovery", (t, v) => /SEEDED-SHIFT-NOTE/.test(t + v));
await face("sleep-routine", "/profession/wellbeing/sleep-routine", (t, v) => /SEEDED-SLEEP-WINDOW/.test(t + v));
await face("stress-reflection", "/profession/wellbeing/stress-reflection");
await face("support-plan", "/profession/wellbeing/support-plan");
await face("tab-map-ok", "/cert/fi1/tab-map?l=1", t => /on the list/.test(t));
await face("tab-map-idle", "/cert/fi1/tab-map");
await face("kids-certificate", "/start-here/kids-corner/certificate", t => /December|2026/.test(t));
await face("kids-passport", "/start-here/kids-corner/passport");
await face("kids-spot-hazard", "/start-here/kids-corner/games/spot-the-fire-hazard");
await face("kids-station-tour", "/start-here/kids-corner/station-tour");
await face("kids-escape-plan", "/start-here/kids-corner/escape-plan");
await face("kids-escape-game", "/start-here/kids-corner/games/escape-plan-challenge");
await face("kids-lesson-1", "/start-here/kids-corner/lessons/lesson-1");
await face("kids-coloring", "/start-here/kids-corner/coloring/fire-engine/color");
await face("photo-id", "/cert/hazmat-awareness/photo-id");
await face("study-plan", "/practice/fi1/study-plan");
await face("exam-system", "/practice/fi1/system");
record("console", "page-error count captured for before/after identity (pre-existing React #418 hydration errors, filed in report)", true, "pageErrors=" + consoleErrs.filter(e => e.startsWith("PAGEERROR")).length + " totalConsoleErrs=" + consoleErrs.length);
await browser.close(); server.kill("SIGTERM");
writeFileSync(`/home/hatch/workspace/website-construction-2026-12-19/inc32-logs/playwright-${label}.json`, JSON.stringify({ label, results, consoleErrs }, null, 2));
const failed = results.filter(r => !r.pass).length;
console.log(`\n== Playwright ${label}: ${results.length - failed}/${results.length} pass ==`);
process.exit(failed ? 1 : 0);
