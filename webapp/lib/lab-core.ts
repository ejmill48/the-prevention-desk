/**
 * Interactive Training Lab — pure core (Wave L1, Oct 18, 2026).
 * TypeScript port of the static engine's PDLabCore (files/site/lab.js):
 * identical semantics — deterministic scoring, the earned-mode ship gates,
 * clean-vs-assisted clears, two-distinct-days mastery. No DOM, no storage:
 * components own those. Tool Roll language only (pace, never prediction);
 * nothing here produces a pass/fail or a percentage-as-grade.
 */
import type { LabBottle, LabBottleCard, LabCircuit, LabCloser, LabKit, LabPack, LabRadio, LabStep } from "./lab-data";

export function shuffle<T>(a: T[], rnd?: () => number): T[] {
  const out = a.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor((rnd || Math.random)() * (i + 1));
    const t = out[i]; out[i] = out[j]; out[j] = t;
  }
  return out;
}
export function dayStr(d?: Date): string {
  return (d || new Date()).toISOString().slice(0, 10);
}

/* Tool Roll verdict language (Lab design §2): coverage, never a score. */
export function verdict(hit: number, total: number): string {
  if (hit === total) return "Covers the ground.";
  if (total - hit === 1) return "One element missing.";
  return "Early days — the model shows the shape.";
}

/* ---- Label Drill state machine ---- */
export interface DrillState { queue: string[]; requeued: Record<string, number>; misses: string[]; found: string[] }
export function drillStart(ids: string[], rnd?: () => number): DrillState {
  return { queue: shuffle(ids, rnd), requeued: {}, misses: [], found: [] };
}
export function drillAnswer(st: DrillState, partId: string) {
  const cur = st.queue[0];
  if (partId === cur) {
    st.found.push(cur); st.queue.shift();
    return { correct: true, target: cur, finished: st.queue.length === 0 };
  }
  if (!st.requeued[cur]) { st.requeued[cur] = 1; st.queue.push(cur); }
  st.misses.push(cur);
  return { correct: false, target: cur, tapped: partId, finished: false };
}

/* ---- Recall / Apply scoring + gates ---- */
export interface NameEntry { id: string; ok: boolean; hint?: boolean }
export function scoreNameRun(entries: NameEntry[]) {
  let right = 0;
  for (const e of entries) if (e.ok) right++;
  const clean = entries.length > 0 && right === entries.length && !entries.some((e) => e.hint);
  return { right, total: entries.length, clean, assisted: !clean && right > 0 };
}
export interface LabRecord {
  recallBest?: number; timedBest?: number; timedMisses?: number;
  cleanRecallDays?: string[]; runs?: number; cleanRuns?: string[];
  bestMargin?: number; dryRuns?: number;
}
export function timedUnlocked(rec: LabRecord | null | undefined): boolean {
  return !!rec && (rec.recallBest || 0) >= 0.8;
}
export function mastered(rec: LabRecord | null | undefined): boolean {
  if (!rec || !Array.isArray(rec.cleanRecallDays)) return false;
  return new Set(rec.cleanRecallDays).size >= 2;
}

/* ---- Closer scoring (deterministic) ---- */
export function scoreCloser(qs: LabCloser[], picks: (number | undefined)[]) {
  let right = 0; const misses: number[] = [];
  qs.forEach((q, i) => { if (picks[i] === q.a) right++; else misses.push(i); });
  return { right, total: qs.length, misses };
}

/* ---- Gate Circuit state machine ---- */
export interface CircuitState { i: number; gateMisses: Record<string, number>; hints: Record<string, number>; assisted: boolean; done: boolean }
export function circuitStart(): CircuitState {
  return { i: 0, gateMisses: {}, hints: {}, assisted: false, done: false };
}
export function circuitAnswer(st: CircuitState, circuit: LabCircuit, name: string) {
  const g = circuit.gates[st.i];
  if (name === g.name) {
    const wasClean = !(st.gateMisses[g.id] || st.hints[g.id]);
    st.i++;
    if (st.i >= circuit.gates.length) st.done = true;
    return { correct: true, gate: g, gateClean: wasClean, done: st.done };
  }
  st.gateMisses[g.id] = (st.gateMisses[g.id] || 0) + 1;
  st.assisted = true;
  return { correct: false, gate: g, misses: st.gateMisses[g.id] };
}
export function circuitMastered(rec: LabRecord | null | undefined): boolean {
  if (!rec || !Array.isArray(rec.cleanRuns)) return false;
  const days = rec.cleanRuns;
  return days.length >= 2 && days[days.length - 1] > days[days.length - 2];
}

/* ---- Sequencer state machine (order packs) ---- */
export interface OrderState { i: number; misses: string[] }
export function orderStart(): OrderState { return { i: 0, misses: [] }; }
export function orderAnswer(st: OrderState, steps: LabStep[], stepId: string) {
  const want = steps[st.i];
  if (!want) return { correct: false, done: true, step: null as null | LabStep };
  if (stepId === want.id) {
    st.i++;
    return { correct: true, step: want, done: st.i >= steps.length };
  }
  st.misses.push(want.id);
  return { correct: false, step: want, tapped: stepId, done: false };
}

/* ---- Radio Reports rubric ---- */
export interface RadioAnswers { unit: string; address: string; fields: Record<string, number | number[] | null>; transmission: string }
export function scoreRadio(sc: LabRadio, ans: RadioAnswers) {
  const els: { name: string; state: "hit" | "wrong" | "missed" }[] = [];
  const unitOk = !!(ans.unit && ans.unit.trim()) && !!(ans.address && ans.address.trim());
  els.push({ name: "Unit & address announced", state: unitOk ? "hit" : "missed" });
  for (const f of sc.fields) {
    const v = ans.fields ? ans.fields[f.id] : undefined;
    if (f.multi) {
      const picked = Array.isArray(v) ? v : [];
      if (!picked.length) els.push({ name: f.element, state: "missed" });
      // Exact set only (Lane 5 S2-1): extras are wrong — a select-all
      // pick must not score a hit the truthful pick would.
      else if ((f.truth as number[]).length === picked.length && (f.truth as number[]).every((t) => picked.includes(t))) els.push({ name: f.element, state: "hit" });
      else els.push({ name: f.element, state: "wrong" });
    } else {
      if (v === undefined || v === null) els.push({ name: f.element, state: "missed" });
      else if (v === f.truth) els.push({ name: f.element, state: "hit" });
      else els.push({ name: f.element, state: "wrong" });
    }
  }
  const hit = els.filter((e) => e.state === "hit").length;
  return { elements: els, hit, total: els.length, verdict: verdict(hit, els.length) };
}

/* ---- The Jump Kit (FG-23): decision rounds ----
   TypeScript port of the static engine's scoreKit — identical
   semantics. The call is graded on every round; the dose is graded
   on rounds that carry dose options (the dose step is framed
   conditionally and the call locks first, so it never leaks the
   key). Tool Roll language only — elements named, never a
   percentage, never pass/fail. */
export interface KitAnswers { [roundId: string]: { call: number | null; dose: number | null } }
export function scoreKit(kit: LabKit, answers: KitAnswers) {
  const els: { round: string; name: string; state: "hit" | "wrong" | "missed" }[] = [];
  for (const r of kit.rounds) {
    const a = answers[r.id] || { call: null, dose: null };
    const card = (kit.cards || []).find((c) => c.id === r.drug);
    const nm = card ? card.name : r.drug;
    if (a.call === undefined || a.call === null) els.push({ round: r.id, name: nm + " — the call", state: "missed" });
    else els.push({ round: r.id, name: nm + " — the call", state: a.call === r.truth ? "hit" : "wrong" });
    if (r.dose) {
      if (a.dose === undefined || a.dose === null) els.push({ round: r.id, name: nm + " — the dose", state: "missed" });
      else els.push({ round: r.id, name: nm + " — the dose", state: a.dose === r.doseTruth ? "hit" : "wrong" });
    }
  }
  const hit = els.filter((e) => e.state === "hit").length;
  return { elements: els, hit, total: els.length, verdict: verdict(hit, els.length) };
}

export type { LabPack };

/* ---- The Bottle (FG-1): SCBA air management ----
   TypeScript port of the static engine's bottle core — identical
   semantics. Air leaves the bottle only through bottleSpend, at the
   model's PRINTED rates, so a scripted set of choices always produces
   the same run. The component's real-time clock only ever feeds
   elapsed seconds into bottleSpend: it cannot invent or refund air.
   Once the victim is found, every move is a drag and the engine
   offers no action that puts the victim down. */
export interface BottleLogEntry {
  label: string; kind: string; secs: number; rate: string;
  psiAfter: number; zoneAfter: string; carryingAfter: boolean; dried: boolean;
}
export interface BottleState {
  psi: number; zone: string; done: string[]; carrying: boolean; found: boolean;
  elapsed: number; log: BottleLogEntry[]; alarm: boolean; alarmAt: number | null;
  over: boolean; outcome: string | null; dryZone: string | null;
  dryNote: string | null; drySecsFromDoor: number | null;
}
export interface BottleExitStep { from: string; to: string; secs: number; rate: string }
export interface BottleExitPlan { path: string[]; steps: BottleExitStep[]; secs: number; costPsi: number }
export interface BottleWorkState {
  kind: string; card?: LabBottleCard | null; to?: string | null; label?: string;
  secs?: number; rate: string; left?: number; spent: number;
  plan?: BottleExitPlan; idx?: number; stepLeft?: number;
}
export function bottleRate(b: LabBottle, key: string): number { // psi per second at an exertion key
  return b.model.rates[key] / 60 * (b.model.cylinderPsi / b.model.liters);
}
export function bottleZone(b: LabBottle, id: string) { return b.zones.find((z) => z.id === id); }
export function bottleLegBetween(b: LabBottle, a: string, z: string) {
  return b.legs.find((l) => (l.a === a && l.b === z) || (l.a === z && l.b === a)) || null;
}
export function bottleExits(b: LabBottle, zoneId: string): { to: string; secs: number; rate: string }[] {
  const out: { to: string; secs: number; rate: string }[] = [];
  b.legs.forEach((l) => {
    if (l.a === zoneId) out.push({ to: l.b, secs: l.secs, rate: l.rate });
    else if (l.b === zoneId) out.push({ to: l.a, secs: l.secs, rate: l.rate });
  });
  return out;
}
/* The way home, costed: shortest route to the door by seconds. With
   the victim, every leg runs at the drag rate and takes dragFactor
   longer — the numbers the decision is actually made against. */
export function bottleExitPlan(b: LabBottle, zoneId: string, carrying: boolean): BottleExitPlan | null {
  if (zoneId === "door") return { path: ["door"], steps: [], secs: 0, costPsi: 0 };
  const D: Record<string, number> = {}, P: Record<string, string> = {};
  b.zones.forEach((z) => { D[z.id] = Infinity; });
  D.door = 0;
  const Q = new Set(b.zones.map((z) => z.id));
  while (Q.size) {
    let u: string | null = null;
    Q.forEach((n) => { if (u === null || D[n] < D[u]) u = n; });
    if (u === null || D[u] === Infinity) break;
    Q.delete(u);
    bottleExits(b, u).forEach((e) => {
      const w = carrying ? e.secs * b.dragFactor : e.secs;
      if (D[u as string] + w < D[e.to]) { D[e.to] = D[u as string] + w; P[e.to] = u as string; }
    });
  }
  if (D[zoneId] === Infinity) return null;
  const path: string[] = []; let n: string | undefined = zoneId;
  while (n) { path.unshift(n); n = P[n]; }
  const steps: BottleExitStep[] = [];
  let secs = 0, costPsi = 0;
  for (let i = path.length - 1; i > 0; i--) {
    const raw = bottleLegBetween(b, path[i], path[i - 1])!;
    const s = carrying ? raw.secs * b.dragFactor : raw.secs;
    const r = carrying ? b.dragRate : raw.rate;
    steps.push({ from: path[i], to: path[i - 1], secs: s, rate: r });
    secs += s; costPsi += s * bottleRate(b, r);
  }
  return { path, steps, secs, costPsi };
}
export function bottleStart(b: LabBottle): BottleState {
  return { psi: b.model.cylinderPsi, zone: "door", done: [], carrying: false,
           found: false, elapsed: 0, log: [], alarm: false, alarmAt: null,
           over: false, outcome: null, dryZone: null, dryNote: null,
           drySecsFromDoor: null };
}
/* The only door air leaves through. Records the alarm crossing at the
   exact second inside the spend, and the exact second the bottle
   empties when a spend runs it dry. */
export function bottleSpend(b: LabBottle, st: BottleState, secs: number, rateKey: string): { dried: boolean; dryAfter: number } {
  const rate = bottleRate(b, rateKey);
  const before = st.psi;
  if (!st.alarm && before > b.model.alarmPsi) {
    const tAlarm = (before - b.model.alarmPsi) / rate;
    if (tAlarm <= secs) { st.alarm = true; st.alarmAt = st.elapsed + tAlarm; }
  }
  const tDry = before / rate;
  if (tDry <= secs) {
    st.elapsed += tDry; st.psi = 0; st.over = true; st.outcome = "dry";
    return { dried: true, dryAfter: tDry };
  }
  st.psi = before - secs * rate; st.elapsed += secs;
  return { dried: false, dryAfter: 0 };
}
function bottleLog(st: BottleState, w: { label: string; kind: string; rate: string }, secsSpent: number, dried: boolean) {
  st.log.push({ label: w.label, kind: w.kind, secs: Math.round(secsSpent * 10) / 10,
    rate: w.rate, psiAfter: Math.round(st.psi), zoneAfter: st.zone,
    carryingAfter: st.carrying, dried: !!dried });
}
/* A unit of work in progress (a card, a leg, or one step of the exit
   chain). The UI ticks it with real elapsed seconds; a test can tick
   it with the full duration at once — same path, same numbers. */
export function bottleWork(b: LabBottle, st: BottleState, spec: { kind: string; card?: LabBottleCard; to?: string; label?: string; secs?: number; rate?: string }): BottleWorkState | null {
  if (spec.kind === "exit") {
    const plan = bottleExitPlan(b, st.zone, st.carrying);
    if (!plan || !plan.steps.length) return null;
    return { kind: "exit", plan, idx: 0, stepLeft: plan.steps[0].secs,
             rate: plan.steps[0].rate, spent: 0 };
  }
  return { kind: spec.kind, card: spec.card || null, to: spec.to || null,
           label: spec.label, secs: spec.secs, rate: spec.rate as string, left: spec.secs, spent: 0 };
}
export function bottleWorkTick(b: LabBottle, st: BottleState, w: BottleWorkState, dt: number) {
  if (w.kind === "exit") {
    const step = w.plan!.steps[w.idx!];
    const use = Math.min(dt, w.stepLeft!);
    const res = bottleSpend(b, st, use, step.rate);
    w.stepLeft = w.stepLeft! - use; w.spent += use;
    if (res.dried) {
      const later = w.plan!.steps.slice(w.idx! + 1).reduce((s, x) => s + x.secs, 0);
      st.dryZone = step.from; st.drySecsFromDoor = w.stepLeft! + later;
      st.dryNote = "on the way out";
      bottleLog(st, { label: (st.carrying ? "Drag — " : "Out — ") +
        bottleZone(b, step.from)!.name + " → " + bottleZone(b, step.to)!.name,
        kind: "exit", rate: step.rate }, res.dryAfter, true);
      return { done: true, dried: true };
    }
    if (w.stepLeft <= 0) {
      bottleLog(st, { label: (st.carrying ? "Drag — " : "Out — ") +
        bottleZone(b, step.from)!.name + " → " + bottleZone(b, step.to)!.name,
        kind: "exit", rate: step.rate }, step.secs, false);
      st.zone = step.to;
      w.idx = w.idx! + 1; w.spent = 0;
      if (w.idx >= w.plan!.steps.length) {
        st.over = true; st.outcome = "out";
        return { done: true, dried: false };
      }
      w.stepLeft = w.plan!.steps[w.idx].secs; w.rate = w.plan!.steps[w.idx].rate;
    }
    return { done: false };
  }
  const use = Math.min(dt, w.left!);
  const res = bottleSpend(b, st, use, w.rate);
  w.left = w.left! - use; w.spent += use;
  if (res.dried) {
    st.dryZone = st.zone;
    st.dryNote = w.kind === "card" ? "at work — " + w.label : "moving — " + w.label;
    bottleLog(st, { label: w.label as string, kind: w.kind, rate: w.rate }, res.dryAfter, true);
    return { done: true, dried: true };
  }
  if (w.left! <= 0) {
    bottleLog(st, { label: w.label as string, kind: w.kind, rate: w.rate }, w.spent, false);
    if (w.kind === "card" && w.card) {
      if (!w.card.repeat) st.done.push(w.card.id);
      if (w.card.finds === "victim") { st.carrying = true; st.found = true; }
    }
    if (w.kind === "leg") st.zone = w.to as string;
    return { done: true, dried: false };
  }
  return { done: false };
}
export function bottleCardAvail(b: LabBottle, st: BottleState, c: LabBottleCard): boolean {
  return c.zone === st.zone && (c.repeat || !st.done.includes(c.id));
}
/* What the student is doing right now (the work-phase display). */
export function bottleWorkNow(b: LabBottle, w: BottleWorkState) {
  if (w.kind === "exit") {
    const step = w.plan!.steps[w.idx!];
    return { label: bottleZone(b, step.from)!.name + " → " + bottleZone(b, step.to)!.name,
      rate: step.rate, left: w.stepLeft!, total: step.secs };
  }
  return { label: w.label as string, rate: w.rate, left: w.left!, total: w.secs! };
}
/* The pivotal-decision computation the design promises: replay the
   ledger and find the first decision after which the gauge no longer
   covered the way out (and the first that spent the reserve third).
   Only decisions before the exit chain count. */
export function bottlePivotal(b: LabBottle, st: BottleState) {
  let pivotal: BottleLogEntry | null = null, reserve: BottleLogEntry | null = null;
  for (const e of st.log) {
    if (e.kind === "exit") break;
    const plan = bottleExitPlan(b, e.zoneAfter, e.carryingAfter);
    if (!plan) continue;
    if (reserve === null && e.psiAfter < plan.costPsi + b.model.alarmPsi) reserve = e;
    if (e.psiAfter <= plan.costPsi) { pivotal = e; break; }
  }
  return { pivotal: pivotal ? pivotal.label : null,
           reserve: reserve ? reserve.label : null };
}
export interface BottleReadout {
  outcome: string | null; jobDone: boolean; needDone: string[]; needMissed: string[];
  found: boolean; marginPsi: number; secsInside: number; alarmAt: number | null;
  workedAfterAlarm: number; pivotal: string | null; reserveAt: string | null;
  dryZone: string | null; dryNote: string | null; drySecsFromDoor: number | null;
}
export function bottleReadout(b: LabBottle, st: BottleState): BottleReadout {
  const need = b.cards.filter((c) => c.need);
  const piv = bottlePivotal(b, st);
  return {
    outcome: st.outcome,
    jobDone: need.every((c) => st.done.includes(c.id)),
    needDone: need.filter((c) => st.done.includes(c.id)).map((c) => c.label),
    needMissed: need.filter((c) => !st.done.includes(c.id)).map((c) => c.label),
    found: !!st.found,
    marginPsi: st.outcome === "out" ? Math.round(st.psi) : 0,
    secsInside: Math.round(st.elapsed),
    alarmAt: st.alarmAt == null ? null : Math.round(st.alarmAt),
    workedAfterAlarm: st.alarmAt == null ? 0 :
      Math.max(0, Math.round(st.elapsed - st.alarmAt)),
    pivotal: piv.pivotal, reserveAt: piv.reserve,
    dryZone: st.dryZone ? bottleZone(b, st.dryZone)!.name : null,
    dryNote: st.dryNote || null,
    drySecsFromDoor: st.drySecsFromDoor == null ? null : Math.round(st.drySecsFromDoor),
  };
}
export function bottleVerdict(b: LabBottle, ro: BottleReadout): { head: string; body: string } {
  if (ro.outcome === "out" && ro.jobDone && ro.marginPsi >= b.model.alarmPsi) {
    return { head: "Out, job done, reserve untouched.",
      body: "You crossed the door with " + ro.marginPsi + " psi — the whole reserve third still in the bottle. That is the run the rule of thirds is trying to teach: the work got done, and the way out was never in doubt." };
  }
  if (ro.outcome === "out" && ro.jobDone) {
    return { head: "Out with the job done — on the reserve third.",
      body: "You crossed the door with " + ro.marginPsi + " psi. The job is done and the victim is out — but you came home on the third of the bottle that exists for the way out and the unexpected." +
        (ro.reserveAt ? " The decision that spent your reserve: " + ro.reserveAt + "." : "") +
        " The grade the Desk keeps is not just whether you made it — it is what was left when you did." };
  }
  if (ro.outcome === "out") {
    return { head: "Out — but the job isn't finished.",
      body: "You crossed the door with " + ro.marginPsi + " psi and air to spare, but the job never got done: " +
        ro.needMissed.join("; ") + ". Air discipline runs both ways — the bottle is also spent ON the work. A full gauge at the door is only a win when the work is finished." };
  }
  return { head: "The bottle ran dry" + (ro.dryZone ? " — " + ro.dryNote + ", in the " + ro.dryZone : "") + ".",
    body: "That is the run ending the way the real one does." +
      (ro.drySecsFromDoor != null ? " The gauge hit empty about " + ro.drySecsFromDoor + " seconds short of the door." : "") +
      (ro.pivotal ? " The decision that spent the air you needed: " + ro.pivotal + " — after it, the gauge no longer covered the way out from where you stood." : "") +
      " Read the ledger below: every line is a choice, and the air went where the choices sent it." };
}

/* ---- Wave L2/L3 cores (Oct 19, 2026): identical semantics to the
   static engine's PDLabCore additions. Exact-set rule preserved from
   the forensic sweep cure: extras are wrong. ---- */
import type { LabFindEl, LabMayday, LabPlan, LabRadioField, LabSizeup, LabTriage } from "./lab-data";

export function triageScore(patients: LabTriage["patients"], picks: (string | null | undefined)[]) {
  let right = 0;
  const rows = patients.map((p, i) => {
    const ok = picks[i] === p.cat;
    if (ok) right++;
    return { id: p.id, ok, cat: p.cat, picked: picks[i] || null, step: p.step, why: p.why };
  });
  return { right, total: patients.length, rows };
}

export function findScore(plan: LabPlan, tappedIds: string[]) {
  const tapped = new Set(tappedIds);
  const found = plan.parts.filter((e) => e.violation && tapped.has(e.id));
  const missed = plan.parts.filter((e) => e.violation && !tapped.has(e.id));
  const falseTaps = plan.parts.filter((e) => !e.violation && tapped.has(e.id));
  return { found, missed, falseTaps, totalViolations: plan.parts.filter((e) => e.violation).length };
}

export function scoreTransmission(fields: LabRadioField[], fieldAns: Record<string, number | number[] | null>) {
  const els: { name: string; state: "hit" | "wrong" | "missed"; unscored?: boolean }[] = [];
  for (const f of fields) {
    if (f.id === "format") { els.push({ name: f.element, state: "hit", unscored: true }); continue; }
    const v = fieldAns ? fieldAns[f.id] : undefined;
    if (f.multi) {
      const picked = Array.isArray(v) ? v : [];
      const truth = f.truth as number[];
      if (!picked.length) els.push({ name: f.element, state: "missed" });
      else if (truth.length === picked.length && truth.every((t) => picked.includes(t))) els.push({ name: f.element, state: "hit" });
      else els.push({ name: f.element, state: "wrong" });
    } else {
      if (v === undefined || v === null) els.push({ name: f.element, state: "missed" });
      else if (v === f.truth) els.push({ name: f.element, state: "hit" });
      else els.push({ name: f.element, state: "wrong" });
    }
  }
  const scored = els.filter((e) => !e.unscored);
  const hit = scored.filter((e) => e.state === "hit").length;
  return { elements: els, hit, total: scored.length, verdict: verdict(hit, scored.length) };
}

const CODE_ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function studioEncode(base: number, smoke: number, cond: number): string {
  const n = (base * 9 + smoke) * 4 + cond;
  let a = n, out = "";
  do { out = CODE_ALPHA[a % CODE_ALPHA.length] + out; a = Math.floor(a / CODE_ALPHA.length); } while (a > 0);
  while (out.length < 3) out = "A" + out;
  const tail = CODE_ALPHA[(n * 7 + 11) % CODE_ALPHA.length] + CODE_ALPHA[(n * 13 + 5) % CODE_ALPHA.length] + CODE_ALPHA[(n * 29 + 3) % CODE_ALPHA.length];
  return out + "-" + tail;
}
export function studioDecode(code: string, nBases: number): { base: number; smoke: number; cond: number } | null {
  if (!code) return null;
  const c = String(code).toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (c.length < 4) return null;
  const head = c.slice(0, c.length - 3), tail = c.slice(c.length - 3);
  let n = 0;
  for (const ch of head) { const k = CODE_ALPHA.indexOf(ch); if (k < 0) return null; n = n * CODE_ALPHA.length + k; }
  const expect = CODE_ALPHA[(n * 7 + 11) % CODE_ALPHA.length] + CODE_ALPHA[(n * 13 + 5) % CODE_ALPHA.length] + CODE_ALPHA[(n * 29 + 3) % CODE_ALPHA.length];
  if (tail !== expect) return null;
  const cond = n % 4, smoke = Math.floor(n / 4) % 9, base = Math.floor(n / 36);
  if (base >= nBases || smoke >= 9) return null;
  return { base, smoke, cond };
}
export function studioDaily(nBases: number, d?: Date) {
  const day = Math.floor((d || new Date()).getTime() / 86400000);
  return { base: day % nBases, smoke: Math.floor(day / nBases) % 9, cond: Math.floor(day / (nBases * 9)) % 4 };
}
export type { LabFindEl, LabMayday, LabSizeup };
