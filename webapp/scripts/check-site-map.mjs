#!/usr/bin/env node
/**
 * THE SITE-MAP DERIVATION CHECK (site-help ruling, Oct 21, 2026;
 * completeness diff added Oct 27, 2026 — the G-12 cure).
 *
 * lib/tutor/site-map.ts is the ONLY source Talk to Dispatch site-help
 * may answer from, and the ruling's maintenance rule is: the map is
 * derived from the trees, never written from memory — staleness is a
 * census defect (QUALITY_CENSUS.md §D "Site map" row). This check is
 * the mechanism, and it now runs BOTH directions:
 *
 *   FORWARD (the original check): every map entry's path must resolve
 *   against the estate as it exists on disk right now —
 *     surface "web"  → a page.tsx in webapp/app (literal dirs preferred,
 *                      [dynamic] dirs accepted per segment; /cert/<slug>
 *                      slugs must be real desks; #anchors on /profile
 *                      must exist as ids in the profile page)
 *     surface "app"  → the file exists in files/app (baked at deploy
 *                      into the webapp's public/app)
 *     surface "site" → RETIRED (Site-Tree Migration, Oct 21, 2026): the
 *                      baked site tree is no longer a serving target, so
 *                      a "site" entry is stale by definition — the check
 *                      fails it on sight; re-point the entry instead.
 *
 *   REVERSE (the completeness diff, Oct 27, 2026): every route the
 *   app tree serves must be accounted for by the map. The old check
 *   verified only that LISTED paths resolve — a surface nobody listed
 *   was invisible to it, so the map went stale in silence (Oct 22 →
 *   Oct 27: Field Mode, the Published Maps, Corrections, the Junior
 *   Fire Academy, and the HazMat Photo ID decks all landed unlisted,
 *   and site-help could deny doors that exist). Now an unlisted
 *   member-facing route is a RED failure, named in the output.
 *
 *   What "accounted for" means — the map's own coverage idiom, made
 *   mechanical. A route unit (a page.tsx pattern) is COVERED when one
 *   of these holds, checked in this order:
 *     R1  an entry's path IS the route (anchors stripped);
 *     R2  an entry's path matches the pattern segment-by-segment
 *         (the entry's <placeholder> against the route's [dynamic]);
 *     R3  the unit is the cert-desk pattern and every real desk slug
 *         has its own entry (desks are listed one by one, by design);
 *     R3b the unit is an enumerated instance family whose instances
 *         are each named in an entry's blurb (the Hiring Road's stage
 *         rooms — slugs of record in lib/road-stages.ts);
 *     SD  a single-desk pattern: the page itself notFound()s every
 *         other desk (page code cited in the table below) and the one
 *         served desk's concrete route has its own entry;
 *     R4  the route's path — concrete, or rendered with <placeholder>
 *         segments — stands literally in some entry's blurb (the
 *         map's hub idiom: the Wellbeing entry names its sixteen
 *         sub-doors in its blurb, and they are covered by being named);
 *     R5  a sub-door of a listed door: an entry whose path is a
 *         segment-prefix of the route names the route — by its
 *         rendered pattern, its static prefix, or a concrete
 *         instance — in that entry's blurb;
 *     R6  an instance route: its dynamic segment is a member/content
 *         instance id ([id], [runId], [sheet], [lesson], [story],
 *         [slug], [section]) — instances have no nameable door of
 *         their own and are reached only through their parent route,
 *         which must itself be covered.
 *   A route unit is EXCLUDED only by the classes below — each is an
 *   explicit, commented list, derived from the route table's own
 *   classes; anything not covered and not excluded FAILS the check.
 *   (API route handlers are excluded by construction: the route table
 *   is built from page.tsx files only, so no /api/* path can appear
 *   in it. The Desk 404 is a route in the table and is excluded by
 *   name below.)
 *
 * Run it whenever a surface is added, renamed, or removed — the lane
 * that changes a route owes the map a matching edit in the same
 * change. Exit 1 with the stale entries / unmapped routes named =
 * the map is stale; fix the map (or the route), never the check.
 * `--verbose` prints every route unit with its disposition.
 *
 * Usage: node scripts/check-site-map.mjs [--verbose]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const VERBOSE = process.argv.includes("--verbose");
const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const GOAL = path.resolve(WEBAPP, "..");
const MAP_FILE = path.join(WEBAPP, "lib", "tutor", "site-map.ts");

const src = fs.readFileSync(MAP_FILE, "utf8");
const version = src.match(/SITE_MAP_VERSION = "([^"]+)"/)?.[1] ?? null;

// ---------- Parse the map (full entries; a parse drift must be loud) --
const entries = [];
for (const m of src.matchAll(
  /id: "([^"]+)",\s*name: "((?:[^"\\]|\\.)*)",\s*path: "([^"]+)",\s*surface: "(\w+)",\s*blurb:\s*"((?:[^"\\]|\\.)*)",\s*keywords: "((?:[^"\\]|\\.)*)"/g,
)) {
  entries.push({
    id: m[1],
    name: m[2],
    path: m[3],
    surface: m[4],
    blurb: m[5].replace(/\\(.)/g, "$1"),
    keywords: m[6],
  });
}
const rawEntryCount = (src.match(/^\s+id: "/gm) || []).length;

const CERT_SLUGS = new Set([
  "ff1", "ff2", "fi1", "fi2", "cfi", "emt",
  "driver-operator", "hazmat-awareness", "hazmat-operations",
]);

function webRouteExists(routePath) {
  // Walk the app tree segment by segment with backtracking: a literal
  // dir is preferred, but a literal dir can be a partial route (e.g.
  // app/cert/cfi/ holds only bridge/ while the desk page itself is
  // app/cert/[slug]) — if the literal path dead-ends, the [dynamic]
  // sibling gets its turn. Placeholders in the map (<cert>) match
  // dynamics directly.
  const segments = routePath.split("/").filter(Boolean);
  const walk = (dir, rest) => {
    if (rest.length === 0) return fs.existsSync(path.join(dir, "page.tsx"));
    const [seg, ...tail] = rest;
    if (!fs.existsSync(dir)) return false;
    const dyn = fs
      .readdirSync(dir)
      .find((d) => d.startsWith("[") && d.endsWith("]"));
    if (seg.startsWith("<")) {
      return dyn ? walk(path.join(dir, dyn), tail) : false;
    }
    const literal = path.join(dir, seg);
    if (fs.existsSync(literal) && walk(literal, tail)) return true;
    return dyn ? walk(path.join(dir, dyn), tail) : false;
  };
  return walk(path.join(WEBAPP, "app"), segments);
}

let failed = 0;
const problems = [];
function problem(id, msg) {
  failed += 1;
  problems.push(`${id}: ${msg}`);
}

if (!version) problem("(map)", "SITE_MAP_VERSION missing");
if (entries.length !== rawEntryCount) {
  problem(
    "(map)",
    `entry parse drift: parsed ${entries.length} of ${rawEntryCount} entries — the check is under-reading the map, which is the staleness defect in a new costume; fix the parser, never let it pass silently`,
  );
}

const profileSrc = fs.readFileSync(path.join(WEBAPP, "app", "profile", "page.tsx"), "utf8");

// ---------- FORWARD: every listed path resolves -----------------------
for (const e of entries) {
  const [bare, anchor] = e.path.split("#");
  if (e.surface === "web") {
    if (bare.startsWith("/cert/")) {
      const slug = bare.split("/")[2];
      if (!CERT_SLUGS.has(slug)) problem(e.id, `cert slug "${slug}" is not a real desk`);
    }
    if (!webRouteExists(bare)) problem(e.id, `web route ${bare} does not resolve to a page`);
    if (anchor && bare === "/profile" && !profileSrc.includes(`id="${anchor}"`)) {
      problem(e.id, `anchor #${anchor} not found in app/profile/page.tsx`);
    }
  } else if (e.surface === "app") {
    const file = path.join(GOAL, "files", "app", bare.replace(/^\/app\//, ""));
    if (!fs.existsSync(file)) problem(e.id, `Desk-app file ${bare} missing from files/app`);
  } else if (e.surface === "site") {
    problem(
      e.id,
      `surface "site" was retired by the Site-Tree Migration (Oct 21, 2026) — re-point this entry to its webapp route`,
    );
  } else {
    problem(e.id, `unknown surface "${e.surface}"`);
  }
}

// ---------- The route table (page.tsx patterns only) -----------------
function routeTable() {
  const units = [];
  const walk = (dir, segs) => {
    if (fs.existsSync(path.join(dir, "page.tsx"))) {
      units.push(segs.length === 0 ? "/" : "/" + segs.join("/"));
    }
    for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
      if (d.isDirectory()) walk(path.join(dir, d.name), [...segs, d.name]);
    }
  };
  walk(path.join(WEBAPP, "app"), []);
  return units.sort();
}

// ---------- Exclusions (explicit, commented, by route class) ---------
// E-DEV: dev-gated rig routes (PD_DEV_ROUTES) — never member-facing.
const EXCLUDED_PREFIXES = ["/dev/"];
// E-404: the Desk's own 404 face — a route, deliberately unlisted.
// E-FLOW: redirect/flow landings a member reaches only from a link in
// hand (an email, a completed act) — the door that STARTS each flow
// is listed instead (forgot-password covers the reset flow, including
// /login and /signup, which its blurb names).
const EXCLUDED_EXACT = new Map([
  ["/__desk-404", "E-404 the Desk 404 face"],
  ["/account-deleted", "E-FLOW post-deletion landing"],
  ["/auth/confirm", "E-FLOW email-link confirmation landing"],
  ["/reset-password", "E-FLOW email-link reset landing (flow door listed: forgot-password)"],
  ["/teen-manage", "E-FLOW email-token manage landing — teen accounts; the link is the credential, no parent account (account opens at /signup; the notice emails carry the door)"],
]);

// R3b enumeration — the Hiring Road's stage rooms (slugs of record:
// lib/road-stages.ts ROAD_STAGES; generateStaticParams serves exactly
// these, and the [stage] page notFound()s anything else).
const ROAD_STAGE_SLUGS = [
  "application", "written-testing", "physical", "background-investigation",
  "oral-board", "conditional-offer", "long-middle",
];

// SD — single-desk patterns: the page notFound()s every desk but one,
// so the pattern's only served route is the concrete one listed.
//   /practice/[cert]/study-plan — app/practice/[cert]/study-plan/
//   page.tsx: fi1/cfi drafts are gated off (isStudyPlanDraftLive) and
//   every other cert hits `cert !== "fi2" → notFound()`; fi2 serves.
const SINGLE_DESK_PATTERNS = new Map([
  ["/practice/[cert]/study-plan", "/practice/fi2/study-plan"],
]);

// R6 — instance-id dynamic segments (a member's own object, a content
// item): no nameable door of their own; reached through the parent.
const INSTANCE_PARAMS = new Set(["id", "runId", "sheet", "lesson", "story", "slug", "section"]);

// ---------- Coverage machinery ---------------------------------------
const barePaths = entries.map((e) => e.path.split("#")[0]);
const barePathSet = new Set(barePaths);
const blurbPool = entries.map((e) => e.blurb);
const segsOf = (p) => p.split("/").filter(Boolean);
const isDyn = (s) => s.startsWith("[") && s.endsWith("]");
const isPlaceholder = (s) => s.startsWith("<") && s.endsWith(">");
const renderPattern = (unit) =>
  unit.replace(/\[([^\]]+)\]/g, "<$1>");
const staticPrefix = (unit) => {
  const out = [];
  for (const s of segsOf(unit)) {
    if (isDyn(s)) break;
    out.push(s);
  }
  return "/" + out.join("/");
};
const expansions = (unit) => {
  // Concrete instances for the enumerable dynamics (cert desks).
  let acc = [[]];
  for (const s of segsOf(unit)) {
    const next = [];
    for (const prefix of acc) {
      if (isDyn(s)) {
        for (const slug of CERT_SLUGS) next.push([...prefix, slug]);
      } else next.push([...prefix, s]);
    }
    acc = next;
    if (acc.length > 200) break;
  }
  return acc.map((segs) => "/" + segs.join("/"));
};
const blurbContainsAny = (texts, needles) =>
  needles.some((n) => n && texts.some((t) => t.includes(n)));

function prefixAligned(entryPath, unit) {
  // entry path segments are a prefix of the unit's, placeholders aligned.
  const es = segsOf(entryPath);
  const us = segsOf(unit);
  if (es.length === 0 || es.length >= us.length) return false;
  return es.every((s, i) => s === us[i] || (isPlaceholder(s) && isDyn(us[i])));
}

const units = routeTable();
const unitSet = new Set(units);
const disposition = new Map(); // unit -> "RULE detail" | "EXCLUDED class" | null
function cover(unit) {
  if (disposition.has(unit)) return disposition.get(unit);
  const finish = (v) => {
    disposition.set(unit, v);
    return v;
  };

  if (EXCLUDED_EXACT.has(unit)) return finish(`EXCLUDED ${EXCLUDED_EXACT.get(unit)}`);
  if (EXCLUDED_PREFIXES.some((p) => unit.startsWith(p))) {
    return finish("EXCLUDED E-DEV dev-gated route");
  }
  // R1 — an entry's path IS the route.
  if (barePathSet.has(unit)) return finish("R1 entry path");
  const us = segsOf(unit);
  // R2 — pattern alignment with a placeholder entry path.
  for (const p of barePaths) {
    const es = segsOf(p);
    if (es.length !== us.length) continue;
    if (es.every((s, i) => s === us[i] || (isPlaceholder(s) && isDyn(us[i])))) {
      return finish(`R2 pattern entry ${p}`);
    }
  }
  // R3 — the cert-desk pattern: every desk listed by its own entry.
  if (unit === "/cert/[slug]") {
    const missing = [...CERT_SLUGS].filter((s) => !barePathSet.has(`/cert/${s}`));
    if (missing.length === 0) return finish("R3 all 9 desks listed");
  }
  // R3b — enumerated instance family, each instance named in a blurb.
  if (unit === "/profession/success/hiring-road/[stage]") {
    const missing = ROAD_STAGE_SLUGS.filter(
      (s) => !blurbContainsAny(blurbPool, [`/profession/success/hiring-road/${s}`]),
    );
    if (missing.length === 0) return finish("R3b all 7 stage rooms named in a blurb");
  }
  // SD — single-desk pattern with its one served route listed.
  if (SINGLE_DESK_PATTERNS.has(unit)) {
    const concrete = SINGLE_DESK_PATTERNS.get(unit);
    if (barePathSet.has(concrete)) {
      return finish(`SD single-desk pattern; served route ${concrete} listed`);
    }
  }
  // R4 — the route stands literally in some entry's blurb.
  if (blurbContainsAny(blurbPool, [unit, renderPattern(unit)])) {
    return finish("R4 named in an entry blurb");
  }
  // R5 — a listed parent door names this sub-door in its blurb.
  // The static-prefix needle is admissible only when the unit's static
  // head has ≥2 segments: a one-segment head ("/practice") is a prefix
  // of every route in its family and would "name" them all vacuously.
  const firstDyn = us.findIndex(isDyn);
  const head = staticPrefix(unit);
  const headNeedle = firstDyn >= 2 || firstDyn === -1 ? head : null;
  const instanceNeedles = expansions(unit);
  for (const e of entries) {
    const ep = e.path.split("#")[0];
    if (!prefixAligned(ep, unit)) continue;
    if (blurbContainsAny([e.blurb], [renderPattern(unit), headNeedle, ...instanceNeedles])) {
      return finish(`R5 named in parent entry "${e.id}"`);
    }
  }
  // R6 — instance route: its parent route must itself be covered.
  const dynIdx = us.findIndex(isDyn);
  if (dynIdx >= 0 && INSTANCE_PARAMS.has(us[dynIdx].slice(1, -1))) {
    // Nearest covered ancestor: shorten the unit until a prefix is a
    // route unit or an entry path, and require that prefix covered.
    for (let len = us.length - 1; len >= 1; len--) {
      const parent = "/" + us.slice(0, len).join("/");
      if (barePathSet.has(parent)) return finish(`R6 instance of listed ${parent}`);
      if (unitSet.has(parent)) {
        const pd = cover(parent);
        if (pd && !pd.startsWith("EXCLUDED")) return finish(`R6 instance of covered ${parent} (${pd})`);
      }
    }
  }
  return finish(null);
}

const counts = {};
for (const unit of units) {
  const d = cover(unit);
  if (d === null) {
    problem(
      unit,
      "UNMAPPED route — served by the app tree, accounted for by no map entry, blurb, or exclusion; site-help can deny this door exists. List it, name it in its hub's blurb, or exclude it by class — in the same change that moved the surface",
    );
    if (VERBOSE) console.log(`  ✗ ${unit} — UNMAPPED`);
  } else {
    const key = d.split(" ")[0];
    counts[key] = (counts[key] ?? 0) + 1;
    if (VERBOSE) console.log(`  ✓ ${unit} — ${d}`);
  }
}

// ---------- Report ----------------------------------------------------
console.log(
  `Site map v${version ?? "?"} — ${entries.length} entries checked against the trees; ` +
    `${units.length} routes in the app table: ` +
    Object.entries(counts)
      .map(([k, v]) => `${k} ${v}`)
      .join(" · "),
);
if (failed > 0) {
  console.log(`\nSTALE — ${failed} problem(s):`);
  for (const p of problems) console.log(`  ✗ ${p}`);
  console.log("\nThe map is stale: fix the map (or the route) in the same change that moved the surface.");
  process.exit(1);
}
console.log("  ✓ every entry resolves, and every served route is accounted for — the map is true as of this run");
