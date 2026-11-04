"use client";

/**
 * HazMat Photo ID Deck engine (Idea Run #34) — modeled directly on
 * components/ErgDrill.tsx: same mode law (Learn / Drill / Timed), same
 * clean-card scoring (right on the first try), same two-consecutive-
 * clean-rounds practice standard, same miss re-deal, same per-browser
 * persistence shape. Cards render via components/PlacardRender.tsx —
 * deterministic SVG from the dataset's verified spec rows.
 *
 * Cure pass (Oct 26, 2026, Run #34 audit S-1…S-4 + N-4): the mode law
 * now conforms to ErgDrill where the first build had quietly weakened
 * it — the practice-standard test reads the PERSISTED pre-round streak;
 * a Drill timeout records the break permanently, the way the sibling's
 * answer(false) path does; Timed unlocks on one all-clean DRILL round
 * (deck-wide drillClean, as in the sibling's Saved); Timed carries the
 * sibling's whole-round budget (targetSec × cards) with expiry, and
 * its best time is written only by clean finishes; the live streak is
 * persisted per round, never session-only state.
 */

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { PhotoCard, PhotoDeck, PhotoRound } from "@/lib/photo-id-data";
import { CardVisual } from "@/components/PlacardRender";

type ModeId = "learn" | "drill" | "timed";
type Phase = "intro" | "deal" | "round-done";

interface CardResult { firstTry: boolean; answered: boolean }
interface RoundStat {
  date: string; roundsDone: number; streak: number; cleared: boolean; bestStreak: number;
  lastAccuracy: number | null; lastPace: number | null;
  timedCleared: boolean; timedBest: number | null;
}
/* The sibling's Saved shape: per-round stats plus the deck-wide
   drillClean gate for Timed mode. */
interface Store { rounds: Record<string, RoundStat>; drillClean: boolean }

/* Subscribing is a no-op: the storage record changes only through
   this component's own persist(), and the snapshot is re-read on every
   render — useSyncExternalStore is used for its server/hydration
   snapshot discipline, not for change events. */
function subscribeNever(): () => void {
  return () => {};
}

const EMPTY_STAT: RoundStat = {
  date: "", roundsDone: 0, streak: 0, cleared: false, bestStreak: 0,
  lastAccuracy: null, lastPace: null, timedCleared: false, timedBest: null,
};

const FRAMING =
  "Pace and clean rounds are training signals — read them as a self-critique, never as a verdict. A slow round tells you where to study; a clean round tells you the reading is becoming automatic. Bring your own ERG to every round and verify misses in the book itself: the book is the authority, this deck is the sparring partner.";

function shuffledIndices(n: number, seed: number): number[] {
  const arr = Array.from({ length: n }, (_, i) => i);
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function PhotoIdDeck({ deck }: { deck: PhotoDeck }) {
  const storageKey = `pd_photoid_${deck.id}_v1`;
  const [roundIdx, setRoundIdx] = useState(0);
  const round: PhotoRound = deck.rounds[roundIdx];
  const [mode, setMode] = useState<ModeId>("learn");
  const [phase, setPhase] = useState<Phase>("intro");
  const [queue, setQueue] = useState<number[]>([]);
  const [pos, setPos] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [results, setResults] = useState<Record<number, CardResult>>({});
  const [tried, setTried] = useState<Set<number>>(new Set());
  const [seed, setSeed] = useState(1);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [roundElapsed, setRoundElapsed] = useState(0);
  const [store, setStore] = useState<Store>({ rounds: {}, drillClean: false });
  const [doneSummary, setDoneSummary] = useState<{ standardMet: boolean; expired: boolean } | null>(null);
  const startedAt = useRef<number>(0);
  const resolved = useRef(false);
  /* The sibling's doneRef: finishRound runs once per round, however
     it is reached (last Next click or the Timed budget expiring). */
  const finishedRef = useRef(false);
  const resultsRef = useRef<Record<number, CardResult>>({});

  // The persisted store mirrors an outside system: the raw record is
  // read through useSyncExternalStore (empty on the server and through
  // hydration) and the parsed store applies during the post-hydration
  // re-render — the same first paint the mount effect produced.
  // persist() writes the record itself, so when the raw string is the
  // current store's own serialization the apply is bookkeeping only.
  const storeRaw = useSyncExternalStore(
    subscribeNever,
    () => { try { return localStorage.getItem(storageKey); } catch { return null; } },
    () => null,
  );
  const [appliedStoreRaw, setAppliedStoreRaw] = useState<string | null | undefined>(undefined);
  if (appliedStoreRaw !== storeRaw) {
    setAppliedStoreRaw(storeRaw);
    if (storeRaw && storeRaw !== JSON.stringify(store)) {
      try {
        const parsed = JSON.parse(storeRaw) as { rounds?: Record<string, RoundStat>; drillClean?: boolean };
        if (parsed && typeof parsed === "object" && parsed.rounds && typeof parsed.rounds === "object") {
          setStore({ rounds: parsed.rounds, drillClean: !!parsed.drillClean });
        } else if (parsed && typeof parsed === "object") {
          /* First-build shape: the bare per-round record, no gate flag. */
          setStore({ rounds: parsed as Record<string, RoundStat>, drillClean: false });
        }
      } catch { /* private mode */ }
    }
  }

  useEffect(() => { resultsRef.current = results; });

  /* Defaults merge keeps first-build stats (no streak/cleared) safe. */
  const stat: RoundStat = { ...EMPTY_STAT, ...(store.rounds[round.id] ?? {}) };

  const cardIdx = queue[pos];
  const card: PhotoCard | undefined = cardIdx !== undefined ? round.cards[cardIdx] : undefined;
  const optionOrder = useMemo(
    () => (card ? shuffledIndices(card.options.length, seed * 31 + cardIdx * 7 + 13) : []),
    [card, seed, cardIdx],
  );

  function persist(next: Store) {
    setStore(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* ignore */ }
  }

  function startRound(nextSeed: number) {
    setSeed(nextSeed);
    setQueue(shuffledIndices(round.cards.length, nextSeed * 101 + roundIdx));
    setPos(0); setPicked(null); setTimedOut(false);
    setResults({}); setTried(new Set()); setPhase("deal");
    setRoundElapsed(0); resolved.current = false; finishedRef.current = false;
    setDoneSummary(null);
    startedAt.current = Date.now();
  }

  function finishRound(finalResults: Record<number, CardResult>, elapsed: number, expired = false) {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const total = round.cards.length;
    const clean = Object.values(finalResults).filter((r) => r.firstTry).length;
    const accuracy = total ? clean / total : 0;
    const pace = total ? elapsed / total : 0;
    const allClean = accuracy === 1;
    /* Sibling law (ErgDrill finishRound): the streak and the standard
       test read the PERSISTED pre-round stat — the round just finished
       is counted exactly once, never twice. */
    const nextStreak = allClean ? stat.streak + 1 : 0;
    const nextStat: RoundStat = {
      date: new Date().toISOString().slice(0, 10),
      roundsDone: stat.roundsDone + 1,
      streak: nextStreak,
      cleared: stat.cleared || (allClean && stat.streak + 1 >= 2),
      bestStreak: Math.max(stat.bestStreak, nextStreak),
      lastAccuracy: accuracy, lastPace: pace,
      timedCleared: stat.timedCleared || (mode === "timed" && allClean),
      timedBest: mode === "timed" && allClean ? Math.min(stat.timedBest ?? Infinity, elapsed) : stat.timedBest,
    };
    persist({
      rounds: { ...store.rounds, [round.id]: nextStat },
      drillClean: store.drillClean || (allClean && mode === "drill"),
    });
    setDoneSummary({ standardMet: nextStat.cleared, expired });
    setPhase("round-done");
  }

  // The drill clock's per-card start value is applied during render,
  // keyed on the same tuple the interval effect below watches: a newly
  // dealt card never paints with the previous card's countdown (the
  // effect form set the value one commit later).
  const clockKey = `${phase}|${mode}|${pos}|${round.id}|${round.targetSec}`;
  const [seenClockKey, setSeenClockKey] = useState<string | null>(null);
  if (seenClockKey !== clockKey) {
    setSeenClockKey(clockKey);
    if (phase === "deal" && mode === "drill") setSecondsLeft(round.targetSec);
  }

  /* Timed-mode whole-round clock + Drill-mode per-card clock. */
  useEffect(() => {
    if (phase !== "deal") return;
    if (mode === "drill") {
      const iv = setInterval(() => {
        setSecondsLeft((s) => {
          if (s === null) return s;
          if (s <= 1) {
            clearInterval(iv);
            if (!resolved.current) {
              resolved.current = true;
              setTimedOut(true);
              setPicked(-1);
              /* Sibling law (ErgDrill's clock, F2): a timeout resolves
                 the card as a break — permanently, the way its
                 answer(false) records firstTry = false. The re-deal
                 can never restore first-try credit for this card. */
              setTried((t) => new Set(t).add(cardIdx));
              setResults((r) => ({ ...r, [cardIdx]: { firstTry: false, answered: true } }));
            }
            return 0;
          }
          return s - 1;
        });
      }, 1000);
      return () => clearInterval(iv);
    }
    if (mode === "timed") {
      /* Sibling law: Timed carries a whole-round budget — the round's
         target seconds × its cards — and the round finishes expired
         when the budget runs out. */
      const budget = round.targetSec * round.cards.length;
      const iv = setInterval(() => {
        const el = (Date.now() - startedAt.current) / 1000;
        setRoundElapsed(el);
        if (el >= budget && !finishedRef.current) {
          clearInterval(iv);
          finishRound(resultsRef.current, budget, true);
        }
      }, 250);
      return () => clearInterval(iv);
    }
  }, [phase, mode, pos, round.id, round.targetSec]);

  function choose(originalIdx: number) {
    if (!card || picked !== null) return;
    resolved.current = true;
    setPicked(originalIdx);
    const first = !tried.has(cardIdx);
    setTried(new Set(tried).add(cardIdx));
    if (originalIdx === card.key) {
      setResults((r) => ({ ...r, [cardIdx]: { firstTry: first && !(r[cardIdx]?.answered && !r[cardIdx]?.firstTry), answered: true } }));
    } else {
      setResults((r) => ({ ...r, [cardIdx]: { firstTry: false, answered: true } }));
    }
  }

  function next() {
    if (!card) return;
    const wasRight = picked === card.key && !timedOut;
    let nextQueue = queue;
    if (!wasRight && mode !== "timed") {
      nextQueue = [...queue, cardIdx];
      setQueue(nextQueue);
    }
    setPicked(null); setTimedOut(false); resolved.current = false;
    if (pos + 1 >= nextQueue.length) {
      const elapsed = mode === "timed" ? (Date.now() - startedAt.current) / 1000 : (Date.now() - startedAt.current) / 1000;
      finishRound(results, elapsed);
    } else {
      setPos(pos + 1);
    }
  }

  const cleanCount = Object.values(results).filter((r) => r.firstTry).length;
  /* The blurb is the copy of record — "Unlocks after one clean Drill
     round" — and the sibling enforces exactly that, deck-wide. */
  const drillCleared = store.drillClean;

  return (
    <div className="erg-drill">
      <p className="muted small" style={{ marginTop: 0 }}>{deck.rule}</p>
      <p className="muted small">{deck.basis}</p>

      <div className="erg-modes" role="tablist" aria-label="Deck modes">
        {deck.modes.map((m) => {
          const locked = m.id === "timed" && !drillCleared && mode !== "timed";
          return (
            <button
              key={m.id}
              type="button"
              className={`btn small ${mode === m.id ? "" : "ghost"}`}
              disabled={locked}
              title={locked ? "Unlocks after one clean Drill round" : m.blurb}
              onClick={() => { setMode(m.id as ModeId); setPhase("intro"); }}
            >
              {m.name}{locked ? " 🔒" : ""}
            </button>
          );
        })}
      </div>
      <p className="muted small">{deck.modes.find((m) => m.id === mode)?.blurb}</p>

      <div className="erg-rounds">
        {deck.rounds.map((r, i) => (
          <button
            key={r.id}
            type="button"
            className={`btn small ${i === roundIdx ? "" : "ghost"}`}
            onClick={() => { setRoundIdx(i); setPhase("intro"); }}
          >
            Round {r.id} · {r.cards.length} cards
          </button>
        ))}
      </div>

      {phase === "intro" && (
        <div className="erg-panel">
          <h3 style={{ marginTop: 0 }}>{round.name}</h3>
          <p>{round.intro}</p>
          <p className="muted small">
            Target pace: {round.targetSec} seconds a card in Drill mode. {deck.scoring}
          </p>
          {stat.roundsDone > 0 && (
            <p className="muted small">
              This browser: {stat.roundsDone} round{stat.roundsDone === 1 ? "" : "s"} done · clean streak {stat.streak} (best {stat.bestStreak})
              {stat.cleared && <> · practice standard met for this round</>}
              {stat.lastAccuracy !== null && <> · last accuracy {Math.round((stat.lastAccuracy ?? 0) * 100)}%</>}
              {stat.timedCleared && <> · Timed cleared{stat.timedBest ? ` (best ${stat.timedBest.toFixed(0)}s)` : ""}</>}.
            </p>
          )}
          <button type="button" className="btn" onClick={() => startRound(seed + 1)}>
            Start Round {round.id}
          </button>
        </div>
      )}

      {phase === "deal" && card && (
        <div className="erg-panel">
          <div className="erg-meta muted small">
            <span>Card {pos + 1} of {queue.length}</span>
            <span>Clean so far: {cleanCount}</span>
            {mode === "drill" && <span className={secondsLeft !== null && secondsLeft <= 5 ? "erg-warn" : ""}>{secondsLeft ?? round.targetSec}s</span>}
            {mode === "timed" && <span>{Math.max(0, Math.ceil(round.targetSec * round.cards.length - roundElapsed))}s on the round clock</span>}
          </div>
          <div style={{ display: "flex", justifyContent: "center", padding: "10px 0 2px" }}>
            <CardVisual card={card} />
          </div>
          <h3 style={{ marginTop: 8 }}>{card.prompt}</h3>
          <p className="muted small" style={{ marginTop: 0 }}>{card.path}</p>
          <div className="erg-options">
            {optionOrder.map((orig) => {
              const isKey = orig === card.key;
              const isPicked = picked === orig;
              let cls = "btn ghost erg-opt";
              if (picked !== null) {
                if (isKey) cls = "btn erg-opt erg-right";
                else if (isPicked) cls = "btn erg-opt erg-wrong";
              }
              return (
                <button key={orig} type="button" className={cls} disabled={picked !== null} onClick={() => choose(orig)}>
                  {card.options[orig]}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <div className="erg-note">
              {timedOut ? (
                <p><strong>Time.</strong> The card ran past {round.targetSec} seconds — it scores as a break{mode !== "timed" ? " and re-deals at the end of the round" : ""}.</p>
              ) : picked === card.key ? (
                <p><strong>Clean read.</strong></p>
              ) : (
                <p><strong>Break.</strong> The keyed answer is highlighted.</p>
              )}
              <p>{card.note}</p>
              <p className="muted small" style={{ marginBottom: 10 }}>Source: {card.source}</p>
              <button type="button" className="btn" onClick={next}>
                {pos + 1 >= queue.length && (picked === card.key && !timedOut || mode === "timed") ? "Finish round" : "Next card"}
              </button>
            </div>
          )}
        </div>
      )}

      {phase === "round-done" && (
        <div className="erg-panel">
          <h3 style={{ marginTop: 0 }}>{doneSummary?.expired ? "Time. " : ""}Round {round.id} complete</h3>
          <p>
            Clean cards: {cleanCount} of {round.cards.length}
            {stat.lastPace !== null && <> · pace {stat.lastPace?.toFixed(1)}s a card (target {round.targetSec}s)</>}.
          </p>
          <p>{cleanCount === round.cards.length
            ? doneSummary?.standardMet
              ? "Two consecutive clean rounds — the practice standard for this round is met. Keep the streak honest: run it again cold tomorrow."
              : "A fully clean round. One more consecutive clean round meets this deck's practice standard."
            : "Missed cards re-dealt inside the round; the ones that still broke are the study list. Run the round again — the standard is two consecutive clean rounds."}</p>
          <p className="muted small">{FRAMING}</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="btn" onClick={() => startRound(seed + 1)}>Run Round {round.id} again</button>
            {roundIdx + 1 < deck.rounds.length && (
              <button type="button" className="btn ghost" onClick={() => { setRoundIdx(roundIdx + 1); setPhase("intro"); }}>
                On to Round {deck.rounds[roundIdx + 1].id}
              </button>
            )}
          </div>
        </div>
      )}

      <p className="muted small" style={{ marginTop: 16 }}>
        Provenance — {deck.provenance.authority}: {deck.provenance.source}
      </p>
    </div>
  );
}
