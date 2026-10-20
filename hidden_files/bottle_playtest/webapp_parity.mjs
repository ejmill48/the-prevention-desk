/* FG-1 Bottle — webapp core parity: same scripted runs against
   webapp/lib/lab-core.ts (Node 24 type-stripping) vs the JS reference
   numbers from hidden_files/bottle_harness.js (disciplined bottle1
   margin must be 3354 psi). */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const GOAL = process.env.HOME + "/workspace/goals/side-business-red-tag-prep-exam-products";
const Core = await import(GOAL + "/webapp/lib/lab-core.ts");
const Data = await import(GOAL + "/webapp/lib/lab-data.ts");
const B = {};
[...(Data.LAB_MEMBER.bottles || []), ...(Data.LAB_PLUS.bottles || [])].forEach((b) => { B[b.id] = b; });
console.log("TS bottles:", Object.keys(B).join(","));

let PASS = 0, FAIL = 0;
const ok = (c, m) => { if (c) { PASS++; console.log("PASS  " + m); } else { FAIL++; console.log("FAIL  " + m); } };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (got ${a}, want ~${b} ±${tol})`);

function run(b, script) {
  const st = Core.bottleStart(b);
  const api = { st,
    card(id) { const c = b.cards.find((x) => x.id === id); const wk = Core.bottleWork(b, st, { kind: "card", card: c, label: c.label, secs: c.secs, rate: c.rate }); let r; do { r = Core.bottleWorkTick(b, st, wk, 1e9); } while (!r.done); },
    leg(to) { const e = Core.bottleExits(b, st.zone).find((x) => x.to === to); const secs = st.carrying ? e.secs * b.dragFactor : e.secs; const rate = st.carrying ? b.dragRate : e.rate; const wk = Core.bottleWork(b, st, { kind: "leg", to, label: "Move to " + to, secs, rate }); let r; do { r = Core.bottleWorkTick(b, st, wk, 1e9); } while (!r.done); },
    exit() { const wk = Core.bottleWork(b, st, { kind: "exit" }); let r; do { r = Core.bottleWorkTick(b, st, wk, 1e9); } while (!r.done); },
    ro() { return Core.bottleReadout(b, st); } };
  script(api); return api;
}
function disciplined(b) {
  return run(b, (x) => {
    const needLeft = () => b.cards.filter((c) => c.need && !x.st.done.includes(c.id));
    let guard = 0;
    while (!x.st.over && guard++ < 60) {
      const here = b.cards.find((c) => Core.bottleCardAvail(b, x.st, c) && c.need);
      if (here) { x.card(here.id); continue; }
      if (!needLeft().length) break;
      const targets = new Set(needLeft().map((c) => c.zone));
      const prev = { [x.st.zone]: null }; const q = [x.st.zone];
      while (q.length) { const cur = q.shift(); for (const e of Core.bottleExits(b, cur)) if (!(e.to in prev)) { prev[e.to] = cur; q.push(e.to); } }
      let dest = null; for (const t of targets) if (t in prev) { dest = t; break; }
      if (!dest) break;
      const chain = []; let n = dest; while (n !== x.st.zone) { chain.unshift(n); n = prev[n]; }
      if (!chain.length) break;
      x.leg(chain[0]);
    }
    if (!x.st.over) x.exit();
  });
}
function greedy(b) {
  return run(b, (x) => {
    // mirror the JS harness greedy: disciplined to the victim, drag to the repeat zone, spam repeat
    let guard = 0;
    const needLeft = () => b.cards.filter((c) => c.need && !x.st.done.includes(c.id));
    while (!x.st.over && guard++ < 60) {
      const here = b.cards.find((c) => Core.bottleCardAvail(b, x.st, c) && c.need);
      if (here) { x.card(here.id); continue; }
      if (!needLeft().length) break;
      const targets = new Set(needLeft().map((c) => c.zone));
      const prev = { [x.st.zone]: null }; const q = [x.st.zone];
      while (q.length) { const cur = q.shift(); for (const e of Core.bottleExits(b, cur)) if (!(e.to in prev)) { prev[e.to] = cur; q.push(e.to); } }
      let dest = null; for (const t of targets) if (t in prev) { dest = t; break; }
      if (!dest) break;
      const chain = []; let n = dest; while (n !== x.st.zone) { chain.unshift(n); n = prev[n]; }
      if (!chain.length) break;
      x.leg(chain[0]);
    }
    const rep = b.cards.find((c) => c.repeat);
    if (x.st.zone !== rep.zone) {
      const prev = { [x.st.zone]: null }; const q = [x.st.zone];
      while (q.length) { const cur = q.shift(); for (const e of Core.bottleExits(b, cur)) if (!(e.to in prev)) { prev[e.to] = cur; q.push(e.to); } }
      const chain = []; let n = rep.zone; while (n !== x.st.zone) { chain.unshift(n); n = prev[n]; }
      for (const s of chain) x.leg(s);
    }
    guard = 0;
    while (!x.st.over && guard++ < 40) x.card(rep.id);
  });
}

/* exact rates / plans */
{
  const b = B.bottle1;
  near(Core.bottleRate(b, "move"), 50 / 60 * 2.5, 0.01, "TS move rate");
  near(Core.bottleRate(b, "work"), 75 / 60 * 2.5, 0.01, "TS work rate");
  near(Core.bottleRate(b, "heavy"), 100 / 60 * 2.5, 0.01, "TS heavy rate");
  near(Core.bottleExitPlan(b, "bed2", false).costPsi, 197.9, 0.6, "TS exit plan bed2 cost");
  near(Core.bottleExitPlan(b, "bed2", true).costPsi, 406.25, 0.6, "TS drag exit plan bed2 cost");
}
/* scripted runs — JS reference: b1 disciplined 3354, b2 3563, b3 3703;
   greedy: dry, pivotal "Search a room again"; dry zones b1 Upstairs hall,
   b2 Basement landing, b3 Long hall */
/* BFS-generic margins: bottle1 generic skips the non-need entry sweep
   (78.125 psi), so generic = 3432 while the scripted UI route (with the
   sweep) = 3354 — both checked, JS harness generic prints b2 3563 / b3 3703. */
const REF = { bottle1: { margin: 3432, dryZone: "Upstairs hall" }, bottle2: { margin: 3563, dryZone: "Basement landing" }, bottle3: { margin: 3703, dryZone: "Long hall" } };
for (const id of ["bottle1", "bottle2", "bottle3"]) {
  const b = B[id];
  const d = disciplined(b).ro();
  ok(d.outcome === "out" && d.jobDone, `TS ${id} disciplined: out + job done`);
  near(d.marginPsi, REF[id].margin, 0, `TS ${id} disciplined margin == JS reference ${REF[id].margin}`);
  ok(d.alarmAt === null, `TS ${id} disciplined: no alarm`);
  const g = greedy(b).ro();
  ok(g.outcome === "dry", `TS ${id} greedy: dry (got ${g.outcome})`);
  ok(g.pivotal === "Search a room again", `TS ${id} greedy pivotal == repeat search (got ${g.pivotal})`);
  ok(g.dryZone === REF[id].dryZone, `TS ${id} greedy dry zone == ${REF[id].dryZone} (got ${g.dryZone})`);
}
/* scripted disciplined bottle1 — the exact UI route, not BFS */
{
  const b = B.bottle1;
  const a = run(b, (x) => { x.leg("entry"); x.card("c-entry"); x.leg("stairs"); x.leg("hall"); x.leg("bed1"); x.card("c-bed1"); x.leg("hall"); x.leg("bed2"); x.card("c-bed2"); x.exit(); });
  near(a.ro().marginPsi, 3354, 0, "TS bottle1 UI-route margin == 3354 exactly");
  const v = Core.bottleVerdict(b, a.ro()); // TS signature: (b, ro) — JS is (b, st, ro)
  ok(/reserve untouched/.test(v.head), "TS verdict wording parity");
}
console.log(`\n==== WEBAPP CORE PARITY: ${PASS} pass, ${FAIL} fail ====`);
