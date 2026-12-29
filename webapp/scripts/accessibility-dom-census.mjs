#!/usr/bin/env node
/* Accessibility DOM census — computed-style ground truth for the STATIC
 * faces (baked app files/app, static site files/site, deployed gate body).
 * Loads each HTML doc in jsdom with its own local CSS inlined and var()
 * pre-resolved from that stylesheet's :root tokens (jsdom cannot lay out;
 * no page scripts run — this is the static first-render DOM, which is also
 * the pre-hydration screen-reader foundation; JS-injected content is a
 * named limit). For every element bearing direct text: effective fg
 * (computed color) vs effective bg (nearest ancestor solid, or worst
 * gradient stop), WCAG ratio vs 4.5 (3.0 large). Also runs axe-core
 * (wcag2a/2aa/22aa, color-contrast disabled — computed separately here)
 * and, for key faces, writes a reading-order dump. */
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { createRequire } from "node:module";

const require = createRequire("/home/hatch/workspace/tmp-build/rig/");
const { JSDOM } = require("/home/hatch/workspace/tmp-build/rig/node_modules/jsdom");
const axeSource = readFileSync(new URL("../node_modules/axe-core/axe.min.js", import.meta.url), "utf8");

const ROOT = "/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products";
const OUT = join(ROOT, "hidden_files", "accessibility-2026-10-23");

function hexToRgb(h) { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map((c) => c + c).join(""); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
function lum(hex) { const [r, g, b] = hexToRgb(hex).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
function ratio(fg, bg) { const l1 = lum(fg), l2 = lum(bg); const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1]; return (hi + 0.05) / (lo + 0.05); }
function rgbToHex(s) { const m = s && s.match(/rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+))?\)/); if (!m) return null; if (m[4] !== undefined && parseFloat(m[4]) === 0) return "transparent"; return "#" + [m[1], m[2], m[3]].map((v) => (+v).toString(16).padStart(2, "0")).join(""); }

function resolveCssVars(css) {
  const noComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const vars = {};
  for (const m of noComments.matchAll(/:root\s*\{([^}]*)\}/g)) for (const d of m[1].split(";")) { const mm = d.match(/^\s*(--[\w-]+)\s*:\s*(.+)$/); if (mm) vars[mm[1]] = mm[2].trim(); }
  let out = css;
  for (let i = 0; i < 4; i++) out = out.replace(/var\((--[\w-]+)(?:,[^)]*)?\)/g, (m, n) => (vars[n] !== undefined ? vars[n] : m));
  return out;
}

async function processDoc(label, htmlPath, gateBody = null) {
  let html = gateBody ?? readFileSync(htmlPath, "utf8");
  const dir = htmlPath ? dirname(htmlPath) : null;
  // inline local stylesheets (var-resolved), drop external ones
  html = html.replace(/<link\b[^>]*href="([^"]+\.css)"[^>]*>/gi, (m, href) => {
    if (/^https?:/.test(href)) return "";
    const p = dir ? join(dir, href) : null;
    if (p && existsSync(p)) return `<style>${resolveCssVars(readFileSync(p, "utf8"))}</style>`;
    if (gateBody && href === "/gate.css") return ""; // gate css is inline already in the body doc
    return "";
  });
  html = html.replace(/<link\b[^>]*href="https:[^"]*"[^>]*>/gi, "");
  const dom = new JSDOM(html, { url: "https://thepreventiondesk.com/", pretendToBeVisual: false });
  const { window } = dom;
  const doc = window.document;
  const res = { label, textEls: 0, contrastFails: [], axeViolations: [], axeIncomplete: 0 };
  // contrast walk
  const all = doc.querySelectorAll("body *");
  const seen = new Set();
  for (const el of all) {
    const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
    if (!ownText) continue;
    if (el.closest('[aria-hidden="true"]')) continue;
    const cs = window.getComputedStyle(el);
    const fg = rgbToHex(cs.color);
    if (!fg || fg === "transparent") continue;
    // effective background: walk up
    let bg = null, bgDesc = "";
    let node = el;
    while (node && node !== doc.documentElement) {
      const ncs = node === el ? cs : window.getComputedStyle(node);
      const bgi = ncs.backgroundImage || "";
      const stops = bgi.includes("gradient") ? [...bgi.matchAll(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g)].map((m) => m[0]) : null;
      if (stops && stops.length) { bg = stops; bgDesc = "gradient"; break; }
      const bgc = rgbToHex(ncs.backgroundColor);
      if (bgc && bgc !== "transparent") { bg = bgc; bgDesc = node === el ? "self" : (node.tagName + "." + (node.className || "")); break; }
      node = node.parentElement;
    }
    if (!bg) bg = "#ffffff";
    const fsPx = parseFloat(cs.fontSize) || 16;
    const bold = /bold|[7-9]00/.test(String(cs.fontWeight));
    const large = fsPx >= 24 || (fsPx >= 18.66 && bold);
    const need = large ? 3 : 4.5;
    const stops = Array.isArray(bg) ? bg : [bg];
    let worst = Infinity, worstBg = null;
    for (const s of stops) { const r = ratio(fg, s); if (r < worst) { worst = r; worstBg = s; } }
    res.textEls++;
    if (worst < need) {
      const desc = el.tagName.toLowerCase() + (el.className ? "." + String(el.className).split(" ").join(".") : "") + " :: " + el.textContent.trim().slice(0, 34);
      const key = desc.split("::")[0] + "|" + fg + "|" + worstBg;
      if (!seen.has(key)) { seen.add(key); res.contrastFails.push({ el: desc, fg, bg: worstBg, bgKind: bgDesc, ratio: +worst.toFixed(3), need }); }
    }
  }
  // axe
  try {
    window.eval(axeSource);
    const axeRes = await window.axe.run(doc, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag22aa"] }, rules: { "color-contrast": { enabled: false } } });
    for (const v of axeRes.violations) res.axeViolations.push({ id: v.id, impact: v.impact, nodes: v.nodes.length, sample: v.nodes.slice(0, 3).map((n) => n.target.join(" ")) });
    res.axeIncomplete = axeRes.incomplete.length;
  } catch (e) { res.axeError = String(e).slice(0, 120); }
  return { res, dom };
}

const KEY_FACES = new Set(["files/app/index.html", "files/app/wellbeing.html", "files/app/kids-corner.html", "files/site/index.html", "files/site/app.html", "GATE"]);
function readingOrder(label, dom) {
  const doc = dom.window.document;
  const lines = [`READING ORDER — ${label}`, "(document order: landmarks · headings · interactive elements with accessible names)", ""];
  const name = (el) => (el.getAttribute("aria-label") || el.textContent || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 70);
  const walker = doc.createTreeWalker(doc.body, dom.window.NodeFilter.SHOW_ELEMENT);
  let n;
  while ((n = walker.nextNode())) {
    const tag = n.tagName.toLowerCase();
    const role = n.getAttribute("role");
    if (tag === "header" || role === "banner") lines.push("LANDMARK banner (header)");
    else if (tag === "nav" || role === "navigation") lines.push(`LANDMARK navigation — ${name(n) || "(unnamed nav)"}`);
    else if (tag === "main" || role === "main") lines.push("LANDMARK main");
    else if (tag === "footer" || role === "contentinfo") lines.push("LANDMARK contentinfo (footer)");
    else if (/^h[1-6]$/.test(tag)) lines.push(`${tag.toUpperCase()} — ${name(n)}`);
    else if ((tag === "a" && n.hasAttribute("href")) || tag === "button" || (tag === "input" && n.type !== "hidden")) {
      if (n.closest('[aria-hidden="true"]')) continue;
      lines.push(`  [${tag}] ${name(n) || "(NO ACCESSIBLE NAME)"}`);
    }
  }
  return lines.join("\n");
}

const SET = process.env.A11Y_SET || "all";
const docs = [];
if (SET === "all" || SET === "app") for (const f of readdirSync(join(ROOT, "files/app")).filter((f) => f.endsWith(".html"))) docs.push({ label: `files/app/${f}`, path: join(ROOT, "files/app", f) });
if (SET === "all" || SET === "site") for (const f of readdirSync(join(ROOT, "files/site")).filter((f) => f.endsWith(".html"))) docs.push({ label: `files/site/${f}`, path: join(ROOT, "files/site", f) });
const report = { generated: new Date().toISOString(), docs: [] };
let totEls = 0, totFails = 0;
for (const d of docs) {
  try {
    const { res, dom } = await processDoc(d.label, d.path);
    report.docs.push(res); totEls += res.textEls; totFails += res.contrastFails.length;
    const axeN = res.axeViolations.reduce((a, v) => a + v.nodes, 0);
    if (res.contrastFails.length || res.axeViolations.length) {
      console.log(`\n${d.label}: textEls=${res.textEls} contrastFails=${res.contrastFails.length} axeViolationNodes=${axeN}${res.axeError ? " AXE-ERR " + res.axeError : ""}`);
      for (const f of res.contrastFails.slice(0, 8)) console.log(`  CONTRAST ${f.el} ${f.fg} on ${f.bg} (${f.bgKind}) = ${f.ratio} (need ${f.need})`);
      for (const v of res.axeViolations) console.log(`  AXE ${v.id} [${v.impact}] nodes=${v.nodes} e.g. ${v.sample[0] || ""}`);
    }
    if (KEY_FACES.has(d.label)) writeFileSync(join(OUT, "reading-order", d.label.replace(/\//g, "_") + ".txt"), readingOrder(d.label, dom));
    dom.window.close();
  } catch (e) { console.log(`ERR ${d.label}: ${String(e).slice(0, 140)}`); }
}
if (SET === "all" || SET === "app") try {
  const gateHtml = readFileSync("/home/hatch/workspace/tmp-build/deploy-wave-20261022/stage5-gate-body.html", "utf8");
  const { res, dom } = await processDoc("GATE-FACE (deployed render)", null, gateHtml);
  report.docs.push(res); totEls += res.textEls; totFails += res.contrastFails.length;
  console.log(`\nGATE-FACE: textEls=${res.textEls} contrastFails=${res.contrastFails.length} axe=${res.axeViolations.map((v) => v.id + "×" + v.nodes).join(",") || "none"}${res.axeError ? " AXE-ERR " + res.axeError : ""}`);
  for (const f of res.contrastFails) console.log(`  CONTRAST ${f.el} ${f.fg} on ${f.bg} (${f.bgKind}) = ${f.ratio} (need ${f.need})`);
  for (const v of res.axeViolations) console.log(`  AXE ${v.id} [${v.impact}] nodes=${v.nodes} e.g. ${v.sample[0] || ""}`);
  writeFileSync(join(OUT, "reading-order", "GATE-FACE.txt"), readingOrder("GATE-FACE (deployed render, dpl_E94srWPJeQeTDxf2PsPECvhQx4Vi)", dom));
  dom.window.close();
} catch (e) { console.log("GATE ERR", String(e).slice(0, 140)); }
report.totals = { docs: report.docs.length, textEls: totEls, contrastFails: totFails };
writeFileSync(join(OUT, `dom-census-${SET}-2026-10-23.json`), JSON.stringify(report, null, 2));
console.log(`\nDOM CENSUS TOTAL: docs=${report.docs.length} textEls=${totEls} contrastFails(deduped per doc)=${totFails}`);
console.log(`JSON: hidden_files/accessibility-2026-10-23/dom-census-${SET}-2026-10-23.json`);
