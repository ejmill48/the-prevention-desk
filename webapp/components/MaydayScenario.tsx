"use client";
/**
 * Training Lab — MAYDAY Transmitter, Script Batch 1 runner (LAB-F).
 * The three-act structure of MAYDAY-GAME-SPEC-2026-10-25.md: (1) Call it
 * or not — declare at any beat, a declaration is never scored wrong;
 * (2) Compose the transmission — LUNAR or UCAN, the department-format
 * rule on screen; (3) The chain after the call. All scoring runs
 * through the pure functions in lib/mayday-batch1.ts (the same
 * functions the audit harness exercises), so the played math and the
 * proven math are one path. Recording follows the Lab device pattern:
 * pd_lab_queue_v1 (missed elements), pd_lab_rec_v1 (runs / clean runs),
 * pd_lab_run_v1 (in-progress autosave) — device-local training-aid data,
 * never a server attempt; nothing here touches Bureau consent data and
 * no seat tag ever attaches to a Lab run.
 */
import { useMemo, useRef, useState } from "react";
import {
  ACT2_RULE, CLOSING_FRAME, act1Choose, act1Start, chainChoose, chainStart,
  evaluateRun, fieldsFor,
  type Act1State, type ChainPick, type ChainState, type MaydayScenarioB1,
} from "@/lib/mayday-batch1";
import { useScenarioTelemetry } from "@/components/ScenarioTelemetry";
import { displayPermutation } from "@/lib/option-permutation";
import { useHydrated } from "@/lib/use-hydrated";
import { persistVerified } from "@/lib/device-stores";

const LS_Q = "pd_lab_queue_v1", LS_R = "pd_lab_rec_v1", LS_RUN = "pd_lab_run_v1";

/* Inc192 autosave-durability cure: every device store here reads
 * tri-state and writes verified. Only a genuinely absent key is
 * valid-empty; a thrown read or unparseable/shape-invalid bytes are
 * UNCERTAIN — never conflated with empty, never overwritten. Writes
 * go through persistVerified (exact-match readback, rollback/fence
 * on mismatch): a thrown or silently dropped write is not a save,
 * and no phase/format/answer/chain advance, queue/rec mutation,
 * telemetry completion, or summary rides on an unverified one. */
type StoreRead<T> =
  | { kind: "ok"; value: T; raw: string | null }
  | { kind: "uncertain" };

function isPlainRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function readRecord<T>(k: string): StoreRead<Record<string, T>> {
  let raw: string | null;
  try { raw = localStorage.getItem(k); } catch { return { kind: "uncertain" }; }
  if (raw === null) return { kind: "ok", value: {}, raw: null };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainRecord(parsed)) return { kind: "uncertain" };
    return { kind: "ok", value: parsed as Record<string, T>, raw };
  } catch { return { kind: "uncertain" }; }
}

/* Expected-preimage merge: re-read the shared record, preserve every
 * other scenario's (and any unknown) key, verified-write the merge.
 * True only on VERIFIED_SAVED. */
function mutateRecord<T>(k: string, mutate: (all: Record<string, T>) => void): boolean {
  const cur = readRecord<T>(k);
  if (cur.kind !== "ok") return false;
  const next = { ...cur.value };
  mutate(next);
  return persistVerified(k, JSON.stringify(next)) === "VERIFIED_SAVED";
}

function queueAdd(key: string, tag: string): boolean {
  const d = new Date(); d.setDate(d.getDate() + 1);
  const due = d.toISOString().slice(0, 10);
  return mutateRecord<{ due: string; tag: string }>(LS_Q, (q) => { q[key] = { due, tag: tag || "" }; });
}
function queueClear(key: string): boolean {
  const cur = readRecord<unknown>(LS_Q);
  if (cur.kind !== "ok") return false;
  if (!(key in cur.value)) return true;
  return mutateRecord<unknown>(LS_Q, (q) => { delete q[key]; });
}
interface LabRec { runs?: number; cleanRuns?: string[]; bankedRunId?: string }
function recRead(id: string): StoreRead<LabRec> {
  const all = readRecord<LabRec>(LS_R);
  if (all.kind !== "ok") return all;
  const rec = all.value[id];
  return { kind: "ok", value: isPlainRecord(rec) ? rec : {}, raw: all.raw };
}

type Phase = "intro" | "act1" | "act2" | "readout" | "act3" | "summary";
interface Snapshot { phase: Phase; act1: Act1State; format: "LUNAR" | "UCAN" | null; answers: Record<string, number | number[] | null>; chain: ChainState; runId?: string; queuePending?: boolean; finishPending?: boolean }
interface RunView extends Snapshot { feed: string }

/* Inc390 transaction cure (Slappy2 expanded 28/32): a multi-store
 * action first persists a durable intent in the run snapshot itself
 * (queuePending / finishPending, keyed by a per-run runId), only then
 * mutates the queue/records, then commits/clears. A fault at any step
 * therefore leaves either nothing changed or a resumable intent that
 * reconciles exactly once after reload — never a partial commit
 * ahead of a failed phase write, never a banked record ahead of a
 * failed clear, never a duplicate bank on cold retry. */
function mintRunId(): string {
  return "run-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}
function snapOf(base: Snapshot, phase: Phase, over: Partial<Snapshot> = {}): Snapshot {
  return { phase, act1: base.act1, format: base.format, answers: base.answers, chain: base.chain, runId: base.runId ?? mintRunId(), ...over };
}

const PHASES: readonly Phase[] = ["intro", "act1", "act2", "readout", "act3", "summary"];
function readSnapshot(k: string): StoreRead<Snapshot | null> {
  let raw: string | null;
  try { raw = localStorage.getItem(k); } catch { return { kind: "uncertain" }; }
  if (raw === null) return { kind: "ok", value: null, raw: null };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null) return { kind: "ok", value: null, raw };
    if (!isPlainRecord(parsed) || !PHASES.includes(parsed.phase as Phase) ||
        !isPlainRecord(parsed.act1) || !isPlainRecord(parsed.answers) ||
        !isPlainRecord(parsed.chain) ||
        !(parsed.format === null || parsed.format === "LUNAR" || parsed.format === "UCAN") ||
        !(parsed.runId === undefined || typeof parsed.runId === "string") ||
        !(parsed.queuePending === undefined || typeof parsed.queuePending === "boolean") ||
        !(parsed.finishPending === undefined || typeof parsed.finishPending === "boolean"))
      return { kind: "uncertain" };
    return { kind: "ok", value: parsed as unknown as Snapshot, raw };
  } catch { return { kind: "uncertain" }; }
}

export default function MaydayScenario({ scenario: sc }: { scenario: MaydayScenarioB1 }) {
  const [recState] = useState<{ rec: LabRec; uncertain: boolean }>(() => {
    if (typeof window === "undefined") return { rec: {}, uncertain: false };
    const r = recRead(sc.id);
    return r.kind === "ok" ? { rec: r.value, uncertain: false } : { rec: {}, uncertain: true };
  });
  const rec = recState.rec;
  // Scenario-run telemetry (the estate's usage seam): a start event on
  // mount, the completion paired in finish(). Best-effort by design —
  // it never touches scoring, which stays pure in lib/mayday-batch1.ts.
  const telemetry = useScenarioTelemetry(sc.id);

  // Resume an in-progress run from this device (the Lab autosave
  // pattern), Increment 192 cure: the resumed snapshot is derived in
  // a memo gated on hydration — the server/first client render is
  // always the intro face, localStorage is read only after hydration,
  // so there is no hydration mismatch and no setState-in-effect. The
  // first interaction materializes the whole run view into state
  // (`run`), which then overrides the derivation for the session.
  // Nothing persists on mount, so the autosave can never be
  // overwritten with intro state before the resume reads it.
  const hydrated = useHydrated();
  const [readNonce, setReadNonce] = useState(0);
  const resumeRead = useMemo<StoreRead<Snapshot | null>>(() => {
    if (!hydrated) return { kind: "ok", value: null, raw: null };
    void readNonce; // a warning retry bumps this to re-derive the read
    return readSnapshot(LS_RUN + ":" + sc.id);
  }, [hydrated, sc.id, readNonce]);
  const resumed = useMemo<Snapshot | null>(() => {
    if (!hydrated) return null;
    const saved = resumeRead.kind === "ok" ? resumeRead.value : null;
    return saved && saved.phase !== "intro" && saved.phase !== "summary" ? saved : null;
  }, [hydrated, resumeRead]);
  const resumeUncertain = hydrated && resumeRead.kind === "uncertain";
  const [run, setRun] = useState<RunView | null>(null);
  /* Truthful save surface: a non-verified write holds the run where
   * it stands and offers a retry of the exact held action. */
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const pendingRef = useRef<(() => void) | null>(null);
  const latestRef = useRef<RunView | null>(null);
  const expectedRawRef = useRef<string | null | undefined>(undefined);
  const conflictRef = useRef(false);
  const view: RunView = run ?? (resumed
    ? { ...resumed, feed: "Resumed — runs autosave on this device." }
    : { phase: "intro", act1: act1Start(), format: null, answers: {}, chain: chainStart(), feed: "" });
  const { phase, act1, format, answers, chain, feed } = view;

  const SAVE_NOTICE =
    "Your progress could not be verified as saved on this device, so nothing has advanced and nothing was overwritten. Check this browser's storage settings, then retry — if it keeps failing, a reload will show exactly what is (and is not) saved.";
  const CONFLICT_NOTICE =
    "This run changed in another tab, so this tab's step was not saved and nothing was overwritten. Reload to resume the latest saved progress.";

  function hold(notice: string, retry: () => void) {
    pendingRef.current = retry;
    setSaveNotice(conflictRef.current ? CONFLICT_NOTICE : notice);
  }
  function advance(next: RunView) {
    latestRef.current = next;
    pendingRef.current = null;
    setSaveNotice(null);
    setRun(next);
  }
  function baseView(): RunView {
    return latestRef.current ?? view;
  }

  /* Verified autosave with expected-preimage fence: the current
   * bytes must be readable, valid, and exactly the preimage this
   * session last verified (or resumed) before they are replaced. */
  function expectedRaw(): string | null | undefined {
    return expectedRawRef.current !== undefined
      ? expectedRawRef.current
      : resumeRead.kind === "ok" ? resumeRead.raw : undefined;
  }
  function persist(next: Snapshot): boolean {
    const key = LS_RUN + ":" + sc.id;
    const cur = readSnapshot(key);
    if (cur.kind !== "ok") { conflictRef.current = false; return false; }
    const payload = JSON.stringify(next);
    /* Already landed (e.g. an earlier attempt saved but its verdict
     * was uncertain): the exact intended bytes standing is a save. */
    if (cur.raw === payload) {
      expectedRawRef.current = payload;
      conflictRef.current = false;
      return true;
    }
    const expected = expectedRaw();
    if (expected === undefined || cur.raw !== expected) {
      conflictRef.current = expected !== undefined;
      return false;
    }
    if (persistVerified(key, payload) !== "VERIFIED_SAVED") { conflictRef.current = false; return false; }
    expectedRawRef.current = payload;
    conflictRef.current = false;
    return true;
  }
  function clearRunVerified(): boolean {
    const key = LS_RUN + ":" + sc.id;
    const cur = readSnapshot(key);
    if (cur.kind !== "ok") { conflictRef.current = false; return false; }
    if (cur.raw === "null") { expectedRawRef.current = "null"; conflictRef.current = false; return true; }
    const expected = expectedRaw();
    if (expected === undefined || cur.raw !== expected) {
      conflictRef.current = expected !== undefined;
      return false;
    }
    if (persistVerified(key, "null") !== "VERIFIED_SAVED") { conflictRef.current = false; return false; }
    expectedRawRef.current = "null";
    conflictRef.current = false;
    return true;
  }
  /* Retry re-runs the held action against the SAME expected
   * preimage — it never adopts whatever bytes now stand. If another
   * tab advanced the run, the fence refuses again and the intervening
   * progress is preserved; a healed denied/dropped write still
   * stands at the preimage, so its retry saves. With no held action,
   * retry reconciles a durable pending intent or re-reads an
   * uncertain resume. */
  function retryPending() {
    const pending = pendingRef.current;
    if (pending) { pending(); return; }
    const base = baseView();
    if (base.finishPending) { finish({ act1: base.act1, format: base.format, answers: base.answers, chain: base.chain }, base.feed); return; }
    if (base.queuePending) { reconcileQueue(base); return; }
    setReadNonce((n) => n + 1);
  }
  function blockedByRecovery(base: RunView): boolean {
    if (base.finishPending) { finish({ act1: base.act1, format: base.format, answers: base.answers, chain: base.chain }, base.feed); return true; }
    if (base.queuePending) { reconcileQueue(base); return true; }
    return false;
  }

  function finish(next: { act1: Act1State; format: "LUNAR" | "UCAN" | null; answers: Record<string, number | number[] | null>; chain: ChainState }, feedLine?: string) {
    const base = baseView();
    const out = evaluateRun(sc, next);
    /* Durable finish intent BEFORE any record bank or clear: if this
     * write fails, nothing has changed; if a later step fails, the
     * intent (with this run's runId) resumes after reload and the
     * bank below is idempotent by runId, so a cold retry banks
     * exactly once. */
    const intentPhase: Phase = base.phase === "intro" || base.phase === "summary" ? "act3" : base.phase;
    const intent = snapOf({ ...base, ...next }, intentPhase, { finishPending: true });
    if (!persist(intent)) { hold(SAVE_NOTICE, () => finish(next, feedLine)); return; }
    latestRef.current = { ...intent, feed: feedLine ?? base.feed };
    const runId = intent.runId as string;
    const banked = mutateRecord<LabRec>(LS_R, (all) => {
      const prior = isPlainRecord(all[sc.id]) ? all[sc.id] : {};
      if (prior.bankedRunId === runId) return;
      const r: LabRec = { ...prior };
      r.runs = (r.runs || 0) + 1;
      if (out.clean) { r.cleanRuns = [...(r.cleanRuns || []), new Date().toISOString().slice(0, 10)]; }
      else r.cleanRuns = []; // consecutive-clean rule (estate pattern)
      r.bankedRunId = runId;
      all[sc.id] = r;
    });
    if (!banked) { hold(SAVE_NOTICE, () => finish(next, feedLine)); return; }
    if (!clearRunVerified()) { hold(SAVE_NOTICE, () => finish(next, feedLine)); return; }
    telemetry.complete();
    advance({ phase: "summary", ...next, runId, feed: feedLine ?? base.feed });
  }

  const beat = sc.beats[act1.beat];
  const node = sc.chain[chain.node];
  const outcome = phase === "readout" || phase === "act3" || phase === "summary"
    ? evaluateRun(sc, { act1, format, answers, chain }) : null;
  const fields = format ? fieldsFor(sc, format) : [];

  function doAct1(choice: "declare" | "wait") {
    const base = baseView();
    if (blockedByRecovery(base)) return;
    const next = act1Choose(sc, base.act1, choice);
    if (choice === "declare") {
      const snap = snapOf(base, "act2", { act1: next });
      if (!persist(snap)) { hold(SAVE_NOTICE, () => doAct1(choice)); return; }
      advance({ ...snap, feed: next.flags.length ? next.flags[next.flags.length - 1] : sc.beats[next.declareBeat].declareNote });
    } else if (next.over) {
      finish({ act1: next, format: base.format, answers: base.answers, chain: base.chain }, "No declaration was made.");
    } else {
      const snap = snapOf(base, "act1", { act1: next });
      if (!persist(snap)) { hold(SAVE_NOTICE, () => doAct1(choice)); return; }
      advance({ ...snap, feed: sc.beats[base.act1.beat].waitOut });
    }
  }

  function pickFormat(f: "LUNAR" | "UCAN") {
    // Compose from the latest materialized view (never inside a
    // setRun updater): persist verified first, advance only on save.
    const base = baseView();
    if (blockedByRecovery(base)) return;
    const a = { ...base.answers, format: f === "LUNAR" ? 0 : 1 };
    const snap = snapOf(base, "act2", { format: f, answers: a });
    if (!persist(snap)) { hold(SAVE_NOTICE, () => pickFormat(f)); return; }
    advance({ ...snap, feed: base.feed });
  }

  function pickAnswer(fieldId: string, i: number) {
    const base = baseView();
    if (blockedByRecovery(base)) return;
    const a = { ...base.answers, [fieldId]: i };
    const snap = snapOf(base, "act2", { answers: a });
    if (!persist(snap)) { hold(SAVE_NOTICE, () => pickAnswer(fieldId, i)); return; }
    advance({ ...snap, feed: base.feed });
  }

  function queueOps(snap: Snapshot): boolean {
    const out = evaluateRun(sc, { act1: snap.act1, format: snap.format, answers: snap.answers, chain: snap.chain });
    if (out.transmission) {
      for (const e of out.transmission.elements) {
        if (e.unscored) continue;
        const ok = e.state !== "hit" ? queueAdd(sc.id + ":" + e.name, sc.domain) : queueClear(sc.id + ":" + e.name);
        if (!ok) return false;
      }
    }
    return true;
  }
  /* Commit a queuePending readout: queue mutations are idempotent
   * (same key/due/tag add, delete-if-present clear), then the
   * pending marker clears verified before the readout advances. */
  function reconcileQueue(base: RunView) {
    if (!queueOps(base)) { hold(SAVE_NOTICE, () => reconcileQueue(baseView())); return; }
    const snap = snapOf(base, "readout", { queuePending: false });
    if (!persist(snap)) { hold(SAVE_NOTICE, () => reconcileQueue(baseView())); return; }
    advance({ ...snap, feed: base.feed });
  }
  function toReadout() {
    const base = baseView();
    if (blockedByRecovery(base)) return;
    /* Phase intent verified BEFORE any queue mutation: a failed run
     * write leaves the queue byte-identical, and a failed queue
     * write leaves a durable queuePending readout to reconcile. */
    const intent = snapOf(base, "readout", { queuePending: true });
    if (!persist(intent)) { hold(SAVE_NOTICE, () => toReadout()); return; }
    latestRef.current = { ...intent, feed: base.feed };
    reconcileQueue(latestRef.current);
  }

  function toAct3() {
    const base = baseView();
    if (blockedByRecovery(base)) return;
    const snap = snapOf(base, "act3");
    if (!persist(snap)) { hold(SAVE_NOTICE, () => toAct3()); return; }
    advance({ ...snap, feed: base.feed });
  }

  function doChain(pick: ChainPick) {
    const base = baseView();
    if (blockedByRecovery(base)) return;
    const n = sc.chain[base.chain.node];
    const next = chainChoose(sc, base.chain, pick);
    let feedLine: string;
    if (pick === "branch" && n.rewind && !next.done && next.node === base.chain.node) {
      feedLine = n.branchCost;
    } else if (pick === "branch") feedLine = n.branchOut + " " + n.branchCost;
    else if (pick === "alt" && n.altGood) feedLine = n.altGood.out;
    else feedLine = n.goodOut;
    if (next.done) finish({ act1: base.act1, format: base.format, answers: base.answers, chain: next }, feedLine);
    else {
      const snap = snapOf(base, "act3", { chain: next });
      if (!persist(snap)) { hold(SAVE_NOTICE, () => doChain(pick)); return; }
      advance({ ...snap, feed: feedLine });
    }
  }

  function rerun() {
    if (!clearRunVerified()) { hold(SAVE_NOTICE, () => rerun()); return; }
    advance({ phase: "act1", act1: act1Start(), format: null, answers: {}, chain: chainStart(), feed: "" });
  }

  return (
    <div>
      <p className="labfeed" role="status" aria-live="polite">{feed}</p>
      {(saveNotice || resumeUncertain || recState.uncertain || view.finishPending || view.queuePending) && (
        <div className="labcard" role="alert">
          <p className="labnote">{saveNotice ?? (view.finishPending || view.queuePending
            ? "A saved step on this device still needs to finish recording, so nothing has advanced past it. Retry to complete it exactly once."
            : "Your saved run on this device could not be read, so nothing was changed or overwritten — it is still stored exactly as it was. Retry the read; if it keeps failing, check this browser's storage settings.")}</p>
          <button type="button" className="gbtn" onClick={retryPending}>Retry</button>
        </div>
      )}

      {phase === "intro" && (
        <div className="labcard">
          <p>{sc.brief}</p>
          <p className="labnote">{CLOSING_FRAME} No information here is carried by audio alone: every sound cue prints as a banner of equal prominence. A mayday call is never the wrong answer in this trainer — lateness and missing elements are what cost.</p>
          {rec.runs ? <p className="labrec">{rec.runs} run{rec.runs === 1 ? "" : "s"} on this device{rec.cleanRuns && rec.cleanRuns.length ? " · " + rec.cleanRuns.length + " clean run" + (rec.cleanRuns.length === 1 ? "" : "s") + " banked" : ""}.</p> : null}
          <button type="button" className="gbtn" disabled={resumeUncertain} onClick={() => advance({ ...baseView(), phase: "act1" })}>Enter the scenario</button>
        </div>
      )}

      {phase === "act1" && beat && (
        <div className="labcard">
          <p className="labnote">Act 1 — Call it or not · Beat {act1.beat + 1} of {sc.beats.length}</p>
          <p className="labnote">{beat.banner}</p>
          <p>{beat.prompt}</p>
          <button type="button" className="gbtn" style={{ display: "block", margin: "8px 0" }} onClick={() => doAct1("declare")}>Declare the MAYDAY now</button>
          <button type="button" className="gbtn alt" style={{ display: "block", margin: "8px 0" }} onClick={() => doAct1("wait")}>{beat.waitLabel}</button>
        </div>
      )}

      {phase === "act2" && (
        <div className="labform">
          <p className="labnote">Act 2 — Compose the transmission</p>
          <p><b>Build the transmission.</b> Pick your format — LUNAR or UCAN. The choice itself is never scored; the elements are scored against the format you pick.</p>
          <p className="labnote">{ACT2_RULE}</p>
          <p className="labnote">LUNAR — Location · Unit · Name · Assignment/Air · Resources needed. UCAN — Unit · Conditions · Actions · Needs.</p>
          <div className="labchips">
            {(["LUNAR", "UCAN"] as const).map((f) => (
              <button key={f} type="button" className={"optbtn labchip" + (format === f ? " picked" : "")} aria-pressed={format === f} onClick={() => pickFormat(f)}>{f}</button>
            ))}
          </div>
          {format && fields.filter((f) => f.id !== "format").map((f) => (
            <div key={f.id} className="labfield"><span className="labflabel">{f.label}</span>
              <div className="labchips">{f.options.map((o, i) => (
                <button key={i} type="button" className={"optbtn labchip" + (answers[f.id] === i ? " picked" : "")} aria-pressed={answers[f.id] === i} onClick={() => pickAnswer(f.id, i)}>{o}</button>
              ))}</div></div>
          ))}
          {format && <button type="button" className="gbtn" onClick={toReadout}>Transmit — show the readout</button>}
        </div>
      )}

      {phase === "readout" && outcome && outcome.transmission && (
        <div className="labcard">
          <h4>{outcome.transmission.verdict}</h4>
          <ul className="lablist">{outcome.transmission.elements.map((e, i) => (
            <li key={i}>{e.unscored ? "•" : e.state === "hit" ? "✓" : e.state === "wrong" ? "✗" : "—"} <b>{e.name}</b>{e.unscored ? " — your format, never scored" : e.state === "wrong" ? " — said, but not what the IC needs" : e.state === "missed" ? " — not transmitted" : ""}</li>
          ))}</ul>
          {outcome.trapNotes.map((t, i) => <p key={i} className="labnote">{t}</p>)}
          <h4>The model transmission</h4>
          <p className="labmodel">{sc.model}</p>
          <button type="button" className="gbtn" onClick={toAct3}>Continue — the chain after the call</button>
        </div>
      )}

      {phase === "act3" && node && (
        <div className="labcard">
          <p className="labnote">Act 3 — The chain after the call · Step {chain.node + 1} of {sc.chain.length}</p>
          {outcome && outcome.chainDegradation.map((f, i) => <p key={"d" + i} className="labnote">⚑ {f}</p>)}
          <p>{node.prompt}</p>
          {displayPermutation(`mayday-chain:${sc.id}:${chain.node}`, node.altGood ? 3 : 2).map((oi) => {
            const choices = [
              { pick: "good" as const, label: node.goodLabel },
              ...(node.altGood ? [{ pick: "alt" as const, label: node.altGood.label }] : []),
              { pick: "branch" as const, label: node.branchLabel },
            ];
            const c = choices[oi];
            return <button key={c.pick} type="button" className="gbtn alt" style={{ display: "block", margin: "8px 0" }} onClick={() => doChain(c.pick)}>{c.label}</button>;
          })}
        </div>
      )}

      {phase === "summary" && outcome && (
        <div className="labcard">
          <h4>Scoring summary</h4>
          <ul className="lablist">
            <li><b>Declaration:</b> {outcome.declared
              ? <>beat {act1.declareBeat + 1} of {sc.beats.length} — {outcome.declareClass === "clean" ? "clean" : "late"}. {outcome.declareNote}</>
              : <>never declared. {outcome.declareNote}</>}</li>
            {outcome.act1Flags.map((f, i) => <li key={"f" + i}>⚑ {f}</li>)}
            {outcome.transmission
              ? <li><b>Transmission ({format}):</b> {outcome.transmission.hit} of {outcome.transmission.total} scored elements hit. <b>Radio discipline</b> is scored inside the transmission, above.</li>
              : <li><b>Transmission:</b> never reached — no call was made.</li>}
            {outcome.chain.length
              ? <li><b>Chain decisions:</b> {outcome.chain.map((c) => "step " + (c.node + 1) + " — " + (c.pick === "branch" ? "taught-cost branch" : c.pick === "alt" ? "self-rescue after the call" : "the trained move")).join(" · ")}.</li>
              : <li><b>Chain decisions:</b> never reached — no call was made.</li>}
            {outcome.costFlags.map((f, i) => <li key={"c" + i}>⚑ {f}</li>)}
            {outcome.chainDegradation.map((f, i) => <li key={"d" + i}>⚑ {f}</li>)}
          </ul>
          <h4>Structured debrief</h4>
          <ul className="lablist">{outcome.debrief.map((d, i) => <li key={i}>{d}</li>)}</ul>
          <p className="labnote">Sources: {outcome.sources}</p>
          <p className="labnote">Mastery here is a clean re-run: same scenario, call at the right beat, complete transmission, clean chain.</p>
          <button type="button" className="gbtn" onClick={rerun}>Clean re-run — same scenario</button>
          <p className="labnote" style={{ marginTop: 16 }}>{CLOSING_FRAME}</p>
        </div>
      )}
    </div>
  );
}
