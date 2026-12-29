"use client";
/**
 * Training Lab — The Bottle (FG-1): SCBA air management played as a
 * felt resource. React port of the static engine's mountBottle
 * (files/site/lab.js): a sequence of one-thumb decisions (work a card,
 * move, or start out) whose costs drain a live gauge in real time.
 * All air math lives in the pure core (lib/lab-core.ts) — this
 * component owns only the clock, the DOM, and storage. The clock
 * feeds elapsed seconds into bottleWorkTick; it pauses while the tab
 * is hidden (interruption armor, A-4). Runs autosave at decision
 * points only, under the same localStorage keys as the site/app
 * engines. No miss-queue entries: the readout and the personal best
 * are this game's return loop (recorded deviation, FG-1 build record).
 *
 * State note: the core mutates its state objects, so the live objects
 * ride in refs (handlers/effects only — never read during render) and
 * every mutation is followed by a shallow-copy sync into useState,
 * which is what render reads.
 */
import { useEffect, useRef, useState } from "react";
import type { LabBottle } from "@/lib/lab-data";
import {
  bottleCardAvail, bottleExits, bottleExitPlan, bottleReadout, bottleStart,
  bottleVerdict, bottleWork, bottleWorkNow, bottleWorkTick,
  type BottleState, type BottleWorkState, type LabRecord,
} from "@/lib/lab-core";

const LS_R = "pd_lab_rec_v1", LS_RUN = "pd_lab_run_v1";
function lsGet<T>(k: string, d: T): T {
  try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; }
}
function lsSet(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
function recGet(id: string): LabRecord { return lsGet<Record<string, LabRecord>>(LS_R, {})[id] || {}; }
function recSet(id: string, rec: LabRecord) { const all = lsGet<Record<string, LabRecord>>(LS_R, {}); all[id] = rec; lsSet(LS_R, all); }

const RATE_SHORT: Record<string, string> = { move: "moving draw", work: "working draw", heavy: "heavy draw" };
type Phase = "intro" | "decide" | "work" | "over";

function fmtClock(s: number): string {
  const t = Math.max(0, Math.round(s));
  return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
}

export default function BottleGame({ bottle: b }: { bottle: LabBottle }) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [feed, setFeed] = useState("");
  const [rec, setRec] = useState<LabRecord>({});
  const [hasSave, setHasSave] = useState(false);
  const [st, setSt] = useState<BottleState | null>(null);
  const [w, setW] = useState<BottleWorkState | null>(null);
  const [workSeq, setWorkSeq] = useState(0);
  const phaseRef = useRef<Phase>("intro");
  const stRef = useRef<BottleState | null>(null);
  const wRef = useRef<BottleWorkState | null>(null);
  const lastRef = useRef(0);
  const zoneById: Record<string, (typeof b.zones)[number]> = {};
  b.zones.forEach((z) => { zoneById[z.id] = z; });

  function sync() {
    if (stRef.current) { const s = { ...stRef.current }; stRef.current = s; setSt(s); }
    if (wRef.current) { const ww = { ...wRef.current }; wRef.current = ww; setW(ww); }
    else setW(null);
  }
  function saveRun() {
    // Decision AND beat both persist: a closed tab resumes mid-beat
    // with the air already spent still spent — closing the page is
    // never an undo (exploit-hunt cure, FG-1 build record).
    const s = stRef.current;
    if (s && !s.over) lsSet(LS_RUN + ":" + b.id, { bottle: s, work: wRef.current });
    else if (!s || s.over) lsSet(LS_RUN + ":" + b.id, null);
  }

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setRec(recGet(b.id));
      const saved = lsGet<{ bottle: BottleState } | null>(LS_RUN + ":" + b.id, null);
      setHasSave(!!(saved && saved.bottle && !saved.bottle.over));
    });
    return () => cancelAnimationFrame(raf);
  }, [b.id]);

  /* The work clock: runs only in the work phase; each 100ms tick feeds
     real elapsed seconds into the core. Hidden-tab time spends no air. */
  useEffect(() => {
    if (phase !== "work") return;
    lastRef.current = performance.now();
    const id = setInterval(() => {
      const s = stRef.current, ww = wRef.current;
      if (!s || !ww) return;
      const now = performance.now();
      if (document.hidden) { lastRef.current = now; return; }
      const dt = Math.min(0.5, (now - lastRef.current) / 1000);
      lastRef.current = now;
      const res = bottleWorkTick(b, s, ww, dt);
      if (!res.done) saveRun(); // mid-beat persistence: spent air stays spent
      if (res.done) {
        wRef.current = null;
        if (s.over) { finishRun(); return; }
        setFeed("Done. " + Math.round(s.psi) + " psi in the bottle.");
        saveRun();
        phaseRef.current = "decide";
        setPhase("decide");
      }
      sync();
    }, 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, workSeq, b]);

  function startRun(resume: boolean) {
    const saved = resume ? lsGet<{ bottle: BottleState; work: BottleWorkState | null } | null>(LS_RUN + ":" + b.id, null) : null;
    stRef.current = saved && saved.bottle && !saved.bottle.over ? saved.bottle : bottleStart(b);
    wRef.current = saved && saved.work && !stRef.current.over ? saved.work : null;
    setFeed(resume ? "Resumed — the bottle kept the air you left it." : "");
    if (wRef.current) { phaseRef.current = "work"; setPhase("work"); setWorkSeq((n) => n + 1); }
    else { phaseRef.current = "decide"; setPhase("decide"); }
    if (!resume) saveRun();
    sync();
  }
  /* A decision is only honored from the decision phase, and only if
     it is still true of the state it was offered against — a stale
     control cannot teleport the player or silently replace a running
     beat and leave its air out of the ledger (play-test finding). */
  function workStillValid(work: BottleWorkState): boolean {
    const s = stRef.current;
    if (!s || s.over) return false;
    if (work.kind === "card") return !!work.card && bottleCardAvail(b, s, work.card);
    if (work.kind === "leg") {
      const e = bottleExits(b, s.zone).find((x) => x.to === work.to);
      if (!e) return false;
      const secs = s.carrying ? e.secs * b.dragFactor : e.secs;
      const rate = s.carrying ? b.dragRate : e.rate;
      return work.secs === secs && work.rate === rate;
    }
    if (work.kind === "exit") return s.zone !== "door";
    return false;
  }
  function beginWork(work: BottleWorkState | null) {
    if (!work || phaseRef.current !== "decide" || !workStillValid(work)) return;
    wRef.current = work;
    saveRun(); // the decision is committed the moment it is made
    phaseRef.current = "work";
    setPhase("work");
    setWorkSeq((n) => n + 1);
    sync();
  }
  function stopWork() {
    const s = stRef.current, ww = wRef.current;
    if (!s || !ww || ww.kind === "exit") return;
    // air already spent stays spent; the partial beat joins the ledger
    s.log.push({ label: "Stopped early — " + ww.label, kind: ww.kind,
      secs: Math.round(ww.spent * 10) / 10, rate: ww.rate,
      psiAfter: Math.round(s.psi), zoneAfter: s.zone,
      carryingAfter: s.carrying, dried: false });
    wRef.current = null;
    setFeed("Stopped. The air that work used is used — now get out.");
    if (s.zone === "door") { s.over = true; s.outcome = "out"; finishRun(); return; }
    phaseRef.current = "decide"; // between beats: the exit decision is a decision
    beginWork(bottleWork(b, s, { kind: "exit" }));
  }
  function finishRun() {
    const s = stRef.current;
    if (!s) return;
    wRef.current = null;
    lsSet(LS_RUN + ":" + b.id, null);
    setHasSave(false);
    const ro = bottleReadout(b, s);
    const r = recGet(b.id);
    r.runs = (r.runs || 0) + 1;
    if (ro.outcome === "out" && (!r.bestMargin || ro.marginPsi > r.bestMargin)) r.bestMargin = ro.marginPsi;
    if (ro.outcome === "dry") r.dryRuns = (r.dryRuns || 0) + 1;
    recSet(b.id, r); setRec(r);
    phaseRef.current = "over";
    setPhase("over");
    sync();
  }

  /* ---------- derived display (render reads state only) ---------- */
  const psi = st ? Math.max(0, Math.round(st.psi)) : b.model.cylinderPsi;
  const pct = Math.max(0, Math.min(100, (psi / b.model.cylinderPsi) * 100));
  const low = psi <= b.model.alarmPsi;
  let status: string;
  if (!st) status = "A full bottle: " + b.model.cylinderPsi + " psi. You start at the front door.";
  else if (st.over) status = st.outcome === "out" ? "Out — " + psi + " psi at the door." : "The bottle is empty.";
  else {
    status = psi + " psi · " + zoneById[st.zone].name + " · " + fmtClock(st.elapsed) + " inside" +
      (st.carrying ? " · victim with you" : "");
    if (phase === "decide") {
      const plan = bottleExitPlan(b, st.zone, st.carrying);
      if (plan && st.zone !== "door") status += " · air to get out from here: about " + Math.round(plan.costPsi) + " psi";
    }
  }
  const workNow = phase === "work" && w ? bottleWorkNow(b, w) : null;
  const ro = phase === "over" && st ? bottleReadout(b, st) : null;
  const verdict = ro ? bottleVerdict(b, ro) : null;
  const plan = phase === "decide" && st ? bottleExitPlan(b, st.zone, st.carrying) : null;

  return (
    <div>
      <div className="labmodes">
        <button type="button" className="gbtn" onClick={() => startRun(false)}>
          {phase === "intro" ? "Start the run — full bottle" : "Restart — fresh bottle"}
        </button>
        {phase === "intro" && hasSave && (
          <button type="button" className="gbtn alt" onClick={() => startRun(true)}>Resume the saved run</button>
        )}
        {rec.bestMargin
          ? <span className="labrec">Best exit on this device: out with {rec.bestMargin} psi at the door{rec.runs ? " · " + rec.runs + " run" + (rec.runs === 1 ? "" : "s") : ""}.</span>
          : rec.runs
            ? <span className="labrec">{rec.runs} run{rec.runs === 1 ? "" : "s"} on this device — no exit with air yet. The gauge is the lesson.</span>
            : null}
      </div>

      <div className="labstage labbottle" style={{ aspectRatio: "400 / 260" }}>
        <div className="labinner">
          <svg viewBox="0 0 400 260" role="img" aria-label={b.title + " floor plan"}
            dangerouslySetInnerHTML={{ __html: b.art }} />
          {b.zones.map((z) => (
            <span key={z.id} className="bzone" style={{ left: `${(z.x / 400) * 100}%`, top: `${(z.y / 260) * 100}%` }}>
              <span className="bzonedot" /><span className="bzonename">{z.name}</span>
            </span>
          ))}
          {st && (
            <div className="labtoken btoken" title={st.carrying ? "You — with the victim" : "You"}
              style={{ left: `${(zoneById[st.zone].x / 400) * 100}%`, top: `${(zoneById[st.zone].y / 260) * 100}%` }} />
          )}
        </div>
      </div>

      <div className="bgauge-wrap">
        <div className={"bgauge" + (low && st && !st.over ? " low" : "")} aria-hidden="true">
          <div className="bgauge-fill" style={{ width: pct + "%" }} />
          <span className="bgauge-tick" style={{ left: "33.33%" }} />
          <span className="bgauge-tick" style={{ left: "66.66%" }} />
        </div>
        <div className="bgauge-scale">
          <span>Empty</span><span>Reserve third</span><span>Working air</span><span>{b.model.cylinderPsi} psi — full</span>
        </div>
        <p className="bstatus">{status}</p>
      </div>

      <p className={st && st.alarm && !st.over ? "balarm" : undefined} role="alert" style={st && st.alarm && !st.over ? undefined : { margin: 0 }}>
        {st && st.alarm && !st.over
          ? "🔔 LOW-AIR ALARM — you are in your reserve third. From here, the next decision is the exit decision."
          : ""}
      </p>

      <p className="labprompt">
        <span aria-live="polite">
          {phase === "intro" && "One bottle, one job, and a gauge that only moves one way."}
          {phase === "decide" && st && "You are in the " + zoneById[st.zone].name + ". Next decision:"}
          {phase === "work" && workNow && w && st && (w.kind === "exit" ? (st.carrying ? "Dragging out — " : "Heading out — ") : "Working — ") + workNow.label + " · "}
        </span>
        {phase === "work" && workNow && w && st && <span aria-live="off">{Math.ceil(workNow.left) + "s left · "}</span>}
        {phase === "work" && workNow && w && st && <span aria-live="polite">{RATE_SHORT[workNow.rate]}</span>}
      </p>
      <p className="labfeed" role="status" aria-live="polite">{feed}</p>

      {phase === "decide" && st && (
        <div className="labchips">
          {b.cards.filter((c) => bottleCardAvail(b, st, c)).map((c) => (
            <button key={c.id} type="button" className="optbtn labchip bchoice"
              onClick={() => beginWork(bottleWork(b, st, { kind: "card", card: c, label: c.label, secs: c.secs, rate: c.rate }))}>
              <b>{c.label}</b> — {c.secs}s · {RATE_SHORT[c.rate]}
              {c.need ? <> · <span className="bneed">the job</span></> : null}
              <span className="bdetail">{c.detail}</span>
            </button>
          ))}
          {bottleExits(b, st.zone).map((e) => {
            const secs = st.carrying ? e.secs * b.dragFactor : e.secs;
            const rate = st.carrying ? b.dragRate : e.rate;
            return (
              <button key={e.to} type="button" className="optbtn labchip bchoice"
                onClick={() => beginWork(bottleWork(b, st, { kind: "leg", to: e.to, label: (st.carrying ? "Drag to " : "Move to ") + zoneById[e.to].name, secs, rate }))}>
                <b>{st.carrying ? "Drag to " : "Move to "}{zoneById[e.to].name}</b> — {Math.round(secs)}s · {RATE_SHORT[rate]}
              </button>
            );
          })}
          {st.zone === "door" ? (
            <button type="button" className="gbtn bexit"
              onClick={() => { st.over = true; st.outcome = "out"; finishRun(); }}>
              Step back out — end the run
            </button>
          ) : plan ? (
            <button type="button" className="gbtn bexit"
              onClick={() => beginWork(bottleWork(b, st, { kind: "exit" }))}>
              {st.carrying ? "Drag the victim out" : "Head for the door"} — {Math.round(plan.secs)}s · about {Math.round(plan.costPsi)} psi of air
            </button>
          ) : null}
        </div>
      )}
      {phase === "work" && w && w.kind !== "exit" && (
        <div className="labchips">
          <button type="button" className="gbtn alt bstop" onClick={stopWork}>Stop — head for the door</button>
        </div>
      )}

      {phase === "intro" && (
        <div className="labcard">
          <h4>The job</h4>
          <p>{b.scene}</p>
          <h4>The model, printed plainly</h4>
          <p>
            A 45-minute cylinder at <b>{b.model.cylinderPsi} psi</b> — about {b.model.liters} liters of air.
            Your draw: {b.model.rateLabels.move} · {b.model.rateLabels.work} · {b.model.rateLabels.heavy}.
            The <b>rule of thirds</b>: the first third works you in, the second works you out, the last
            third — below {b.model.alarmPsi} psi — is reserve, and that is where your low-air alarm sounds.
            Every number the readout prints is computed from this model and your choices; nothing is
            padded, nothing is rounded in your favor.
          </p>
          <p>
            How a run works: pick the next job, the move, or the way out — one thumb, one decision at a
            time — and watch the gauge while the work runs. The air it would take to get out from where
            you stand is printed under the gauge at every decision. Find the victim and the way out
            becomes a drag: slower, heavier, and there is no putting the victim down.
          </p>
          <p className="labnote">
            A teaching model built to the standard — not a simulation of your department&apos;s SCBA.
            Your equipment, your air checks, and your SOPs govern on the real floor.
          </p>
        </div>
      )}

      {phase === "over" && st && ro && verdict && (
        <div className="labcard">
          <h4>{verdict.head}</h4>
          <p>{verdict.body}</p>
          <p>
            <b>The run, in numbers:</b> {ro.secsInside} seconds inside ·{" "}
            {ro.outcome === "out" ? ro.marginPsi + " psi at the door" : "the bottle empty"} · work done:{" "}
            {ro.needDone.length ? ro.needDone.join("; ") : "none of the required work"}
            {ro.needMissed.length ? " · never done: " + ro.needMissed.join("; ") : ""}
          </p>
          {ro.alarmAt != null ? (
            <p>
              Your low-air alarm sounded at {fmtClock(ro.alarmAt)} —{" "}
              {ro.outcome === "out"
                ? "you worked " + ro.workedAfterAlarm + " more seconds after it before starting out."
                : "the bottle emptied at " + fmtClock(ro.secsInside) + "."}
            </p>
          ) : (
            <p>Your low-air alarm never sounded — you were out, or done, before the reserve third.</p>
          )}
          {st.log.length > 0 && (
            <>
              <h4>The decision ledger</h4>
              <ol className="labsteps">
                {st.log.map((e, i) => (
                  <li key={i}>
                    <b>{e.label}</b> — {e.secs}s · {e.psiAfter} psi left
                    {e.dried ? <> · <b>the bottle emptied here</b></> : null}
                  </li>
                ))}
              </ol>
            </>
          )}
          <p>
            <b>The rule, restated:</b> one third of the bottle works you in, one third works you out, and
            one third is reserve — the alarm at {b.model.alarmPsi} psi is the sound of the reserve
            starting. When it sounds, the next decision is the exit decision.
          </p>
          <p className="pairline">{b.pairline}</p>
          <p>
            <button type="button" className="gbtn" onClick={() => startRun(false)}>Run it again — fresh bottle</button>
          </p>
        </div>
      )}
    </div>
  );
}
