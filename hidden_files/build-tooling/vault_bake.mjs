#!/usr/bin/env node
/* Security F3 — bake-time vault transform (Oct 17, 2026; tier split added
 * by Fix Loop B, Oct 17, 2026 — License Enforcement Gap 2).
 *
 *   node vault_bake.mjs <bakedAppDir>
 *
 * Runs on the BAKED app copy (never the sources) inside build_all.py:
 *   1. Extracts the keyed datasets from the copy's data.js / bank.js /
 *      qotd-pool.js (the full plaintext files, pre-transform).
 *   2. Encrypts them (AES-256-GCM) into vault.enc.json — TWO envelopes in
 *      one file (format v2): `member` (datasets a free member unlocks) and
 *      `plus` (datasets only a PLUS account ever receives the key for).
 *      /api/app/unlock hands out the member key to any signed-in member
 *      and the PLUS key only when the account's tier is PLUS — decided
 *      server-side from entitlements, never from a client claim.
 *   3. Rewrites bank.js to a data-free stub and redacts the PD-KEYED spans
 *      out of data.js (replaced with `var NAME = null` placeholders that
 *      PDVault fills after a sign-in unlock). qotd-pool.js is replaced by
 *      build_all.py with qotd_pool.public_js_source() right after this.
 *   4. Writes .vault-canaries.json (distinctive keyed-content strings per
 *      tier, minus anything that also appears in public files) for
 *      f3_guard.py.
 *
 * Dataset → tier mapping (mirrors the app's own data-lock gating):
 *   member: TBANK (shared — the member Sprint, the weakest-domain drill,
 *     and the FI-II Exam Bank deck all draw from it; the PLUS Exam Sim
 *     uses the same bank, its UI stays tier-gated as before), VIOLATIONS
 *     (Spot the Violation, member), MINIEXAM (member), FLASHCARDS (the
 *     flashcard studio is a member surface), GLOSSARY (member), TRACKQ
 *     (track games + decks, member).
 *   plus: RACER (Lookup Racer, data-lock="plus"), QOTD_POOL (its only
 *     consumer is the PLUS QOTD archive; today's question is public via
 *     PD_QOTD_TODAY and needs no key).
 *
 * Key resolution, PER TIER (first hit wins):
 *   - env PD_VAULT_KEY_MEMBER / PD_VAULT_KEY_PLUS (base64, 32 bytes) — the
 *     production path; the SAME values must be set as APP_VAULT_KEY_MEMBER
 *     / APP_VAULT_KEY_PLUS in the webapp's Vercel env.
 *   - tmp-build/.vault-key-<tier> — a local key file (created with the
 *     labeled DEV key for that tier on first use so the local dev loop
 *     unlocks end-to-end; NOT a secret, never for a production bake).
 *     The member tier also adopts the legacy tmp-build/.vault-key file
 *     (the pre-split single key) when it is the only member file present.
 * The keys are never written into the app payload or the repo.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { createCipheriv, createHash, randomBytes } from "node:crypto";

const TB = dirname(fileURLToPath(import.meta.url));
const appDir = process.argv[2];
if (!appDir) { console.error("usage: vault_bake.mjs <bakedAppDir>"); process.exit(1); }

const DEV_LABELS = {
  member: "prevention-desk-vault-dev-key-NOT-A-SECRET",
  plus: "prevention-desk-vault-plus-dev-key-NOT-A-SECRET",
};
const labeledDevKey = (tier) =>
  createHash("sha256").update(DEV_LABELS[tier]).digest("base64");

function checkKey(k, what) {
  if (Buffer.from(k, "base64").length !== 32) {
    console.error(`${what} is not base64 for 32 bytes — refusing to bake.`);
    process.exit(1);
  }
  return k;
}
function resolveKey(tier) {
  const envName = tier === "member" ? "PD_VAULT_KEY_MEMBER" : "PD_VAULT_KEY_PLUS";
  const env = process.env[envName];
  if (env) return { key: checkKey(env, envName), source: `env ${envName}` };
  const kf = join(TB, `.vault-key-${tier}`);
  if (existsSync(kf)) {
    return { key: checkKey(readFileSync(kf, "utf8").trim(), kf),
             source: `tmp-build/.vault-key-${tier} (local dev key)` };
  }
  if (tier === "member") {
    const legacy = join(TB, ".vault-key");
    if (existsSync(legacy)) {
      return { key: checkKey(readFileSync(legacy, "utf8").trim(), legacy),
               source: "tmp-build/.vault-key (legacy pre-split member key)" };
    }
  }
  writeFileSync(kf, labeledDevKey(tier) + "\n", { mode: 0o600 });
  return { key: labeledDevKey(tier),
           source: `NEW tmp-build/.vault-key-${tier} (labeled DEV key — NOT for production)` };
}
const memberKey = resolveKey("member");
const plusKey = resolveKey("plus");

// ---------- extract ----------
const load = (f) => readFileSync(join(appDir, f), "utf8");
const sandbox = { console, navigator: {}, addEventListener: () => {},
  localStorage: { getItem: () => null, setItem: () => {} } };
sandbox.window = sandbox; sandbox.globalThis = sandbox;
vm.createContext(sandbox);
for (const f of ["data.js", "bank.js", "qotd-pool.js"]) {
  vm.runInContext(load(f), sandbox, { filename: f });
}
const data = vm.runInContext(
  "({TBANK, RACER, VIOLATIONS, MINIEXAM, FLASHCARDS, GLOSSARY, TRACKQ, LABM, LABP, PRACM, PRACP, DBM, WRM: WHYROUND, WMF: WATCHME, WTP: WALKPATH, QOTD_POOL: window.QOTD_POOL})",
  sandbox);
const todayStem = sandbox.pdQotdToday ? sandbox.pdQotdToday().q : null;
const productsCount = vm.runInContext("PRODUCTS.length", sandbox);

const expect = { TBANK: 50, RACER: 10, VIOLATIONS: 10, MINIEXAM: 10,
                 FLASHCARDS: 10, GLOSSARY: 14 };
for (const [name, n] of Object.entries(expect)) {
  if (!Array.isArray(data[name]) || data[name].length !== n) {
    console.error(`vault extract: ${name} has ${data[name] && data[name].length}, expected ${n} — refusing to bake.`);
    process.exit(1);
  }
}
if (!Array.isArray(data.QOTD_POOL) || data.QOTD_POOL.length < 300) {
  console.error(`vault extract: QOTD_POOL has ${data.QOTD_POOL && data.QOTD_POOL.length} — refusing to bake.`);
  process.exit(1);
}
for (const cert of ["ff1", "emt", "ff2", "fi1", "fi2", "cfi"]) {
  if (!Array.isArray(data.TRACKQ[cert]) || !data.TRACKQ[cert].length) {
    console.error(`vault extract: TRACKQ.${cert} missing — refusing to bake.`);
    process.exit(1);
  }
}
// Lab datasets (Wave L1, Oct 18, 2026): structural validation instead of a
// fixed count — the pack/circuit/radio counts grow by wave. Every pack must
// carry its parts/steps and its 5-question closer (the gen_lab ship gates).
for (const name of ["LABM", "LABP"]) {
  const lab = data[name];
  if (!lab || !Array.isArray(lab.packs) || !Array.isArray(lab.circuits) || !Array.isArray(lab.radios)) {
    console.error(`vault extract: ${name} missing or malformed — refusing to bake.`);
    process.exit(1);
  }
  for (const p of lab.packs) {
    const items = p.kind === "order" ? p.steps : p.parts;
    if (!Array.isArray(items) || items.length < 5 || !Array.isArray(p.closer) || p.closer.length !== 5) {
      console.error(`vault extract: ${name} pack ${p.id} failed the Lab ship-gate shape check — refusing to bake.`);
      process.exit(1);
    }
  }
  for (const c of lab.circuits) {
    if (!Array.isArray(c.gates) || c.gates.length < 8 || !Array.isArray(c.closer) || c.closer.length !== 5) {
      console.error(`vault extract: ${name} circuit ${c.id} failed the Lab ship-gate shape check — refusing to bake.`);
      process.exit(1);
    }
  }
}

// PR-1 (Oct 18, 2026): Practicals datasets — sheets/drills arrays, and every
// shipped record carries status "passed" (the PR-2 pipeline gate, enforced
// at generation and re-checked here).
for (const name of ["PRACM", "PRACP"]) {
  const prac = data[name];
  if (!prac || !Array.isArray(prac.sheets) || !Array.isArray(prac.drills)) {
    console.error(`vault structural validation: ${name} is not a Practicals slice ({sheets, drills}) - refusing to bake.`);
    process.exit(1);
  }
  for (const rec of [...prac.sheets, ...prac.drills]) {
    if (rec.status !== "passed") {
      console.error(`vault structural validation: ${name} record ${rec.id} has status ${rec.status} (not "passed") - refusing to bake.`);
      process.exit(1);
    }
  }
}

// ---------- partition + encrypt (node aes-256-gcm; tag appended — WebCrypto layout) ----------
const MEMBER_DATASETS = ["TBANK", "VIOLATIONS", "MINIEXAM", "FLASHCARDS", "GLOSSARY", "TRACKQ", "LABM", "PRACM", "DBM", "WRM", "WMF", "WTP"];
const PLUS_DATASETS = ["RACER", "QOTD_POOL", "LABP", "PRACP"];
const pick = (names) => Object.fromEntries(names.map((n) => [n, data[n]]));
function encrypt(obj, keyB64) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", Buffer.from(keyB64, "base64"), iv);
  const plain = Buffer.from(JSON.stringify(obj), "utf8");
  const ct = Buffer.concat([cipher.update(plain), cipher.final()]);
  return { v: 1, alg: "AES-256-GCM",
    iv: iv.toString("base64"),
    ct: Buffer.concat([ct, cipher.getAuthTag()]).toString("base64") };
}
writeFileSync(join(appDir, "vault.enc.json"), JSON.stringify({ v: 2,
  member: encrypt(pick(MEMBER_DATASETS), memberKey.key),
  plus: encrypt(pick(PLUS_DATASETS), plusKey.key) }));

// ---------- rewrite bank.js ----------
writeFileSync(join(appDir, "bank.js"),
  "/* F3 (Oct 17, 2026): the timed bank ships ENCRYPTED in vault.enc.json.\n" +
  "   This public file intentionally carries no question data. PDVault fills\n" +
  "   window.TBANK after a sign-in unlock (see vault.js). */\n" +
  "var TBANK = null;\n");

// ---------- redact data.js ----------
const KEYED = ["RACER", "VIOLATIONS", "MINIEXAM", "FLASHCARDS", "GLOSSARY", "TRACKQ", "LABM", "LABP", "PRACM", "PRACP", "DBM", "WRM", "WMF", "WTP"];
let dj = load("data.js");
for (const name of KEYED) {
  const begin = `/*PD-KEYED-BEGIN:${name}*/`, end = `/*PD-KEYED-END:${name}*/`;
  const bi = dj.indexOf(begin), ei = dj.indexOf(end);
  if (bi < 0 || ei < 0 || ei < bi) {
    console.error(`vault redact: PD-KEYED markers for ${name} not found in baked data.js — refusing to bake.`);
    process.exit(1);
  }
  const spanEnd = ei + end.length;
  dj = dj.slice(0, bi) +
    `var ${name} = null; /* F3: ${name} ships encrypted in vault.enc.json — PDVault fills it after unlock. */` +
    dj.slice(spanEnd);
}
writeFileSync(join(appDir, "data.js"), dj);
// Prove the redaction: public data intact, keyed data null.
const check = { console, navigator: {}, addEventListener: () => {},
  localStorage: { getItem: () => null, setItem: () => {} } };
check.window = check; check.globalThis = check;
vm.createContext(check);
vm.runInContext(dj, check, { filename: "data.js" });
const probe = vm.runInContext(
  "({PRODUCTS: PRODUCTS.length, QOTD: (typeof QOTD === \"undefined\" ? 0 : QOTD.length), RACER, VIOLATIONS, MINIEXAM, FLASHCARDS, GLOSSARY, TRACKQ, LABM, LABP, PRACM, PRACP, DBM, WRM, WMF, WTP, byob: byobQuote([59,99]).flat})",
  check);
if (probe.PRODUCTS !== productsCount || probe.QOTD !== 0 || probe.byob !== 119) {
  console.error("vault redact: public data damaged — or the retired QOTD rotation is back in data.js (H3-01: the probe must find NO QOTD here; the canonical engine is the only source) — refusing to bake.", JSON.stringify(probe));
  process.exit(1);
}
// Canonical presence (H3-01): the extraction above must have been served
// a question by the canonical engine for the bake day. The baked card's
// one Question of the Day comes from that engine (PD_QOTD_TODAY in the
// public qotd-pool.js build_all.py writes next) — never from data.js.
if (!todayStem) {
  console.error("vault bake: canonical QOTD engine served no question for the bake day — refusing to bake.");
  process.exit(1);
}
for (const name of KEYED) {
  if (probe[name] !== null) {
    console.error(`vault redact: ${name} survived redaction — refusing to bake.`);
    process.exit(1);
  }
}

// ---------- canaries for the F3 guard (per tier) ----------
// Distinctive keyed strings. Any canary that ALSO appears in a public file
// of the pre-transform app copy (samples in diagdata.js, the public QOTD
// five, today's public question, page copy) is dropped — the guard must
// never false-positive on public content.
const norm = (s) => String(s).replace(/\s+/g, " ").trim();
function canarySet(names) {
  const out = new Set();
  for (const name of names) {
    if (name === "TBANK" || name === "MINIEXAM") for (const q of data[name]) out.add(norm(q.q));
    else if (name === "QOTD_POOL") for (const q of data.QOTD_POOL) out.add(norm(q.q));
    else if (name === "RACER") for (const q of data.RACER) out.add(norm(q.t));
    else if (name === "VIOLATIONS") for (const q of data.VIOLATIONS) out.add(norm(q.s));
    else if (name === "GLOSSARY") for (const gterm of data.GLOSSARY) out.add(norm(gterm.d));
    else if (name === "TRACKQ") for (const cert of Object.keys(data.TRACKQ)) for (const q of data.TRACKQ[cert]) out.add(norm(q.q));
    else if (name === "LABM" || name === "LABP") {
      const lab = data[name];
      for (const p of lab.packs) {
        for (const q of p.closer) out.add(norm(q.q));
        for (const part of (p.parts || [])) out.add(norm(part.why));
      }
      for (const c of lab.circuits) for (const q of c.closer) out.add(norm(q.q));
      for (const r of lab.radios) out.add(norm(r.model));
    }
    else if (name === "PRACM" || name === "PRACP") {
      const prac = data[name];
      for (const sh of prac.sheets) for (const st of sh.steps) out.add(norm(st.text));
      for (const d of prac.drills) for (const rd of d.rounds) for (const c of rd.cards) out.add(norm(c.prompt));
    }
  }
  return out;
}
const publicCorpus = [];
for (const f of ["diagdata.js", "demo.html", "index.html", "library.html",
                 "pricing.html", "profile.html", "pitch.html", "tests.html",
                 "qotd-archive.html", "app.js", "vault.js", "checks.js"]) {
  try { publicCorpus.push(norm(load(f))); } catch { /* file absent */ }
}
function filterCanaries(set) {
  const s = new Set(set);
  if (todayStem) s.delete(norm(todayStem));
  return [...s].filter((c) => c.length >= 30 &&
    !publicCorpus.some((p) => p.includes(c)));
}
const memberCanaries = filterCanaries(canarySet(MEMBER_DATASETS));
const plusCanaries = filterCanaries(canarySet(PLUS_DATASETS));
writeFileSync(join(TB, ".vault-canaries.json"),
  JSON.stringify({ generated: new Date().toISOString(),
    canaries: [...memberCanaries, ...plusCanaries],
    member: memberCanaries, plus: plusCanaries }, null, 1));

const trackqTotal = Object.values(data.TRACKQ).reduce((a, b) => a + b.length, 0);
console.log(`  F3 vault (v2 tier split): member envelope ${MEMBER_DATASETS.length} datasets ` +
  `(TBANK ${data.TBANK.length}, TRACKQ ${trackqTotal}); plus envelope ${PLUS_DATASETS.length} datasets ` +
  `(QOTD_POOL ${data.QOTD_POOL.length}, RACER ${data.RACER.length}); ` +
  `member key: ${memberKey.source}; plus key: ${plusKey.source}; ` +
  `canaries: ${memberCanaries.length} member + ${plusCanaries.length} plus`);
for (const [tier, k] of [["member", memberKey], ["plus", plusKey]]) {
  if (!k.source.startsWith("env ")) {
    console.log(`  F3 vault WARNING: the ${tier} key for this bake is NOT production-keyed ` +
      `(set PD_VAULT_KEY_${tier.toUpperCase()} for the production bake — sitting hard gate).`);
  }
}
