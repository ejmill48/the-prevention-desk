#!/usr/bin/env node
/* Accessibility computed census — WCAG 2.2 AA, source-computed (no rendering).
 * Method: parse each stylesheet (comments stripped), collect :root tokens
 * with file-order cascade, extract rules, resolve var() one level, compute
 * WCAG relative-luminance contrast for (a) in-rule color/background pairs,
 * (b) text-color rules against the stylesheet's plausible grounds,
 * (c) white/body text over gradient stops. Structural census over static
 * HTML faces (baked app + static site + the deployed gate body) and a
 * source census over the webapp TSX. Output: JSON + a summary table.
 * Limits: no layout — target sizes are computed only where CSS declares
 * explicit heights/padding on interactive selectors; heading/aria results
 * on TSX are per-file source counts, not rendered DOM. */
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "hidden_files", "accessibility-2026-10-23");
const args = process.argv.slice(2);
const cssOnly = args.includes("--css-only");

/* ---------- color math ---------- */
function hexToRgb(h) {
  h = h.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function lum(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function ratio(fg, bg) {
  const l1 = lum(fg), l2 = lum(bg);
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}
const HEX = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;

/* ---------- CSS parsing ---------- */
function parseCss(text) {
  const noComments = text.replace(/\/\*[\s\S]*?\*\//g, "");
  const vars = {};           // --token -> value (file-order cascade)
  const rules = [];          // {selector, decls:{}, media}
  // token pass over ALL :root{...} blocks in order
  for (const m of noComments.matchAll(/:root\s*\{([^}]*)\}/g)) {
    for (const d of m[1].split(";")) {
      const mm = d.match(/^\s*(--[\w-]+)\s*:\s*(.+)$/);
      if (mm) vars[mm[1]] = mm[2].trim().replace(/\s*!important\s*$/, "");
    }
  }
  // rule pass: walk blocks, tracking @media context one level
  let i = 0; const n = noComments.length;
  function readBlock(s, media) {
    let j = 0;
    while (j < s.length) {
      const open = s.indexOf("{", j);
      if (open < 0) break;
      const sel = s.slice(j, open).trim();
      let depth = 1, k = open + 1;
      while (k < s.length && depth > 0) { if (s[k] === "{") depth++; else if (s[k] === "}") depth--; k++; }
      const inner = s.slice(open + 1, k - 1);
      if (sel.startsWith("@media")) readBlock(inner, sel);
      else if (sel.startsWith("@")) { /* keyframes etc. skipped */ }
      else if (sel) {
        const decls = {};
        for (const d of inner.split(";")) {
          const mm = d.match(/^\s*([\w-]+)\s*:\s*(.+)$/);
          if (mm) decls[mm[1]] = mm[2].trim().replace(/\s*!important\s*$/, "");
        }
        for (const one of sel.split(",")) rules.push({ selector: one.trim(), decls, media });
      }
      j = k;
    }
  }
  readBlock(noComments, null);
  return { vars, rules };
}
function resolveVal(v, vars, depth = 0) {
  if (!v || depth > 4) return v;
  return v.replace(/var\((--[\w-]+)(?:,[^)]*)?\)/g, (m, name) =>
    vars[name] !== undefined ? resolveVal(vars[name], vars, depth + 1) : m);
}
function gradientStops(v) {
  if (!v || !v.includes("gradient")) return null;
  const stops = [...v.matchAll(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g)].map((m) => m[0]);
  return stops.length ? stops : null;
}
function fontInfo(rule) {
  const fs = rule.decls["font-size"] || "";
  const fw = rule.decls["font-weight"] || "";
  let px = null;
  const m = fs.match(/^([\d.]+)(px|rem|em)$/);
  if (m) px = parseFloat(m[1]) * (m[2] === "px" ? 1 : 16);
  const bold = /bold|[7-9]00/.test(fw);
  const large = px !== null && (px >= 24 || (px >= 18.66 && bold));
  return { px, bold, large };
}

/* ---------- contrast census per stylesheet ---------- */
function censusCss(path) {
  const text = readFileSync(path, "utf8");
  const { vars, rules } = parseCss(text);
  // per-selector merge, file-order cascade for identical selector strings
  const merged = new Map();
  for (const r of rules) {
    if (r.media && /print|prefers-reduced-motion/.test(r.media)) continue;
    if (!merged.has(r.selector)) merged.set(r.selector, { selector: r.selector, decls: {} });
    Object.assign(merged.get(r.selector).decls, r.decls);
  }
  const R = [...merged.values()];
  const bgOf = (rule) => {
    const d = rule.decls;
    const bg = d.background ? resolveVal(d.background, vars) : (d["background-color"] ? resolveVal(d["background-color"], vars) : null);
    return bg;
  };
  const bodyRule = R.find((r) => r.selector === "body");
  const bodyBg = bodyRule ? bgOf(bodyRule) : null;
  const bodyColor = bodyRule ? resolveVal(bodyRule.decls.color || "", vars) : null;
  // ancestor-prefix ground resolution: ".hero .lede" -> ground of ".hero" if it declares one
  function groundFor(selector) {
    const parts = selector.split(/\s+/);
    for (let k = parts.length - 1; k >= 1; k--) {
      const prefix = parts.slice(0, k).join(" ");
      const cand = R.find((r) => r.selector === prefix);
      if (cand) { const b = bgOf(cand); if (b && HEX.test(b)) return { ground: prefix, hex: b }; }
    }
    return bodyBg && HEX.test(bodyBg) ? { ground: "body", hex: bodyBg } : null;
  }
  const pairs = [], fails = [];
  const seen = new Set();
  function record(kind, selector, fg, bg, bgName, rule) {
    if (!HEX.test(fg) || !HEX.test(bg)) return;
    const r = ratio(fg, bg);
    const { large } = fontInfo(rule || {});
    const need = large ? 3 : 4.5;
    const key = `${selector}|${fg}|${bg}`;
    if (seen.has(key)) return;
    seen.add(key);
    const entry = { kind, selector, fg, bg, bgName, ratio: +r.toFixed(3), need, pass: r >= need };
    pairs.push(entry);
    if (!entry.pass) fails.push(entry);
  }
  for (const rule of R) {
    const d = rule.decls;
    const color = d.color ? resolveVal(d.color, vars) : null;
    const bg = bgOf(rule);
    const bgStops = bg ? gradientStops(bg) : null;
    const clipText = (d["background-clip"] || d["-webkit-background-clip"] || "").includes("text");
    if (clipText && bgStops) {
      const g = groundFor(rule.selector);
      if (g) for (const s of bgStops) record("gradient-text-stop", rule.selector, s, g.hex, g.ground, rule);
      continue;
    }
    if (color && HEX.test(color) && bg && HEX.test(bg)) record("in-rule", rule.selector, color, bg, rule.selector, rule);
    else if (color && HEX.test(color) && bgStops) for (const s of bgStops) record("in-rule-gradient-stop", rule.selector, color, s, rule.selector, rule);
    else if (color && HEX.test(color)) {
      const g = groundFor(rule.selector);
      if (g) record("text-on-resolved-ground", rule.selector, color, g.hex, g.ground, rule);
    }
    if (bgStops && !color) {
      for (const s of bgStops) {
        record("gradient-vs-#fff-text", rule.selector, "#ffffff", s, rule.selector, rule);
        if (bodyColor && HEX.test(bodyColor)) record("gradient-vs-body-text", rule.selector, bodyColor, s, rule.selector, rule);
      }
    }
  }
  /* focus indicators: last :focus-visible outline color wins (file order) */
  const focusRules = rules.filter((r) => r.selector.includes(":focus"));
  let focusOutline = null;
  for (const r of rules) {
    if (r.selector === ":focus-visible" || r.selector === "*:focus-visible") {
      const oc = r.decls["outline-color"] || (r.decls.outline || "").match(/#[0-9a-fA-F]{6}|var\(--[\w-]+\)/)?.[0];
      if (oc) focusOutline = resolveVal(oc, vars);
    }
  }
  const focusContrast = [];
  if (focusOutline && HEX.test(focusOutline)) {
    const grounds = {};
    for (const g of ["--paper", "--surface", "--plate", "--ink"]) if (vars[g] && HEX.test(vars[g])) grounds[g] = vars[g];
    grounds["#ffffff"] = "#ffffff"; grounds["#fdf3e0"] = "#fdf3e0";
    for (const [gname, ghex] of Object.entries(grounds)) {
      const r = ratio(focusOutline, ghex);
      focusContrast.push({ ground: gname, hex: ghex, ratio: +r.toFixed(3), pass: r >= 3 });
    }
  }
  const rmBlocks = (text.match(/@media\s*\(prefers-reduced-motion:\s*reduce\)/g) || []).length;
  const outlineNone = (text.match(/outline\s*:\s*(none|0)\b/g) || []).length;
  const smallTargets = [];
  for (const rule of R) {
    if (!/(button|\.btn|\.tab|input|select|\.chip|\.optbtn|\.pick|-btn\b)/.test(rule.selector)) continue;
    const h = rule.decls["min-height"] || rule.decls.height || "";
    const m = h.match(/^([\d.]+)px$/);
    if (m && parseFloat(m[1]) < 24) smallTargets.push({ selector: rule.selector, height: h });
  }
  return { path, tokens: Object.keys(vars).length, pairs: pairs.length, pairList: pairs, fails, focusRules: focusRules.length, focusOutline, focusContrast, rmBlocks, outlineNone, smallTargets };
}

/* ---------- structural census over static HTML ---------- */
function censusHtml(path, html) {
  const out = { path, lang: /<html[^>]*\blang=/.test(html), title: /<title>[^<]+<\/title>/.test(html),
    h1: 0, headingSkips: [], imgNoAlt: 0, imgEmptyAlt: 0, unnamedInteractive: [], unlabeledFields: [],
    dupIds: [], skipLink: /skip/i.test(html) && /href="#/.test(html) };
  const heads = [...html.matchAll(/<h([1-6])\b/gi)].map((m) => +m[1]);
  out.h1 = heads.filter((h) => h === 1).length;
  out.headings = heads.length;
  for (let i = 1; i < heads.length; i++) if (heads[i] > heads[i - 1] + 1) out.headingSkips.push(`h${heads[i - 1]}->h${heads[i]} @#${i}`);
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\balt=/.test(m[0])) out.imgNoAlt++;
    else if (/\balt=""/.test(m[0])) out.imgEmptyAlt++;
  }
  const strip = (s) => s.replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/gi, " ").trim();
  for (const m of html.matchAll(/<(a|button)\b([^>]*)>([\s\S]*?)<\/\1>/gi)) {
    const [, tag, attrs, inner] = m;
    if (/\baria-label\s*=/.test(attrs) || /\btitle\s*=/.test(attrs)) continue;
    if (strip(inner).length === 0) out.unnamedInteractive.push(`<${tag}> ${attrs.slice(0, 60)}`);
  }
  html = html.replace(/<\w+\b[^>]*aria-hidden="true"[^>]*>\s*<input\b[^>]*>\s*<\/\w+>/gi, "");
  // A11Y instrument fix 2026-10-23: fields wrapped in a <label> are implicitly labeled
  // (valid association) — remove field tags inside label spans before the unlabeled scan.
  html = html.replace(/<label\b[^>]*>[\s\S]*?<\/label>/gi, (m) => m.replace(/<(input|select|textarea)\b[^>]*>/gi, ""));
  const labelFors = new Set([...html.matchAll(/<label\b[^>]*\bfor="([^"]+)"/gi)].map((m) => m[1]));
  for (const m of html.matchAll(/<(input|select|textarea)\b[^>]*>/gi)) {
    const tag = m[0];
    if (/\btype="hidden"/.test(tag)) continue;
    if (/\baria-label\s*=/.test(tag) || /\baria-labelledby\s*=/.test(tag)) continue;
    const id = tag.match(/\bid="([^"]+)"/)?.[1];
    if (id && labelFors.has(id)) continue;
    out.unlabeledFields.push(tag.slice(0, 90));
  }
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  const seenIds = new Set();
  for (const id of ids) { if (seenIds.has(id)) out.dupIds.push(id); seenIds.add(id); }
  return out;
}

/* ---------- TSX source census ---------- */
function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { if (name !== "node_modules" && !name.startsWith(".")) walk(p, acc); }
    else if (/\.(tsx|ts)$/.test(name)) acc.push(p);
  }
  return acc;
}
function censusTsx() {
  const files = [...walk(join(ROOT, "webapp", "app")), ...walk(join(ROOT, "webapp", "components"))];
  const agg = { files: files.length, imgNoAlt: [], imageNoAlt: [], pagesNoH1: [], inputsNoLabel: 0, buttons: 0, buttonsAria: 0 };
  for (const f of files) {
    const src = readFileSync(f, "utf8");
    for (const m of src.matchAll(/<img\b[^>]*>/g)) if (!/\balt=/.test(m[0])) agg.imgNoAlt.push(f.replace(ROOT + "/", ""));
    for (const m of src.matchAll(/<Image\b[^>]*>/g)) if (!/\balt=/.test(m[0])) agg.imageNoAlt.push(f.replace(ROOT + "/", ""));
    agg.buttons += (src.match(/<button\b/g) || []).length;
    agg.buttonsAria += (src.match(/<button\b[^>]*aria-label/g) || []).length;
    agg.inputsNoLabel += (src.match(/<input\b(?![^>]*(aria-label|id=))/g) || []).length;
    if (/page\.tsx$/.test(f) && !/<h1\b/.test(src)) agg.pagesNoH1.push(f.replace(ROOT + "/", ""));
  }
  return agg;
}

/* ---------- main ---------- */
const report = { generated: new Date().toISOString(), css: [], html: [], tsx: null };
const cssFiles = [
  "webapp/app/globals.css",
  "files/app/styles.css",
  "files/app/living-station.css",
  "files/site/styles.css",
];
for (const rel of cssFiles) {
  try { report.css.push(censusCss(join(ROOT, rel))); }
  catch (e) { report.css.push({ path: rel, error: String(e) }); }
}
if (!cssOnly) {
  const htmlSets = [
    ...readdirSync(join(ROOT, "files/app")).filter((f) => f.endsWith(".html")).map((f) => join(ROOT, "files/app", f)),
    ...readdirSync(join(ROOT, "files/site")).filter((f) => f.endsWith(".html")).map((f) => join(ROOT, "files/site", f)),
  ];
  for (const p of htmlSets) report.html.push(censusHtml(p.replace(ROOT + "/", ""), readFileSync(p, "utf8")));
  const gateBody = "/home/hatch/workspace/tmp-build/deploy-wave-20261022/stage5-gate-body.html";
  try { report.html.push(censusHtml("GATE-FACE (deployed render, stage5 body)", readFileSync(gateBody, "utf8"))); } catch { /* gate body absent */ }
  report.tsx = censusTsx();
}
writeFileSync(join(OUT, "census-2026-10-23.json"), JSON.stringify(report, null, 2));
/* summary */
for (const c of report.css) {
  if (c.error) { console.log(`CSS ${c.path}: ERROR ${c.error}`); continue; }
  console.log(`CSS ${c.path}: tokens=${c.tokens} pairs=${c.pairs} fails=${c.fails.length} focusRules=${c.focusRules} focusOutline=${c.focusOutline} rmBlocks=${c.rmBlocks} outlineNone=${c.outlineNone} smallTargets=${c.smallTargets.length}`);
  for (const f of c.fails) console.log(`  FAIL ${f.kind} ${f.selector} ${f.fg} on ${f.bg} = ${f.ratio}:1 (need ${f.need})`);
  for (const s of c.smallTargets) console.log(`  SMALLTARGET ${s.selector} height ${s.height}`);
  for (const fc of c.focusContrast || []) if (!fc.pass) console.log(`  FOCUS-CONTRAST FAIL on ${fc.ground}: ${fc.ratio}:1 (need 3)`);
}
for (const h of report.html) {
  const issues = [];
  if (!h.lang) issues.push("no-lang");
  if (!h.title) issues.push("no-title");
  if (h.h1 !== 1) issues.push(`h1=${h.h1}`);
  if (h.headingSkips.length) issues.push(`skips:${h.headingSkips.length}`);
  if (h.imgNoAlt) issues.push(`imgNoAlt=${h.imgNoAlt}`);
  if (h.unnamedInteractive.length) issues.push(`unnamed=${h.unnamedInteractive.length}`);
  if (h.unlabeledFields.length) issues.push(`unlabeled=${h.unlabeledFields.length}`);
  if (h.dupIds.length) issues.push(`dupIds=${h.dupIds.length}`);
  if (issues.length) console.log(`HTML ${h.path}: ${issues.join(" · ")}`);
}
if (report.tsx) {
  const t = report.tsx;
  console.log(`TSX files=${t.files} imgNoAlt=${t.imgNoAlt.length} imageNoAlt=${t.imageNoAlt.length} pagesNoH1=${t.pagesNoH1.length} inputsNoLabelHeuristic=${t.inputsNoLabel} buttons=${t.buttons} buttonsWithAriaLabel=${t.buttonsAria}`);
  for (const p of t.pagesNoH1) console.log(`  PAGE-NO-H1 ${p}`);
  for (const p of t.imgNoAlt) console.log(`  IMG-NO-ALT ${p}`);
  for (const p of t.imageNoAlt) console.log(`  IMAGE-NO-ALT ${p}`);
}
console.log(`\nFull JSON: hidden_files/accessibility-2026-10-23/census-2026-10-23.json`);
