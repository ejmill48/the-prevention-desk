/* FG-1 Bottle — INDEPENDENT app-surface play-test.
   demo.html in jsdom; LABM extracted from files/app/data.js exactly as
   files/app/tests/run-tests.mjs does (vm sandbox, lexical pull), then
   exposed as the member slice ONLY (LABP undefined = PLUS not unlocked,
   mirroring the vault member envelope). files/app/lab.js drives the UI. */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import { webcrypto } from "node:crypto";
const require = createRequire("/home/hatch/workspace/tmp-build/rig/package.json");
const { JSDOM, VirtualConsole } = require("jsdom");
const GOAL = process.env.HOME + "/workspace/goals/side-business-red-tag-prep-exam-products";

/* --- extract LABM/LABP the app-test way --- */
const dataSrc = readFileSync(GOAL + "/files/app/data.js", "utf8");
const sandbox = { console, navigator: {}, addEventListener: () => {}, document: { querySelectorAll: () => [], getElementById: () => null }, localStorage: { getItem: () => null, setItem: () => {} }, crypto: webcrypto, TextEncoder, TextDecoder, atob, btoa, __PD_NO_VAULT_BOOT__: true };
sandbox.window = sandbox; sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(dataSrc, sandbox, { filename: "data.js" });
const { LABM, LABP } = vm.runInContext("({ LABM, LABP })", sandbox);
console.log("LABM bottles:", (LABM.bottles || []).map((b) => b.id).join(","));
console.log("LABP bottles:", (LABP.bottles || []).map((b) => b.id).join(","));

let PASS = 0, FAIL = 0; const fails = [];
function ok(c, m) { if (c) { PASS++; console.log("PASS  " + m); } else { FAIL++; fails.push(m); console.log("FAIL  " + m); } }
function near(a, b, tol, m) { ok(Math.abs(a - b) <= tol, `${m} (got ${a}, want ~${b} ±${tol})`); }

const html = readFileSync(GOAL + "/files/app/demo.html", "utf8");
const labSrc = readFileSync(GOAL + "/files/app/lab.js", "utf8");
const errors = [];
const vc = new VirtualConsole(); vc.on("jsdomError", (e) => errors.push("jsdomError: " + (e.detail && e.detail.message || e.message)));
const dom = new JSDOM(html, { url: "http://localhost/demo.html", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window;
w.addEventListener("error", (e) => errors.push("window error: " + e.message));
let fakeNow = 0; const intervals = new Map(); let nid = 1;
Object.defineProperty(w.performance, "now", { value: () => fakeNow, configurable: true });
w.setInterval = (cb) => { const id = nid++; intervals.set(id, cb); return id; };
w.clearInterval = (id) => intervals.delete(id);
// member slice only — LABP intentionally NOT defined (PLUS locked)
w.LABM = JSON.parse(JSON.stringify(LABM));
try { w.eval(labSrc + "\n;window.__PDCore = window.PDLabCore;"); } catch (e) { errors.push("eval app lab.js: " + e.message); }
const mount1 = () => w.document.getElementById("mount-bottle-bottle1");
if (mount1() && !mount1().querySelector("button")) w.document.dispatchEvent(new w.Event("DOMContentLoaded"));
const pump = (s) => { for (let i = 0; i < Math.round(s * 2); i++) { fakeNow += 500; [...intervals.values()].forEach((cb) => { try { cb(); } catch (e) { errors.push("interval: " + e.message); } }); } };
const find = (t) => [...mount1().querySelectorAll("button")].find((b) => b.textContent.replace(/\s+/g, " ").includes(t));
const click = (t) => { const b = find(t); if (!b) { ok(false, "button not found: " + t); return; } b.click(); };

/* bottle1 playable under member tier */
ok(!!find("Start the run"), "APP bottle1 mounted with Start button under member slice");
const SEQ = [["Move to Entry hall", 11], ["Sweep the entry hall", 26], ["Move to Stairway", 11], ["Move to Upstairs hall", 31], ["Move to Front bedroom", 11], ["Search the front bedroom", 61], ["Move to Upstairs hall", 11], ["Move to Back bedroom", 16], ["Search the back bedroom", 76]];
click("Start the run");
for (const [t, s] of SEQ) { click(t); pump(s); }
ok(!!find("Drag the victim out"), "APP exit is the victim drag after the find");
click("Drag the victim out"); pump(120);
const panel = [...mount1().querySelectorAll(".labpanel")].map((e) => e.textContent.replace(/\s+/g, " ")).join(" ");
ok(/Out, job done, reserve untouched\./.test(panel), "APP readout verdict renders");
const rec = JSON.parse(w.localStorage.getItem("pd_lab_rec_v1") || "{}");
near(rec.bottle1 && rec.bottle1.bestMargin, 3354, 0, "APP record bestMargin == 3354 (parity with static)");
ok(rec.bottle1 && rec.bottle1.runs === 1, "APP record runs == 1");

/* bottle2 / bottle3: mounts exist, stay locked under member tier */
for (const id of ["bottle2", "bottle3"]) {
  const m = w.document.getElementById("mount-bottle-" + id);
  ok(!!m, `APP mount-bottle-${id} exists in demo.html`);
  ok(m && !m.querySelector("button"), `APP ${id} has NO playable buttons under member tier`);
  ok(m && /Unlock with your account/.test(m.textContent), `APP ${id} mount carries the locked note (bootAll fill)`);
  const wrap = m && m.closest("[data-lock]");
  ok(!!wrap && wrap.getAttribute("data-lock") === "plus", `APP ${id} wrapper is data-lock=plus`);
  const locknote = wrap && wrap.parentElement.querySelector(".locknote");
  ok(!!locknote && /PLUS content/.test(locknote.textContent), `APP ${id} locknote present and says PLUS content`);
  ok(m && !/Start the run/.test(m.textContent) && !/Search a room again/.test(m.textContent), `APP ${id} leaks no scenario controls/labels in mount`);
}
ok(errors.length === 0, `APP zero console/window errors (got ${errors.length}: ${errors.join("; ")})`);
console.log(`\n==== APP SUMMARY: ${PASS} pass, ${FAIL} fail ====`);
if (fails.length) fails.forEach((f) => console.log(" - " + f));
