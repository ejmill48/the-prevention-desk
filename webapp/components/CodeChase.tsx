"use client";
/**
 * Training Lab — Code Chase, the player. The pure chase (format of
 * record §2, Oct 29, 2026) on the Lab chassis, mirroring
 * components/RedTag.tsx's shape: the clock runs from the item's
 * opening (there is no untimed spot here — finding IS the timed
 * act); descending the code-book index by taps, a leaf pick commits
 * the citation. Land the governing section inside the window and
 * the item UNLOCKS — answered with the section open beside the
 * stem; miss the window and the chase walks the tree to the section
 * and shows the turns missed. All scoring and tree math live in
 * lib/codechase-core.ts; this file owns DOM, clocks, and storage.
 *
 * GATE POSTURE: the authored item set is Eric's accuracy class.
 * THE PASS CLEARED Oct 31, 2026 and the set stands LOADED in
 * lib/codechase-data.ts (CC_SET.items, imported from
 * lib/codechase-data-staged.ts — the TIC Step 7 pattern): this
 * player serves the authored set while the gate stands "passed",
 * and the fixture set (construction-true test data under an
 * invented fixture code) only while it stands open. The gate card
 * retires with the pass; the forms do not change.
 *
 * PERSISTENCE (the chassis idiom): pd_codechase_v1 (round stats),
 * pd_lab_queue_v1 (the shared miss queue — a failed chase files
 * under "<item>:chase", a landed chase with a missed answer under
 * "<item>:answer"; landing both clears both).
 */
import { useEffect, useMemo, useRef, useState } from "react";
import type { CcItemDef, CcSet, CcTreeNode } from "@/lib/codechase-data";
import { ccChaseScore, ccResolveItem, ccRecordRun, ccWalkTo, type CcResolve, type CcRoundStat, type CcStore } from "@/lib/codechase-core";
import { useScenarioTelemetry } from "@/components/ScenarioTelemetry";

const STORE_KEY = "pd_codechase_v1";
const QUEUE_KEY = "pd_lab_queue_v1";

function loadStore(): CcStore {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) { const p = JSON.parse(raw) as CcStore; if (p && p.rounds) return p; }
  } catch { /* fresh */ }
  return { rounds: {} };
}
function queueAdd(key: string, domain: string) {
  try {
    const q = JSON.parse(localStorage.getItem(QUEUE_KEY) ?? "{}") as Record<string, { count: number; domain?: string }>;
    q[key] = { count: (q[key]?.count ?? 0) + 1, domain };
    localStorage.setItem(QUEUE_KEY, JSON.stringify(q));
  } catch { /* queue is best-effort */ }
}
function queueClear(key: string) {
  try {
    const q = JSON.parse(localStorage.getItem(QUEUE_KEY) ?? "{}") as Record<string, unknown>;
    if (key in q) { delete q[key]; localStorage.setItem(QUEUE_KEY, JSON.stringify(q)); }
  } catch { /* best-effort */ }
}

type Phase = "chase" | "answer" | "done";

function ItemPlayer({ item, onResolve }: {
  item: CcItemDef;
  onResolve: (item: CcItemDef, r: CcResolve) => void;
}) {
  const [phase, setPhase] = useState<Phase>("chase");
  const [stack, setStack] = useState<CcTreeNode[]>([]);
  const [turns, setTurns] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [chaseHold, setChaseHold] = useState<{ elapsedSec: number; turnsTaken: number } | null>(null);
  const [result, setResult] = useState<CcResolve | null>(null);
  const elapsedRef = useRef(0);
  const turnsRef = useRef(0);
  const resolvedRef = useRef(false);

  const remaining = Math.max(0, item.chaseSec - elapsed);
  const atNode: CcTreeNode | null = stack.length ? stack[stack.length - 1] : null;
  const shown: CcTreeNode[] = atNode ? (atNode.children ?? []) : item.tree;

  const finish = (r: CcResolve) => {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    setResult(r);
    setPhase("done");
    onResolve(item, r);
  };

  /* The clock runs from the item's opening (the RedTag interval
   * idiom: elapsed is state, advanced by the tick); expiry resolves
   * the chase untouched — the walk is then the teaching. */
  useEffect(() => {
    if (phase !== "chase") return;
    const iv = setInterval(() => {
      elapsedRef.current += 0.25;
      const e = elapsedRef.current;
      setElapsed(e);
      if (e > item.chaseSec && !resolvedRef.current) {
        clearInterval(iv);
        finish(ccResolveItem(item, { pickedLeafId: null, elapsedSec: e, turnsTaken: turnsRef.current, answerPick: null }));
      }
    }, 250);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, item]);

  const descend = (node: CcTreeNode) => {
    if (phase !== "chase") return;
    const t = turns + 1;
    turnsRef.current = t;
    setTurns(t);
    const elapsed = elapsedRef.current;
    if (node.section) {
      const chase = ccChaseScore(item, node.id, elapsed, t);
      if (chase.landed) {
        setChaseHold({ elapsedSec: elapsed, turnsTaken: t });
        setPhase("answer");
      } else {
        finish(ccResolveItem(item, { pickedLeafId: node.id, elapsedSec: elapsed, turnsTaken: t, answerPick: null }));
      }
      return;
    }
    setStack((s) => [...s, node]);
  };
  const back = () => {
    if (phase !== "chase") return;
    turnsRef.current += 1;
    setTurns(turnsRef.current);
    setStack((s) => s.slice(0, -1));
  };

  const answer = (pick: number) => {
    if (phase !== "answer" || !chaseHold) return;
    finish(ccResolveItem(item, {
      pickedLeafId: item.keySectionId,
      elapsedSec: chaseHold.elapsedSec,
      turnsTaken: chaseHold.turnsTaken,
      answerPick: pick,
    }));
  };

  const reset = () => {
    resolvedRef.current = false;
    elapsedRef.current = 0;
    turnsRef.current = 0;
    setPhase("chase"); setStack([]); setTurns(0); setElapsed(0);
    setChaseHold(null); setResult(null);
  };

  const keyLeaf = useMemo(
    () => {
      const walkNodes = (nodes: CcTreeNode[]): CcTreeNode | null => {
        for (const n of nodes) {
          if (n.id === item.keySectionId) return n;
          const hit = n.children ? walkNodes(n.children) : null;
          if (hit) return hit;
        }
        return null;
      };
      return walkNodes(item.tree);
    },
    [item],
  );

  return (
    <div className="labcard">
      <p className="kicker">{item.title}</p>
      <p className="lede">{item.situation}</p>

      {phase === "chase" && (
        <>
          <p className="muted small">🔒 The item is locked. Find the governing section in the code-book index — tap down the chapters and commit your citation before the clock closes.</p>
          <div className="rt-chase">
            <p className="rt-clock">⏱ <strong>{remaining.toFixed(0)}s</strong> on the chase · {turns} turn{turns === 1 ? "" : "s"} taken</p>
            {stack.length > 0 && (
              <p className="small muted">You are in: {stack.map((n) => n.label).join(" › ")}</p>
            )}
            <div className="rt-tree">
              {shown.map((n) => (
                <button key={n.id} type="button" className={`rt-node${n.section ? " leaf" : ""}`}
                  onClick={() => descend(n)}>
                  {n.label}
                  {n.section && <span className="rt-node-cite">{n.section.cite} — commit this citation</span>}
                </button>
              ))}
            </div>
            {stack.length > 0 && (
              <button type="button" className="btn ghost" onClick={back}>← Back up a level (costs a turn)</button>
            )}
          </div>
        </>
      )}

      {phase === "answer" && keyLeaf?.section && (
        <>
          <p>🔓 <strong>Citation landed — {keyLeaf.section.cite},</strong> inside the window at {chaseHold?.turnsTaken} turns. The item is unlocked; answer it with the section open beside the stem.</p>
          <p className="muted small">📖 Open beside the stem — <strong>{keyLeaf.section.cite}</strong> · {keyLeaf.section.title}</p>
          <p className="lede">{item.question}</p>
          <div className="opts">
            {item.options.map((opt, i) => (
              <button key={i} type="button" className="optbtn" onClick={() => answer(i)}>
                <b>{String.fromCharCode(65 + i)}.</b> {opt}
              </button>
            ))}
          </div>
        </>
      )}

      {phase === "done" && result && (
        <div className="rt-worked">
          {result.outcome === "landed" && (
            <p>🏆 <strong>LANDED.</strong> {item.cite} found at {result.chase.turnsTaken} turns against the {result.chase.turnsPar}-turn par, {result.chase.elapsedSec.toFixed(0)}s of the {item.chaseSec}s window — and the answer held. Both limbs, one item.</p>
          )}
          {result.outcome === "answer-off" && (
            <p>📍 <strong>The chase landed — the answer did not.</strong> {item.cite} was the governing section (found at {result.chase.turnsTaken} turns, {result.chase.elapsedSec.toFixed(0)}s), but the item itself was answered off its key. The keyed answer: <strong>{item.options[item.answerKey]}</strong>. The limbs are read apart on purpose: finding the book and knowing the answer are two skills.</p>
          )}
          {result.outcome === "wrong-section" && (
            <p>🧭 <strong>Wrong section.</strong> You committed {result.chase.pickedCite ?? "a non-section node"}; the governing section is {item.cite}. The chase walks it: {ccWalkTo(item).join(" → ")}. A committed citation is a commitment — the clock is the price of the wrong aisle.</p>
          )}
          {result.outcome === "time-expired" && (
            <p>⏰ <strong>The window closed.</strong> The governing section is {item.cite} — the walk you missed: {ccWalkTo(item).join(" → ")} ({result.chase.turnsPar} turns, root to section). Read the walk, then run it again while the route is warm.</p>
          )}
          <p className="small">{item.feedback}</p>
          <p className="small muted">{item.cite} · {item.sourceLine}</p>
          <button type="button" className="btn ghost" onClick={reset}>↻ Work this item again</button>
        </div>
      )}
    </div>
  );
}

export default function CodeChase({ set }: { set: CcSet }) {
  /* The served set rides the gate as data: the passed authored set
   * (loaded in lib/codechase-data.ts) serves; the fixture set is
   * the audit's corpus and serves only behind an open gate. */
  const items = set.gate.state === "passed" ? set.items : set.fixtures;
  const telemetry = useScenarioTelemetry(set.id);
  const [current, setCurrent] = useState(0);
  const [results, setResults] = useState<Map<string, CcResolve>>(new Map());
  const [stat, setStat] = useState<CcRoundStat | null>(null);
  const runRef = useRef<Map<string, CcResolve>>(new Map());
  const recordedRef = useRef(false);

  const landedCount = [...results.values()].filter((r) => r.outcome === "landed").length;

  const recordOutcome = (item: CcItemDef, r: CcResolve) => {
    if (r.outcome === "landed") {
      queueClear(`${item.id}:chase`);
      queueClear(`${item.id}:answer`);
    } else if (r.outcome === "answer-off") {
      queueAdd(`${item.id}:answer`, set.domain);
    } else if (r.outcome === "wrong-section" || r.outcome === "time-expired") {
      queueAdd(`${item.id}:chase`, set.domain);
    }
    if (runRef.current.has(item.id)) return;
    runRef.current.set(item.id, r);
    const next = new Map(runRef.current);
    setResults(next);
    if (next.size === items.length && !recordedRef.current) {
      recordedRef.current = true;
      const landed = [...next.values()].filter((x) => x.outcome === "landed").length;
      const rec = ccRecordRun(loadStore(), set.id, { landed, total: items.length });
      try { localStorage.setItem(STORE_KEY, JSON.stringify(rec.store)); } catch { /* best-effort */ }
      setStat(rec.stat);
      telemetry.complete();
    }
  };

  return (
    <>
      {set.gate.state === "open" && (
        <div className="labcard tic-gate">
          <p className="kicker">⏳ Still completing — opens when its authored stock loads</p>
          <p>{set.gate.note}</p>
          <p className="small muted">The instrument below is the real game — clock, tree, unlock, readout — already live on fixture items. Nothing here grades toward a credential.</p>
        </div>
      )}

      <div className="labcard">
        <p className="kicker">How a chase runs</p>
        <p>{set.brief}</p>
        <p className="small muted">Commit discipline: a leaf tap IS the citation — there is no taking it back, and the clock is the price. Turns count descents; wandering costs time, not points. An item lands only when the chase lands AND the answer holds.</p>
      </div>

      <div className="labrow" role="tablist" aria-label="Code Chase items">
        {items.map((it, i) => {
          const r = results.get(it.id);
          return (
            <button key={it.id} type="button" role="tab" aria-selected={current === i}
              className={`chip${current === i ? " on" : ""}`} onClick={() => setCurrent(i)}>
              Item {i + 1}{r ? (r.outcome === "landed" ? " 🏆" : r.outcome === "answer-off" ? " 📍" : " 🧭") : ""}
            </button>
          );
        })}
      </div>

      <ItemPlayer key={items[current].id} item={items[current]} onResolve={recordOutcome} />

      <div className="labcard">
        <p className="kicker">Your sets on this device</p>
        {stat ? (
          <p className="small">
            Sets played: <strong>{stat.roundsDone}</strong> · this run landed: <strong>{landedCount} of {items.length}</strong>
            {" "}· best set landed: <strong>{stat.bestLanded}</strong> · clean-set streak: <strong>{stat.streak}</strong>
            {stat.cleared ? " · ✅ set cleared (two clean sets running)" : ""}
          </p>
        ) : (
          <p className="small">No completed set yet — work every item once and the set reads here. First resolutions count; replays are practice.</p>
        )}
        <p className="small muted">A miss files itself to your review queue on this device (a failed chase under “:chase”, a missed answer under “:answer”) — the Lab room’s queue card carries the same list.</p>
      </div>
    </>
  );
}
