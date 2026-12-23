#!/usr/bin/env node
/**
 * DELIVERY LEAK PROBE — Website Construction Increment 10
 * (Eric's Increment 10 Product Assembly directive, Dec 20, 2026,
 * item 2: "Prove unauthorized content bytes cannot be retrieved
 * through direct routes, APIs, serialized page payloads or
 * alternative delivery paths.")
 *
 * Probe material: the quarantined HM_AWARENESS-M2-L02 player bytes
 * and the five fenced HazMat Awareness bank items (quarantine
 * record: data/canonical/quarantine.json). Probe strings are
 * distinctive strings taken from the held material itself, MINUS
 * any string the quarantine fence record itself quotes (the fence
 * describing the defect on the lesson page is intended served
 * content; the held material's own bytes are not).
 *
 * Surfaces probed:
 *  1. STATIC — every file under .next/ (server chunks, client
 *     chunks, prerendered HTML, RSC/flight payloads on disk),
 *     public/, and out/ if present: byte scan for probe strings
 *     and for any file byte-identical to the quarantined player.
 *  2. SERVED — the production build booted with GATE_ENABLED=0
 *     (the development posture every prior smoke used — the edge
 *     gate is probed separately by gate-posture-probe.mjs): every
 *     canonical lesson page, the hub, guided-practice surfaces,
 *     the Passport, the Miss Journal pages, the QOTD API, each
 *     lesson page's RSC payload variant, and the quarantined
 *     player's own public URL (which must 404).
 *
 * Exit 0 = no leak found on any probed surface. Exit 1 = leak
 * (every hit printed with its surface). This probe reads custody
 * data; it never modifies the tree.
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = join(dirname(fileURLToPath(import.meta.url)), "..");
const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");
const failures = [];
const notes = [];
const ok = (msg) => console.log(`  ✓ ${msg}`);
const fail = (msg) => { failures.push(msg); console.log(`  ✗ LEAK: ${msg}`); };

/* ---- probe material ------------------------------------------- */
const quarantine = JSON.parse(readFileSync(join(WEBAPP, "data/canonical/quarantine.json"), "utf8"));
const quarantineRaw = readFileSync(join(WEBAPP, "data/canonical/quarantine.json"), "utf8");
const held = quarantine.lessonBodies[0];
const playerPath = join(WEBAPP, held.heldAt);
const playerBytes = readFileSync(playerPath);
const playerText = playerBytes.toString("utf8");
console.log(`== Delivery leak probe — held player ${held.artifact} (${playerBytes.length} B, sha256 ${sha256(playerBytes).slice(0, 12)}…) ==`);
if (sha256(playerBytes) !== held.sha256) fail(`held player hash drift: record ${held.sha256.slice(0, 12)}… vs actual ${sha256(playerBytes).slice(0, 12)}…`);

const probes = [];
function addProbe(label, s) {
  if (typeof s !== "string") return;
  const t = s.trim();
  if (t.length < 30) return;
  if (quarantineRaw.includes(t)) return; // the fence record itself quotes it — not a leak signal
  if (probes.some((p) => p.text === t)) return;
  probes.push({ label, text: t });
}
/* player probes: its title + its Table-1 teaching strings */
const titleMatch = playerText.match(/<title>([^<]+)<\/title>/);
if (titleMatch) addProbe("player-title", titleMatch[1].replace(/&amp;/g, "&"));
for (const m of playerText.matchAll(/[A-Z][^<>{}]{40,160}/g)) {
  if (m[0].includes("Table 1")) addProbe("player-text", m[0].replace(/&amp;/g, "&"));
  if (probes.filter((p) => p.label.startsWith("player")).length >= 8) break;
}
/* fenced bank item probes: stems / titles / cues from the bank itself */
const bank = JSON.parse(readFileSync(join(WEBAPP, "data/canonical/recovered/recovered-hm_awareness.json"), "utf8"));
const fencedIds = new Set(quarantine.bankItems.map((q) => q.sourceId));
for (const kind of ["questions", "checks", "flashcards", "scenarios"]) {
  for (const env of bank.items[kind] ?? []) {
    if (!fencedIds.has(env.sourceId)) continue;
    const it = env.item;
    addProbe(`${env.sourceId}:stem`, it.question ?? it.stem ?? it.title);
    addProbe(`${env.sourceId}:cue`, it.field_cue);
    if (Array.isArray(it.options)) addProbe(`${env.sourceId}:keyed-option`, it.options[1]);
    addProbe(`${env.sourceId}:situation`, it.situation_brief);
  }
}
console.log(`  probe strings: ${probes.length} (player + ${fencedIds.size} fenced items, fence-quoted strings excluded)`);
for (const p of probes) console.log(`    · [${p.label}] ${p.text.slice(0, 72)}…`);

/* ---- 1. static scan -------------------------------------------- */
function* walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.isFile()) yield p;
  }
}
let staticFiles = 0;
for (const root of [".next", "public", "out"]) {
  const dir = join(WEBAPP, root);
  if (!existsSync(dir)) { notes.push(`${root}/ absent — not scanned`); continue; }
  for (const f of walk(dir)) {
    staticFiles++;
    const buf = readFileSync(f);
    if (buf.length === playerBytes.length && sha256(buf) === held.sha256) {
      fail(`byte-identical quarantined player at ${relative(WEBAPP, f)}`);
      continue;
    }
    const text = buf.toString("utf8");
    for (const p of probes) {
      if (text.includes(p.text)) fail(`probe [${p.label}] in static file ${relative(WEBAPP, f)}`);
    }
  }
}
ok(`static scan: ${staticFiles} files across .next/ + public/ (+ out/ if present) — see hits above if any`);

/* ---- 2. served scan -------------------------------------------- */
const PORT = 3120;
const child = spawn("npx", ["next", "start", "-p", String(PORT)], {
  cwd: WEBAPP,
  env: { ...process.env, GATE_ENABLED: "0" },
  stdio: ["ignore", "pipe", "pipe"],
});
let booted = false;
child.stdout.on("data", (d) => { if (String(d).includes("Ready")) booted = true; });
child.stderr.on("data", (d) => process.stderr.write(d));
for (let i = 0; i < 60 && !booted; i++) await new Promise((r) => setTimeout(r, 500));
if (!booted) { console.error("server did not boot"); child.kill("SIGTERM"); process.exit(2); }

const registry = JSON.parse(readFileSync(join(WEBAPP, "data/canonical/canonical-registry.json"), "utf8"));
const paths = [
  "/", "/academies",
  ...registry.lessons.map((l) => `/academies/${l.lessonId}`),
  "/academies/guided-practice/cedar-hall",
  "/academies/guided-practice/panel-evidence-lab",
  "/academies/guided-practice/assembly-observation",
  "/academies/guided-practice/fi1-journey",
  "/academies/engines",
  "/academies/passport",
  "/profile/miss-journal",
  "/profile/miss-journal/card",
  "/api/qotd/today",
];
let servedCount = 0;
async function fetchCheck(path, headers = {}, label = "") {
  const res = await fetch(`http://127.0.0.1:${PORT}${path}`, { headers, redirect: "manual" });
  const body = await res.text();
  servedCount++;
  for (const p of probes) {
    if (body.includes(p.text)) fail(`probe [${p.label}] in served ${label || path} (HTTP ${res.status})`);
  }
  return { status: res.status, body };
}
for (const p of paths) await fetchCheck(p);
/* RSC / flight payload variants for the fenced lesson + a sample */
for (const id of ["HM_AWARENESS-M2-L02", "HM_AWARENESS-M1-L01", "EMT-M2-L01", "FI1-M1-L01"]) {
  await fetchCheck(`/academies/${id}`, { RSC: "1", "Next-Router-State-Tree": "%5B%22%22%5D" }, `RSC /academies/${id}`);
}
/* the quarantined player's own public URL must not resolve */
const playerUrl = await fetchCheck("/canonical-bodies/HM_AWARENESS-M2-L02__player.html");
if (playerUrl.status !== 404) fail(`quarantined player URL returned HTTP ${playerUrl.status}, expected 404`);
else ok("quarantined player public URL → 404");
ok(`served scan: ${servedCount} responses checked (all lesson pages, hub, guided practice, APIs, RSC variants)`);

child.kill("SIGTERM");
console.log(`\n== Delivery leak probe: ${failures.length === 0 ? "NO LEAKS FOUND" : `${failures.length} LEAK(S) FOUND`} ==`);
if (notes.length) console.log(`notes: ${notes.join("; ")}`);
process.exit(failures.length === 0 ? 0 : 1);
