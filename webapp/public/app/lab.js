/* The Prevention Desk APP — Interactive Training Lab engines (Wave L1, Oct 18, 2026).
   App port of the site engine (files/site/lab.js): identical core semantics,
   data arrives through the F3 vault — LABM in the member envelope, LABP in
   the PLUS envelope — so a locked tier's bytes never hold Lab content. */
/* The Prevention Desk — Interactive Training Lab engines (Wave L1, Oct 18, 2026).
   One engine set, three activity families:
     - Label the Gear / Anatomy / apparatus packs (LAB-B/C/K): Learn -> Drill ->
       Recall -> Apply -> Timed, a progression, not parallel options (A-3).
       Timed stays LOCKED until a Recall run at >= 80% earns it — the ship
       gate is in the code, not in the copy. Mastery = a clean Recall run in
       two different sessions (the two-clean-reps rule).
     - Gate Circuit (GEN2-1): travel the system gate by gate; name the part
       to pass; correct teaches the part's job; wrong answers never
       eliminate options; clean vs assisted clears are kept apart; mastery
       = two consecutive clean runs, the second in a later session; the
       exit test is a spatial Recall round on a DIFFERENT layout (A-2).
     - Radio Reports (LAB-E): a structured composer graded by a fixed,
       deterministic coverage rubric (Lab design §2) — submit, self-critique,
       readout, model reveal. Never a percentage, never pass/fail.
   Misses feed one spaced review queue (localStorage pd_lab_queue_v1) that
   the Lab home surfaces as Due at the Desk. All scoring lives in the pure
   core below (PDLabCore) so it is deterministic and testable off-DOM. */
(function () {
  "use strict";

  /* ================= pure core ================= */
  function shuffle(a, rnd) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor((rnd || Math.random)() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function dayStr(d) { return (d || new Date()).toISOString().slice(0, 10); }

  /* Tool Roll verdict language (Lab §2): coverage, never a score. */
  function verdict(hit, total) {
    if (hit === total) return "Covers the ground.";
    if (total - hit === 1) return "One element missing.";
    return "Early days — the model shows the shape.";
  }

  /* Label Drill state machine: queue of part ids; a missed target is
     re-queued exactly once; a run ends when the queue empties. */
  function drillStart(ids, rnd) {
    return { queue: shuffle(ids, rnd), requeued: {}, misses: [], found: [] };
  }
  function drillAnswer(st, partId) {
    const cur = st.queue[0];
    if (partId === cur) {
      st.found.push(cur); st.queue.shift();
      return { correct: true, target: cur, finished: st.queue.length === 0 };
    }
    if (!st.requeued[cur]) { st.requeued[cur] = 1; st.queue.push(cur); }
    st.misses.push(cur);
    return { correct: false, target: cur, tapped: partId, finished: false };
  }

  /* Recall/Apply run scoring: entries = [{id, ok, hint}] -> clean/assisted. */
  function scoreNameRun(entries) {
    let right = 0;
    for (const e of entries) if (e.ok) right++;
    const clean = entries.length > 0 && right === entries.length &&
      !entries.some((e) => e.hint);
    return { right, total: entries.length, clean,
             assisted: !clean && right > 0 };
  }

  /* The Timed ship gate (A-3): earned by Recall accuracy, enforced here. */
  function timedUnlocked(rec) { return !!rec && (rec.recallBest || 0) >= 0.8; }
  /* Mastery (A-3): a clean Recall run in a LATER session — two distinct
     days with a clean run each. */
  function mastered(rec) {
    if (!rec || !Array.isArray(rec.cleanRecallDays)) return false;
    return new Set(rec.cleanRecallDays).size >= 2;
  }

  /* Closer scoring — deterministic: same picks, same readout, always. */
  function scoreCloser(qs, picks) {
    let right = 0; const misses = [];
    qs.forEach((q, i) => {
      if (picks[i] === q.a) right++;
      else misses.push(i);
    });
    return { right, total: qs.length, misses };
  }

  /* Gate Circuit state machine: freeze at each gate until it is named.
     Wrong picks never remove a name from the bank; any miss or hint makes
     the clear assisted, not clean (A-2c). */
  function circuitStart() {
    return { i: 0, gateMisses: {}, hints: {}, assisted: false, done: false };
  }
  function circuitAnswer(st, gates, name) {
    const g = gates[st.i];
    if (name === g.name) {
      const wasClean = !(st.gateMisses[g.id] || st.hints[g.id]);
      st.i++;
      if (st.i >= gates.length) st.done = true;
      return { correct: true, gate: g, gateClean: wasClean, done: st.done };
    }
    st.gateMisses[g.id] = (st.gateMisses[g.id] || 0) + 1;
    st.assisted = true;
    return { correct: false, gate: g, misses: st.gateMisses[g.id] };
  }
  function circuitMastered(rec) {
    if (!rec || !Array.isArray(rec.cleanRuns)) return false;
    // two consecutive clean full-circuit runs, the second in a later session
    const days = rec.cleanRuns;
    return days.length >= 2 && days[days.length - 1] > days[days.length - 2];
  }

  /* Radio Reports rubric (§2): deterministic coverage from what the
     student actually entered. States: hit / wrong (reported, read wrong) /
     missed (not reported). No percentages in the readout — the elements
     are named, per the house model. */
  function scoreRadio(sc, ans) {
    const els = [];
    const unitOk = !!(ans.unit && ans.unit.trim()) && !!(ans.address && ans.address.trim());
    els.push({ name: "Unit & address announced", state: unitOk ? "hit" : "missed" });
    for (const f of sc.fields) {
      const v = ans.fields ? ans.fields[f.id] : undefined;
      if (f.multi) {
        const picked = Array.isArray(v) ? v : [];
        const truth = f.truth;
        if (!picked.length) els.push({ name: f.element, state: "missed" });
        /* Exact set only (Lane 5 S2-1): extras are wrong — a select-all
           pick must not score a hit the truthful pick would. */
        else if (truth.length === picked.length && truth.every((t) => picked.includes(t))) els.push({ name: f.element, state: "hit" });
        else els.push({ name: f.element, state: "wrong" });
      } else {
        if (v === undefined || v === null || v === "") els.push({ name: f.element, state: "missed" });
        else if (v === f.truth) els.push({ name: f.element, state: "hit" });
        else els.push({ name: f.element, state: "wrong" });
      }
    }
    const hit = els.filter((e) => e.state === "hit").length;
    return { elements: els, hit, total: els.length, verdict: verdict(hit, els.length) };
  }

  /* The Jump Kit (FG-23): decision rounds graded element-wise — the
     call on every round, and the dose on rounds that carry dose
     options. The dose step is framed conditionally ("if it's given")
     and the call is locked before it appears, so the dose step never
     leaks the key. States mirror scoreRadio: hit / wrong / missed.
     No percentages — the elements are named, per the house model. */
  function scoreKit(kit, answers) {
    const els = [];
    for (const r of kit.rounds) {
      const a = answers[r.id] || {};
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

  /* Sequencer state machine (order packs): the student produces the
     sequence from shuffled chips; a wrong tap never advances the run and
     never eliminates a step. Clean = every step placed first-try. */
  function orderStart(steps) { return { i: 0, misses: [] }; }
  function orderAnswer(st, steps, stepId) {
    const want = steps[st.i];
    if (!want) return { correct: false, done: true, step: null };
    if (stepId === want.id) {
      st.i++;
      return { correct: true, step: want, done: st.i >= steps.length };
    }
    st.misses.push(want.id);
    return { correct: false, step: want, tapped: stepId, done: false };
  }

  /* The Bottle (FG-1) — SCBA air management, played as a resource you
     can feel. Pure and deterministic: air leaves the bottle only
     through bottleSpend, at the model's PRINTED rates (cylinder psi and
     liters, exertion in L/min — all in the scenario's model block), so
     a scripted set of choices always produces the same run (mechanic
     honesty). The UI's real-time clock only ever feeds elapsed seconds
     into bottleSpend — it cannot invent air, refund air, or round in
     the student's favor. Air never increases. Once the victim is
     found, every move is a drag and there is no putting the victim
     down: the engine offers no such action. */
  function bottleRate(b, key) { // psi per second at an exertion key
    return b.model.rates[key] / 60 * (b.model.cylinderPsi / b.model.liters);
  }
  function bottleZone(b, id) { return b.zones.find((z) => z.id === id); }
  function bottleLegBetween(b, a, z) {
    return b.legs.find((l) => (l.a === a && l.b === z) || (l.a === z && l.b === a)) || null;
  }
  function bottleExits(b, zoneId) { // legs out of a zone
    const out = [];
    b.legs.forEach((l) => {
      if (l.a === zoneId) out.push({ to: l.b, secs: l.secs, rate: l.rate });
      else if (l.b === zoneId) out.push({ to: l.a, secs: l.secs, rate: l.rate });
    });
    return out;
  }
  /* The way home, costed: shortest route to the door by seconds. With
     the victim, every leg runs at the drag rate and takes dragFactor
     longer — the numbers the decision is actually made against. */
  function bottleExitPlan(b, zoneId, carrying) {
    if (zoneId === "door") return { path: ["door"], steps: [], secs: 0, costPsi: 0 };
    const D = {}, P = {};
    b.zones.forEach((z) => { D[z.id] = Infinity; });
    D.door = 0;
    const Q = new Set(b.zones.map((z) => z.id));
    while (Q.size) {
      let u = null;
      Q.forEach((n) => { if (u === null || D[n] < D[u]) u = n; });
      if (u === null || D[u] === Infinity) break;
      Q.delete(u);
      bottleExits(b, u).forEach((e) => {
        const w = carrying ? e.secs * b.dragFactor : e.secs;
        if (D[u] + w < D[e.to]) { D[e.to] = D[u] + w; P[e.to] = u; }
      });
    }
    if (D[zoneId] === Infinity) return null;
    const path = []; let n = zoneId;
    while (n) { path.unshift(n); n = P[n]; }
    const steps = [];
    let secs = 0, costPsi = 0;
    for (let i = path.length - 1; i > 0; i--) {
      const raw = bottleLegBetween(b, path[i], path[i - 1]);
      const s = carrying ? raw.secs * b.dragFactor : raw.secs;
      const r = carrying ? b.dragRate : raw.rate;
      steps.push({ from: path[i], to: path[i - 1], secs: s, rate: r });
      secs += s; costPsi += s * bottleRate(b, r);
    }
    return { path, steps, secs, costPsi };
  }
  function bottleStart(b) {
    return { psi: b.model.cylinderPsi, zone: "door", done: [], carrying: false,
             found: false, elapsed: 0, log: [], alarm: false, alarmAt: null,
             over: false, outcome: null, dryZone: null, dryNote: null,
             drySecsFromDoor: null };
  }
  /* The only door air leaves through. Records the alarm crossing at
     the exact second inside the spend, and the exact second the
     bottle empties when a spend runs it dry. */
  function bottleSpend(b, st, secs, rateKey) {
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
    return { dried: false };
  }
  function bottleLog(b, st, w, secsSpent, dried) {
    st.log.push({ label: w.label, kind: w.kind, secs: Math.round(secsSpent * 10) / 10,
      rate: w.rate, psiAfter: Math.round(st.psi), zoneAfter: st.zone,
      carryingAfter: st.carrying, dried: !!dried });
  }
  /* A unit of work in progress (a card, a leg, or one step of the exit
     chain). The UI ticks it with real elapsed seconds; a test can tick
     it with the full duration at once — same path, same numbers. */
  function bottleWork(b, st, spec) {
    if (spec.kind === "exit") {
      const plan = bottleExitPlan(b, st.zone, st.carrying);
      if (!plan || !plan.steps.length) return null;
      return { kind: "exit", plan, idx: 0, stepLeft: plan.steps[0].secs,
               rate: plan.steps[0].rate, spent: 0 };
    }
    return { kind: spec.kind, card: spec.card || null, to: spec.to || null,
             label: spec.label, secs: spec.secs, rate: spec.rate, left: spec.secs, spent: 0 };
  }
  function bottleWorkTick(b, st, w, dt) {
    if (w.kind === "exit") {
      const step = w.plan.steps[w.idx];
      const use = Math.min(dt, w.stepLeft);
      const res = bottleSpend(b, st, use, step.rate);
      w.stepLeft -= use; w.spent += use;
      if (res.dried) {
        const later = w.plan.steps.slice(w.idx + 1).reduce((s, x) => s + x.secs, 0);
        st.dryZone = step.from; st.drySecsFromDoor = w.stepLeft + later;
        st.dryNote = "on the way out";
        bottleLog(b, st, { label: (st.carrying ? "Drag — " : "Out — ") +
          bottleZone(b, step.from).name + " → " + bottleZone(b, step.to).name,
          kind: "exit", rate: step.rate }, res.dryAfter, true);
        return { done: true, dried: true };
      }
      if (w.stepLeft <= 0) {
        bottleLog(b, st, { label: (st.carrying ? "Drag — " : "Out — ") +
          bottleZone(b, step.from).name + " → " + bottleZone(b, step.to).name,
          kind: "exit", rate: step.rate }, step.secs, false);
        st.zone = step.to;
        w.idx++; w.spent = 0;
        if (w.idx >= w.plan.steps.length) {
          st.over = true; st.outcome = "out";
          return { done: true, dried: false };
        }
        w.stepLeft = w.plan.steps[w.idx].secs; w.rate = w.plan.steps[w.idx].rate;
      }
      return { done: false };
    }
    const use = Math.min(dt, w.left);
    const res = bottleSpend(b, st, use, w.rate);
    w.left -= use; w.spent += use;
    if (res.dried) {
      st.dryZone = st.zone;
      st.dryNote = w.kind === "card" ? "at work — " + w.label : "moving — " + w.label;
      bottleLog(b, st, w, res.dryAfter, true);
      return { done: true, dried: true };
    }
    if (w.left <= 0) {
      bottleLog(b, st, w, w.spent, false);
      if (w.kind === "card" && w.card) {
        if (!w.card.repeat) st.done.push(w.card.id);
        if (w.card.finds === "victim") { st.carrying = true; st.found = true; }
      }
      if (w.kind === "leg") st.zone = w.to;
      return { done: true, dried: false };
    }
    return { done: false };
  }
  function bottleCardAvail(b, st, c) {
    return c.zone === st.zone && (c.repeat || !st.done.includes(c.id));
  }
  /* What the student is doing right now (the work-phase display):
     the live label, draw, and seconds left of the running beat. */
  function bottleWorkNow(b, w) {
    if (w.kind === "exit") {
      const step = w.plan.steps[w.idx];
      return { label: bottleZone(b, step.from).name + " → " + bottleZone(b, step.to).name,
        rate: step.rate, left: w.stepLeft, total: step.secs };
    }
    return { label: w.label, rate: w.rate, left: w.left, total: w.secs };
  }
  /* The pivotal-decision computation the design promises: replay the
     ledger and find the first decision after which the gauge no longer
     covered the way out (and the first that spent the reserve third).
     Only decisions before the exit chain count — once you start out,
     the spending is the exit itself. */
  function bottlePivotal(b, st) {
    let pivotal = null, reserve = null;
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
  function bottleReadout(b, st) {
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
      dryZone: st.dryZone ? bottleZone(b, st.dryZone).name : null,
      dryNote: st.dryNote || null,
      drySecsFromDoor: st.drySecsFromDoor == null ? null : Math.round(st.drySecsFromDoor),
    };
  }
  function bottleVerdict(b, st, ro) {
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

  const Core = { shuffle, dayStr, verdict, drillStart, drillAnswer,
    scoreNameRun, timedUnlocked, mastered, scoreCloser, circuitStart,
    circuitAnswer, circuitMastered, scoreRadio, scoreKit, orderStart, orderAnswer,
    bottleRate, bottleZone, bottleExits, bottleExitPlan, bottleStart,
    bottleSpend, bottleWork, bottleWorkTick, bottleCardAvail, bottleWorkNow,
    bottlePivotal, bottleReadout, bottleVerdict,
    triageScore, findScore, scoreTransmission, studioEncode, studioDecode, studioDaily };
  if (typeof window !== "undefined") window.PDLabCore = Core;

  /* ================= storage ================= */
  const LS_Q = "pd_lab_queue_v1", LS_R = "pd_lab_rec_v1", LS_RUN = "pd_lab_run_v1";
  function lsGet(k, dflt) {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : dflt; }
    catch (e) { return dflt; }
  }
  /* D-1 cure (Error Hunt Lane 3 F-A1, Oct 22, 2026): a refused write
     must never read as success — lsSet reports whether the write
     landed and raises the shared save-failure signal on refusal
     (this engine's own copy, the lab pages' shared engine — same
     words as app.js's pdNoteSaveFailure). */
  function pdNoteSaveFailure(what) {
    try { console.warn("[desk] this device refused to save " + what + " — the change is NOT stored."); } catch (e) {}
    try { window.PDSAVEFAILED = true; } catch (e) {}
    try {
      if (typeof document === "undefined" || !document.body || !document.createElement) return;
      if (document.getElementById("pd-save-fail")) return;
      var d = document.createElement("div");
      d.id = "pd-save-fail";
      d.setAttribute("role", "alert");
      d.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;background:#7a1f1f;color:#fff;padding:12px 14px;border-radius:10px;font:14px/1.45 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35)";
      var msg = document.createElement("span");
      msg.textContent = "This device refused to save " + what + ". It is NOT stored — leaving this page loses it. Storage may be full, or blocked in private mode.";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Dismiss";
      btn.style.cssText = "float:right;background:#fff;color:#7a1f1f;border:0;border-radius:6px;padding:2px 10px;font-weight:700;cursor:pointer;margin-left:10px";
      btn.addEventListener("click", function () { d.remove(); });
      d.appendChild(btn);
      d.appendChild(msg);
      document.body.appendChild(d);
    } catch (e) {}
  }
  function lsSet(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch (e) { pdNoteSaveFailure("your Lab progress"); return false; }
  }
  function queueAdd(key, tag) {
    const q = lsGet(LS_Q, {});
    const due = new Date(); due.setDate(due.getDate() + 1);
    q[key] = { due: dayStr(due), tag: tag || "" };
    lsSet(LS_Q, q);
  }
  function queueClear(key) {
    const q = lsGet(LS_Q, {});
    if (q[key]) { delete q[key]; lsSet(LS_Q, q); }
  }
  function queueDue() {
    const q = lsGet(LS_Q, {}), today = dayStr();
    return Object.keys(q).filter((k) => q[k].due <= today)
      .map((k) => ({ key: k, tag: q[k].tag }));
  }
  function recGet(id) { return lsGet(LS_R, {})[id] || {}; }
  function recSet(id, rec) { const all = lsGet(LS_R, {}); all[id] = rec; lsSet(LS_R, all); }

  /* ================= DOM helpers ================= */
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function h(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ================= Labeling engine ================= */
  function mountLabelPack(mount, pack, data) {
    const rec = () => recGet(pack.id);
    let mode = "learn", segId = "all", run = null, nameEntries = [], closerState = null;
    let timer = null, timedLeft = 0;

    mount.innerHTML = "";
    const bar = h("div", "labmodes");
    const segBar = h("div", "labsegs");
    const stage = h("div", "labstage");
    const prompt = h("p", "labprompt"); prompt.setAttribute("aria-live", "polite");
    const chips = h("div", "labchips");
    const feed = h("p", "labfeed"); feed.setAttribute("role", "status"); feed.setAttribute("aria-live", "polite");
    const panel = h("div", "labpanel");
    mount.append(bar, segBar, stage, prompt, chips, feed, panel);

    const vb = pack.vb.split(/\s+/).map(Number);
    stage.style.aspectRatio = vb[2] + " / " + vb[3];
    const partById = {}; pack.parts.forEach((p) => { partById[p.id] = p; });

    function frame(box) {
      const inner = stage.querySelector(".labinner");
      if (!inner) return;
      if (!box) { inner.style.transform = ""; inner.style.transformOrigin = ""; return; }
      const b = box.split(/\s+/).map(Number);
      const s = Math.min(vb[2] / b[2], vb[3] / b[3]);
      inner.style.transformOrigin = ((b[0] + b[2] / 2) / vb[2] * 100) + "% " + ((b[1] + b[3] / 2) / vb[3] * 100) + "%";
      inner.style.transform = "scale(" + s + ")";
    }
    function drawStage(targetId, foundIds) {
      stage.innerHTML = "";
      const inner = h("div", "labinner");
      inner.innerHTML = '<svg viewBox="' + esc(pack.vb) + '" role="img" aria-label="' +
        esc(pack.title) + ' diagram">' + pack.art + "</svg>";
      pack.parts.forEach((p) => {
        const b = h("button", "labhot");
        b.type = "button";
        b.style.left = (p.x / vb[2] * 100) + "%";
        b.style.top = (p.y / vb[3] * 100) + "%";
        b.dataset.id = p.id;
        b.setAttribute("aria-label",
          mode === "learn" ? p.name : (mode === "drill" || mode === "timed" ? "Part marker" : "Highlighted part"));
        const dot = h("span", "labdot");
        if (foundIds && foundIds.includes(p.id)) dot.classList.add("found");
        if (targetId === p.id) dot.classList.add("target");
        b.appendChild(dot);
        b.addEventListener("click", () => onHot(p.id));
        inner.appendChild(b);
      });
      stage.appendChild(inner);
      frame(segId === "all" ? null : pack.segments.find((s) => s.id === segId).box);
    }
    function drawSegs() {
      segBar.innerHTML = "";
      if (mode !== "learn" && mode !== "drill") { segBar.style.display = "none"; return; }
      segBar.style.display = "";
      const all = h("button", "labseg" + (segId === "all" ? " on" : ""), "Whole diagram");
      all.type = "button";
      all.addEventListener("click", () => { segId = "all"; drawSegs(); drawStage(currentTarget(), run && run.found); });
      segBar.appendChild(all);
      pack.segments.forEach((s) => {
        const b = h("button", "labseg" + (segId === s.id ? " on" : ""), s.name);
        b.type = "button";
        b.addEventListener("click", () => { segId = s.id; drawSegs(); drawStage(currentTarget(), run && run.found); });
        segBar.appendChild(b);
      });
    }
    function currentTarget() {
      if ((mode === "drill" || mode === "timed") && run && run.queue.length) return run.queue[0];
      if (mode === "recall" && nameRun) return nameRun.order[nameRun.i];
      return null;
    }
    function drawModes() {
      bar.innerHTML = "";
      const labels = { learn: "Learn", drill: "Drill", recall: "Recall", apply: "Apply — job calls", timed: "Timed" };
      pack.modes.forEach((m) => {
        const b = h("button", "labmode" + (mode === m ? " on" : ""), labels[m]);
        b.type = "button";
        if (m === "timed" && !Core.timedUnlocked(rec())) {
          b.disabled = true;
          b.title = "Timed unlocks after a Recall run at 80% or better — recall first, speed second.";
          b.textContent = "Timed 🔒";
        }
        b.addEventListener("click", () => startMode(m));
        bar.appendChild(b);
      });
      const r = rec();
      /* Panel Gate F6 (Oct 18, 2026): the Timed unlock condition
         prints ON the pack's mode bar, not only in the page hero and
         the button's tooltip — a locked Timed explains itself where
         the student is looking. */
      if (pack.modes.includes("timed") && !Core.timedUnlocked(r)) {
        bar.appendChild(h("span", "labrec", "🔒 Timed unlocks after a Recall run at 80% or better — recall first, speed second."));
      }
      const note = h("span", "labrec");
      if (Core.mastered(r)) note.textContent = "★ Mastered — clean Recall in two sessions.";
      else if (r.recallBest) note.textContent = "Best Recall: " + Math.round(r.recallBest * 100) + "%" + (r.timedBest ? " · Timed best: " + r.timedBest + " clean" : "");
      bar.appendChild(note);
    }
    function saveRun() {
      if (run) lsSet(LS_RUN + ":" + pack.id, { mode, run: { queue: run.queue, requeued: run.requeued, misses: run.misses, found: run.found } });
      else lsSet(LS_RUN + ":" + pack.id, null);
    }
    function startMode(m) {
      mode = m; run = null; nameRun = null; closerState = null;
      stopTimer();
      chips.innerHTML = ""; panel.innerHTML = ""; feed.textContent = "";
      drawModes(); drawSegs();
      if (m === "learn") {
        segId = "all"; drawSegs();
        prompt.textContent = "Tap a part — its name, why it matters, and the job it does.";
        drawStage(null, null);
      } else if (m === "drill" || m === "timed") {
        const saved = lsGet(LS_RUN + ":" + pack.id, null);
        let ids = pack.parts.map((p) => p.id);
        if (m === "timed") ids = Core.shuffle(ids).slice(0, 10);
        if (saved && saved.mode === m && saved.run && saved.run.queue.length) {
          run = saved.run;
          feed.textContent = "Resumed where you left off — runs autosave on this device.";
        } else {
          run = Core.drillStart(ids);
        }
        if (m === "timed") {
          timedLeft = 90;
          timer = setInterval(() => {
            if (document.hidden) return; // interruption armor: timers pause when the tab does (A-4)
            timedLeft -= 0.25;
            if (timedLeft <= 0) finishDrill(true);
            else prompt.textContent = drillPromptText();
          }, 250);
        }
        drawStage(run.queue[0], run.found);
        prompt.textContent = drillPromptText();
        saveRun();
      } else if (m === "recall" || m === "apply") {
        // Recall/Apply run on the whole diagram: a segment frame left over
        // from Learn/Drill would scale the marked part off-stage (A-4).
        segId = "all";
        startNameRun(m);
      }
    }
    function drillPromptText() {
      if (!run || !run.queue.length) return "";
      const t = partById[run.queue[0]];
      return (mode === "timed" ? "⏱ " + Math.max(0, Math.ceil(timedLeft)) + "s · " : "") +
        "Show me: " + t.name + "  (" + run.found.length + " found)";
    }
    function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
    function onHot(partId) {
      const p = partById[partId];
      if (mode === "learn") {
        panel.innerHTML = "";
        const c = h("div", "labcard");
        c.innerHTML = "<h4>" + esc(p.name) + "</h4><p>" + esc(p.why) + "</p><p><b>Its job:</b> " + esc(p.fn) + "</p>";
        panel.appendChild(c);
        return;
      }
      if ((mode === "drill" || mode === "timed") && run) {
        const res = Core.drillAnswer(run, partId);
        if (res.correct) {
          feed.textContent = "✓ " + p.name + " — " + p.fn;
          queueClear(pack.id + ":" + res.target);
        } else {
          feed.textContent = "That's the " + partById[res.tapped].name + ". Find the " + partById[res.target].name + " — it stays on your list.";
          queueAdd(pack.id + ":" + res.target, pack.domain);
        }
        saveRun();
        if (res.finished) finishDrill(false);
        else { drawStage(run.queue[0], run.found); prompt.textContent = drillPromptText(); }
      }
    }
    function finishDrill(expired) {
      stopTimer();
      const misses = run ? run.misses.length : 0;
      lsSet(LS_RUN + ":" + pack.id, null);
      drawStage(null, run ? run.found : null);
      prompt.textContent = "";
      panel.innerHTML = "";
      const c = h("div", "labcard");
      const total = pack.parts.length;
      if (mode === "timed") {
        const cleanCount = (run ? run.found.length : 0);
        const r = rec();
        if (!expired && cleanCount === Math.min(10, total) && (!r.timedBest || misses < r.timedMisses)) {
          r.timedBest = cleanCount; r.timedMisses = misses; recSet(pack.id, r);
        }
        c.innerHTML = "<h4>" + (expired ? "Time. The clock is part of the drill — pace is a Tool Roll habit, not a verdict." : "Timed run complete.") +
          "</h4><p>" + cleanCount + " parts found, " + misses + " miss" + (misses === 1 ? "" : "es") +
          ". Personal bests only — this never leaves your device as a ranking.</p>";
      } else {
        c.innerHTML = "<h4>" + (misses === 0 ? "Clean sweep." : "Run complete.") + "</h4><p>" +
          (misses === 0 ? "Every part found first time. " : misses + " part" + (misses === 1 ? "" : "s") +
          " needed a second look — those are in your review queue for tomorrow. ") +
          "Finish the run with the pack's five-question closer.</p>";
      }
      panel.appendChild(c);
      offerCloser(c);
      run = null;
      drawModes();
    }
    /* ---- Recall / Apply (name-production runs) ---- */
    let nameRun = null;
    function startNameRun(m) {
      const ids = pack.parts.map((p) => p.id);
      // due-queue parts lead the run — the spaced queue is the system of record (A-3)
      const due = queueDue().filter((d) => d.key.startsWith(pack.id + ":")).map((d) => d.key.split(":")[1]);
      const ordered = Core.shuffle(ids);
      const front = due.filter((id) => ordered.includes(id));
      nameRun = { kind: m, order: front.concat(ordered.filter((id) => !front.includes(id))),
                  i: 0, entries: [], hintUsed: false, wrongHere: 0 };
      drawStage(nameRun.order[0], null);
      promptName();
    }
    function promptName() {
      chips.innerHTML = ""; panel.innerHTML = "";
      const p = partById[nameRun.order[nameRun.i]];
      if (nameRun.kind === "recall") {
        prompt.textContent = "The marked part — name it. Commit first; the why comes after.";
        drawStage(p.id, null);
      } else {
        prompt.textContent = p.apply.q;
        drawStage(null, null);
      }
      const names = Core.shuffle(pack.parts.map((x) => x.name));
      names.forEach((n) => {
        const b = h("button", "optbtn labchip", n);
        b.type = "button";
        b.addEventListener("click", () => answerName(n));
        chips.appendChild(b);
      });
      const hb = h("button", "gbtn alt labhint", "Hint — its job, not its name");
      hb.type = "button";
      hb.addEventListener("click", () => {
        nameRun.hintUsed = true;
        feed.textContent = "Hint: " + p.fn;
      });
      chips.appendChild(hb);
    }
    function answerName(n) {
      const p = partById[nameRun.order[nameRun.i]];
      const ok = n === p.name;
      if (ok) {
        nameRun.entries.push({ id: p.id, ok: true, hint: nameRun.hintUsed });
        queueClear(pack.id + ":" + p.id);
        feed.textContent = "✓ " + p.name + " — " + (nameRun.kind === "apply" ? p.apply.note : p.why);
        nameRun.i++; nameRun.hintUsed = false; nameRun.wrongHere = 0;
        if (nameRun.i >= nameRun.order.length) finishNameRun();
        else promptName();
      } else {
        nameRun.wrongHere++;
        if (nameRun.wrongHere === 1) {
          feed.textContent = "Not that one — that's the " + n + ". Try again; a wrong name stays on the table here, the way it does on the job.";
        } else {
          nameRun.entries.push({ id: p.id, ok: false, hint: nameRun.hintUsed });
          queueAdd(pack.id + ":" + p.id, pack.domain);
          feed.textContent = "It's the " + p.name + " — " + p.why + " It's in your review queue for tomorrow.";
          nameRun.i++; nameRun.hintUsed = false; nameRun.wrongHere = 0;
          if (nameRun.i >= nameRun.order.length) finishNameRun();
          else promptName();
        }
      }
    }
    function finishNameRun() {
      const sc = Core.scoreNameRun(nameRun.entries);
      const r = rec();
      if (nameRun.kind === "recall") {
        const pct = sc.total ? sc.right / sc.total : 0;
        if (!r.recallBest || pct > r.recallBest) r.recallBest = pct;
        if (sc.clean) {
          r.cleanRecallDays = r.cleanRecallDays || [];
          const d = Core.dayStr();
          if (!r.cleanRecallDays.includes(d)) r.cleanRecallDays.push(d);
        }
        recSet(pack.id, r);
      }
      chips.innerHTML = ""; prompt.textContent = ""; drawStage(null, null);
      const c = h("div", "labcard");
      c.innerHTML = "<h4>" + (sc.clean ? "Clean run — every name produced, no hints." :
        sc.right + " of " + sc.total + " named right.") + "</h4><p>" +
        (nameRun.kind === "recall"
          ? (Core.mastered(rec())
              ? "★ Mastery stands: clean Recall in two sessions. Timed is yours."
              : sc.clean
                ? "One more clean Recall in a later session makes it mastery — and Timed is now unlocked."
                : "Misses are queued for tomorrow. Recall is the gate to Timed for a reason: speed on top of shaky names is just fast guessing.")
          : "Job calls answered from the situation, not the picture — that's the Apply habit.") +
        "</p>";
      panel.innerHTML = ""; panel.appendChild(c);
      offerCloser(c);
      drawModes(); drawSegs();
    }
    /* ---- 5-question bank closer (every pack, A-3) ---- */
    function offerCloser(card) {
      const b = h("button", "gbtn", "Finish with the 5-question closer");
      b.type = "button";
      b.addEventListener("click", () => startCloser(pack.closer, pack.domain));
      card.appendChild(b);
    }
    function startCloser(qs, tag) {
      closerState = { qs, picks: [], i: 0, tag };
      panel.innerHTML = ""; chips.innerHTML = ""; prompt.textContent = "";
      showCloserQ();
    }
    function showCloserQ() {
      const cs = closerState, q = cs.qs[cs.i];
      panel.innerHTML = "";
      const c = h("div", "labcard");
      c.innerHTML = "<h4>Closer — question " + (cs.i + 1) + " of " + cs.qs.length + "</h4><p>" + esc(q.q) + "</p>";
      const opts = h("div", "opts");
      q.o.forEach((o, i) => {
        const b = h("button", "optbtn", o);
        b.type = "button";
        b.addEventListener("click", () => {
          cs.picks[cs.i] = i;
          opts.querySelectorAll(".optbtn").forEach((x, j) => {
            x.disabled = true;
            if (j === q.a) x.classList.add("right"); else if (j === i) x.classList.add("wrong");
          });
          feed.textContent = (i === q.a ? "Correct. " : "Not quite. ") + q.n;
          const nb = h("button", "gbtn", cs.i + 1 < cs.qs.length ? "Next question" : "See the readout");
          nb.type = "button";
          nb.addEventListener("click", () => { cs.i++; feed.textContent = ""; if (cs.i < cs.qs.length) showCloserQ(); else finishCloser(); });
          c.appendChild(nb);
        });
        opts.appendChild(b);
      });
      c.appendChild(opts);
      panel.appendChild(c);
    }
    function finishCloser() {
      const cs = closerState;
      const sc = Core.scoreCloser(cs.qs, cs.picks);
      sc.misses.forEach((i) => queueAdd("closer:" + cs.tag + ":" + i, cs.tag));
      const c = h("div", "labcard");
      c.innerHTML = "<h4>" + Core.verdict(sc.right, sc.total) + "</h4><p>" + sc.right + " of " +
        sc.total + " on the closer." + (sc.misses.length ? " The misses are in your review queue — they'll resurface as Recall prompts." : " Nothing owed to the queue.") + "</p>";
      panel.innerHTML = ""; panel.appendChild(c);
      closerState = null;
    }
    mount._lab = { startCloser };
    drawModes(); drawSegs(); startMode("learn");
  }

  /* ================= shared closer renderer ================= */
  function renderCloser(panel, feed, qs, tag, onDone) {
    const state = { picks: [], i: 0 };
    function show() {
      const q = qs[state.i];
      panel.innerHTML = "";
      const c = h("div", "labcard");
      c.innerHTML = "<h4>Closer — question " + (state.i + 1) + " of " + qs.length + "</h4><p>" + esc(q.q) + "</p>";
      const opts = h("div", "opts");
      q.o.forEach((o, i) => {
        const b = h("button", "optbtn", o);
        b.type = "button";
        b.addEventListener("click", () => {
          state.picks[state.i] = i;
          opts.querySelectorAll(".optbtn").forEach((x, j) => {
            x.disabled = true;
            if (j === q.a) x.classList.add("right"); else if (j === i) x.classList.add("wrong");
          });
          feed.textContent = (i === q.a ? "Correct. " : "Not quite. ") + q.n;
          const nb = h("button", "gbtn", state.i + 1 < qs.length ? "Next question" : "See the readout");
          nb.type = "button";
          nb.addEventListener("click", () => {
            state.i++; feed.textContent = "";
            if (state.i < qs.length) show(); else done();
          });
          c.appendChild(nb);
        });
        opts.appendChild(b);
      });
      c.appendChild(opts);
      panel.appendChild(c);
    }
    function done() {
      const sc = Core.scoreCloser(qs, state.picks);
      sc.misses.forEach((i) => queueAdd("closer:" + (qs[i].domain || tag) + ":" + qs[i].id || i, qs[i].domain || tag));
      const c = h("div", "labcard");
      c.innerHTML = "<h4>" + Core.verdict(sc.right, sc.total) + "</h4><p>" + sc.right + " of " + sc.total +
        " on the closer — these five are drawn from the EMT bank itself." +
        (sc.misses.length ? " Misses are queued under their bank domains." : "") + "</p>";
      panel.innerHTML = ""; panel.appendChild(c);
      if (onDone) onDone(sc);
    }
    show();
  }

  /* ================= Gate Circuit engine (GEN2-1) ================= */
  function mountCircuit(mount, circuit) {
    let st = null, recall = null;
    mount.innerHTML = "";
    const bar = h("div", "labmodes");
    const stage = h("div", "labstage labcircuit");
    const prompt = h("p", "labprompt"); prompt.setAttribute("aria-live", "polite");
    const chips = h("div", "labchips");
    const feed = h("p", "labfeed"); feed.setAttribute("role", "status"); feed.setAttribute("aria-live", "polite");
    const panel = h("div", "labpanel");
    mount.append(bar, stage, prompt, chips, feed, panel);
    stage.style.aspectRatio = "400 / 260";
    const gates = circuit.gates;
    const gateByName = {}; gates.forEach((g) => { gateByName[g.name] = g; });

    function drawBar() {
      bar.innerHTML = "";
      const b = h("button", "gbtn", st ? "Restart the circuit" : "Walk the " + circuit.title);
      b.type = "button";
      b.addEventListener("click", startRun);
      bar.appendChild(b);
      const r = recGet(circuit.id);
      const note = h("span", "labrec");
      if (Core.circuitMastered(r)) note.textContent = "★ Mastered — two clean runs, the second in a later session.";
      else if (r.runs) note.textContent = r.runs + " run" + (r.runs === 1 ? "" : "s") + " on this device" + (r.cleanRuns && r.cleanRuns.length ? " · 1 clean run banked" : "") + ".";
      bar.appendChild(note);
    }
    function drawPath(layout, activeIdx, litIds) {
      stage.innerHTML = "";
      const pts = gates.map((g) => (layout === 2 ? [g.x2, g.y2] : [g.x, g.y]));
      const inner = h("div", "labinner");
      let d = "M" + pts.map((p) => p[0] + " " + p[1]).join(" L");
      inner.innerHTML = '<svg viewBox="0 0 400 260" aria-hidden="true"><path d="' + d +
        '" fill="none" stroke="#5A6570" stroke-width="3" stroke-dasharray="7 6"/></svg>';
      const token = h("div", "labtoken");
      gates.forEach((g, i) => {
        const p = pts[i];
        const b = h("button", "labhot labgate");
        b.type = "button";
        b.style.left = (p[0] / 400 * 100) + "%";
        b.style.top = (p[1] / 260 * 100) + "%";
        b.setAttribute("aria-label", "Gate " + (i + 1));
        const dot = h("span", "labdot");
        if (litIds && litIds.includes(g.id)) dot.classList.add("found");
        if (i === activeIdx) dot.classList.add("target");
        b.appendChild(dot);
        b.addEventListener("click", () => { /* gates are named from the chip bank, not tapped */ });
        inner.appendChild(b);
        if (i === activeIdx) {
          token.style.left = (p[0] / 400 * 100) + "%";
          token.style.top = (p[1] / 260 * 100) + "%";
          inner.appendChild(token);
        }
      });
      stage.appendChild(inner);
    }
    function startRun() {
      const saved = lsGet(LS_RUN + ":" + circuit.id, null);
      st = Core.circuitStart();
      if (saved && saved.st && !saved.st.done) {
        st = saved.st;
        feed.textContent = "Resumed at gate " + (st.i + 1) + " — runs autosave on this device.";
      }
      recall = null; panel.innerHTML = "";
      drawBar(); drawPath(1, st.i, gates.slice(0, st.i).map((g) => g.id));
      promptGate();
    }
    function promptGate() {
      const g = gates[st.i];
      prompt.textContent = "Gate " + (st.i + 1) + " of " + gates.length + " — name this part to open the gate.";
      chips.innerHTML = "";
      Core.shuffle(gates.map((x) => x.name)).forEach((n) => {
        const b = h("button", "optbtn labchip", n);
        b.type = "button";
        b.addEventListener("click", () => answerGate(n));
        chips.appendChild(b);
      });
      const hb = h("button", "gbtn alt labhint", "Hint — what it does");
      hb.type = "button";
      hb.addEventListener("click", () => {
        st.hints[g.id] = 1; st.assisted = true;
        feed.textContent = "Hint: " + g.fn;
        lsSet(LS_RUN + ":" + circuit.id, { st });
      });
      chips.appendChild(hb);
    }
    function answerGate(n) {
      const res = Core.circuitAnswer(st, gates, n);
      lsSet(LS_RUN + ":" + circuit.id, { st });
      if (res.correct) {
        feed.textContent = "✓ Gate open — " + res.gate.name + ": " + res.gate.fn;
        queueClear(circuit.id + ":" + res.gate.id);
        if (res.done) finishRun();
        else { drawPath(1, st.i, gates.slice(0, st.i).map((g) => g.id)); promptGate(); }
      } else {
        queueAdd(circuit.id + ":" + res.gate.id, circuit.domain);
        feed.textContent = "That's the " + n + " — " + gateByName[n].fn + " The gate stays shut; wrong names are never crossed off here.";
      }
    }
    function finishRun() {
      lsSet(LS_RUN + ":" + circuit.id, null);
      drawPath(1, -1, gates.map((g) => g.id));
      chips.innerHTML = ""; prompt.textContent = "";
      const r = recGet(circuit.id);
      r.runs = (r.runs || 0) + 1;
      if (!st.assisted) {
        r.cleanRuns = r.cleanRuns || [];
        r.cleanRuns.push(Core.dayStr());
      } else {
        r.cleanRuns = []; // consecutive-clean rule (A-2c)
      }
      recSet(circuit.id, r);
      const c = h("div", "labcard");
      c.innerHTML = "<h4>" + (st.assisted ? "Circuit complete — assisted clear." : "Circuit complete — clean clear.") + "</h4><p>" +
        (st.assisted
          ? "Every gate opened. The misses are in your review queue; a clean clear takes every gate first try, no hints."
          : "Every gate, first try. One more clean run in a later session makes it mastery.") +
        " Now the exit test: the same system on a different layout — name the gates where they stand.</p>";
      panel.innerHTML = ""; panel.appendChild(c);
      const b = h("button", "gbtn", "Take the exit test — different layout");
      b.type = "button";
      b.addEventListener("click", startRecall);
      c.appendChild(b);
      drawBar();
    }
    function startRecall() {
      recall = { order: Core.shuffle(gates.map((g) => g.id)), i: 0, entries: [] };
      panel.innerHTML = "";
      drawPath(2, -1, []);
      promptRecall();
    }
    function promptRecall() {
      const gid = recall.order[recall.i];
      const idx = gates.findIndex((g) => g.id === gid);
      drawPath(2, idx, recall.entries.filter((e) => e.ok).map((e) => e.id));
      prompt.textContent = "Exit test — the marked gate on this new layout. Name it.";
      chips.innerHTML = "";
      Core.shuffle(gates.map((x) => x.name)).forEach((n) => {
        const b = h("button", "optbtn labchip", n);
        b.type = "button";
        b.addEventListener("click", () => {
          const ok = n === gates[idx].name;
          recall.entries.push({ id: gid, ok });
          if (ok) queueClear(circuit.id + ":" + gid); else queueAdd(circuit.id + ":" + gid, circuit.domain);
          feed.textContent = ok ? "✓ " + n + " — " + gates[idx].fn : "That's the " + n + ". The marked gate is the " + gates[idx].name + " — " + gates[idx].fn;
          recall.i++;
          if (recall.i >= recall.order.length) finishRecall(); else promptRecall();
        });
        chips.appendChild(b);
      });
    }
    function finishRecall() {
      const sc = Core.scoreNameRun(recall.entries);
      chips.innerHTML = ""; prompt.textContent = "";
      const c = h("div", "labcard");
      c.innerHTML = "<h4>" + (sc.clean ? "Exit test clean — you know the system, not the route." :
        sc.right + " of " + sc.total + " gates named on the new layout.") + "</h4><p>" +
        "Close it out with five questions from the EMT bank — the domains this path feeds.</p>";
      panel.innerHTML = ""; panel.appendChild(c);
      const b = h("button", "gbtn", "Finish with the 5-question closer");
      b.type = "button";
      b.addEventListener("click", () => renderCloser(panel, feed, circuit.closer, circuit.domain));
      c.appendChild(b);
    }
    drawBar();
    stage.innerHTML = "";
    drawPath(1, -1, []);
    prompt.textContent = "One system, gate by gate. Name each part to pass — get it right and the gate teaches you its job.";
  }

  /* ================= Radio Reports engine (LAB-E) ================= */
  function mountRadio(mount, sc) {
    mount.innerHTML = "";
    const feed = h("p", "labfeed"); feed.setAttribute("role", "status"); feed.setAttribute("aria-live", "polite");
    const panel = h("div", "labpanel");
    mount.append(feed, panel);
    const ans = { unit: "", address: "", fields: {}, transmission: "" };
    sc.fields.forEach((f) => { ans.fields[f.id] = f.multi ? [] : null; });

    function drawComposer() {
      panel.innerHTML = "";
      const form = h("div", "labform");
      form.innerHTML = "<p>" + esc(sc.brief) + "</p>" +
        "<p class='labnote'>Compose the initial radio report the way your first transmission should sound. " +
        "The structured fields are what the Desk can check; the transmission box is your own words, kept for the model comparison. " +
        "Typed practice is v1 — it builds the shape of the report; it does not by itself prove oral readiness.</p>";
      /* Panel Gate F4 (Oct 18, 2026): unit and address are collected
         but NOT scored — the readout scores the five report elements
         below. The labels say so on the builder; the model
         transmission still opens with both, so students say them. */
      const u = h("label", "labfield", "Your unit — not scored; say it anyway, the model opens with it");
      const ui = document.createElement("input"); ui.type = "text"; ui.placeholder = "e.g., Engine 12";
      ui.value = ans.unit; ui.addEventListener("input", () => { ans.unit = ui.value; });
      u.appendChild(ui); form.appendChild(u);
      const a = h("label", "labfield", "Address / location — not scored; say it anyway, the model gives it too");
      const ai = document.createElement("input"); ai.type = "text"; ai.placeholder = "Street address or block";
      ai.value = ans.address; ai.addEventListener("input", () => { ans.address = ai.value; });
      a.appendChild(ai); form.appendChild(a);
      sc.fields.forEach((f) => {
        const wrap = h("div", "labfield");
        wrap.appendChild(h("span", "labflabel", f.label));
        const opts = h("div", "labchips");
        f.options.forEach((o, i) => {
          const picked = f.multi ? ans.fields[f.id].includes(i) : ans.fields[f.id] === i;
          const b = h("button", "optbtn labchip" + (picked ? " picked" : ""), o);
          b.type = "button";
          b.addEventListener("click", () => {
            if (f.multi) {
              const arr = ans.fields[f.id];
              const at = arr.indexOf(i);
              if (at >= 0) arr.splice(at, 1); else arr.push(i);
            } else ans.fields[f.id] = i;
            drawComposer();
          });
          opts.appendChild(b);
        });
        wrap.appendChild(opts);
        form.appendChild(wrap);
      });
      const t = h("label", "labfield", "Say it like you'd transmit it (your words — not scored, kept for the comparison)");
      const ta = document.createElement("textarea");
      ta.rows = 3; ta.value = ans.transmission;
      ta.addEventListener("input", () => { ans.transmission = ta.value; });
      t.appendChild(ta); form.appendChild(t);
      const sb = h("button", "gbtn", "Review my report");
      sb.type = "button";
      sb.addEventListener("click", drawCritique);
      form.appendChild(sb);
      panel.appendChild(form);
    }
    function drawCritique() {
      panel.innerHTML = "";
      const c = h("div", "labcard");
      c.innerHTML = "<h4>Before you send it</h4><p>Read your transmission once, the way the next company will hear it — " +
        "once, on a noisy channel, with no rewind. Anything they need that you didn't say? That's the self-critique the good reports are built on.</p>";
      const back = h("button", "gbtn alt", "Keep editing");
      back.type = "button"; back.addEventListener("click", drawComposer);
      const send = h("button", "gbtn", "Send it — show the readout");
      send.type = "button"; send.addEventListener("click", drawReadout);
      c.append(back, send);
      panel.appendChild(c);
    }
    function drawReadout() {
      const sc2 = Core.scoreRadio(sc, ans);
      sc2.elements.forEach((e) => {
        if (e.state !== "hit") queueAdd(sc.id + ":" + e.name, sc.domain);
        else queueClear(sc.id + ":" + e.name);
      });
      panel.innerHTML = "";
      const c = h("div", "labcard");
      let rows = sc2.elements.map((e) =>
        "<li>" + (e.state === "hit" ? "✓" : e.state === "wrong" ? "✗" : "—") + " <b>" + esc(e.name) + "</b>" +
        (e.state === "wrong" ? " — reported, but read wrong" : e.state === "missed" ? " — not reported" : "") + "</li>").join("");
      c.innerHTML = "<h4>" + esc(sc2.verdict) + "</h4><ul class='lablist'>" + rows + "</ul>" +
        "<p><b>Concision:</b> your report carried " + sc2.hit + " of " + sc2.total + " elements. " +
        "The model carries all " + sc2.total + " in one transmission — completeness without padding is the skill.</p>" +
        "<h4>The model transmission</h4><p class='labmodel'>" + esc(sc.model) + "</p><p>" + esc(sc.notes) + "</p>";
      panel.appendChild(c);
      const rb = h("button", "gbtn alt", "Run it again");
      rb.type = "button"; rb.addEventListener("click", drawComposer);
      c.appendChild(rb);
    }
    drawComposer();
  }


  /* ================= The Jump Kit engine (FG-23) =================
     Two modes on one unit: the cards (the drug table on its spine)
     and the rounds (patient → committed call → dose commit where the
     round carries one → reveal that names the deciding check).
     Grading runs through Core.scoreKit only — per-round reveals and
     the end readout read the same elements. */
  function mountKit(mount, kit) {
    mount.innerHTML = "";
    const bar = h("div", "labmodes");
    const feed = h("p", "labfeed"); feed.setAttribute("role", "status"); feed.setAttribute("aria-live", "polite");
    const panel = h("div", "labpanel");
    mount.append(bar, feed, panel);
    let mode = "cards";
    const cardById = {}; kit.cards.forEach((c) => { cardById[c.id] = c; });

    function drawBar() {
      bar.innerHTML = "";
      [["cards", "📋 The cards"], ["rounds", "🎯 The rounds"]].forEach(([m, label]) => {
        const b = h("button", "labmode" + (mode === m ? " on" : ""), label);
        b.type = "button";
        b.addEventListener("click", () => {
          mode = m; feed.textContent = ""; drawBar();
          if (m === "cards") drawCards(); else drawIntro();
        });
        bar.appendChild(b);
      });
    }
    function drawCards() {
      panel.innerHTML = "";
      const wrap = h("div", "labform");
      wrap.appendChild(h("p", "labnote", kit.scope));
      kit.cards.forEach((c) => {
        const card = h("div", "labcard");
        card.innerHTML = "<h4>💊 " + esc(c.name) + "</h4>" +
          "<p class='labnote'>" + esc(c.form) + "</p>" +
          "<p><b>What it does:</b> " + esc(c.does) + "</p>" +
          "<p><b>Give when:</b> " + esc(c.give) + "</p>" +
          "<p><b>Never when:</b> " + esc(c.never) + "</p>" +
          "<p><b>Dose &amp; route:</b> " + esc(c.dose) + "</p>" +
          "<p><b>Check first:</b> " + esc(c.check) + "</p>" +
          "<p class='labnote'>" + esc(c.source) + "</p>";
        wrap.appendChild(card);
      });
      const go = h("button", "gbtn", "Make the calls →");
      go.type = "button";
      go.addEventListener("click", () => { mode = "rounds"; feed.textContent = ""; drawBar(); drawIntro(); });
      wrap.appendChild(go);
      panel.appendChild(wrap);
    }

    let answers = {}, ri = 0, phase = "call", pick = null, dosePick = null;
    function drawIntro() {
      answers = {}; ri = 0; phase = "call"; pick = null; dosePick = null;
      panel.innerHTML = "";
      const c = h("div", "labcard");
      c.innerHTML = "<h4>The rounds</h4><p>" + esc(kit.scene) + "</p>" +
        "<p class='labnote'>Commit the call first — the reveal grades the call and, where the round carries one, the dose. " +
        "Half of good medication work is keeping the drug in the kit.</p>";
      const sb = h("button", "gbtn", "Start the rounds");
      sb.type = "button";
      sb.addEventListener("click", drawRound);
      c.appendChild(sb);
      panel.appendChild(c);
    }
    function chipRow(options, current, onPick) {
      const opts = h("div", "labchips");
      options.forEach((o, i) => {
        const b = h("button", "optbtn labchip" + (current === i ? " picked" : ""), o);
        b.type = "button";
        b.addEventListener("click", () => onPick(i));
        opts.appendChild(b);
      });
      return opts;
    }
    function drawRound() {
      const r = kit.rounds[ri], card = cardById[r.drug];
      panel.innerHTML = "";
      const wrap = h("div", "labform");
      wrap.appendChild(h("p", "labnote", "Round " + (ri + 1) + " of " + kit.rounds.length + " · the drug in hand: " + card.name));
      wrap.appendChild(h("p", "", r.patient));
      if (phase === "call") {
        const f = h("div", "labfield");
        f.appendChild(h("span", "labflabel", "Your call"));
        f.appendChild(chipRow(r.call, pick, (i) => { pick = i; drawRound(); }));
        wrap.appendChild(f);
        const lock = h("button", "gbtn", "Lock the call");
        lock.type = "button"; lock.disabled = pick === null;
        lock.addEventListener("click", () => {
          if (pick === null) return;
          if (r.dose) { phase = "dose"; drawRound(); }
          else { answers[r.id] = { call: pick, dose: null }; drawReveal(); }
        });
        wrap.appendChild(lock);
      } else {
        wrap.appendChild(h("p", "", "Your call: " + r.call[pick]));
        const f = h("div", "labfield");
        f.appendChild(h("span", "labflabel", "Dose & route — if it's given"));
        f.appendChild(chipRow(r.dose, dosePick, (i) => { dosePick = i; drawRound(); }));
        wrap.appendChild(f);
        const lock = h("button", "gbtn", "Lock the dose");
        lock.type = "button"; lock.disabled = dosePick === null;
        lock.addEventListener("click", () => {
          if (dosePick === null) return;
          answers[r.id] = { call: pick, dose: dosePick };
          drawReveal();
        });
        wrap.appendChild(lock);
      }
      panel.appendChild(wrap);
    }
    function drawReveal() {
      const r = kit.rounds[ri], card = cardById[r.drug];
      const res = Core.scoreKit({ cards: kit.cards, rounds: [r] }, answers);
      res.elements.forEach((e) => {
        if (e.state !== "hit") queueAdd(kit.id + ":" + e.name, kit.domain);
        else queueClear(kit.id + ":" + e.name);
      });
      panel.innerHTML = "";
      const c = h("div", "labcard");
      let rows = res.elements.map((e) =>
        "<li>" + (e.state === "hit" ? "✓" : "✗") + " <b>" + esc(e.name) + "</b></li>").join("");
      c.innerHTML = "<ul class='lablist'>" + rows + "</ul>" +
        (res.elements.some((e) => e.state !== "hit")
          ? "<p><b>The keyed call:</b> " + esc(r.call[r.truth]) + (r.dose ? " · <b>Dose:</b> " + esc(r.dose[r.doseTruth]) : "") + "</p>"
          : "") +
        "<p>" + esc(r.reveal) + "</p>" +
        "<p><b>The check:</b> " + esc(card.check) + "</p>";
      const last = ri >= kit.rounds.length - 1;
      const nb = h("button", "gbtn", last ? "See the readout" : "Next round →");
      nb.type = "button";
      nb.addEventListener("click", () => {
        if (last) drawReadout();
        else { ri += 1; phase = "call"; pick = null; dosePick = null; drawRound(); }
      });
      c.appendChild(nb);
      panel.appendChild(c);
    }
    function drawReadout() {
      const res = Core.scoreKit(kit, answers);
      panel.innerHTML = "";
      const c = h("div", "labcard");
      let rows = res.elements.map((e) =>
        "<li>" + (e.state === "hit" ? "✓" : e.state === "wrong" ? "✗" : "—") + " <b>" + esc(e.name) + "</b>" +
        (e.state === "wrong" ? " — called, but read wrong" : e.state === "missed" ? " — not committed" : "") + "</li>").join("");
      c.innerHTML = "<h4>" + esc(res.verdict) + "</h4><ul class='lablist'>" + rows + "</ul>" +
        "<p>Your run carried " + res.hit + " of " + res.total + " elements. The misses resurface at the Desk tomorrow as Recall prompts.</p>" +
        "<p>" + esc(kit.notes) + "</p>";
      const rb = h("button", "gbtn alt", "Run the rounds again");
      rb.type = "button"; rb.addEventListener("click", drawIntro);
      const cb = h("button", "gbtn alt", "Back to the cards");
      cb.type = "button";
      cb.addEventListener("click", () => { mode = "cards"; drawBar(); drawCards(); });
      c.append(rb, cb);
      panel.appendChild(c);
    }
    drawBar();
    drawCards();
  }


  /* ================= Sequencer engine (order packs) ================= */
  function mountOrderPack(mount, pack) {
    let mode = "learn", st = null, timer = null, left = 0;
    mount.innerHTML = "";
    const bar = h("div", "labmodes");
    const stage = h("div", "labstage");
    stage.style.aspectRatio = pack.vb.split(/\s+/).slice(2).join(" / ");
    const prompt = h("p", "labprompt"); prompt.setAttribute("aria-live", "polite");
    const chips = h("div", "labchips");
    const feed = h("p", "labfeed"); feed.setAttribute("role", "status"); feed.setAttribute("aria-live", "polite");
    const panel = h("div", "labpanel");
    mount.append(bar, stage, prompt, chips, feed, panel);
    stage.innerHTML = '<div class="labinner"><svg viewBox="' + esc(pack.vb) +
      '" role="img" aria-label="' + esc(pack.title) + ' diagram">' + pack.art + "</svg></div>";
    const steps = pack.steps;
    const stepById = {}; steps.forEach((s) => { stepById[s.id] = s; });

    function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
    function drawBar() {
      bar.innerHTML = "";
      const r = recGet(pack.id);
      [["learn", "Learn"], ["drill", "Drill"], ["timed", "Timed"]].forEach(([m, label]) => {
        const b = h("button", "labmode" + (mode === m ? " on" : ""), label + (m === "timed" && !r.orderClean ? " 🔒" : ""));
        b.type = "button";
        if (m === "timed" && !r.orderClean) {
          b.disabled = true;
          b.title = "Timed unlocks after one clean Drill run — every step in order, first try.";
        }
        b.addEventListener("click", () => startMode(m));
        bar.appendChild(b);
      });
      const note = h("span", "labrec");
      if (r.timedBest) note.textContent = "Timed completed on this device — the sequence holds under the clock.";
      else if (r.orderClean) note.textContent = "Sequence clean on this device — Timed is yours.";
      bar.appendChild(note);
    }
    function startMode(m) {
      mode = m; stopTimer(); st = null;
      chips.innerHTML = ""; panel.innerHTML = ""; feed.textContent = "";
      drawBar();
      if (m === "learn") {
        prompt.textContent = "The sequence, in order — read it until the order feels inevitable.";
        const ol = h("ol", "labsteps");
        steps.forEach((s) => {
          const li = h("li", "", "");
          li.innerHTML = "<b>" + esc(s.name) + "</b> — " + esc(s.why);
          ol.appendChild(li);
        });
        panel.appendChild(ol);
        const b = h("button", "gbtn", "Skip to the 5-question closer");
        b.type = "button";
        b.addEventListener("click", () => renderCloser(panel, feed, pack.closer, pack.domain));
        panel.appendChild(b);
      } else {
        const saved = lsGet(LS_RUN + ":" + pack.id, null);
        st = Core.orderStart(steps);
        if (m === "drill" && saved && saved.order && saved.order.i < steps.length) {
          st = saved.order;
          feed.textContent = "Resumed at step " + (st.i + 1) + " — runs autosave on this device.";
        }
        if (m === "timed") {
          left = 60;
          timer = setInterval(() => {
            if (document.hidden) return;
            left -= 0.25;
            if (left <= 0) finishOrder(true);
            else promptOrder();
          }, 250);
        }
        drawChips(); promptOrder();
      }
    }
    function drawChips() {
      chips.innerHTML = "";
      Core.shuffle(steps.map((s) => s.id)).forEach((sid) => {
        const placed = st && steps.slice(0, st.i).some((x) => x.id === sid);
        const b = h("button", "optbtn labchip" + (placed ? " placed" : ""), stepById[sid].name);
        b.type = "button";
        if (placed) b.disabled = true;
        b.addEventListener("click", () => answerOrder(sid));
        chips.appendChild(b);
      });
    }
    function promptOrder() {
      if (!st) return;
      prompt.textContent = (mode === "timed" ? "⏱ " + Math.max(0, Math.ceil(left)) + "s · " : "") +
        "Step " + (st.i + 1) + " of " + steps.length + " — what comes next?";
    }
    function answerOrder(sid) {
      const res = Core.orderAnswer(st, steps, sid);
      lsSet(LS_RUN + ":" + pack.id, { order: st });
      if (res.correct) {
        queueClear(pack.id + ":" + res.step.id);
        feed.textContent = "✓ " + res.step.name + " — " + res.step.why;
        if (res.done) { finishOrder(false); return; }
      } else {
        queueAdd(pack.id + ":" + res.step.id, pack.domain);
        feed.textContent = "That's \u201C" + stepById[sid].name + "\u201D — a real step, but not the next one. The sequence is still waiting.";
      }
      drawChips(); promptOrder();
    }
    function finishOrder(expired) {
      stopTimer();
      lsSet(LS_RUN + ":" + pack.id, null);
      chips.innerHTML = ""; prompt.textContent = "";
      const clean = st && st.misses.length === 0;
      const r = recGet(pack.id);
      if (!expired && clean && mode === "drill") r.orderClean = true;
      if (!expired && mode === "timed") r.timedBest = steps.length;
      if (!expired) recSet(pack.id, r);
      const c = h("div", "labcard");
      c.innerHTML = "<h4>" + (expired ? "Time. The clock is part of the drill — pace is a Tool Roll habit, not a verdict."
        : clean ? "Sequence clean — every step in order, first try." : "Sequence complete.") + "</h4><p>" +
        (expired ? "You placed " + (st ? st.i : 0) + " of " + steps.length + " steps. "
          : st && st.misses.length ? st.misses.length + " step" + (st.misses.length === 1 ? "" : "s") +
            " needed a second look — those are in your review queue for tomorrow. "
          : mode === "drill" ? "Timed is now unlocked: same sequence, sixty seconds. " : "") +
        "Finish with the pack's five-question closer.</p>";
      panel.innerHTML = ""; panel.appendChild(c);
      const b = h("button", "gbtn", "Finish with the 5-question closer");
      b.type = "button";
      b.addEventListener("click", () => renderCloser(panel, feed, pack.closer, pack.domain));
      c.appendChild(b);
      st = null;
      drawBar();
    }
    drawBar();
    startMode("learn");
  }

  /* ================= The Bottle engine (FG-1) =================
     One run, one bottle: a sequence of one-thumb decisions (work a
     card, move, or start out) whose costs drain a live gauge in real
     time. The run autosaves continuously — at each decision and
     through every beat — so a closed tab resumes mid-beat with the
     air already spent still spent. Timers pause while the page is
     hidden (interruption armor, A-4). */
  function mountBottle(mount, b) {
    let st = null, w = null, clock = null, lastTick = 0, phase = "intro";
    mount.innerHTML = "";
    const bar = h("div", "labmodes");
    const stage = h("div", "labstage labbottle");
    const gauge = h("div", "bgauge-wrap");
    const alarm = h("p", "balarm"); alarm.setAttribute("role", "alert");
    const prompt = h("p", "labprompt"); prompt.setAttribute("aria-live", "polite");
    const chips = h("div", "labchips");
    const feed = h("p", "labfeed"); feed.setAttribute("role", "status"); feed.setAttribute("aria-live", "polite");
    const panel = h("div", "labpanel");
    mount.append(bar, stage, gauge, alarm, prompt, chips, feed, panel);
    stage.style.aspectRatio = "400 / 260";
    const RATE_SHORT = { move: "moving draw", work: "working draw", heavy: "heavy draw" };
    const zoneById = {}; b.zones.forEach((z) => { zoneById[z.id] = z; });

    function fmtClock(s) {
      s = Math.max(0, Math.round(s));
      return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    }
    function saveRun() {
      // Decision AND beat both persist: a closed tab resumes mid-beat
      // with the air already spent still spent — closing the page is
      // never an undo (exploit-hunt cure, FG-1 build record).
      if (st && !st.over) lsSet(LS_RUN + ":" + b.id, { bottle: st, work: w });
      else if (!st || st.over) lsSet(LS_RUN + ":" + b.id, null);
    }
    function drawBar() {
      bar.innerHTML = "";
      const saved = lsGet(LS_RUN + ":" + b.id, null);
      const start = h("button", "gbtn", phase === "intro" ? "Start the run — full bottle" : "Restart — fresh bottle");
      start.type = "button";
      start.addEventListener("click", () => startRun(false));
      bar.appendChild(start);
      if (phase === "intro" && saved && saved.bottle && !saved.bottle.over) {
        const rb = h("button", "gbtn alt", "Resume the saved run");
        rb.type = "button";
        rb.addEventListener("click", () => startRun(true));
        bar.appendChild(rb);
      }
      const r = recGet(b.id);
      const note = h("span", "labrec");
      if (r.bestMargin) note.textContent = "Best exit on this device: out with " + r.bestMargin + " psi at the door" + (r.runs ? " · " + r.runs + " run" + (r.runs === 1 ? "" : "s") : "") + ".";
      else if (r.runs) note.textContent = r.runs + " run" + (r.runs === 1 ? "" : "s") + " on this device — no exit with air yet. The gauge is the lesson.";
      bar.appendChild(note);
    }
    function drawStage() {
      stage.innerHTML = "";
      const inner = h("div", "labinner");
      inner.innerHTML = '<svg viewBox="0 0 400 260" role="img" aria-label="' +
        esc(b.title) + ' floor plan">' + b.art + "</svg>";
      b.zones.forEach((z) => {
        const dot = h("span", "bzone");
        dot.style.left = (z.x / 400 * 100) + "%";
        dot.style.top = (z.y / 260 * 100) + "%";
        dot.innerHTML = '<span class="bzonedot"></span><span class="bzonename">' + esc(z.name) + "</span>";
        inner.appendChild(dot);
      });
      if (st) {
        const z = zoneById[st.zone];
        const token = h("div", "labtoken btoken");
        token.style.left = (z.x / 400 * 100) + "%";
        token.style.top = (z.y / 260 * 100) + "%";
        token.title = st.carrying ? "You — with the victim" : "You";
        inner.appendChild(token);
      }
      stage.appendChild(inner);
    }
    function drawGauge() {
      const psi = st ? Math.max(0, Math.round(st.psi)) : b.model.cylinderPsi;
      const pct = Math.max(0, Math.min(100, psi / b.model.cylinderPsi * 100));
      const low = psi <= b.model.alarmPsi;
      let status;
      if (!st) status = "A full bottle: " + b.model.cylinderPsi + " psi. You start at the front door.";
      else if (st.over) status = st.outcome === "out" ? "Out — " + psi + " psi at the door." : "The bottle is empty.";
      else {
        status = psi + " psi · " + zoneById[st.zone].name + " · " + fmtClock(st.elapsed) + " inside" +
          (st.carrying ? " · victim with you" : "");
        if (phase === "decide") {
          const plan = Core.bottleExitPlan(b, st.zone, st.carrying);
          if (plan && st.zone !== "door") status += " · air to get out from here: about " + Math.round(plan.costPsi) + " psi";
        }
      }
      gauge.innerHTML =
        '<div class="bgauge' + (low && st && !st.over ? " low" : "") + '">' +
        '<div class="bgauge-fill" style="width:' + pct + '%"></div>' +
        '<span class="bgauge-tick" style="left:33.33%"></span>' +
        '<span class="bgauge-tick" style="left:66.66%"></span></div>' +
        '<div class="bgauge-scale"><span>Empty</span><span>Reserve third</span><span>Working air</span><span>' +
        b.model.cylinderPsi + " psi — full</span></div>" +
        '<p class="bstatus">' + esc(status) + "</p>";
      if (st && st.alarm && !st.over) {
        alarm.style.display = "";
        alarm.textContent = "🔔 LOW-AIR ALARM — you are in your reserve third. From here, the next decision is the exit decision.";
      } else alarm.style.display = "none";
    }
    function drawIntro() {
      panel.innerHTML = "";
      const c = h("div", "labcard");
      c.innerHTML = "<h4>The job</h4><p>" + esc(b.scene) + "</p>" +
        "<h4>The model, printed plainly</h4><p>A 45-minute cylinder at <b>" + b.model.cylinderPsi +
        " psi</b> — about " + b.model.liters + " liters of air. Your draw: " +
        esc(b.model.rateLabels.move) + " · " + esc(b.model.rateLabels.work) + " · " +
        esc(b.model.rateLabels.heavy) + ". The <b>rule of thirds</b>: the first third works you in, " +
        "the second works you out, the last third — below " + b.model.alarmPsi + " psi — is reserve, " +
        "and that is where your low-air alarm sounds. Every number the readout prints is computed " +
        "from this model and your choices; nothing is padded, nothing is rounded in your favor.</p>" +
        "<p>How a run works: pick the next job, the move, or the way out — one thumb, one decision " +
        "at a time — and watch the gauge while the work runs. The air it would take to get out from " +
        "where you stand is printed under the gauge at every decision. Find the victim and the way " +
        "out becomes a drag: slower, heavier, and there is no putting the victim down.</p>" +
        "<p class='labnote'>A teaching model built to the standard — not a simulation of your " +
        "department's SCBA. Your equipment, your air checks, and your SOPs govern on the real floor.</p>";
      panel.appendChild(c);
    }
    function startRun(resume) {
      stopClock();
      const saved = resume ? lsGet(LS_RUN + ":" + b.id, null) : null;
      st = (saved && saved.bottle && !saved.bottle.over) ? saved.bottle : Core.bottleStart(b);
      w = (saved && saved.work && !st.over) ? saved.work : null;
      panel.innerHTML = "";
      feed.textContent = resume ? "Resumed — the bottle kept the air you left it." : "";
      phase = w ? "work" : "decide";
      drawBar(); drawStage(); drawGauge();
      if (w) enterWork();
      else drawDecisions();
      if (!resume) saveRun();
    }
    function drawDecisions() {
      phase = "decide";
      chips.innerHTML = "";
      const here = zoneById[st.zone];
      prompt.textContent = "You are in the " + here.name + ". Next decision:";
      b.cards.filter((c) => Core.bottleCardAvail(b, st, c)).forEach((c) => {
        const btn = h("button", "optbtn labchip bchoice");
        btn.type = "button";
        btn.innerHTML = "<b>" + esc(c.label) + "</b> — " + c.secs + "s · " + RATE_SHORT[c.rate] +
          (c.need ? ' · <span class="bneed">the job</span>' : "") +
          "<span class='bdetail'>" + esc(c.detail) + "</span>";
        btn.addEventListener("click", () => beginWork(Core.bottleWork(b, st,
          { kind: "card", card: c, label: c.label, secs: c.secs, rate: c.rate })));
        chips.appendChild(btn);
      });
      Core.bottleExits(b, st.zone).forEach((e) => {
        // With the victim, every move is a drag: dragFactor longer at
        // the drag draw — the button prints the numbers actually charged.
        const secs = st.carrying ? e.secs * b.dragFactor : e.secs;
        const rate = st.carrying ? b.dragRate : e.rate;
        const btn = h("button", "optbtn labchip bchoice");
        btn.type = "button";
        btn.innerHTML = "<b>" + (st.carrying ? "Drag to " : "Move to ") + esc(zoneById[e.to].name) +
          "</b> — " + Math.round(secs) + "s · " + RATE_SHORT[rate];
        btn.addEventListener("click", () => beginWork(Core.bottleWork(b, st,
          { kind: "leg", to: e.to, label: (st.carrying ? "Drag to " : "Move to ") + zoneById[e.to].name,
            secs: secs, rate: rate })));
        chips.appendChild(btn);
      });
      const plan = Core.bottleExitPlan(b, st.zone, st.carrying);
      const exitBtn = h("button", "gbtn bexit");
      exitBtn.type = "button";
      if (st.zone === "door") {
        exitBtn.textContent = "Step back out — end the run";
        exitBtn.addEventListener("click", () => { st.over = true; st.outcome = "out"; finishRun(); });
      } else {
        exitBtn.textContent = (st.carrying ? "Drag the victim out" : "Head for the door") +
          " — " + Math.round(plan.secs) + "s · about " + Math.round(plan.costPsi) + " psi of air";
        exitBtn.addEventListener("click", () => beginWork(Core.bottleWork(b, st, { kind: "exit" })));
      }
      chips.appendChild(exitBtn);
      drawStage(); drawGauge();
    }
    /* A decision is only honored from the decision phase, and only if
       it is still true of the state it was offered against — a stale
       control (a detached button fired from a console) cannot teleport
       the player or silently replace a running beat and leave its air
       out of the ledger (play-test finding, FG-1 build record). */
    function workStillValid(work) {
      if (!work || !st || st.over) return false;
      if (work.kind === "card") return !!work.card && Core.bottleCardAvail(b, st, work.card);
      if (work.kind === "leg") {
        const e = Core.bottleExits(b, st.zone).find((x) => x.to === work.to);
        if (!e) return false;
        const secs = st.carrying ? e.secs * b.dragFactor : e.secs;
        const rate = st.carrying ? b.dragRate : e.rate;
        return work.secs === secs && work.rate === rate;
      }
      if (work.kind === "exit") return st.zone !== "door";
      return false;
    }
    function beginWork(work) {
      if (phase !== "decide" || !workStillValid(work)) return;
      w = work; phase = "work";
      saveRun(); // the decision is committed the moment it is made
      enterWork();
    }
    function enterWork() {
      chips.innerHTML = "";
      prompt.textContent = "";
      if (w.kind !== "exit") {
        const stop = h("button", "gbtn alt bstop", "Stop — head for the door");
        stop.type = "button";
        stop.addEventListener("click", stopWork);
        chips.appendChild(stop);
      }
      lastTick = performance.now();
      stopClock();
      clock = setInterval(tick, 100);
      tickDraw();
    }
    function tick() {
      const now = performance.now();
      if (document.hidden) { lastTick = now; return; } // A-4: hidden time spends no air
      const dt = Math.min(0.5, (now - lastTick) / 1000);
      lastTick = now;
      const res = Core.bottleWorkTick(b, st, w, dt);
      if (!res.done) saveRun();
      if (res.done) {
        stopClock();
        w = null;
        if (st.over) finishRun();
        else {
          feed.textContent = "Done. " + Math.round(st.psi) + " psi in the bottle.";
          saveRun();
          drawDecisions();
        }
      } else tickDraw();
    }
    function tickDraw() {
      const now = Core.bottleWorkNow(b, w);
      prompt.textContent = (w.kind === "exit" ? (st.carrying ? "Dragging out — " : "Heading out — ") : "Working — ") +
        now.label + " · " + Math.ceil(now.left) + "s left · " + RATE_SHORT[now.rate];
      drawStage(); drawGauge();
    }
    function stopWork() {
      if (!w || w.kind === "exit") return;
      stopClock();
      // air already spent stays spent; the partial beat joins the ledger
      st.log.push({ label: "Stopped early — " + w.label, kind: w.kind,
        secs: Math.round(w.spent * 10) / 10, rate: w.rate,
        psiAfter: Math.round(st.psi), zoneAfter: st.zone,
        carryingAfter: st.carrying, dried: false });
      w = null;
      feed.textContent = "Stopped. The air that work used is used — now get out.";
      if (st.zone === "door") { st.over = true; st.outcome = "out"; finishRun(); return; }
      phase = "decide"; // between beats: the exit decision is a decision
      beginWork(Core.bottleWork(b, st, { kind: "exit" }));
    }
    function stopClock() { if (clock) { clearInterval(clock); clock = null; } }
    function finishRun() {
      stopClock(); w = null; phase = "over";
      lsSet(LS_RUN + ":" + b.id, null);
      const ro = Core.bottleReadout(b, st);
      const v = Core.bottleVerdict(b, st, ro);
      const r = recGet(b.id);
      r.runs = (r.runs || 0) + 1;
      if (ro.outcome === "out" && (!r.bestMargin || ro.marginPsi > r.bestMargin)) r.bestMargin = ro.marginPsi;
      if (ro.outcome === "dry") r.dryRuns = (r.dryRuns || 0) + 1;
      recSet(b.id, r);
      chips.innerHTML = ""; prompt.textContent = "";
      drawStage(); drawGauge();
      const c = h("div", "labcard");
      let facts = "<p><b>The run, in numbers:</b> " + ro.secsInside + " seconds inside · " +
        (ro.outcome === "out" ? ro.marginPsi + " psi at the door" : "the bottle empty") +
        " · work done: " + (ro.needDone.length ? ro.needDone.join("; ") : "none of the required work") +
        (ro.needMissed.length ? " · never done: " + ro.needMissed.join("; ") : "") + "</p>";
      if (ro.alarmAt != null) {
        facts += "<p>Your low-air alarm sounded at " + fmtClock(ro.alarmAt) + " — " +
          (ro.outcome === "out"
            ? "you worked " + ro.workedAfterAlarm + " more seconds after it before starting out."
            : "the bottle emptied at " + fmtClock(ro.secsInside) + ".") + "</p>";
      } else {
        facts += "<p>Your low-air alarm never sounded — you were out, or done, before the reserve third.</p>";
      }
      const ledger = st.log.length
        ? "<h4>The decision ledger</h4><ol class='labsteps'>" + st.log.map((e) =>
            "<li><b>" + esc(e.label) + "</b> — " + e.secs + "s · " + e.psiAfter + " psi left" +
            (e.dried ? " · <b>the bottle emptied here</b>" : "") + "</li>").join("") + "</ol>"
        : "";
      c.innerHTML = "<h4>" + esc(v.head) + "</h4><p>" + esc(v.body) + "</p>" + facts + ledger +
        "<p><b>The rule, restated:</b> one third of the bottle works you in, one third works you " +
        "out, and one third is reserve — the alarm at " + b.model.alarmPsi + " psi is the sound of " +
        "the reserve starting. When it sounds, the next decision is the exit decision.</p>" +
        "<p class='pairline'>" + esc(b.pairline) + "</p>";
      panel.innerHTML = ""; panel.appendChild(c);
      const again = h("button", "gbtn", "Run it again — fresh bottle");
      again.type = "button";
      again.addEventListener("click", () => startRun(false));
      c.appendChild(again);
      drawBar();
    }
    drawBar(); drawStage(); drawGauge(); drawIntro();
    prompt.textContent = "One bottle, one job, and a gauge that only moves one way.";
  }

  /* ================= Wave L2/L3 cores (Oct 19, 2026) =================
     Triage Sort (LAB-D), Plan Review Find (LAB-H), MAYDAY (LAB-F),
     Size-Up Studio player + configurator (LAB-A). Deterministic,
     Tool Roll language only — coverage and categories, never a grade.
     Multi-select scoring keeps the forensic sweep's exact-set rule:
     extras are wrong; a select-all pick never scores a hit. */

  /* Triage: category per patient; deciding-step credit only where the
     card names a step (A-11 subset). */
  function triageScore(patients, picks) {
    let right = 0; const rows = [];
    patients.forEach((p, i) => {
      const ok = picks[i] === p.cat;
      if (ok) right++;
      rows.push({ id: p.id, ok, cat: p.cat, picked: picks[i] || null, step: p.step, why: p.why });
    });
    return { right, total: patients.length, rows };
  }

  /* Find mode (LAB-H): tapped set vs planted violations. A compliant
     tap is not a miss — it is a discrimination event with its own line. */
  function findScore(plan, tappedIds) {
    const tapped = new Set(tappedIds);
    const found = plan.parts.filter((e) => e.violation && tapped.has(e.id));
    const missed = plan.parts.filter((e) => e.violation && !tapped.has(e.id));
    const falseTaps = plan.parts.filter((e) => !e.violation && tapped.has(e.id));
    return { found, missed, falseTaps, totalViolations: plan.parts.filter((e) => e.violation).length };
  }

  /* MAYDAY / Studio transmission rubric: the radio rubric's exact-set
     logic over an activity's own fields. The format field (LUNAR/UCAN)
     is NEVER scored — choosing either is correct by design (A-7). */
  function scoreTransmission(fields, fieldAns) {
    const els = [];
    for (const f of fields) {
      if (f.id === "format") { els.push({ name: f.element, state: "hit", unscored: true }); continue; }
      const v = fieldAns ? fieldAns[f.id] : undefined;
      if (f.multi) {
        const picked = Array.isArray(v) ? v : [];
        const truth = f.truth;
        if (!picked.length) els.push({ name: f.element, state: "missed" });
        else if (truth.length === picked.length && truth.every((t) => picked.includes(t))) els.push({ name: f.element, state: "hit" });
        else els.push({ name: f.element, state: "wrong" });
      } else {
        if (v === undefined || v === null || v === "") els.push({ name: f.element, state: "missed" });
        else if (v === f.truth) els.push({ name: f.element, state: "hit" });
        else els.push({ name: f.element, state: "wrong" });
      }
    }
    const scored = els.filter((e) => !e.unscored);
    const hit = scored.filter((e) => e.state === "hit").length;
    return { elements: els, hit, total: scored.length, verdict: verdict(hit, scored.length) };
  }

  /* Studio scenario codes (A-5): four preset indices — base, smoke,
     occupants/time condition, (reserved) — encoded in an unambiguous
     alphabet (no 0/O/1/I/L), displayed grouped 3-3 for the typed
     fallback. A code carries indices only, never content. */
  const CODE_ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  function studioEncode(base, smoke, cond) {
    const n = (base * 9 + smoke) * 4 + cond;
    let a = n, out = "";
    do { out = CODE_ALPHA[a % CODE_ALPHA.length] + out; a = Math.floor(a / CODE_ALPHA.length); } while (a > 0);
    while (out.length < 3) out = "A" + out;
    const tail = CODE_ALPHA[(n * 7 + 11) % CODE_ALPHA.length] + CODE_ALPHA[(n * 13 + 5) % CODE_ALPHA.length] + CODE_ALPHA[(n * 29 + 3) % CODE_ALPHA.length];
    return out + "-" + tail;
  }
  function studioDecode(code, nBases) {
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
  function studioDaily(nBases, d) {
    const day = Math.floor((d || new Date()).getTime() / 86400000);
    return { base: day % nBases, smoke: Math.floor(day / nBases) % 9, cond: Math.floor(day / (nBases * 9)) % 4 };
  }

  /* ================= Triage Sort engine (LAB-D, A-11) ================= */
  const TRIAGE_CATS = [
    ["red", "■ RED — Immediate"], ["yellow", "▲ YELLOW — Delayed"],
    ["green", "● GREEN — Minor"], ["black", "◆ BLACK — Expectant"]];
  function mountTriage(mount, set) {
    mount.innerHTML = "";
    const bar = h("div", "labmodes");
    const feed = h("p", "labfeed"); feed.setAttribute("role", "status"); feed.setAttribute("aria-live", "polite");
    const panel = h("div", "labpanel");
    mount.append(bar, feed, panel);
    let mode = "learn", order = [], idx = 0, picks = {}, revealed = 0, undoStack = [];
    function drawBar() {
      bar.innerHTML = "";
      [["learn", "Learn (coach on)"], ["drill", "Drill — 10 patients"], ["mci", "MCI set — all 30"]].forEach(([m, label]) => {
        const b = h("button", "labmode" + (mode === m ? " on" : ""), label);
        b.type = "button"; b.addEventListener("click", () => start(m));
        bar.appendChild(b);
      });
      const r = recGet(set.id);
      if (r.triageClean) { const s = h("span", "labrec", "MCI set sorted clean on this device."); bar.appendChild(s); }
    }
    function start(m) {
      mode = m; idx = 0; picks = {}; revealed = 0; undoStack = [];
      order = m === "learn" ? set.patients.slice(0, 6)
        : m === "drill" ? Core.shuffle(set.patients.slice()).slice(0, 10)
        : set.patients.slice();
      drawBar(); drawCard();
    }
    function drawCard() {
      panel.innerHTML = "";
      if (idx >= order.length) { finish(); return; }
      const p = order[idx];
      const card = h("div", "labcard");
      card.innerHTML = "<h4>Patient " + (idx + 1) + " of " + order.length + "</h4><p><b>" +
        esc(p.name) + "</b></p>";
      const stepsBox = h("div", "");
      p.steps.forEach((s, i) => {
        const line = h("p", "", (i + 1) + ". " + s);
        line.style.display = i <= revealed ? "" : "none";
        line.dataset.stepLine = "1";
        stepsBox.appendChild(line);
      });
      card.appendChild(stepsBox);
      if (revealed < p.steps.length - 1) {
        const more = h("button", "gbtn alt", "Reveal the next finding");
        more.type = "button";
        more.addEventListener("click", () => { revealed++; drawCard(); });
        card.appendChild(more);
      }
      if (mode === "learn") {
        const coach = h("p", "labnote", "Coach: ask in order — Can they walk? Breathing? Rate over 30 (R)? Pulse/refill (P)? Follows commands (M)? The FIRST failed step decides the tag. Only START-permitted interventions (airway, bleeding control) happen before the tag.");
        card.appendChild(coach);
      }
      const grid = h("div", "labchips");
      TRIAGE_CATS.forEach(([cat, label]) => {
        const b = h("button", "optbtn labchip", label);
        b.type = "button";
        b.addEventListener("click", () => assign(cat));
        grid.appendChild(b);
      });
      card.appendChild(grid);
      if (idx > 0) {
        const u = h("button", "gbtn alt", "↩ Undo last tag");
        u.type = "button";
        u.addEventListener("click", () => {
          const prev = undoStack.pop();
          if (!prev) return;
          delete picks[prev.id]; idx = prev.idx; revealed = 0; drawCard();
        });
        card.appendChild(u);
      }
      panel.appendChild(card);
      lsSet(LS_RUN + ":" + set.id, { mode, idx, picks });
    }
    function assign(cat) {
      const p = order[idx];
      picks[p.id] = cat;
      undoStack.push({ id: p.id, idx });
      const ok = cat === p.cat;
      feed.textContent = (ok ? "✓ " : "✗ Tagged " + cat.toUpperCase() + " — the algorithm says " + p.cat.toUpperCase() + ". ") + p.why +
        (p.step ? " Deciding step: " + p.step + "." : "");
      if (!ok) queueAdd(set.id + ":" + p.id, set.domain); else queueClear(set.id + ":" + p.id);
      idx++; revealed = 0;
      drawCard();
    }
    function finish() {
      lsSet(LS_RUN + ":" + set.id, null);
      const res = Core.triageScore(order, order.map((p) => picks[p.id]));
      const r = recGet(set.id);
      if (mode === "mci" && res.right === res.total) r.triageClean = true;
      r.runs = (r.runs || 0) + 1; recSet(set.id, r);
      const card = h("div", "labcard");
      card.innerHTML = "<h4>" + (res.right === res.total ? "Every patient sorted by the algorithm." :
        res.right >= res.total - 2 ? "One or two to re-walk." : "The steps are the discipline.") +
        "</h4><p>You placed " + res.right + " of " + res.total + " where START places them. " +
        "That is a practice count, not a grade — triage on the day runs on your local protocol, with a team. " +
        "Missed patients are in your review queue for tomorrow.</p>";
      const rb = h("button", "gbtn alt", "Run it again");
      rb.type = "button"; rb.addEventListener("click", () => start(mode));
      card.appendChild(rb);
      panel.innerHTML = ""; panel.appendChild(card);
    }
    drawBar(); start("learn");
  }

  /* ================= Plan Review Find engine (LAB-H, A-4/A-9) ================= */
  function mountFind(mount, plan) {
    mount.innerHTML = "";
    const bar = h("div", "labmodes");
    const stage = h("div", "labstage");
    stage.style.aspectRatio = plan.vb.split(/\s+/).slice(2).join(" / ");
    const prompt = h("p", "labprompt"); prompt.setAttribute("aria-live", "polite");
    const feed = h("p", "labfeed"); feed.setAttribute("role", "status"); feed.setAttribute("aria-live", "polite");
    const panel = h("div", "labpanel");
    mount.append(bar, stage, prompt, feed, panel);
    let mode = "learn", room = plan.segments[0].id, tapped = [], checked = {};
    function elById(id) { return plan.parts.find((e) => e.id === id); }
    function drawStage() {
      const seg = plan.segments.find((s) => s.id === room);
      const pvb = plan.vb.split(/\s+/).map(Number);
      stage.innerHTML = "";
      const inner = h("div", "labinner");
      inner.innerHTML = '<svg viewBox="' + esc(plan.vb) + '" role="img" aria-label="' +
        esc(plan.title) + " — " + esc(seg.name) + '">' + plan.art + "</svg>";
      plan.parts.filter((e) => e.room === room).forEach((e) => {
        const b = h("button", "labhot");
        b.type = "button"; b.dataset.hot = e.id;
        b.style.left = (e.x / pvb[2] * 100) + "%";
        b.style.top = (e.y / pvb[3] * 100) + "%";
        b.setAttribute("aria-label", mode === "learn" ? e.name : "Plan element — tap to judge");
        const dot = h("span", "labdot");
        if (tapped.includes(e.id)) dot.classList.add("found");
        b.appendChild(dot);
        b.addEventListener("click", () => onTap(e.id));
        inner.appendChild(b);
      });
      stage.appendChild(inner);
      // Room tiling (A-4): frame the room tile via the label engine's
      // transform approach — scale the inner to the room's box.
      const b2 = seg.box.split(/\s+/).map(Number);
      const s = Math.min(pvb[2] / b2[2], pvb[3] / b2[3]);
      inner.style.transformOrigin = ((b2[0] + b2[2] / 2) / pvb[2] * 100) + "% " + ((b2[1] + b2[3] / 2) / pvb[3] * 100) + "%";
      inner.style.transform = "scale(" + s + ")";
    }
    function drawBar() {
      bar.innerHTML = "";
      [["learn", "Learn (coach on)"], ["drill", "Drill — 10 patients"], ["mci", "MCI set — all 30"]].forEach(([m, label]) => {
        const b = h("button", "labmode" + (mode === m ? " on" : ""), label);
        b.type = "button"; b.addEventListener("click", () => start(m));
        bar.appendChild(b);
      });
      const r = recGet(set.id);
      if (r.triageClean) { const s = h("span", "labrec", "MCI set sorted clean on this device."); bar.appendChild(s); }
    }
    function start(m) {
      mode = m; idx = 0; picks = {}; revealed = 0; undoStack = [];
      order = m === "learn" ? set.patients.slice(0, 6)
        : m === "drill" ? Core.shuffle(set.patients.slice()).slice(0, 10)
        : set.patients.slice();
      drawBar(); drawCard();
    }
    function drawCard() {
      panel.innerHTML = "";
      if (idx >= order.length) { finish(); return; }
      const p = order[idx];
      const card = h("div", "labcard");
      card.innerHTML = "<h4>Patient " + (idx + 1) + " of " + order.length + "</h4><p><b>" +
        esc(p.name) + "</b></p>";
      const stepsBox = h("div", "");
      p.steps.forEach((s, i) => {
        const line = h("p", "", (i + 1) + ". " + s);
        line.style.display = i <= revealed ? "" : "none";
        line.dataset.stepLine = "1";
        stepsBox.appendChild(line);
      });
      card.appendChild(stepsBox);
      if (revealed < p.steps.length - 1) {
        const more = h("button", "gbtn alt", "Reveal the next finding");
        more.type = "button";
        more.addEventListener("click", () => { revealed++; drawCard(); });
        card.appendChild(more);
      }
      if (mode === "learn") {
        const coach = h("p", "labnote", "Coach: ask in order — Can they walk? Breathing? Rate over 30 (R)? Pulse/refill (P)? Follows commands (M)? The FIRST failed step decides the tag. Only START-permitted interventions (airway, bleeding control) happen before the tag.");
        card.appendChild(coach);
      }
      const grid = h("div", "labchips");
      TRIAGE_CATS.forEach(([cat, label]) => {
        const b = h("button", "optbtn labchip", label);
        b.type = "button";
        b.addEventListener("click", () => assign(cat));
        grid.appendChild(b);
      });
      card.appendChild(grid);
      if (idx > 0) {
        const u = h("button", "gbtn alt", "↩ Undo last tag");
        u.type = "button";
        u.addEventListener("click", () => {
          const prev = undoStack.pop();
          if (!prev) return;
          delete picks[prev.id]; idx = prev.idx; revealed = 0; drawCard();
        });
        card.appendChild(u);
      }
      panel.appendChild(card);
      lsSet(LS_RUN + ":" + set.id, { mode, idx, picks });
    }
    function assign(cat) {
      const p = order[idx];
      picks[p.id] = cat;
      undoStack.push({ id: p.id, idx });
      const ok = cat === p.cat;
      feed.textContent = (ok ? "✓ " : "✗ Tagged " + cat.toUpperCase() + " — the algorithm says " + p.cat.toUpperCase() + ". ") + p.why +
        (p.step ? " Deciding step: " + p.step + "." : "");
      if (!ok) queueAdd(set.id + ":" + p.id, set.domain); else queueClear(set.id + ":" + p.id);
      idx++; revealed = 0;
      drawCard();
    }
    function finish() {
      lsSet(LS_RUN + ":" + set.id, null);
      const res = Core.triageScore(order, order.map((p) => picks[p.id]));
      const r = recGet(set.id);
      if (mode === "mci" && res.right === res.total) r.triageClean = true;
      r.runs = (r.runs || 0) + 1; recSet(set.id, r);
      const card = h("div", "labcard");
      card.innerHTML = "<h4>" + (res.right === res.total ? "Every patient sorted by the algorithm." :
        res.right >= res.total - 2 ? "One or two to re-walk." : "The steps are the discipline.") +
        "</h4><p>You placed " + res.right + " of " + res.total + " where START places them. " +
        "That is a practice count, not a grade — triage on the day runs on your local protocol, with a team. " +
        "Missed patients are in your review queue for tomorrow.</p>";
      const rb = h("button", "gbtn alt", "Run it again");
      rb.type = "button"; rb.addEventListener("click", () => start(mode));
      card.appendChild(rb);
      panel.innerHTML = ""; panel.appendChild(card);
    }
    drawBar(); start("learn");
  }

  /* ================= Plan Review Find engine (LAB-H, A-4/A-9) ================= */
  function mountFind(mount, plan) {
    mount.innerHTML = "";
    const bar = h("div", "labmodes");
    const stage = h("div", "labstage");
    stage.style.aspectRatio = plan.vb.split(/\s+/).slice(2).join(" / ");
    const prompt = h("p", "labprompt"); prompt.setAttribute("aria-live", "polite");
    const feed = h("p", "labfeed"); feed.setAttribute("role", "status"); feed.setAttribute("aria-live", "polite");
    const panel = h("div", "labpanel");
    mount.append(bar, stage, prompt, feed, panel);
    let mode = "learn", room = plan.segments[0].id, tapped = [], checked = {};
    function elById(id) { return plan.parts.find((e) => e.id === id); }
    function drawStage() {
      const seg = plan.segments.find((s) => s.id === room);
      stage.innerHTML = '<div class="labinner"><svg viewBox="' + esc(seg.box) + '" role="img" aria-label="' +
        esc(plan.title) + " — " + esc(seg.name) + '">' + plan.art + "</svg></div>";
      stage.querySelectorAll("[data-hot]").forEach((n) => n.remove());
      plan.parts.filter((e) => e.room === room).forEach((e) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "labhot"; b.dataset.hot = e.id;
        b.setAttribute("aria-label", mode === "learn" ? e.name : "Plan element — tap to judge");
        const vb = seg.box.split(/\s+/).map(Number);
        b.style.left = ((e.x - vb[0]) / vb[2] * 100) + "%";
        b.style.top = ((e.y - vb[1]) / vb[3] * 100) + "%";
        b.style.width = "48px"; b.style.height = "48px"; b.style.position = "absolute";
        b.style.transform = "translate(-50%,-50%)"; b.style.borderRadius = "50%";
        b.style.background = tapped.includes(e.id) ? "rgba(179,39,30,.35)" : "rgba(37,99,235,.18)";
        b.style.border = "2px solid #22262A";
        b.addEventListener("click", () => onTap(e.id));
        stage.firstChild.style.position = "relative";
        stage.firstChild.appendChild(b);
      });
    }
    function drawBar() {
      bar.innerHTML = "";
      [["learn", "Learn — components named"], ["find", "Find — hunt the violations"]].forEach(([m, label]) => {
        const b = h("button", "labmode" + (mode === m ? " on" : ""), label);
        b.type = "button"; b.addEventListener("click", () => { mode = m; tapped = []; drawBar(); drawRooms(); drawStage(); drawPanel(); });
        bar.appendChild(b);
      });
      if (plan.jobskillsline) {
        const n = h("p", "labnote", plan.jobskillsline);
        bar.appendChild(n);
      }
    }
    function drawRooms() {
      panel.querySelectorAll(".labrooms").forEach((n) => n.remove());
      const nav = h("div", "labchips labrooms");
      plan.segments.forEach((s) => {
        const inRoom = plan.parts.filter((e) => e.room === s.id);
        const f = inRoom.filter((e) => e.violation && tapped.includes(e.id)).length;
        const tv = inRoom.filter((e) => e.violation).length;
        const b = h("button", "optbtn labchip" + (room === s.id ? " picked" : ""), s.name + (mode === "find" ? " (" + f + "/" + tv + " found)" : ""));
        b.type = "button";
        b.addEventListener("click", () => { room = s.id; drawStage(); drawRooms(); });
        nav.appendChild(b);
      });
      panel.prepend(nav);
    }
    function onTap(id) {
      const e = elById(id);
      if (mode === "learn") {
        feed.textContent = e.name + " — " + e.why + (e.cite ? " [" + e.cite + "]" : "");
        return;
      }
      if (!tapped.includes(id)) tapped.push(id);
      if (e.violation) {
        feed.textContent = "✓ FINDING — " + e.name + ". " + e.why + " [" + e.cite + "]";
        queueClear(plan.id + ":" + id);
      } else {
        feed.textContent = "Not a violation — " + e.name + ". " + e.why + (e.cite ? " [" + e.cite + "]" : "") +
          " Discrimination is half the skill: compliant elements are not findings.";
        queueAdd(plan.id + ":" + id, plan.domain);
      }
      drawStage(); drawRooms(); drawPanel();
    }
    function drawPanel() {
      panel.querySelectorAll(".labcheck").forEach((n) => n.remove());
      if (mode !== "find") return;
      const box = h("div", "labcard labcheck");
      const res = Core.findScore(plan, tapped);
      box.innerHTML = "<h4>Room check — " + esc(plan.segments.find((s) => s.id === room).name) + "</h4><p>" +
        res.found.length + " of " + res.totalViolations + " planted findings tapped so far" +
        (res.falseTaps.length ? "; " + res.falseTaps.length + " compliant element(s) tapped (each explained above — not scored against you, logged for discrimination practice)" : "") + ".</p>";
      if (res.missed.length === 0 && res.found.length === res.totalViolations) {
        box.innerHTML += "<p><b>Plan clean — every planted finding caught.</b> Finish with the 5-question closer.</p>";
        const b = h("button", "gbtn", "Finish with the 5-question closer");
        b.type = "button";
        b.addEventListener("click", () => renderCloser(panel, feed, plan.closer, plan.domain));
        box.appendChild(b);
      } else {
        const chk = h("button", "gbtn alt", "Check this plan — reveal what I missed");
        chk.type = "button";
        chk.addEventListener("click", () => {
          const res2 = Core.findScore(plan, tapped);
          feed.textContent = res2.missed.length
            ? "Still planted: " + res2.missed.map((e) => e.name + " (" + e.cite + ")").join(" · ")
            : "Nothing left planted.";
          res2.missed.forEach((e) => queueAdd(plan.id + ":" + e.id, plan.domain));
        });
        box.appendChild(chk);
      }
      panel.appendChild(box);
    }
    prompt.textContent = "Find mode runs room by room, tiled — the overview is navigation; the room is the hunting ground (A-9).";
    drawBar(); drawStage(); drawPanel(); drawRooms();
  }

  /* ================= MAYDAY Transmitter (LAB-F, A-7) ================= */
  function mountMayday(mount, sc) {
    mount.innerHTML = "";
    const feed = h("p", "labfeed"); feed.setAttribute("role", "status"); feed.setAttribute("aria-live", "polite");
    const panel = h("div", "labpanel");
    mount.append(feed, panel);
    let beat = 0, callBeat = -1, fieldAns = {};
    sc.fields.forEach((f) => { fieldAns[f.id] = f.multi ? [] : null; });
    function drawBeat() {
      panel.innerHTML = "";
      if (beat >= sc.beats.length) { drawDebrief(false); return; }
      const b = sc.beats[beat];
      const card = h("div", "labcard");
      card.innerHTML = "<p class='labnote'>" + esc(b.banner) + "</p><p>" + esc(b.prompt) + "</p>";
      b.choices.forEach((c) => {
        const btn = h("button", "gbtn alt", c.t);
        btn.type = "button"; btn.style.display = "block"; btn.style.margin = "8px 0";
        btn.addEventListener("click", () => {
          feed.textContent = c.out;
          if (beat === sc.shouldcall && c.good) callBeat = beat;
          if (c.t === "Open the transmission builder") { drawBuilder(); return; }
          beat++; drawBeat();
        });
        card.appendChild(btn);
      });
      panel.appendChild(card);
    }
    function drawBuilder() {
      panel.innerHTML = "";
      const form = h("div", "labform");
      form.innerHTML = "<p><b>Build the transmission.</b> LUNAR or UCAN — either order is correct, and the choice is never marked wrong (A-7). Your department's format governs on the day.</p>";
      sc.fields.forEach((f) => {
        const wrap = h("div", "labfield");
        wrap.appendChild(h("span", "labflabel", f.label));
        const opts = h("div", "labchips");
        f.options.forEach((o, i) => {
          const picked = fieldAns[f.id] === i;
          const btn = h("button", "optbtn labchip" + (picked ? " picked" : ""), o);
          btn.type = "button";
          btn.addEventListener("click", () => { fieldAns[f.id] = i; drawBuilder(); });
          opts.appendChild(btn);
        });
        wrap.appendChild(opts); form.appendChild(wrap);
      });
      const send = h("button", "gbtn", "Transmit — show the readout");
      send.type = "button";
      send.addEventListener("click", drawReadout);
      form.appendChild(send);
      panel.appendChild(form);
    }
    function drawReadout() {
      const res = Core.scoreTransmission(sc.fields, fieldAns);
      res.elements.forEach((e) => {
        if (e.state !== "hit") queueAdd(sc.id + ":" + e.name, sc.domain); else queueClear(sc.id + ":" + e.name);
      });
      panel.innerHTML = "";
      const card = h("div", "labcard");
      const rows = res.elements.map((e) =>
        "<li>" + (e.unscored ? "•" : e.state === "hit" ? "✓" : e.state === "wrong" ? "✗" : "—") + " <b>" + esc(e.name) + "</b>" +
        (e.unscored ? " — your format, never scored" : e.state === "wrong" ? " — said, but not what the IC needs" : e.state === "missed" ? " — not transmitted" : "") + "</li>").join("");
      card.innerHTML = "<h4>" + esc(res.verdict) + "</h4><ul class='lablist'>" + rows + "</ul>" +
        "<h4>The model transmission</h4><p class='labmodel'>" + esc(sc.model) + "</p>";
      const nx = h("button", "gbtn", "Continue — the self-rescue chain");
      nx.type = "button";
      nx.addEventListener("click", () => { beat = sc.beats.findIndex((b) => b.choices.some((c) => c.t === "Open the transmission builder")) + 1; drawBeat(); });
      card.appendChild(nx);
      panel.appendChild(card);
    }
    function drawDebrief(again) {
      panel.innerHTML = "";
      const card = h("div", "labcard");
      card.innerHTML = "<h4>Structured debrief</h4>" +
        "<p><b>Where the call belonged:</b> beat " + (sc.shouldcall + 1) + " — the low-air moment. " +
        (callBeat === sc.shouldcall ? "You sent it there." : "Re-walk the beats and feel where the window was.") + "</p>" +
        "<ul class='lablist'>" + sc.debrief.map((d) => "<li>" + esc(d) + "</li>").join("") + "</ul>" +
        "<p class='labnote'>Mastery here is a clean re-run: same scenario, call at the right beat, complete transmission.</p>";
      const rb = h("button", "gbtn", "Clean re-run — same scenario");
      rb.type = "button";
      rb.addEventListener("click", () => { beat = 0; callBeat = -1; sc.fields.forEach((f) => { fieldAns[f.id] = null; }); drawBeat(); });
      card.appendChild(rb);
      panel.appendChild(card);
    }
    const intro = h("div", "labcard");
    intro.innerHTML = "<p>" + esc(sc.brief) + "</p><p class='labnote'>Training aid — your department's MAYDAY policy is the standard. No information in this trainer is carried by audio alone: every sound cue prints as a banner of equal prominence (A-7).</p>";
    const go = h("button", "gbtn", "Enter the scenario");
    go.type = "button"; go.addEventListener("click", drawBeat);
    intro.appendChild(go);
    panel.appendChild(intro);
  }

  /* ================= Size-Up Studio player (LAB-A) ================= */
  function mountSizeup(mount, sc, opts) {
    opts = opts || {};
    mount.innerHTML = "";
    const feed = h("p", "labfeed"); feed.setAttribute("role", "status"); feed.setAttribute("aria-live", "polite");
    const panel = h("div", "labpanel");
    mount.append(feed, panel);
    const visited = new Set();
    const fieldAns = {};
    sc.fields.forEach((f) => { fieldAns[f.id] = f.multi ? [] : null; });
    function drawWalk() {
      panel.innerHTML = "";
      const card = h("div", "labcard");
      card.innerHTML = "<p>" + esc(sc.brief) + "</p>" +
        (opts.smoke ? "<p class='labnote'><b>Smoke preset:</b> " + esc(opts.smoke.label) + " — " + esc(opts.smoke.note) + "</p>" : "") +
        (opts.condLabel ? "<p class='labnote'><b>Conditions:</b> " + esc(opts.condLabel) + "</p>" : "") +
        "<p>Walk the building. The report unlocks when all four sides have been read — a size-up that skips a side is a report with a hole.</p>";
      const tabs = h("div", "labchips");
      sc.sides.forEach((sd) => {
        const b = h("button", "optbtn labchip" + (visited.has(sd.id) ? " picked" : ""), sd.name + (visited.has(sd.id) ? " ✓" : ""));
        b.type = "button";
        b.addEventListener("click", () => drawSide(sd));
        tabs.appendChild(b);
      });
      card.appendChild(tabs);
      if (visited.size === 4) {
        const go = h("button", "gbtn", "All four sides read — compose the report");
        go.type = "button"; go.addEventListener("click", drawComposer);
        card.appendChild(go);
      }
      panel.appendChild(card);
    }
    function drawSide(sd) {
      visited.add(sd.id);
      panel.innerHTML = "";
      const card = h("div", "labcard");
      card.innerHTML = "<h4>" + esc(sd.name) + "</h4>" +
        '<div class="labstage" style="aspect-ratio:400/300"><div class="labinner"><svg viewBox="0 0 400 300" role="img" aria-label="' +
        esc(sd.name) + '">' + sd.art + "</svg></div></div>" +
        "<p>" + esc(sd.obs) + "</p><p class='labnote'>Illustration — an original Desk scene drawing, labeled as illustration. Scene art is a teaching drawing, never a photograph of a real incident (§5).</p>";
      const back = h("button", "gbtn alt", "Back to the walk (" + visited.size + "/4 sides)");
      back.type = "button"; back.addEventListener("click", drawWalk);
      card.appendChild(back);
      panel.appendChild(card);
    }
    function drawComposer() {
      panel.innerHTML = "";
      const form = h("div", "labform");
      form.innerHTML = "<p><b>Compose the size-up report.</b> The structured fields are what the Desk can check (§2 coverage rubric); the transmission is kept unscored for the model comparison.</p>";
      sc.fields.forEach((f) => {
        const wrap = h("div", "labfield");
        wrap.appendChild(h("span", "labflabel", f.label));
        const optsBox = h("div", "labchips");
        f.options.forEach((o, i) => {
          const picked = f.multi ? fieldAns[f.id].includes(i) : fieldAns[f.id] === i;
          const btn = h("button", "optbtn labchip" + (picked ? " picked" : ""), o);
          btn.type = "button";
          btn.addEventListener("click", () => {
            if (f.multi) { const a = fieldAns[f.id]; const at = a.indexOf(i); if (at >= 0) a.splice(at, 1); else a.push(i); }
            else fieldAns[f.id] = i;
            drawComposer();
          });
          optsBox.appendChild(btn);
        });
        wrap.appendChild(optsBox); form.appendChild(wrap);
      });
      const send = h("button", "gbtn", "Review my report");
      send.type = "button";
      send.addEventListener("click", () => {
        panel.innerHTML = "";
        const c = h("div", "labcard");
        c.innerHTML = "<h4>Self-critique first (A-5d)</h4><p>Read your report once as the next company hearing it. What is missing that they need? Commit to the critique — then take the readout.</p>";
        const s2 = h("button", "gbtn", "Show the readout");
        s2.type = "button"; s2.addEventListener("click", drawReadout);
        c.appendChild(s2); panel.appendChild(c);
      });
      form.appendChild(send);
      panel.appendChild(form);
    }
    function drawReadout() {
      const res = Core.scoreTransmission(sc.fields, fieldAns);
      res.elements.forEach((e) => {
        if (e.state !== "hit") queueAdd(sc.id + ":" + e.name, sc.domain); else queueClear(sc.id + ":" + e.name);
      });
      panel.innerHTML = "";
      const card = h("div", "labcard");
      const rows = res.elements.map((e) =>
        "<li>" + (e.state === "hit" ? "✓" : e.state === "wrong" ? "✗" : "—") + " <b>" + esc(e.name) + "</b>" +
        (e.state === "wrong" ? " — reported, but read wrong" : e.state === "missed" ? " — not reported" : "") + "</li>").join("");
      card.innerHTML = "<h4>" + esc(res.verdict) + "</h4><ul class='lablist'>" + rows + "</ul>" +
        "<h4>The model size-up</h4><p class='labmodel'>" + esc(sc.model) + "</p><p>" + esc(sc.notes) + "</p>" +
        "<p class='labnote'>" + esc(sc.smokeNote) + "</p>" +
        (opts.assigned ? "<p class='labnote'><b>Assigned run:</b> you have seen the full readout and the full model — that was the deal (RUN FIRST, REVEAL FULLY). Saving this run and keeping its miss-queue is what an account is for.</p>" : "");
      const rb = h("button", "gbtn alt", "Walk it again");
      rb.type = "button"; rb.addEventListener("click", () => { visited.clear(); sc.fields.forEach((f) => { fieldAns[f.id] = f.multi ? [] : null; }); drawWalk(); });
      card.appendChild(rb);
      panel.appendChild(card);
    }
    drawWalk();
  }

  /* ================= Studio configurator (LAB-A, A-5) ================= */
  function mountStudio(mount, studio, sizeups) {
    mount.innerHTML = "";
    const panel = h("div", "labpanel");
    mount.appendChild(panel);
    const bases = sizeups;
    let sel = { base: 0, smoke: 2, cond: 0 };
    const saved = lsGet("pd_lab_studio_last", null);
    if (saved && bases[saved.base]) sel = saved;
    function draw() {
      panel.innerHTML = "";
      const card = h("div", "labcard");
      card.innerHTML = "<h4>Build a scenario — four taps, no forms</h4><p class='labnote'>" + esc(studio.rule) + "</p>";
      const mk = (label, items, key, fmt) => {
        const wrap = h("div", "labfield");
        wrap.appendChild(h("span", "labflabel", label));
        const box = h("div", "labchips");
        items.forEach((it, i) => {
          const b = h("button", "optbtn labchip" + (sel[key] === i ? " picked" : ""), fmt(it, i));
          b.type = "button";
          if (it.built === false) { b.disabled = true; b.title = it.note || ""; }
          b.addEventListener("click", () => { sel[key] = i; draw(); });
          box.appendChild(b);
        });
        wrap.appendChild(box); card.appendChild(wrap);
      };
      mk("1 · Archetype", studio.archetypes, "base", (a) => a.name);
      const builtBases = bases.map((b, i) => ({ b, i })).filter((x) => x.b.archetype === studio.archetypes[sel.base].name || studio.archetypes[sel.base].id === "ranch");
      const locWrap = h("div", "labfield");
      locWrap.appendChild(h("span", "labflabel", "2 · Fire location (authored bases)"));
      const locBox = h("div", "labchips");
      bases.forEach((b, i) => {
        const btn = h("button", "optbtn labchip" + (sel.baseIdx === i ? " picked" : ""), b.location + " — " + b.title.replace("Size-Up Studio — ", ""));
        btn.type = "button";
        btn.addEventListener("click", () => { sel.baseIdx = i; draw(); });
        locBox.appendChild(btn);
      });
      locWrap.appendChild(locBox); card.appendChild(locWrap);
      mk("3 · Smoke preset", studio.smokes, "smoke", (s) => s.label);
      mk("4 · Conditions", studio.conditions, "cond", (c) => c.label);
      const baseIdx = sel.baseIdx != null ? sel.baseIdx : 0;
      const code = Core.studioEncode(baseIdx, sel.smoke, sel.cond);
      const link = "demo.html#studio-" + code;
      const out = h("div", "labcard");
      out.innerHTML = "<p><b>Scenario code:</b> <span style='font-size:1.3rem;letter-spacing:.15em'>" + esc(code) + "</span></p>" +
        "<p>Hand it to the crew as a tappable link first, QR second, typed code (grouped 3-3) as fallback. The run opens instantly — no account, no install — and reveals fully (A-5c).</p>" +
        "<p><a class='btn alt' href='" + esc(link) + "'>Open this scenario →</a></p>";
      const dup = h("button", "gbtn alt", "Duplicate last, change one thing");
      dup.type = "button"; dup.addEventListener("click", draw);
      const rnd = h("button", "gbtn alt", "🎲 One-tap randomize");
      rnd.type = "button";
      rnd.addEventListener("click", () => {
        sel.baseIdx = Math.floor(Math.random() * bases.length);
        sel.smoke = Math.floor(Math.random() * studio.smokes.length);
        sel.cond = Math.floor(Math.random() * studio.conditions.length);
        draw();
      });
      const sotd = h("button", "gbtn alt", "Scenario of the day");
      sotd.type = "button";
      sotd.addEventListener("click", () => {
        const d = Core.studioDaily(bases.length);
        sel.baseIdx = d.base; sel.smoke = d.smoke; sel.cond = d.cond; draw();
      });
      card.append(out, dup, rnd, sotd);
      lsSet("pd_lab_studio_last", sel);
      panel.appendChild(card);
      // Live preview + run: the same player the crew gets.
      const prevTitle = h("h4", "", "Live preview — the student's run");
      panel.appendChild(prevTitle);
      const prev = h("div", "");
      panel.appendChild(prev);
      mountSizeup(prev, bases[baseIdx], { smoke: studio.smokes[sel.smoke], condLabel: studio.conditions[sel.cond].label, assigned: true });
    }
    draw();
  }

  /* ================= boot ================= */
  function allActivities(data) {
    const out = { packs: [], circuits: [], radios: [], bottles: [], triages: [], plans: [], maydays: [], sizeups: [], kits: [], studio: null };
    ["member", "plus"].forEach((t) => {
      const d = data && data[t];
      if (!d) return;
      out.packs = out.packs.concat(d.packs || []);
      out.circuits = out.circuits.concat(d.circuits || []);
      out.radios = out.radios.concat(d.radios || []);
      out.bottles = out.bottles.concat(d.bottles || []);
      out.triages = out.triages.concat(d.triages || []);
      out.plans = out.plans.concat(d.plans || []);
      out.maydays = out.maydays.concat(d.maydays || []);
      out.sizeups = out.sizeups.concat(d.sizeups || []);
      out.kits = out.kits.concat(d.kits || []);
      if (d.studio) out.studio = d.studio;
    });
    return out;
  }
  function labSlices() {
    let m = null, p = null;
    try { m = (typeof LABM !== "undefined") ? LABM : null; } catch (e) {}
    try { p = (typeof LABP !== "undefined") ? LABP : null; } catch (e) {}
    return { member: m, plus: p };
  }
  function boot() {
    const data = labSlices();
    if (!data.member && !data.plus) return;
    const acts = allActivities(data);
    acts.packs.forEach((p) => {
      const m = document.getElementById("mount-pack-" + p.id);
      if (m) { if (p.kind === "order") mountOrderPack(m, p); else mountLabelPack(m, p); }
    });
    acts.circuits.forEach((c) => {
      const m = document.getElementById("mount-circuit-" + c.id);
      if (m) mountCircuit(m, c);
    });
    acts.radios.forEach((r) => {
      const m = document.getElementById("mount-radio-" + r.id);
      if (m) mountRadio(m, r);
    });
    acts.bottles.forEach((bt) => {
      const m = document.getElementById("mount-bottle-" + bt.id);
      if (m) mountBottle(m, bt);
    });
    acts.triages.forEach((tr) => {
      const m = document.getElementById("mount-triage-" + tr.id);
      if (m) mountTriage(m, tr);
    });
    acts.plans.forEach((pl) => {
      const m = document.getElementById("mount-plan-" + pl.id);
      if (m) mountFind(m, pl);
    });
    acts.maydays.forEach((md) => {
      const m = document.getElementById("mount-mayday-" + md.id);
      if (m) mountMayday(m, md);
    });
    acts.sizeups.forEach((su) => {
      const m = document.getElementById("mount-sizeup-" + su.id);
      if (m) mountSizeup(m, su);
    });
    acts.kits.forEach((k) => {
      const m = document.getElementById("mount-kit-" + k.id);
      if (m) mountKit(m, k);
    });
    const studioMount = document.getElementById("mount-studio");
    if (studioMount && acts.studio && acts.sizeups.length) mountStudio(studioMount, acts.studio, acts.sizeups);
    // Assigned run: lab.html#studio-<code> opens the coded scenario in
    // the assigned mount, full reveal, no gate (A-5c).
    const am = document.getElementById("mount-assigned");
    if (am && acts.sizeups.length && location.hash.indexOf("#studio-") === 0) {
      const dec = Core.studioDecode(location.hash.slice("#studio-".length), acts.sizeups.length);
      if (dec && acts.studio) {
        mountSizeup(am, acts.sizeups[dec.base], { smoke: acts.studio.smokes[dec.smoke], condLabel: acts.studio.conditions[dec.cond].label, assigned: true });
        if (am.scrollIntoView) am.scrollIntoView();
      }
    }
    const dueEl = document.getElementById("lab-due");
    if (dueEl) {
      const due = queueDue();
      if (due.length) {
        dueEl.innerHTML = "<p><b>↻ Due at the Desk — " + due.length + " Lab item" +
          (due.length === 1 ? "" : "s") + " waiting.</b> Misses resurface a day later as Recall prompts — " +
          "open the pack or circuit and start a Recall run; due items lead it.</p>";
      } else {
        dueEl.innerHTML = "<p>Nothing due. Misses from Lab runs land here a day later, ready for a Recall round.</p>";
      }
    }
  }
  function bootAll() {
    boot();
    // Locked mounts (tier not unlocked on this device) get an honest note
    // inside their (already dimmed, inert) .live block.
    if (document.querySelectorAll) document.querySelectorAll(
      '[id^="mount-pack-"],[id^="mount-circuit-"],[id^="mount-radio-"],[id^="mount-bottle-"],[id^="mount-triage-"],[id^="mount-plan-"],[id^="mount-mayday-"],[id^="mount-sizeup-"],[id^="mount-kit-"]').forEach((m) => {
      if (!m.innerHTML) m.innerHTML = "<p class='labnote'>🔒 Unlock with your account on this device to play — Lab content ships encrypted and opens only for its tier.</p>";
    });
    const dueEl = document.getElementById("lab-due");
    if (dueEl && !dueEl.innerHTML) dueEl.innerHTML = "<p>Nothing due.</p>";
  }
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootAll);
    else bootAll();
    // The vault unlock flips the body tier class — re-boot so freshly
    // decrypted Lab data renders without a reload.
    if (typeof MutationObserver !== "undefined" && document.body) {
      let last = document.body.className;
      new MutationObserver(() => {
        if (document.body.className !== last) { last = document.body.className; bootAll(); }
      }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    }
  }
})();
