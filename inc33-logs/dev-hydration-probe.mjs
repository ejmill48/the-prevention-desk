// Inc33 dev-mode hydration diagnosis: React dev build prints the
// detailed mismatch diff + component stack that prod #418 hides.
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { chromium } from "/home/hatch/workspace/batch21-item2-tools/node_modules/playwright-core/index.mjs";
const WEBAPP = "/home/hatch/workspace/website-construction-2026-12-19/webapp";
const PORT = 3144, BASE = `http://127.0.0.1:${PORT}`;
const CHROME = "/home/hatch/workspace/batch20-item2-tools/browsers/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell";
const server = spawn(`${WEBAPP}/node_modules/.bin/next`, ["dev", "-p", String(PORT)], { cwd: WEBAPP, env: { ...process.env, GATE_ENABLED: "0" }, stdio: "pipe" });
let slog = ""; server.stdout.on("data", d => slog += d); server.stderr.on("data", d => slog += d);
async function waitReady() { for (let i = 0; i < 120; i++) { try { const r = await fetch(`${BASE}/`); if (r.status) return; } catch {} await new Promise(r => setTimeout(r, 1000)); } throw new Error(slog.slice(-800)); }
await waitReady();
const browser = await chromium.launch({ executablePath: CHROME });
const out = {};
for (const [name, path] of [
  ["kids-certificate", "/start-here/kids-corner/certificate"],
  ["study-plan", "/practice/fi1/study-plan"],
  ["exam-system", "/practice/fi1/system"],
  ["breathing-control", "/profession/wellbeing/guided-breathing"],
]) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const msgs = [];
  page.on("console", m => { if (["error", "warning"].includes(m.type())) msgs.push({ type: m.type(), text: m.text() }); });
  page.on("pageerror", e => msgs.push({ type: "pageerror", text: e.message, stack: (e.stack || "").slice(0, 2000) }));
  const r = await page.goto(BASE + path, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForTimeout(4000);
  const t = (await page.locator("body").innerText()).replace(/\s+/g, " ").trim();
  out[name] = { path, status: r.status(), bodyHead: t.slice(0, 300), msgs };
  console.log(`\n##### ${name} HTTP ${r.status()} msgs=${msgs.length}\nbody: ${t.slice(0, 200)}`);
  for (const m of msgs) console.log(`--- [${m.type}] ${m.text.slice(0, 3000)}`);
  await ctx.close();
}
await browser.close(); server.kill("SIGTERM");
writeFileSync("/home/hatch/workspace/website-construction-2026-12-19/inc33-logs/dev-hydration.json", JSON.stringify(out, null, 2));
writeFileSync("/home/hatch/workspace/website-construction-2026-12-19/inc33-logs/dev-server.log", slog);
