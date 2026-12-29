"use client";

/**
 * ERG Lookup Drill — Level 1 (PR-1, Oct 18, 2026): the HazMat Awareness
 * desk's first playable game, in the webapp. A faithful port of the
 * site/app engine (files/site/practicals.js) — same cards, same keys,
 * same scoring law, from the same generated data (lib/practicals-data).
 *
 * Scoring law (the drill's own, Tool Roll language only): a card is
 * clean when its answer is right on the first try; a round clears — as
 * a practice standard, never as an evaluation — on two consecutive
 * clean rounds. All state is local (this device's localStorage); the
 * drill never predicts an exam outcome.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import type { ErgCard, ErgDrill as ErgDrillData, ErgRound } from "@/lib/practicals-data";

const FRAMING =
  "A Skills Check is a structured self-critique against the station's own steps — never a verdict. Nothing here is public: no score is posted, ranked, or shared. The honest rep is the one that finds the break.";

interface RoundStat { plays: number; streak: number; cleared: boolean; lastSec: number | null; prevSec: number | null }
interface Saved { rounds: Record<string, RoundStat>; drillClean: boolean }

function lsGet(k: string): Saved | null {
  try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as Saved) : null; } catch { return null; }
}
function lsSet(k: string, v: Saved) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* play on */ } }
function fmtT(sec: number) { return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`; }

/* Panel Gate F8 (Oct 18, 2026): option order shuffles on every deal and
 * re-deal, so position memory can never substitute for the lookup. The
 * shuffle yields ORIGINAL indices — grading compares the original index
 * against the key, so it is independent of where an option lands. */
function shuffledIdx(n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type Screen =
  | { kind: "home" }
  | { kind: "card" }
  | { kind: "redeal"; count: number }
  | { kind: "done"; expired: boolean };

export default function ErgDrill({ drill }: { drill: ErgDrillData }) {
  const SKEY = `pd_erg_${drill.id}_v1`;
  const [saved, setSaved] = useState<Saved>({ rounds: {}, drillClean: false });
  const [mode, setMode] = useState<"learn" | "drill" | "timed">("learn");
  const [screen, setScreen] = useState<Screen>({ kind: "home" });
  const [round, setRound] = useState<ErgRound | null>(null);
  const [queue, setQueue] = useState<number[]>([]);
  const [pos, setPos] = useState(0);
  const [firstTry, setFirstTry] = useState<Record<number, boolean>>({});
  const [misses, setMisses] = useState<number[]>([]);
  const [redeal, setRedeal] = useState(false);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [checks, setChecks] = useState<boolean[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; note: string } | null>(null);
  const [fuStage, setFuStage] = useState<null | { figuresOk: boolean }>(null);
  const [clock, setClock] = useState("");
  const [summary, setSummary] = useState<{ cleanCount: number; total: number; allClean: boolean; sec: number; prevSec: number | null; cleared: boolean } | null>(null);
  const startedAt = useRef(0);
  const cardStartedAt = useRef(0);
  const doneRef = useRef(false);
  /* Panel Gate F2: set when the current card resolves (answered or
   * expired); the Drill card clock stops there and can never fire twice. */
  const resolvedRef = useRef(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setSaved(lsGet(SKEY) ?? { rounds: {}, drillClean: false }));
    return () => cancelAnimationFrame(raf);
  }, [SKEY]);

  const card: ErgCard | null = round && screen.kind === "card" ? round.cards[queue[pos]] : null;

  /* F8 display orders for the current card (original indices). Memoized
   * on the card's identity inputs only, so re-renders (clock ticks,
   * picks) never reshuffle a card mid-answer. */
  const optOrder = useMemo(() => {
    const cc = round ? round.cards[queue[pos]] : null;
    return cc && (cc.type === "guide" || cc.type === "reasoning") ? shuffledIdx(cc.options.length) : [];
  }, [round, queue, pos]);
  const fieldOrders = useMemo(() => {
    const cc = round ? round.cards[queue[pos]] : null;
    return cc && cc.type === "figures" ? cc.fields.map((f) => shuffledIdx(f.options.length)) : [];
  }, [round, queue, pos]);
  const fuOrder = useMemo(() => {
    const cc = round ? round.cards[queue[pos]] : null;
    return cc && cc.type === "figures" && cc.followup ? shuffledIdx(cc.followup.options.length) : [];
  }, [round, queue, pos]);

  useEffect(() => {
    if (screen.kind !== "card" || mode === "learn" || !round) return;
    const t = setInterval(() => {
      const now = Date.now();
      if (mode === "drill") {
        if (resolvedRef.current) return;
        const left = round.targetSec - (now - cardStartedAt.current) / 1000;
        setClock(`Card clock: ${Math.max(0, Math.ceil(left))}s of ${round.targetSec}s`);
        // Panel Gate F2: the Drill clock bites, the way Timed's does —
        // at zero the card resolves as a break, with the card's own
        // teaching note as the reason. Learn mode runs no clock at all
        // and says so in its blurb ("Untimed").
        if (left <= 0) {
          resolvedRef.current = true;
          const cc = round.cards[queue[pos]];
          if (cc) {
            answer(false, `Out of time — in Drill mode the card clock is real: an unanswered card at zero scores as a break. ${cc.note}`);
          }
        }
      } else {
        const budget = round.targetSec * round.cards.length;
        const rem = budget - (now - startedAt.current) / 1000;
        setClock(`Round clock: ${fmtT(Math.max(0, rem))} of ${fmtT(budget)}`);
        if (rem <= 0 && !doneRef.current) finishRound(true);
      }
    }, 250);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, mode, round, pos]);

  function startRound(r: ErgRound) {
    doneRef.current = false;
    resolvedRef.current = false;
    setRound(r);
    setQueue(r.cards.map((_, i) => i));
    setPos(0);
    setFirstTry({});
    setMisses([]);
    setRedeal(false);
    setFeedback(null);
    setFuStage(null);
    setPicked({});
    setChecks([]);
    startedAt.current = Date.now();
    cardStartedAt.current = Date.now();
    setScreen({ kind: "card" });
  }

  function recordAnswer(ok: boolean) {
    if (!round) return;
    const idx = queue[pos];
    let ft = firstTry;
    let ms = misses;
    if (!(idx in firstTry)) {
      ft = { ...firstTry, [idx]: ok };
      setFirstTry(ft);
      if (!ok) { ms = [...misses, idx]; setMisses(ms); }
    }
    if (mode === "timed") { advance(ft, ms); return; }
  }

  function answer(ok: boolean, note: string) {
    resolvedRef.current = true; // F2: the card clock stops at resolution
    recordAnswer(ok);
    if (mode !== "timed") setFeedback({ ok, note });
  }

  function advance(ft: Record<number, boolean>, ms: number[]) {
    if (!round) return;
    if (pos + 1 < queue.length) {
      setPos(pos + 1);
      setPicked({}); setChecks([]); setFeedback(null); setFuStage(null);
      resolvedRef.current = false;
      cardStartedAt.current = Date.now();
      return;
    }
    if (mode !== "timed") {
      const remaining = ms.filter((i) => ft[i] !== true);
      if (remaining.length && !redeal) {
        setRedeal(true);
        setQueue(remaining);
        setPos(0);
        setScreen({ kind: "redeal", count: remaining.length });
        return;
      }
    }
    finishRound(false, ft);
  }

  function finishRound(expired: boolean, ftArg?: Record<number, boolean>) {
    if (!round || doneRef.current) return;
    doneRef.current = true;
    const ft = ftArg ?? firstTry;
    const total = round.cards.length;
    const cleanCount = round.cards.filter((_, i) => ft[i] === true).length;
    const allClean = cleanCount === total;
    const sec = Math.round((Date.now() - startedAt.current) / 1000);
    const st: RoundStat = saved.rounds[round.id] ?? { plays: 0, streak: 0, cleared: false, lastSec: null, prevSec: null };
    const next: Saved = {
      drillClean: saved.drillClean || (allClean && mode === "drill"),
      rounds: {
        ...saved.rounds,
        [round.id]: {
          plays: st.plays + 1,
          streak: allClean ? st.streak + 1 : 0,
          cleared: st.cleared || (allClean && st.streak + 1 >= 2),
          lastSec: sec,
          prevSec: st.lastSec,
        },
      },
    };
    setSaved(next);
    lsSet(SKEY, next);
    setSummary({ cleanCount, total, allClean, sec, prevSec: st.lastSec, cleared: next.rounds[round.id].cleared });
    setScreen({ kind: "done", expired });
  }

  /* ---------- home ---------- */
  if (screen.kind === "home" || !round) {
    return (
      <div className="labcard">
        <p><strong>{drill.rule}</strong></p>
        <p>{drill.basis}</p>
        <p>{drill.pairline}</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "12px 0 4px" }} role="group" aria-label="Drill mode">
          {drill.modes.map((m) => {
            const locked = m.id === "timed" && !saved.drillClean;
            return (
              <button key={m.id} type="button" className={`gbtn${mode === m.id ? "" : " alt"}`} aria-pressed={mode === m.id}
                disabled={locked} title={locked ? "Unlocks after one clean Drill round" : undefined}
                onClick={() => setMode(m.id as typeof mode)}>
                {m.name}{locked ? " — locked" : ""}
              </button>
            );
          })}
        </div>
        <p className="labnote">{drill.modes.find((m) => m.id === mode)?.blurb}</p>
        {drill.rounds.map((r) => {
          const st = saved.rounds[r.id];
          return (
            <div key={r.id} className="labcard" style={{ margin: "12px 0" }}>
              <h4 style={{ marginTop: 0 }}>{r.name}</h4>
              <p>{r.intro}</p>
              <p className="labnote">
                {r.cards.length} cards · target {r.targetSec}s a card
                {st ? ` · played ${st.plays}× · clean streak ${st.streak}${st.cleared ? " · round clear (practice standard)" : ""}${st.lastSec != null ? ` · last round ${fmtT(st.lastSec)}` : ""}` : " · not played yet"}
              </p>
              <button type="button" className="gbtn" onClick={() => startRound(r)}>Start {r.id} in {mode} mode</button>
            </div>
          );
        })}
        <h4>How it scores</h4>
        <p>{drill.scoring}</p>
        <p className="labnote">{drill.provenance.authority} — {drill.provenance.source}</p>
      </div>
    );
  }

  /* ---------- redeal interstitial ---------- */
  if (screen.kind === "redeal") {
    return (
      <div className="labcard">
        <h4>Re-deal</h4>
        <p>{screen.count} card{screen.count > 1 ? "s" : ""} missed the first try. They deal again now — a clean
          round needs every card right on its first answer, so this round is already scored; the re-deal is
          where the fix happens.</p>
        <button type="button" className="gbtn" onClick={() => {
          setPicked({}); setChecks([]); setFeedback(null); setFuStage(null);
          resolvedRef.current = false;
          cardStartedAt.current = Date.now();
          setScreen({ kind: "card" });
        }}>Re-deal the misses</button>
      </div>
    );
  }

  /* ---------- done ---------- */
  if (screen.kind === "done" && summary) {
    const last = summary;
    return (
      <div className="labcard">
        <h4>{screen.expired ? "Time. " : ""}Round scored: {last.cleanCount} of {last.total} cards clean on the first try.</h4>
        <p>Round time {fmtT(last.sec)} (target {fmtT(round.targetSec * last.total)})
          {last.prevSec != null ? ` · your last round: ${fmtT(last.prevSec)}` : ""}.</p>
        <p>{last.allClean
          ? (last.cleared
            ? "Two consecutive clean rounds — this round is clear, as a practice standard, never as an evaluation."
            : "A fully clean round. One more consecutive clean round clears it (practice standard).")
          : "Not clean yet — which is the drill working. The cards you missed are the study list; your ERG is the textbook."}</p>
        {saved.drillClean && mode === "drill" ? <p>Timed mode is now unlocked.</p> : null}
        <button type="button" className="gbtn" onClick={() => startRound(round)}>Play this round again</button>{" "}
        <button type="button" className="gbtn alt" onClick={() => setScreen({ kind: "home" })}>Back to the drill</button>
        <p className="labnote" style={{ marginTop: 12 }}>{FRAMING}</p>
      </div>
    );
  }

  /* ---------- card ---------- */
  const c = card!;
  const nextLabel = pos + 1 < queue.length ? "Next card" : "Finish the round";
  return (
    <div className="labcard">
      <p className="labnote">{round.name} · {mode} mode · card {pos + 1} of {queue.length}{redeal ? " (re-deal)" : ""}</p>
      {mode !== "learn" ? <p style={{ fontWeight: 700 }}>{clock}</p> : null}
      <h4 style={{ marginTop: 4 }}>{c.prompt}</h4>
      <p className="labnote"><em>Route:</em> {c.path}</p>

      {(c.type === "guide" || c.type === "reasoning") && !fuStage && (
        <div className="opts">
          {optOrder.map((oi) => (
            <button key={oi} type="button" className="optbtn"
              disabled={!!feedback}
              onClick={() => answer(oi === c.key, c.note)}>
              {c.options[oi]}
            </button>
          ))}
        </div>
      )}

      {c.type === "figures" && !fuStage && (
        <div>
          {c.fields.map((f, fi) => (
            <fieldset key={fi} style={{ border: "1px solid #E7E0D2", borderRadius: 10, padding: "10px 14px", margin: "12px 0" }}>
              <legend style={{ fontWeight: 700, padding: "0 6px" }}>{f.label}</legend>
              <div className="opts">
                {(fieldOrders[fi] ?? f.options.map((_, i) => i)).map((oi) => (
                  <button key={oi} type="button" className={`optbtn${picked[fi] === oi ? " picked" : ""}`} aria-pressed={picked[fi] === oi}
                    disabled={!!feedback}
                    onClick={() => setPicked({ ...picked, [fi]: oi })}>
                    {f.options[oi]}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
          <button type="button" className="gbtn"
            disabled={Object.keys(picked).length < c.fields.length || !!feedback}
            onClick={() => {
              const ok = c.fields.every((f, fi) => picked[fi] === f.key);
              if (c.followup && mode !== "timed") setFuStage({ figuresOk: ok });
              else answer(ok, c.note);
            }}>
            Check the read
          </button>
        </div>
      )}

      {c.type === "figures" && fuStage && c.followup && (
        <div>
          <p>{fuStage.figuresOk ? "Figures right." : "Figures off — re-read the row before the follow-up."}</p>
          <h4>{c.followup.q}</h4>
          <div className="opts">
            {fuOrder.map((oi) => (
              <button key={oi} type="button" className="optbtn" disabled={!!feedback}
                onClick={() => answer(fuStage.figuresOk && oi === c.followup!.key, (fuStage.figuresOk ? "" : `${c.note} `) + c.followup!.note)}>
                {c.followup!.options[oi]}
              </button>
            ))}
          </div>
        </div>
      )}

      {c.type === "self" && (
        <div>
          <div style={{ display: "grid", gap: 10, margin: "12px 0" }}>
            {c.checks.map((t, i) => (
              <label key={i} className="optbtn tei-check">
                <input type="checkbox" disabled={!!feedback}
                  checked={!!checks[i]}
                  onChange={(e) => { const n = [...checks]; n[i] = e.target.checked; setChecks(n); }} />
                <span>{t}</span>
              </label>
            ))}
          </div>
          <button type="button" className="gbtn" disabled={!!feedback}
            onClick={() => {
              const all = c.checks.every((_, i) => checks[i]);
              answer(all, all ? c.note : "Not yet — the card only counts when all four are honestly true. Deal it again after you've actually made the call out loud.");
            }}>
            I read it in my book
          </button>
        </div>
      )}

      {feedback && (
        <div>
          <p>{feedback.ok ? "Clean. " : "Break. "}{feedback.note}</p>
          <button type="button" className="gbtn" onClick={() => advance(firstTry, misses)}>{nextLabel}</button>
        </div>
      )}
    </div>
  );
}
