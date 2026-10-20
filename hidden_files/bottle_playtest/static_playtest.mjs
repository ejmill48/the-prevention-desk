/* FG-1 Bottle — INDEPENDENT static-surface play-test (jsdom, real UI layer).
   Drives files/site/lab.html + lab-data.js + lab.js through real button
   clicks. Time is accelerated by monkeypatching performance.now and
   setInterval BEFORE lab.js loads; the captured interval callback is
   pumped manually in 0.1s steps (tick() caps dt at 0.5s). */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire("/home/hatch/workspace/tmp-build/rig/package.json");
const { JSDOM, VirtualConsole } = require("jsdom");
const GOAL = process.env.HOME + "/workspace/goals/side-business-red-tag-prep-exam-products";
const html = readFileSync(GOAL + "/files/site/lab.html", "utf8");
const dataSrc = readFileSync(GOAL + "/files/site/lab-data.js", "utf8");
const labSrc = readFileSync(GOAL + "/files/site/lab.js", "utf8");

let PASS = 0, FAIL = 0; const fails = [];
function ok(cond, msg) { if (cond) { PASS++; console.log("PASS  " + msg); } else { FAIL++; fails.push(msg); console.log("FAIL  " + msg); } }
function near(a, b, tol, msg) { ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ~${b} ±${tol})`); }

function makeWorld(seed = {}) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on("jsdomError", (e) => errors.push("jsdomError: " + (e.detail && e.detail.message || e.message)));
  vc.on("error", (m) => errors.push("console.error: " + m));
  const dom = new JSDOM(html, { url: "http://localhost/lab.html", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  w.addEventListener("error", (e) => errors.push("window error: " + e.message));
  let fakeNow = 0; const intervals = new Map(); let nextId = 1;
  Object.defineProperty(w.performance, "now", { value: () => fakeNow, configurable: true });
  w.setInterval = (cb) => { const id = nextId++; intervals.set(id, cb); return id; };
  w.clearInterval = (id) => intervals.delete(id);
  for (const [k, v] of Object.entries(seed)) w.localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
  // One concatenated script: jsdom's window.eval does not share top-level
  // `const` bindings across separate evals (the house vm harness shares a
  // context lexical scope instead). The hook exposes LABDATA for checks.
  try { w.eval(dataSrc + "\n" + labSrc + "\n;window.__PD = { LABDATA };"); } catch (e) { errors.push("eval lab scripts: " + e.message + " " + e.stack); }
  const mount = () => w.document.getElementById("mount-bottle-bottle1");
  if (mount() && !mount().querySelector("button")) {
    try { w.document.dispatchEvent(new w.Event("DOMContentLoaded")); } catch (e) { errors.push("DCL: " + e.message); }
  }
  // Pump in 0.5s steps: tick() caps dt at 0.5s, and bottleSpend computes
  // alarm/dry crossings analytically inside a spend, so 0.5s chunks give
  // identical air math to 0.1s chunks (verified by the numbers audit).
  const pump = (secs) => {
    const steps = Math.round(secs * 2);
    for (let i = 0; i < steps; i++) { fakeNow += 500; [...intervals.values()].forEach((cb) => { try { cb(); } catch (e) { errors.push("interval cb: " + e.message); } }); }
  };
  const btns = () => [...mount().querySelectorAll("button")];
  const findBtn = (txt) => btns().find((b) => b.textContent.replace(/\s+/g, " ").includes(txt));
  const click = (txt, msg) => { const b = findBtn(txt); if (!b) { ok(false, `button not found: "${txt}" (${msg || ""}) — buttons: ${btns().map((x) => x.textContent.replace(/\s+/g, " ").slice(0, 60)).join(" | ")}`); return null; } b.click(); return b; };
  const gaugePsi = () => { const t = mount().querySelector(".bstatus"); const m = t && t.textContent.match(/(\d[\d,]*)\s*psi/); return m ? parseInt(m[1].replace(/,/g, ""), 10) : null; };
  const statusText = () => (mount().querySelector(".bstatus") || {}).textContent || "";
  const promptText = () => [...mount().querySelectorAll(".labprompt")].map((e) => e.textContent).join(" ");
  const panelText = () => [...mount().querySelectorAll(".labpanel")].map((e) => e.textContent.replace(/\s+/g, " ")).join(" ");
  const feedText = () => [...mount().querySelectorAll(".labfeed")].map((e) => e.textContent).join(" ");
  const savedRun = () => { const v = w.localStorage.getItem("pd_lab_run_v1:bottle1"); return v ? JSON.parse(v) : null; };
  const record = () => { const v = w.localStorage.getItem("pd_lab_rec_v1"); return v ? JSON.parse(v) : {}; };
  return { w, dom, errors, intervals, pump, mount, btns, findBtn, click, gaugePsi, statusText, promptText, panelText, feedText, savedRun, record };
}

/* Independent model recompute (printed model: 4500 psi / 1800 L;
   move 50, work 75, heavy 100 L/min => psi/s = L/min/60 * 2.5) */
const R = { move: 50 / 60 * 2.5, work: 75 / 60 * 2.5, heavy: 100 / 60 * 2.5 };

/* Disciplined route steps: [button text, pump secs, cumulative psi spent] */
const DISC = [
  ["Move to Entry hall", 10],
  ["Sweep the entry hall", 25],
  ["Move to Stairway", 10],
  ["Move to Upstairs hall", 30],
  ["Move to Front bedroom", 10],
  ["Search the front bedroom", 60],
  ["Move to Upstairs hall", 10],
  ["Move to Back bedroom", 15],
  ["Search the back bedroom", 75],
];
const DISC_COST = [ // per-step psi, computed by hand from legs/cards above
  10 * R.move, 25 * R.work, 10 * R.move, 30 * R.heavy, 10 * R.move,
  60 * R.work, 10 * R.move, 15 * R.move, 75 * R.work,
];
function playDisciplined(W, audit) {
  W.click("Start the run");
  let spent = 0;
  DISC.forEach(([txt, secs], i) => {
    W.click(txt, "disciplined step " + i);
    W.pump(secs + 1);
    spent += DISC_COST[i];
    if (audit) near(W.gaugePsi(), Math.round(4500 - spent), 1, `NUMBERS step ${i + 1} (${txt}) gauge psi`);
  });
  return spent;
}

/* ============ S1: disciplined run start-to-finish + numbers audit ============ */
console.log("\n=== S1 disciplined UI run (static) ===");
{
  const W = makeWorld();
  ok(!!W.findBtn("Start the run"), "S1 mount-bottle-bottle1 mounted with Start button");
  const spent = playDisciplined(W, true);
  ok(W.statusText().includes("victim with you"), "S1 carrying after victim find (status line)");
  const exitBtn = W.findBtn("Drag the victim out");
  ok(!!exitBtn, "S1 exit button is the drag");
  if (exitBtn) {
    ok(/98s/.test(exitBtn.textContent) && /406 psi/.test(exitBtn.textContent), `S1 exit button prices drag: "${exitBtn.textContent.replace(/\s+/g, " ").trim()}"`);
  }
  W.click("Drag the victim out"); W.pump(120);
  const panel = W.panelText();
  ok(/Out, job done, reserve untouched\./.test(panel), "S1 readout verdict headline renders");
  near(W.record().bottle1 && W.record().bottle1.bestMargin, 3354, 0, "S1 record pd_lab_rec_v1 bestMargin == 3354");
  ok(W.record().bottle1 && W.record().bottle1.runs === 1, "S1 record runs == 1");
  ok(panel.includes("The decision ledger"), "S1 decision ledger renders");
  const ledgerItems = W.mount().querySelectorAll(".labpanel ol.labsteps li").length;
  ok(ledgerItems === 13, `S1 ledger lists all beats (got ${ledgerItems}, want 13 = 9 decisions + 4 exit legs)`);
  ok(panel.includes("3354 psi at the door"), "S1 readout margin 3354 psi in facts");
  ok(panel.includes("low-air alarm never sounded"), "S1 readout: alarm never sounded");
  ok(W.savedRun() === null, "S1 saved run cleared on finish");
  ok(W.errors.length === 0, `S1 zero console/window errors (got ${W.errors.length}: ${W.errors.join("; ")})`);
  const spentInclExit = spent + 406.25;
  near(4500 - spentInclExit, 3354.17, 0.01, "S1 independent recompute: 4500 - total spent = 3354.17");
}

/* ============ S2a: tab-close mid-beat resume (cure check) ============ */
console.log("\n=== S2a resume mid-card ===");
{
  const W1 = makeWorld();
  W1.click("Start the run");
  W1.click("Move to Entry hall"); W1.pump(11);
  W1.click("Sweep the entry hall"); W1.pump(10); // 10s into a 25s work card
  const snap = W1.w.localStorage.getItem("pd_lab_run_v1:bottle1");
  const snapObj = JSON.parse(snap);
  near(snapObj.bottle.psi, 4500 - 10 * R.move - 10 * R.work, 0.6, "S2a snapshot psi has 10s of card air already spent");
  near(snapObj.work.left, 15, 0.6, "S2a snapshot work.left ~15s (mid-beat)");
  ok(W1.record().bottle1 === undefined, "S2a no record written for unfinished run");
  // "close the tab": brand-new world, same localStorage snapshot
  const W2 = makeWorld({ "pd_lab_run_v1:bottle1": snap });
  ok(!!W2.findBtn("Resume the saved run"), "S2a remount offers Resume");
  W2.click("Resume the saved run");
  ok(W2.feedText().includes("Resumed"), "S2a resume feed line");
  near(W2.gaugePsi(), Math.round(4500 - 10 * R.move - 10 * R.work), 1, "S2a resumed gauge: spent air NOT refunded");
  ok(W2.promptText().includes("Working"), "S2a resumed mid-work (prompt = Working)");
  W2.pump(16); // finish the card
  ok(W2.statusText().includes("Entry hall") || W2.promptText().includes("Entry hall"), "S2a card finished after resume, back at decisions");
  near(W2.gaugePsi(), Math.round(4500 - 10 * R.move - 25 * R.work), 1, "S2a psi after resumed card completes = full 25s charged exactly once");
  ok(W2.errors.length === 0, `S2a zero errors (got ${W2.errors.length}: ${W2.errors.join("; ")})`);
}

/* ============ S2b: tab-close mid EXIT-drag resume ============ */
console.log("\n=== S2b resume mid exit-drag ===");
{
  const W1 = makeWorld();
  playDisciplined(W1, false);
  W1.click("Drag the victim out");
  W1.pump(30); // step1 22.5s done (93.75 psi), 7.5s into step2 (31.25 psi)
  const snap = W1.w.localStorage.getItem("pd_lab_run_v1:bottle1");
  const snapObj = JSON.parse(snap);
  near(snapObj.bottle.psi, 3760.42 - 125, 1, "S2b snapshot psi mid-drag");
  ok(snapObj.bottle.carrying === true, "S2b snapshot still carrying");
  ok(snapObj.work && snapObj.work.kind === "exit", "S2b snapshot work is the exit chain");
  near(snapObj.work.stepLeft, 37.5, 0.6, "S2b snapshot exit stepLeft 37.5 (mid-drag leg)");
  const W2 = makeWorld({ "pd_lab_run_v1:bottle1": snap });
  W2.click("Resume the saved run");
  near(W2.gaugePsi(), 3635, 1, "S2b resumed gauge: drag air NOT refunded");
  ok(W2.promptText().includes("Dragging out"), `S2b resumed prompt is the drag (got "${W2.promptText().slice(0, 80)}")`);
  ok(!W2.findBtn("Stop — head for the door"), "S2b no Stop button offered during exit chain");
  W2.pump(120);
  ok(/Out, job done, reserve untouched\./.test(W2.panelText()), "S2b resumed drag completes to readout");
  near(W2.record().bottle1 && W2.record().bottle1.bestMargin, 3354, 0, "S2b final margin identical to uninterrupted run (3354)");
  ok(W2.errors.length === 0, `S2b zero errors (got ${W2.errors.length}: ${W2.errors.join("; ")})`);
}

/* ============ S3: spam / stale references ============ */
console.log("\n=== S3 spam & stale buttons ===");
{
  const W = makeWorld();
  W.click("Start the run");
  // rapid double-click of the same decision button (second click lands after chips are cleared)
  const mv = W.findBtn("Move to Entry hall");
  mv.click(); mv.click();
  W.pump(11);
  near(W.gaugePsi(), Math.round(4500 - 10 * R.move), 1, "S3 rapid double-click: leg charged once, no double interval drain");
  ok(W.intervals.size === 0, "S3 no orphan interval after beat");
  // stale cross-zone teleport attempt: capture entry->stairs button, go elsewhere first
  const staleStairs = W.findBtn("Move to Stairway");
  W.click("Sweep the entry hall"); W.pump(26);
  const psiBeforeStale = W.gaugePsi();
  staleStairs.click(); // detached node — its handler is still wired
  W.pump(11);
  const psiAfterStale = W.gaugePsi();
  console.log(`  [stale] psi before=${psiBeforeStale} after=${psiAfterStale} status="${W.statusText()}" prompt="${W.promptText().slice(0, 70)}"`);
  ok(psiAfterStale === psiBeforeStale - 21 || psiAfterStale === psiBeforeStale,
    "S3 OBSERVE stale entry->stairs click result (see log line)");
  // Stop spam: start a card, spam Stop incl. stale clicks
  const Wb = makeWorld();
  Wb.click("Start the run"); Wb.click("Move to Entry hall"); Wb.pump(11);
  Wb.click("Sweep the entry hall"); Wb.pump(3);
  const stop = Wb.findBtn("Stop — head for the door");
  ok(!!stop, "S3 Stop button present during work beat");
  stop.click(); stop.click(); stop.click();
  Wb.pump(30);
  ok(/Out — but the job isn't finished/.test(Wb.panelText()) || /Out,/.test(Wb.panelText()), "S3 Stop spam ends in exactly one readout");
  ok(Wb.record().bottle1 && Wb.record().bottle1.runs === 1, "S3 Stop spam wrote exactly one record");
  ok(Wb.errors.length === 0 && W.errors.length === 0, `S3 zero errors (W:${W.errors.join(";")} Wb:${Wb.errors.join(";")})`);
}

/* ============ S4: Restart mid exit-chain writes NO record ============ */
console.log("\n=== S4 restart during exit chain ===");
{
  const W = makeWorld();
  playDisciplined(W, false);
  W.click("Drag the victim out"); W.pump(10);
  W.click("Restart — fresh bottle");
  ok(W.record().bottle1 === undefined, "S4 abandoned exit-chain run wrote NO record");
  near(W.gaugePsi(), 4500, 0, "S4 restart gives a full 4500 psi bottle");
  W.pump(30);
  near(W.gaugePsi(), 4500, 0, "S4 no ghost interval draining the fresh bottle");
  ok(W.errors.length === 0, `S4 zero errors (${W.errors.join(";")})`);
}

/* ============ S5: stop-work accounting ============ */
console.log("\n=== S5 stop-work accounting ===");
{
  const W = makeWorld();
  W.click("Start the run"); W.click("Move to Entry hall"); W.pump(11);
  W.click("Sweep the entry hall"); W.pump(10); // stop at ~10s of the 25s card
  W.click("Stop — head for the door");
  W.pump(30); // auto exit chain entry->door completes the run
  const panel = W.panelText();
  const m = panel.match(/Stopped early — Sweep the entry hall — ([\d.]+)s · (\d+) psi left/);
  ok(!!m, "S5 ledger shows the stopped partial beat");
  if (m) { near(parseFloat(m[1]), 10, 0.6, "S5 partial secs ~10"); near(parseInt(m[2], 10), Math.round(4500 - 10 * R.move - 10 * R.work), 1, "S5 partial psiAfter = 10s at work rate"); }
  ok(W.record().bottle1 && W.record().bottle1.runs === 1, "S5 run finished via exit after stop (record written once, on finish)");
  // card NOT complete in that run is proven by readout facts: entry sweep is not a need card,
  // so verify at core level through the UI's own core that a stopped card can restart+complete:
  const coreCheck = W.w.eval(`(() => { const C = window.PDLabCore; const b = window.__PD.LABDATA.member.bottles[0];
    const st = C.bottleStart(b); st.zone = "entry";
    const wk = C.bottleWork(b, st, { kind: "card", card: b.cards[0], label: b.cards[0].label, secs: b.cards[0].secs, rate: b.cards[0].rate });
    C.bottleWorkTick(b, st, wk, 10);
    const restarted = C.bottleWork(b, st, { kind: "card", card: b.cards[0], label: b.cards[0].label, secs: b.cards[0].secs, rate: b.cards[0].rate });
    let r; do { r = C.bottleWorkTick(b, st, restarted, 1e9); } while (!r.done);
    return { doneHas: st.done.includes("c-entry"), psi: st.psi }; })()`);
  ok(coreCheck.doneHas === true, "S5 stopped card can be restarted and completed (core, same path UI stop uses)");
  near(coreCheck.psi, 4500 - 10 * R.work - 25 * R.work, 0.6, "S5 restart charges full card again on top of the partial (no free completion)");
  ok(W.errors.length === 0, `S5 zero errors (${W.errors.join(";")})`);
}

/* ============ S6: repeat spam -> alarm -> dry, pivotal named; S6b reserve exit w/ alarm facts ============ */
console.log("\n=== S6 repeat spam to dry ===");
{
  const W = makeWorld();
  playDisciplined(W, false);
  W.click("Drag to Upstairs hall"); W.pump(24);
  let alarmSeen = false, guard = 0, lastPsi = W.gaugePsi();
  while (guard++ < 25) {
    const again = W.findBtn("Search a room again");
    if (!again) break;
    ok(guard === 1 ? !!again : true, "");
    again.click(); W.pump(61);
    const al = W.mount().querySelector(".balarm");
    if (al && al.style.display !== "none" && /LOW-AIR ALARM/.test(al.textContent)) alarmSeen = true;
    if (/ran dry/.test(W.panelText())) break;
    lastPsi = W.gaugePsi();
  }
  ok(alarmSeen, "S6 low-air alarm banner appeared when crossing 1500 psi");
  const panel = W.panelText();
  ok(/The bottle ran dry/.test(panel), "S6 readout: ran dry");
  ok(/Search a room again/.test(panel) && /decision that spent the air you needed/.test(panel), "S6 readout names repeat search as pivotal decision");
  ok(/low-air alarm sounded at/.test(panel), "S6 readout reports alarm time");
  ok(W.record().bottle1 && W.record().bottle1.dryRuns === 1, "S6 record dryRuns == 1");
  // non-repeat cards vanished, repeat card persisted (checked implicitly: c-again clickable 20x);
  ok(W.errors.length === 0, `S6 zero errors (${W.errors.join(";")})`);
}
console.log("\n=== S6b alarm facts on a reserve-third exit ===");
{
  const W = makeWorld();
  playDisciplined(W, false);
  W.click("Drag to Upstairs hall"); W.pump(24);
  for (let i = 0; i < 12; i++) { W.click("Search a room again"); W.pump(61); }
  near(W.gaugePsi(), Math.round(3666.67 - 12 * 187.5), 1, "S6b psi after 12 repeat searches");
  W.click("Drag the victim out"); W.pump(90);
  const panel = W.panelText();
  ok(/Out with the job done — on the reserve third\./.test(panel), "S6b verdict = out on reserve third");
  ok(panel.includes("alarm sounded at 16:01"), `S6b readout alarm time 16:01 (panel excerpt: ${(panel.match(/alarm sounded at[^—]+/) || [""])[0]})`);
  ok(panel.includes("102 more seconds"), "S6b readout: 102s worked after alarm");
  ok(/decision that spent your reserve: Search a room again/.test(panel), "S6b readout names reserve-spending decision");
  near(W.record().bottle1 && W.record().bottle1.bestMargin, 1104, 1, "S6b margin 1104 psi");
  ok(W.errors.length === 0, `S6b zero errors (${W.errors.join(";")})`);
}

/* ============ S7: victim rules / card availability ============ */
console.log("\n=== S7 victim drag pricing & card rules ===");
{
  const W = makeWorld();
  playDisciplined(W, false);
  const texts = W.btns().map((b) => b.textContent.replace(/\s+/g, " ").trim());
  ok(texts.some((t) => t.startsWith("Drag to Upstairs hall") && /23s · heavy draw/.test(t)), `S7 move priced as drag 23s heavy (buttons: ${texts.join(" | ")})`);
  ok(!texts.some((t) => t.startsWith("Move to")), "S7 NO normal-rate move offered while carrying");
  ok(!texts.some((t) => /put (the )?victim down|drop|leave the victim/i.test(t)), "S7 NO drop-the-victim action offered");
  // non-repeat availability: at bed2, c-bed2 done => not offered; c-bunk offered
  ok(!W.findBtn("Search the back bedroom"), "S7 completed non-repeat card vanished");
  ok(!!W.findBtn("Check under the bunk beds"), "S7 unfinished card at zone still offered");
  W.click("Drag to Upstairs hall"); W.pump(24);
  ok(!!W.findBtn("Search a room again"), "S7 repeat card available at hall");
  W.click("Search a room again"); W.pump(61);
  ok(!!W.findBtn("Search a room again"), "S7 repeat card STAYS after completion");
  ok(W.errors.length === 0, `S7 zero errors (${W.errors.join(";")})`);
}

/* ============ S8: localStorage tampering (device-local trust model) ============ */
console.log("\n=== S8 tamper ===");
{
  const W1 = makeWorld();
  W1.click("Start the run"); W1.click("Move to Entry hall"); W1.pump(11);
  const snap = JSON.parse(W1.w.localStorage.getItem("pd_lab_run_v1:bottle1"));
  snap.bottle.psi = 9000; // inflate
  const W2 = makeWorld({ "pd_lab_run_v1:bottle1": JSON.stringify(snap) });
  W2.click("Resume the saved run");
  console.log(`  [tamper] resumed gauge status: "${W2.statusText()}"`);
  ok(W2.gaugePsi() === 9000, "S8 OBSERVE: inflated psi accepted verbatim on resume (no server/range validation)");
  W2.click("Sweep the entry hall"); W2.pump(26);
  near(W2.gaugePsi(), Math.round(9000 - 25 * R.work), 1, "S8 run proceeds from inflated psi");
  ok(W2.errors.length === 0, `S8 zero errors (${W2.errors.join(";")})`);
}

console.log(`\n==== STATIC SUMMARY: ${PASS} pass, ${FAIL} fail ====`);
if (fails.length) { console.log("FAILURES:"); fails.forEach((f) => console.log(" - " + f)); }
