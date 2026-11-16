"use client";
/**
 * Training Library — P-0 ENGINE · Template B (Spot the Hazard /
 * Find the Errors).
 *
 * The learner taps each suspected error in the scene, then selects
 * the reason it is a problem; finding and explaining score as
 * separate limbs (spec Game 03). Every error record carries its own
 * documented answer key and source citation (its feedback object) —
 * an item is an error only where its record establishes it. When all
 * errors are found, the completion state is the fully annotated
 * scene: every marker shown, every record's explanation and source
 * listed (the after-action surface at activity grain). Reason misses
 * repeat in a retake round until none are owed (Retain).
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { FeedbackObject, SpotPopulation, TrackingEvent } from "@/lib/training/types";
import {
  emptyLedger, masteryBand, MASTERY_BAND_LABEL, recordRound, scoreRun,
  spotFound, spotReasonCorrect, type AnswerEvent, type MasteryLedger,
} from "@/lib/training/scoring";
import { THEMES } from "@/lib/training/themes";
import { elapsedMs, nowMs } from "@/lib/training/clock";
import FeedbackCard from "./FeedbackCard";
import { HotspotButton, StageArtView } from "./Stage";
import "./training.css";

export default function SpotGame({ pop, onEvent }: {
  pop: SpotPopulation;
  onEvent?: (e: TrackingEvent) => void;
}) {
  const theme = THEMES[pop.theme];
  const startedAt = useRef(0);
  useEffect(() => { startedAt.current = nowMs(); }, []);
  const [foundMap, setFoundMap] = useState<Record<string, { reasonCorrect: boolean }>>({});
  const [activeId, setActiveId] = useState<string | null>(null);
  const [feed, setFeed] = useState<{ fb: FeedbackObject; correct: boolean } | null>(null);
  const [strayTaps, setStrayTaps] = useState(0);
  const [done, setDone] = useState(false);
  const [reasonRetake, setReasonRetake] = useState<string[] | null>(null);
  const [ledger, setLedger] = useState<MasteryLedger>(emptyLedger());

  const activeRec = activeId ? pop.errors.find((e) => e.id === activeId) ?? null : null;
  const foundCount = Object.keys(foundMap).length;
  const allFound = foundCount === pop.errors.length;
  const inRetake = reasonRetake !== null;
  const retakePending = inRetake ? reasonRetake.filter((id) => !foundMap[id]?.reasonCorrect) : [];

  function emit(e: Omit<TrackingEvent, "populationId">) { onEvent?.({ populationId: pop.id, ...e }); }

  function tapError(errorId: string) {
    if (!spotFound(pop, errorId)) return;
    if (foundMap[errorId] && !inRetake) return;
    if (inRetake && foundMap[errorId]?.reasonCorrect) return;
    setActiveId(errorId);
    setFeed(null);
  }

  function pickReason(errorId: string, reasonId: string) {
    const rec = pop.errors.find((e) => e.id === errorId);
    if (!rec) return;
    const correct = spotReasonCorrect(pop, errorId, reasonId);
    setFoundMap((m) => ({ ...m, [errorId]: { reasonCorrect: correct } }));
    setFeed({ fb: rec.feedback, correct });
    setActiveId(null);
    emit({
      kind: "answer", itemId: errorId, correct: true, timeMs: elapsedMs(startedAt),
      weakArea: rec.feedback.source?.section ?? rec.feedback.source?.label,
      repeatMistake: !correct && inRetake, retake: inRetake,
    });
    if (!correct) emit({ kind: "answer", itemId: errorId + ":reason", correct: false });
  }

  function finish() {
    const missedReasons = pop.errors.filter((e) => !foundMap[e.id]?.reasonCorrect).map((e) => e.id);
    const presented = pop.errors.map((e) => ({ itemId: e.id, firstTryCorrect: foundMap[e.id]?.reasonCorrect === true }));
    const next = recordRound(ledger, presented, missedReasons);
    setLedger(next);
    setDone(true);
    emit({ kind: "completion", masteryBand: masteryBand(next) });
  }

  function startReasonRetake() {
    setDone(false);
    setFeed(null);
    setReasonRetake(ledger.owedRepeat);
    startedAt.current = nowMs();
  }

  const events: AnswerEvent[] = pop.errors.map((e) => ({
    itemId: e.id,
    correct: !!foundMap[e.id],
    explanationCorrect: foundMap[e.id]?.reasonCorrect === true,
  }));
  const score = scoreRun(events, pop.scoring, done);

  const vars = {
    "--tl-bg": theme.bg, "--tl-panel": theme.panel, "--tl-accent": theme.accent,
    "--tl-secondary": theme.secondary, "--tl-text": theme.text,
  } as CSSProperties;

  return (
    <div className="tl-root" data-tl-theme={theme.id} style={vars}>
      <header className="tl-head">
        <h3>{pop.title}</h3>
        <p className="tl-progress" aria-live="polite">
          {done ? "Complete" : `${foundCount} of ${pop.errors.length} identified`}
        </p>
      </header>
      <p className="tl-brief">{pop.brief}</p>

      {!done && (
        <>
          <StageArtView art={pop.art} onStageTap={() => { setStrayTaps((n) => n + 1); setFeed(null); }}>
            {pop.errors.map((e) => (
              <HotspotButton key={e.id} x={e.hotspot.x} y={e.hotspot.y}
                label={foundMap[e.id] ? `${e.title} — identified` : "Suspected error"}
                state={foundMap[e.id] ? "found" : "idle"}
                onPress={() => tapError(e.id)} />
            ))}
          </StageArtView>
          {strayTaps > 0 && <p className="tl-stray">Nothing there — keep looking. ({strayTaps} empty {strayTaps === 1 ? "tap" : "taps"})</p>}
          {activeRec && (
            <div className="tl-reasons">
              <h4>{activeRec.title} — why is it a problem?</h4>
              <div className="tl-bank">
                {activeRec.reasons.map((r) => (
                  <button key={r.id} type="button" className="tl-chip" onClick={() => pickReason(activeRec.id, r.id)}>{r.label}</button>
                ))}
              </div>
            </div>
          )}
          {feed && <FeedbackCard fb={feed.fb} correct={feed.correct} />}
          {allFound && !inRetake && (
            <button type="button" className="tl-btn tl-btn-main" onClick={finish}>See the annotated scene</button>
          )}
          {inRetake && retakePending.length === 0 && (
            <button type="button" className="tl-btn tl-btn-main" onClick={finish}>Finish the retake</button>
          )}
        </>
      )}

      {done && (
        <div className="tl-done">
          <h4>Annotated scene — the complete answer key</h4>
          <StageArtView art={pop.art}>
            {pop.errors.map((e, i) => (
              <span key={e.id} className="tl-annot-marker"
                style={{ left: `${e.hotspot.x * 100}%`, top: `${e.hotspot.y * 100}%` }}>{i + 1}</span>
            ))}
          </StageArtView>
          <p className="tl-score">Game score: <strong>{score.gameScore}</strong> · Mastery across attempts: <strong>{MASTERY_BAND_LABEL[masteryBand(ledger)]}</strong></p>
          <ol className="tl-answer-key">
            {pop.errors.map((e) => (
              <li key={e.id}><strong>{e.title}</strong> — {e.feedback.explanation}
                {e.feedback.source && <span className="tl-feed-src"> Source: {e.feedback.source.label}{e.feedback.source.section ? ` · §${e.feedback.source.section}` : ""}</span>}
              </li>
            ))}
          </ol>
          {ledger.owedRepeat.length > 0 && (
            <div className="tl-retake">
              <p>Reasons owed another look: {ledger.owedRepeat.map((id) => pop.errors.find((e) => e.id === id)?.title ?? id).join(" · ")}</p>
              <button type="button" className="tl-btn tl-btn-main" onClick={startReasonRetake}>Repeat the missed reasons</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
