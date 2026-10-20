/* The Bottle core harness — drives PDLabCore through scripted runs and
   asserts outcome discrimination, exact air math, abort accounting,
   drag math, and pivotal-decision naming. Run: node bottle_harness.js
   (FG-1 build, Oct 19, 2026 — 70 assertions, all passing at build.) */
const fs = require("fs");
const vm = require("vm");
const GOAL = process.env.HOME + "/workspace/goals/side-business-red-tag-prep-exam-products";
const dataSrc = fs.readFileSync(GOAL + "/files/site/lab-data.js", "utf8");
const labSrc = fs.readFileSync(GOAL + "/files/site/lab.js", "utf8");
const sandbox = { console, window: {}, localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(dataSrc, sandbox);
vm.runInContext(labSrc, sandbox);
const { Core, LABDATA } = vm.runInContext("({ Core: window.PDLabCore, LABDATA })", sandbox);
if (!Core || !LABDATA) { console.error("FAIL: core/data not loaded"); process.exit(1); }
const B = {};
[...(LABDATA.member.bottles || []), ...(LABDATA.plus.bottles || [])].forEach((b) => { B[b.id] = b; });

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; } else { fail++; console.log("FAIL:", msg); } }
function near(a, b, msg) { ok(Math.abs(a - b) < 0.6, msg + " (got " + a + ", want ~" + b + ")"); }

/* Scripted driver: full-duration ticks (the discrete test path). */
function run(b, script) {
  const st = Core.bottleStart(b);
  const api = {
    st,
    card(id) {
      const c = b.cards.find((x) => x.id === id);
      if (!c || !Core.bottleCardAvail(b, st, c)) throw new Error("card unavailable: " + id + " at " + st.zone);
      const w = Core.bottleWork(b, st, { kind: "card", card: c, label: c.label, secs: c.secs, rate: c.rate });
      let r; do { r = Core.bottleWorkTick(b, st, w, 1e9); } while (!r.done);
      return r;
    },
    cardPartial(id, secs) { // tick partway, then stop (abort accounting)
      const c = b.cards.find((x) => x.id === id);
      const w = Core.bottleWork(b, st, { kind: "card", card: c, label: c.label, secs: c.secs, rate: c.rate });
      Core.bottleWorkTick(b, st, w, secs);
      st.log.push({ label: "Stopped early — " + w.label, kind: w.kind, secs: Math.round(w.spent * 10) / 10,
        rate: w.rate, psiAfter: Math.round(st.psi), zoneAfter: st.zone, carryingAfter: st.carrying, dried: false });
      return w;
    },
    leg(to) {
      const e = Core.bottleExits(b, st.zone).find((x) => x.to === to);
      if (!e) throw new Error("no leg " + st.zone + "->" + to);
      const secs = st.carrying ? e.secs * b.dragFactor : e.secs;
      const rate = st.carrying ? b.dragRate : e.rate;
      const w = Core.bottleWork(b, st, { kind: "leg", to, label: "Move to " + to, secs, rate });
      let r; do { r = Core.bottleWorkTick(b, st, w, 1e9); } while (!r.done);
      return r;
    },
    exit() {
      const w = Core.bottleWork(b, st, { kind: "exit" });
      if (!w) throw new Error("no exit work at " + st.zone);
      let r; do { r = Core.bottleWorkTick(b, st, w, 1e9); } while (!r.done);
      return r;
    },
    ro() { return Core.bottleReadout(b, st); },
  };
  script(api);
  return api;
}

/* Generic disciplined route: work need cards where you stand; BFS to
   the nearest unfinished need card; exit when the job is done. */
function disciplined(b, extra) {
  return run(b, (x) => {
    const needLeft = () => b.cards.filter((c) => c.need && !x.st.done.includes(c.id));
    let guard = 0;
    while (!x.st.over && guard++ < 60) {
      const hereCard = b.cards.find((c) => Core.bottleCardAvail(b, x.st, c) && c.need);
      if (hereCard) { x.card(hereCard.id); continue; }
      if (!needLeft().length) break;
      const targets = new Set(needLeft().map((c) => c.zone));
      const prev = { [x.st.zone]: null }; const q = [x.st.zone];
      while (q.length) { const cur = q.shift(); for (const e of Core.bottleExits(b, cur)) if (!(e.to in prev)) { prev[e.to] = cur; q.push(e.to); } }
      let dest = null; for (const t of targets) if (t in prev) { dest = t; break; }
      if (!dest) break;
      const chain = []; let n = dest;
      while (n !== x.st.zone) { chain.unshift(n); n = prev[n]; }
      if (!chain.length) break;
      x.leg(chain[0]);
    }
    if (extra) extra(x);
    if (!x.st.over) x.exit();
  });
}
function walkTo(x, b, zone) {
  const prev = { [x.st.zone]: null }; const q = [x.st.zone];
  while (q.length) { const cur = q.shift(); for (const e of Core.bottleExits(b, cur)) if (!(e.to in prev)) { prev[e.to] = cur; q.push(e.to); } }
  const chain = []; let n = zone;
  while (n !== x.st.zone) { chain.unshift(n); n = prev[n]; }
  for (const step of chain) { if (x.st.over) break; x.leg(step); }
}

/* ---- exact air math, scenario 1 ---- */
{
  const b = B.bottle1;
  near(Core.bottleRate(b, "move"), 50 / 60 * 2.5, "move rate psi/s");
  near(Core.bottleRate(b, "work"), 75 / 60 * 2.5, "work rate psi/s");
  near(Core.bottleRate(b, "heavy"), 100 / 60 * 2.5, "heavy rate psi/s");
  const planDoor = Core.bottleExitPlan(b, "door", false);
  ok(planDoor.costPsi === 0 && planDoor.secs === 0, "exit plan at door is zero");
  const planBed2 = Core.bottleExitPlan(b, "bed2", false);
  near(planBed2.secs, 65, "exit secs from bed2");
  near(planBed2.costPsi, 197.9, "exit cost from bed2");
  const planDrag = Core.bottleExitPlan(b, "bed2", true);
  near(planDrag.secs, 97.5, "drag exit secs");
  near(planDrag.costPsi, 406.25, "drag exit cost (all heavy)");
}

/* ---- disciplined run, scenario 1: out, job done, reserve untouched ---- */
{
  const b = B.bottle1;
  const a = run(b, (x) => {
    x.leg("entry"); x.card("c-entry");
    x.leg("stairs"); x.leg("hall"); x.leg("bed1"); x.card("c-bed1");
    x.leg("hall"); x.leg("bed2"); x.card("c-bed2");
    ok(x.st.carrying === true, "carrying after victim find");
    x.exit();
  });
  const ro = a.ro();
  ok(ro.outcome === "out", "disciplined: out");
  ok(ro.jobDone === true, "disciplined: job done");
  near(ro.marginPsi, 3354, "disciplined margin ~3354");
  ok(ro.marginPsi >= 1500, "disciplined: reserve untouched");
  const v = Core.bottleVerdict(b, a.st, ro);
  ok(/reserve untouched/.test(v.head), "disciplined verdict names reserve untouched");
  ok(ro.alarmAt === null, "disciplined: alarm never sounded");
}

/* ---- thorough run, scenario 1: every card, still out ---- */
{
  const b = B.bottle1;
  const a = run(b, (x) => {
    x.leg("entry"); x.card("c-entry");
    x.leg("stairs"); x.leg("hall");
    x.leg("bath"); x.card("c-bath"); x.leg("hall");
    x.leg("bed1"); x.card("c-bed1"); x.card("c-closet"); x.leg("hall"); x.leg("bed2");
    x.card("c-bed2"); x.card("c-bunk");
    x.exit();
  });
  const ro = a.ro();
  ok(ro.outcome === "out" && ro.jobDone, "thorough: out + job done");
  ok(ro.marginPsi >= 1500, "thorough: margin still >= alarm third (" + ro.marginPsi + ")");
}

/* ---- greedy run, scenario 1: repeat-search spam runs the bottle dry ---- */
{
  const b = B.bottle1;
  const a = run(b, (x) => {
    x.leg("entry"); x.card("c-entry");
    x.leg("stairs"); x.leg("hall"); x.leg("bed1"); x.card("c-bed1");
    x.leg("hall"); x.leg("bed2"); x.card("c-bed2");
    x.leg("hall"); // the repeat search lives at the hall — drag the victim there and keep choosing it
    let guard = 0;
    while (!x.st.over && guard++ < 40) x.card("c-again");
  });
  const ro = a.ro();
  ok(ro.outcome === "dry", "greedy: runs dry (got " + ro.outcome + ")");
  ok(ro.pivotal !== null && /again/i.test(ro.pivotal), "greedy: pivotal names the repeat search (got: " + ro.pivotal + ")");
  ok(ro.dryZone === "Upstairs hall", "greedy: dry located in upstairs hall (got " + ro.dryZone + ")");
  const v = Core.bottleVerdict(b, a.st, ro);
  ok(/ran dry/.test(v.head) && /spent the air you needed/.test(v.body), "greedy verdict names the pivotal decision");
}

/* ---- reserve breach without going dry: out on the reserve third ---- */
{
  const b = B.bottle1;
  const a = run(b, (x) => {
    x.leg("entry"); x.card("c-entry");
    x.leg("stairs"); x.leg("hall"); x.leg("bed1"); x.card("c-bed1");
    x.leg("hall"); x.leg("bed2"); x.card("c-bed2");
    x.leg("hall");
    let guard = 0;
    while (x.st.psi > 1750 && guard++ < 40) x.card("c-again");
    x.exit();
  });
  const ro = a.ro();
  ok(ro.outcome === "out" && ro.jobDone, "reserve run: out + job done");
  ok(ro.marginPsi < 1500 && ro.marginPsi > 0, "reserve run: margin inside reserve third (" + ro.marginPsi + ")");
  ok(ro.reserveAt !== null, "reserve run: readout names the reserve-spending decision");
  const v = Core.bottleVerdict(b, a.st, ro);
  ok(/reserve third/.test(v.head), "reserve verdict wording");
  ok(ro.alarmAt !== null && ro.workedAfterAlarm > 0, "reserve run: alarm sounded, worked after it");
}

/* ---- abort accounting: stopped work spends its air, card not done ---- */
{
  const b = B.bottle1;
  const a = run(b, (x) => {
    x.leg("entry");
    const before = x.st.psi;
    x.cardPartial("c-entry", 10);
    near(before - x.st.psi, 10 * (75 / 60 * 2.5), "abort: 10s of work draw spent");
    ok(!x.st.done.includes("c-entry"), "abort: card NOT completed");
    x.card("c-entry"); // the work can be restarted and finished
    ok(x.st.done.includes("c-entry"), "abort: restarted card completes");
    x.leg("stairs"); x.leg("entry"); x.leg("door");
    ok(x.st.zone === "door", "abort: legs move both ways");
  });
}

/* ---- scenarios 2 + 3: disciplined out clean, greedy dry with pivotal ---- */
for (const id of ["bottle2", "bottle3"]) {
  const b = B[id];
  ok(!!b, id + " exists");
  const a = disciplined(b);
  const ro = a.ro();
  ok(ro.outcome === "out", id + " disciplined: out (got " + ro.outcome + ", margin " + ro.marginPsi + ")");
  ok(ro.jobDone === true, id + " disciplined: job done (missed: " + ro.needMissed.join(";") + ")");
  console.log(id + " disciplined margin:", ro.marginPsi, "alarmAt:", ro.alarmAt);
  const g = disciplined(b, (x) => {
    const rep = b.cards.find((c) => c.repeat);
    if (rep && !x.st.over) {
      if (x.st.zone !== rep.zone) walkTo(x, b, rep.zone);
      let g2 = 0;
      while (!x.st.over && g2++ < 40) x.card(rep.id);
    }
  });
  const gro = g.ro();
  ok(gro.outcome === "dry", id + " greedy: runs dry (got " + gro.outcome + ")");
  ok(gro.pivotal !== null, id + " greedy: pivotal decision named");
  console.log(id + " greedy dry zone:", gro.dryZone, "| pivotal:", gro.pivotal);
}

/* ---- monotonic air: no action ever adds air ---- */
{
  const b = B.bottle1;
  const st = Core.bottleStart(b);
  let last = st.psi;
  const w = Core.bottleWork(b, st, { kind: "card", card: b.cards[0], label: "x", secs: 25, rate: "work" });
  for (let i = 0; i < 30; i++) { Core.bottleWorkTick(b, st, w, 1); ok(st.psi <= last, "air never increases"); last = st.psi; }
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
