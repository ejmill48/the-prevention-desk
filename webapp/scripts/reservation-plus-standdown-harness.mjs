#!/usr/bin/env node
/**
 * PLUS stand-down harness (seat ruling, Nov 12, 2026).
 *
 * Proves the PLUS reservation stand-down conform in lib/reservations.ts:
 * the three PLUS lines (plus-3mo · plus-6mo · plus-1yr) left the
 * sellable RESERVATIONS table — so /checkout renders no PLUS row and
 * reservationCheckoutUrl mints no PLUS URL — while the records remain
 * in STOOD_DOWN_RESERVATIONS and reservationBySlug still resolves
 * them for the webhook's reservation arm (the deposit line; refunds
 * and disputes included). Every other line's facts are proven
 * unchanged against the pre-image.
 *
 * Method: the module is loaded for real (the estate's transpileModule
 * loader, with ./checkout stubbed to a fixed store slug), and the
 * reservation env is stubbed with UUIDs mapped for ALL of all-access
 * and the three PLUS slugs — so a PLUS null from
 * reservationCheckoutUrl can only come from the sellable-map gate,
 * never from an unmapped UUID. Source tables are parsed two ways:
 * array-scoped (the RESERVATIONS array only) and whole-file (every
 * line(...) record, the frozen reservation harness's own parse), the
 * latter diffed pre/post from the pre-image in goal-level custody.
 *
 * Pre-image: PD_PREIMAGE env, default
 *   ../hidden_files/plus-standdown-pre-images-2026-11-12/lib-reservations.ts
 * (relative to the webapp root).
 *
 * Usage: node scripts/reservation-plus-standdown-harness.mjs
 * Exit code 0 = every check passed.
 */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(here, "..");
const require = createRequire(join(ROOT, "package.json"));
const ts = require("typescript");

const PREIMAGE =
  process.env.PD_PREIMAGE ||
  resolve(
    ROOT,
    "..",
    "hidden_files",
    "plus-standdown-pre-images-2026-11-12",
    "lib-reservations.ts",
  );

/* Stubbed reservation env — PLUS UUIDs ARE mapped, on purpose. */
process.env.NEXT_PUBLIC_LS_RESERVATION_UUIDS = JSON.stringify({
  "reserve-all-access": "uuid-all-access",
  "reserve-plus-3mo": "uuid-plus-3mo",
  "reserve-plus-6mo": "uuid-plus-6mo",
  "reserve-plus-1yr": "uuid-plus-1yr",
});

/* ---------- the estate's transpileModule loader (board-audit form) ---------- */
function loadTs(absPath, fakeRequire) {
  const src = readFileSync(absPath, "utf8");
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    fileName: absPath,
  });
  const mod = { exports: {} };
  new Function("module", "exports", "require", outputText)(mod, mod.exports, fakeRequire || require);
  return mod.exports;
}

const reservations = loadTs(join(ROOT, "lib", "reservations.ts"), (id) => {
  if (id === "./checkout") return { lsStoreSlug: () => "test-store" };
  return require(id);
});

/* ---------- source parsers ---------- */
const LINE_RE = /line\("([^"]+)",\s*"([^"]+)",\s*(\d+),\s*(\d+)\)/g;
function parseLines(text) {
  const out = [];
  let m;
  LINE_RE.lastIndex = 0;
  while ((m = LINE_RE.exec(text)) !== null) {
    out.push({
      reservedSlug: m[1],
      name: m[2],
      fullPriceCents: Number(m[3]),
      depositCents: Number(m[4]),
      slug: `reserve-${m[1]}`,
    });
  }
  return out;
}
function parseReservationsArray(src) {
  const start = src.indexOf("export const RESERVATIONS");
  if (start < 0) return null;
  const end = src.indexOf("\n];", start);
  if (end < 0) return null;
  return parseLines(src.slice(start, end));
}

const postSrc = readFileSync(join(ROOT, "lib", "reservations.ts"), "utf8");
const preSrc = readFileSync(PREIMAGE, "utf8");
const pageSrc = readFileSync(join(ROOT, "app", "checkout", "page.tsx"), "utf8");

const preArray = parseReservationsArray(preSrc);
const postArray = parseReservationsArray(postSrc);
const preWhole = parseLines(preSrc);
const postWhole = parseLines(postSrc);

const PLUS = ["reserve-plus-3mo", "reserve-plus-6mo", "reserve-plus-1yr"];
const bySlug = (rows) => Object.fromEntries(rows.map((r) => [r.slug, r]));
const facts = (r) =>
  r && [r.slug, r.reservedSlug, r.name, r.fullPriceCents, r.depositCents].join("|");

let failures = 0;
let checks = 0;
function check(name, cond, extra = "") {
  checks += 1;
  if (cond) {
    console.log(`  ok  ${name}`);
  } else {
    failures += 1;
    console.log(`FAIL  ${name} ${extra}`);
  }
}

/* ---------- (a) the sellable table: count + no PLUS ---------- */
check("pre-image RESERVATIONS array parses to 24 lines (the count of record)",
  preArray !== null && preArray.length === 24, `got ${preArray?.length}`);
check("post RESERVATIONS array (source) parses to 21 lines (24 − the 3 stood-down PLUS lines)",
  postArray !== null && postArray.length === 21, `got ${postArray?.length}`);
check("module RESERVATIONS export carries 21 lines, matching the source parse in order",
  reservations.RESERVATIONS.length === 21 &&
    reservations.RESERVATIONS.every((r, i) => r.slug === postArray[i].slug));
check("RESERVATIONS carries no PLUS line (no reserve-plus-* slug, no plus-* reservedSlug)",
  reservations.RESERVATIONS.every(
    (r) => !PLUS.includes(r.slug) && !r.reservedSlug.startsWith("plus-"),
  ));

/* ---------- (b) the /checkout data source yields no PLUS row ---------- */
check("/checkout page still renders from RESERVATIONS + reservationCheckoutUrl (its data source, unchanged)",
  pageSrc.includes('from "@/lib/reservations"') &&
    pageSrc.includes("RESERVATIONS.map") &&
    pageSrc.includes("reservationCheckoutUrl(line.slug)"));
{
  const minted = reservations.RESERVATIONS.map((l) =>
    reservations.reservationCheckoutUrl(l.slug),
  ).filter(Boolean);
  check("over the whole sellable table, exactly one URL mints under the stub env — the standing all-access line; no PLUS URL can mint from the page's data source",
    minted.length === 1 && minted[0].includes("uuid-all-access"),
    JSON.stringify(minted));
}

/* ---------- (c) the arm still resolves the stood-down lines ---------- */
const sd = (slug) => reservations.reservationBySlug(slug);
check("reservationBySlug(reserve-plus-3mo) resolves with its facts of record (3900 / 1950)",
  facts(sd("reserve-plus-3mo")) ===
    "reserve-plus-3mo|plus-3mo|Prevention Desk PLUS — 3 months|3900|1950",
  facts(sd("reserve-plus-3mo")));
check("reservationBySlug(reserve-plus-6mo) resolves with its facts of record (6500 / 3250)",
  facts(sd("reserve-plus-6mo")) ===
    "reserve-plus-6mo|plus-6mo|Prevention Desk PLUS — 6 months|6500|3250",
  facts(sd("reserve-plus-6mo")));
check("reservationBySlug(reserve-plus-1yr) resolves with its facts of record (9900 / 4950)",
  facts(sd("reserve-plus-1yr")) ===
    "reserve-plus-1yr|plus-1yr|Prevention Desk PLUS — 1 year|9900|4950",
  facts(sd("reserve-plus-1yr")));
check("the stood-down records live in STOOD_DOWN_RESERVATION_MAP, NOT in the sellable RESERVATION_MAP",
  reservations.RESERVATION_MAP["reserve-plus-3mo"] === undefined &&
    reservations.STOOD_DOWN_RESERVATION_MAP["reserve-plus-3mo"]?.depositCents === 1950 &&
    reservations.STOOD_DOWN_RESERVATIONS.length === 3);
check("a standing line still resolves through the sellable map (reserve-all-access, deposit 24950)",
  reservations.RESERVATION_MAP["reserve-all-access"]?.depositCents === 24950 &&
    sd("reserve-all-access")?.depositCents === 24950);
check("an unknown slug still resolves to nothing",
  sd("reserve-nope") === undefined);

/* ---------- (d) stood-down slugs never mint; standing lines still do ---------- */
check("reservationCheckoutUrl(reserve-plus-3mo) is null even with its UUID env-mapped (the gate is the sellable map)",
  reservations.reservationCheckoutUrl("reserve-plus-3mo") === null);
check("reservationCheckoutUrl(reserve-plus-6mo) is null under the same stub env",
  reservations.reservationCheckoutUrl("reserve-plus-6mo") === null);
check("reservationCheckoutUrl(reserve-plus-1yr) is null under the same stub env",
  reservations.reservationCheckoutUrl("reserve-plus-1yr") === null);
{
  const raw = reservations.reservationCheckoutUrl("reserve-all-access");
  let parsed = null;
  try { parsed = raw ? new URL(raw) : null; } catch { parsed = null; }
  check("reservationCheckoutUrl(reserve-all-access) still builds its hosted URL (store slug + variant UUID + advisory slug)",
    parsed !== null &&
      parsed.protocol === "https:" &&
      parsed.host === "test-store.lemonsqueezy.com" &&
      parsed.pathname === "/checkout/buy/uuid-all-access" &&
      parsed.searchParams.get("checkout[custom][product_slug]") === "reserve-all-access",
    String(raw));
}

/* ---------- (e) every line's facts unchanged, pre vs post ---------- */
check("whole-file line tables: 24 records before and 24 after (the 3 PLUS records moved tables, none was lost)",
  preWhole.length === 24 && postWhole.length === 24,
  `pre ${preWhole.length} · post ${postWhole.length}`);
{
  const pre = bySlug(preWhole);
  const post = bySlug(postWhole);
  check("every record's facts are identical pre/post (whole-file diff over all 24 slugs)",
    Object.keys(pre).length === 24 &&
      Object.keys(post).length === 24 &&
      Object.keys(pre).every((s) => facts(pre[s]) === facts(post[s])));
}
{
  const pre = bySlug(preArray);
  const post = bySlug(postArray);
  const removed = Object.keys(pre).filter((s) => !(s in post)).sort();
  check("the sellable table lost exactly the three PLUS slugs and no other",
    JSON.stringify(removed) === JSON.stringify([...PLUS].sort()),
    JSON.stringify(removed));
  check("every retained sellable line's facts are identical pre/post",
    Object.keys(post).every((s) => facts(pre[s]) === facts(post[s])));
}

/* ---------- the inscription stands in the source ---------- */
check("the stand-down inscription stands in the source (STOOD_DOWN_RESERVATIONS + the Nov 12, 2026 ruling)",
  postSrc.includes("STOOD_DOWN_RESERVATIONS") &&
    postSrc.includes("STOOD DOWN Nov 12, 2026 (seat ruling)"));

console.log(`\nreservation-plus-standdown harness — ${checks - failures}/${checks} checks passed`);
process.exit(failures === 0 ? 0 : 1);
