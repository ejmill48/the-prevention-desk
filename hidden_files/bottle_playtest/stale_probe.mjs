/* Stale-button probe #2: true cross-zone stale references (detached DOM
   nodes whose click handlers remain wired) on the static surface. */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire("/home/hatch/workspace/tmp-build/rig/package.json");
const { JSDOM, VirtualConsole } = require("jsdom");
const GOAL = process.env.HOME + "/workspace/goals/side-business-red-tag-prep-exam-products";
const html = readFileSync(GOAL + "/files/site/lab.html", "utf8");
const dataSrc = readFileSync(GOAL + "/files/site/lab-data.js", "utf8");
const labSrc = readFileSync(GOAL + "/files/site/lab.js", "utf8");
function makeWorld() {
  const errors = [];
  const vc = new VirtualConsole(); vc.on("jsdomError", (e) => errors.push(e.message));
  const dom = new JSDOM(html, { url: "http://localhost/lab.html", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window; w.addEventListener("error", (e) => errors.push(e.message));
  let fakeNow = 0; const intervals = new Map(); let nid = 1;
  Object.defineProperty(w.performance, "now", { value: () => fakeNow, configurable: true });
  w.setInterval = (cb) => { const id = nid++; intervals.set(id, cb); return id; };
  w.clearInterval = (id) => intervals.delete(id);
  w.eval(dataSrc + "\n" + labSrc);
  const mount = () => w.document.getElementById("mount-bottle-bottle1");
  if (!mount().querySelector("button")) w.document.dispatchEvent(new w.Event("DOMContentLoaded"));
  const pump = (s) => { for (let i = 0; i < Math.round(s * 2); i++) { fakeNow += 500; [...intervals.values()].forEach((cb) => cb()); } };
  const find = (t) => [...mount().querySelectorAll("button")].find((b) => b.textContent.replace(/\s+/g, " ").includes(t));
  const psi = () => { const m = mount().querySelector(".bstatus").textContent.match(/(\d+) psi/); return m ? +m[1] : null; };
  const status = () => mount().querySelector(".bstatus").textContent;
  const saved = () => JSON.parse(w.localStorage.getItem("pd_lab_run_v1:bottle1") || "null");
  return { w, errors, pump, find, psi, status, saved, mount };
}

/* A: cross-zone teleport — capture door->entry at the door, travel to the
   upstairs hall legitimately, then fire the stale node. */
{
  const W = makeWorld();
  W.find("Start the run").click();
  const staleDoorEntry = W.find("Move to Entry hall");
  staleDoorEntry.click(); W.pump(11);              // legit: door->entry
  W.find("Move to Stairway").click(); W.pump(11);   // entry->stairs
  W.find("Move to Upstairs hall").click(); W.pump(31); // stairs->hall (heavy)
  console.log("A before stale: psi=" + W.psi() + " status=" + W.status());
  staleDoorEntry.click();                            // detached; source zone is DOOR, player is at HALL
  W.pump(11);
  console.log("A after stale:  psi=" + W.psi() + " status=" + W.status());
  console.log("A saved log:", JSON.stringify(W.saved() && W.saved().bottle.log));
  console.log("A errors:", W.errors.length);
}
/* B: mid-work stale replacement — start a 25s card, at 10s fire a stale
   move button captured at the same decision point. */
{
  const W = makeWorld();
  W.find("Start the run").click();
  W.find("Move to Entry hall").click(); W.pump(11);
  const staleStairs = W.find("Move to Stairway");
  W.find("Sweep the entry hall").click(); W.pump(10); // 10s of card spent
  console.log("B mid-card: psi=" + W.psi());
  staleStairs.click(); W.pump(11);
  console.log("B after stale move: psi=" + W.psi() + " status=" + W.status());
  console.log("B saved log:", JSON.stringify(W.saved() && W.saved().bottle.log));
  console.log("B errors:", W.errors.length);
}
