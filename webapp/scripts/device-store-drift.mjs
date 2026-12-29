#!/usr/bin/env node
/**
 * Device-store drift harness (Strand C C-2 cure, Oct 23, 2026).
 *
 * lib/device-stores.ts carries the estate's privacy accounting: on a
 * shared station browser, sign-out must clear every device-local
 * store that holds a member's state. A store is accounted for iff
 * its key is (a) swept — DEVICE_STORE_EXACT / DEVICE_STORE_PREFIXES —
 * or (b) deliberately kept by name — DEVICE_STORE_KEPT. This harness
 * makes that accounting enforceable: it re-derives the device-store
 * keys from the codebase and FAILS (exit 1) on any key that is
 * neither swept nor named-kept.
 *
 * What it scans (app/, components/, lib/ — .ts/.tsx, the registry
 * file itself excluded):
 *   · localStorage/sessionStorage get/set/remove call literals
 *   · STORAGE_KEY constants and storageKey: fields (the two shapes
 *     the Oct 23 drift hid in — component constants, data modules)
 *   · *KEY variable assignments (any case: MARKS_KEY, LSKEY, …)
 *   · object-field values in store-key maps (users: "pd_users", the
 *     DevLocalStore key map in lib/store.ts; spotHazard:
 *     "kids-spot-hazard-v1", the KIDS_KEYS map in lib/kids-progress.ts)
 *   · dynamic key templates (`pd_lib_${cert}`) and concatenated
 *     heads ("pd_edition_" + cert) — classified as key FAMILIES and
 *     held against the registered prefixes. A template head counts
 *     as a family only when it ends in a separator (_ or -), the
 *     estate's key-family shape; a non-key template like the dev
 *     password salt `pd-dev::${…}` (lib/store.ts) is out of scope by
 *     that rule, not by exception.
 *
 * Namespaces: pd_ / tg_ / pd- are storage-exclusive by convention.
 * kids- is NOT — it is also the Kids Corner CSS class namespace
 * (100+ class literals), so kids- candidates are derived ONLY from
 * the storage shapes above (call / constant / key-map field), never
 * from bare templates or literals at large. The nine kids keys are
 * named-kept in the registry with their reasoning (checker residual,
 * Oct 23, 2026): a no-account surface's device-local completion
 * facts are accounted for, not swept.
 *
 * Registry extraction strips comments first (quote-aware): a
 * commented-out registry entry must NOT read as registered — the
 * --selftest's third mutation probes exactly that shape.
 *
 * Usage: node scripts/device-store-drift.mjs [--selftest]
 * --selftest proves the teeth: it re-runs the classification against
 * registries with one swept key and one kept key removed, and
 * requires both removals to be flagged as drift.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const REGISTRY_PATH = join(ROOT, "lib", "device-stores.ts");
const SCAN_DIRS = ["app", "components", "lib"];
const KEY_SHAPE = /^(pd_|tg_|pd-|kids-)/;

/** Remove // comments without touching quoted strings (a registry
 *  entry's string could in principle contain slashes; the stripper
 *  tracks quote state per line so only real comments go). */
function stripLineComments(text) {
  return text
    .split("\n")
    .map((line) => {
      let inStr = false;
      let quote = "";
      for (let i = 0; i < line.length - 1; i++) {
        const ch = line[i];
        if (inStr) {
          if (ch === quote && line[i - 1] !== "\\") inStr = false;
        } else if (ch === '"' || ch === "'" || ch === "`") {
          inStr = true;
          quote = ch;
        } else if (ch === "/" && line[i + 1] === "/") {
          return line.slice(0, i);
        }
      }
      return line;
    })
    .join("\n");
}

function extractArray(source, name) {
  const m = source.match(
    new RegExp(`export const ${name}[^=]*=\\s*\\[([\\s\\S]*?)\\];`),
  );
  if (!m) throw new Error(`registry array ${name} not found — registry shape changed; update this harness`);
  const body = stripLineComments(m[1]);
  return [...body.matchAll(/"([^"]+)"/g)].map((x) => x[1]);
}

function loadRegistry() {
  const src = readFileSync(REGISTRY_PATH, "utf8");
  return {
    exact: new Set(extractArray(src, "DEVICE_STORE_EXACT")),
    prefixes: extractArray(src, "DEVICE_STORE_PREFIXES"),
    kept: new Set(extractArray(src, "DEVICE_STORE_KEPT")),
  };
}

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (entry === "node_modules" || entry === ".next") continue;
      yield* walk(p);
    } else if (/\.tsx?$/.test(entry)) {
      yield p;
    }
  }
}

const PATTERNS = [
  // storage call literals: localStorage.getItem("pd_…") / (`pd_…${…}`)
  { re: /(?:localStorage|sessionStorage)\.(?:getItem|setItem|removeItem)\(\s*["'`]([^"'`]+)["'`]/g, kind: "call" },
  // STORAGE_KEY = "…" / storageKey: "…"
  { re: /(?:STORAGE_KEY|storageKey)\s*[:=]\s*["'`]([^"'`]+)["'`]/g, kind: "const" },
  // const SOME_KEY = "pd_…" (identifier contains KEY/Key/key, any case mix)
  { re: /(?:const|let|var)\s+\w*[Kk][Ee][Yy]\w*\s*=\s*["']([^"']+)["']/g, kind: "const" },
  // object-field store keys: users: "pd_users" (store key maps)
  { re: /\b\w+:\s*["']([^"']+)["']/g, kind: "field" },
  // dynamic template heads: `pd_lib_${…}` anywhere (separator-headed only —
  // enforced in the capture filter below)
  { re: /["'`]([^"'`]*?)\$\{/g, kind: "template" },
  // concatenated heads: "pd_edition_" + …
  { re: /["']([^"']+)["']\s*\+/g, kind: "concat" },
];

function deriveKeys() {
  /** Map<key, {file, line, kind}> — first sighting kept as evidence. */
  const found = new Map();
  for (const dirName of SCAN_DIRS) {
    const dir = join(ROOT, dirName);
    for (const file of walk(dir)) {
      if (file === REGISTRY_PATH) continue;
      const lines = readFileSync(file, "utf8").split("\n");
      lines.forEach((lineText, idx) => {
        const trimmed = lineText.trimStart();
        if (trimmed.startsWith("*") || trimmed.startsWith("//")) return; // prose, not code
        for (const { re, kind } of PATTERNS) {
          re.lastIndex = 0;
          let m;
          while ((m = re.exec(lineText)) !== null) {
            const raw = m[1];
            if (!KEY_SHAPE.test(raw)) continue;
            // kids- is shared with the CSS class namespace: only a
            // storage shape (call / constant / key-map field) makes
            // a kids- candidate a device-store key.
            if (raw.startsWith("kids-") && kind !== "call" && kind !== "const" && kind !== "field") continue;
            // And a kids- FIELD candidate needs the namespace's
            // storage-key convention — a version suffix (all nine
            // KIDS_KEYS values are -v1). Content data also uses
            // kids- slugs in fields (the tutor site-map's
            // id: "kids-corner" page entry); an unversioned field
            // value is a slug, not a store key. A direct storage
            // CALL or a *KEY constant needs no suffix — those shapes
            // are unambiguous, so a future unversioned kids key
            // written either of those ways still flags as drift.
            if (raw.startsWith("kids-") && kind === "field" && !/-v\d+$/.test(raw.split("${")[0])) continue;
            // A template/concat capture is a family head (may be a
            // partial key); a call/const capture with ${ is too.
            const isFamily = kind === "template" || kind === "concat" || raw.includes("${");
            const key = raw.split("${")[0];
            if (key.length < 4) continue;
            // Key families in this estate are separator-headed
            // (pd_lib_, pd_edition_): a bare template whose head
            // ends otherwise (the `pd-dev::` password salt) is not
            // a storage key and is out of scope by shape.
            if (kind === "template" && !/[_-]$/.test(key)) continue;
            if (!found.has(key)) {
              found.set(key, {
                file: relative(ROOT, file),
                line: idx + 1,
                kind,
                family: isFamily,
              });
            }
          }
        }
      });
    }
  }
  return found;
}

function classify(found, registry) {
  const drift = [];
  for (const [key, ev] of found) {
    if (ev.family) {
      // A family head is accounted for iff a registered prefix covers
      // it (the head extends a prefix) or it extends one.
      const covered = registry.prefixes.some(
        (p) => key.startsWith(p) || p.startsWith(key),
      );
      if (!covered && !registry.exact.has(key) && !registry.kept.has(key)) {
        drift.push({ key, ...ev, reason: "unregistered key family" });
      }
    } else {
      if (registry.exact.has(key) || registry.kept.has(key)) continue;
      if (registry.prefixes.some((p) => key.startsWith(p))) continue;
      drift.push({ key, ...ev, reason: "key neither swept nor named-kept" });
    }
  }
  return drift;
}

const selftest = process.argv.includes("--selftest");
const registry = loadRegistry();
const found = deriveKeys();
const drift = classify(found, registry);

console.log(
  `device-store drift: ${found.size} keys derived from the codebase · ` +
    `${registry.exact.size} exact swept · ${registry.prefixes.length} prefix families swept · ` +
    `${registry.kept.size} named-kept`,
);
if (drift.length) {
  console.log("DRIFT — unaccounted device-store keys:");
  for (const d of drift) {
    console.log(`  ✗ ${d.key} (${d.reason}) — ${d.file}:${d.line} [${d.kind}]`);
  }
} else {
  console.log("✓ every derived key is swept or named-kept");
}

if (selftest) {
  let teeth = true;
  const mutA = { ...registry, exact: new Set([...registry.exact].filter((k) => k !== "pd_sleep_routine_v1")) };
  if (!classify(found, mutA).some((d) => d.key === "pd_sleep_routine_v1")) {
    console.log("SELFTEST FAIL: removing pd_sleep_routine_v1 from the sweep was NOT flagged");
    teeth = false;
  }
  const mutB = { ...registry, kept: new Set([...registry.kept].filter((k) => k !== "pd_users")) };
  if (!classify(found, mutB).some((d) => d.key === "pd_users")) {
    console.log("SELFTEST FAIL: removing pd_users from the kept list was NOT flagged");
    teeth = false;
  }
  // Mutation C (checker residual, Oct 23, 2026): a COMMENTED-OUT
  // registry entry must not read as registered. Probe at the source
  // level: comment the entry out of the registry text and require
  // the extractor to stop seeing it.
  const regSrc = readFileSync(REGISTRY_PATH, "utf8");
  const commented = regSrc.replace('"pd_sleep_routine_v1",', '// "pd_sleep_routine_v1",');
  if (commented === regSrc) {
    console.log("SELFTEST FAIL: could not construct the commented-entry probe (entry text not found)");
    teeth = false;
  } else if (extractArray(commented, "DEVICE_STORE_EXACT").includes("pd_sleep_routine_v1")) {
    console.log("SELFTEST FAIL: a commented-out registry entry still reads as registered");
    teeth = false;
  }
  console.log(teeth ? "✓ SELFTEST: all three registry mutations flagged — the harness has teeth" : "✗ SELFTEST FAILED");
  process.exit(teeth && drift.length === 0 ? 0 : 1);
}

process.exit(drift.length === 0 ? 0 : 1);
