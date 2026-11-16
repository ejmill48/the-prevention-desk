"use client";
/**
 * Training Library — P-0 ENGINE · Template A (Equipment Labeling).
 *
 * One runner for the labeling family (spec Games 02/04/06 seat through
 * it): a label bank, hotspots on the population's art, and BOTH
 * placement interactions — drag-and-drop AND tap-to-select /
 * tap-to-place (contract §1.1(7): no activity depends exclusively on
 * dragging). An incorrect placement returns the label to the bank
 * (spec Game 02) and spoils that item's clean record; correct
 * placements stick. Completed runs display the correct labels and
 * functions; missed items repeat in a retake round until none are
 * owed (the Retain mechanic). When the population declares
 * connections, a connection round follows placement (Game 04).
 *
 * All scoring is lib/training/scoring.ts; this component holds state
 * and renders. Progress (placed count · score limbs) is always
 * visible (spec §4 design standards).
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type DragEvent } from "react";
import type { FeedbackObject, FunctionQuestion, LabelingPopulation, TrackingEvent } from "@/lib/training/types";
import {
  emptyLedger, masteryBand, masteryBandFor, MASTERY_BAND_LABEL, placementCorrect,
  recordRound, scoreRun, type AnswerEvent, type MasteryLedger,
} from "@/lib/training/scoring";
import { THEMES } from "@/lib/training/themes";
import { elapsedMs, nowMs } from "@/lib/training/clock";
import FeedbackCard from "./FeedbackCard";
import { HotspotButton, StageArtView } from "./Stage";
import "./training.css";

type Phase = "place" | "connections" | "function" | "done";

export default function LabelingGame({ pop, onEvent }: {
  pop: LabelingPopulation;
  onEvent?: (e: TrackingEvent) => void;
}) {
  const theme = THEMES[pop.theme];
  const startedAt = useRef(0);
  useEffect(() => { startedAt.current = nowMs(); }, []);
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState<Phase>("place");
  const [placements, setPlacements] = useState<Record<string, string>>({});
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const [feed, setFeed] = useState<{ fb: FeedbackObject; correct: boolean } | null>(null);
  const [hintText, setHintText] = useState("");
  const [spoiled, setSpoiled] = useState<Set<string>>(new Set());
  const [firstTry, setFirstTry] = useState<Record<string, boolean>>({});
  const [hintedItems, setHintedItems] = useState<Set<string>>(new Set());
  const [connPicks, setConnPicks] = useState<Record<string, string>>({});
  const [connFeed, setConnFeed] = useState<{ fb: FeedbackObject; correct: boolean } | null>(null);
  const [fqPicks, setFqPicks] = useState<Record<string, string>>({});
  const [fqFeed, setFqFeed] = useState<{ fb: FeedbackObject; correct: boolean } | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [ledger, setLedger] = useState<MasteryLedger>(emptyLedger());
  /** Items in the current round (a retake round carries only the owed
   * ones). Text-defined components are taught on the face, never
   * placed, so they never enter a round. */
  const [roundItems, setRoundItems] = useState<string[]>(pop.components.filter((c) => !c.textDefined).map((c) => c.id));
  const textParts = pop.components.filter((c) => c.textDefined);

  const byId = useMemo(() => {
    const m: Record<string, (typeof pop.components)[number]> = {};
    pop.components.forEach((c) => { m[c.id] = c; });
    return m;
  }, [pop]);
  const placedIds = new Set(Object.values(placements));
  const bank = pop.components.filter((c) => roundItems.includes(c.id) && !placedIds.has(c.id));
  const roundPlaced = roundItems.filter((id) => placedIds.has(id)).length;
  const allPlaced = roundPlaced === roundItems.length;

  function emit(e: Omit<TrackingEvent, "populationId">) { onEvent?.({ populationId: pop.id, ...e }); }

  function attempt(hotspotComponentId: string, labelId: string) {
    if (placements[hotspotComponentId]) return;
    const correct = placementCorrect(pop, hotspotComponentId, labelId);
    const isFirst = !(labelId in firstTry);
    if (isFirst) setFirstTry((f) => ({ ...f, [labelId]: correct }));
    if (!correct) setSpoiled((s) => new Set(s).add(labelId));
    setFeed({ fb: pop.feedback[labelId], correct });
    emit({
      kind: "answer", itemId: labelId, componentId: labelId, correct,
      timeMs: elapsedMs(startedAt),
      weakArea: pop.feedback[labelId].source?.section ?? pop.feedback[labelId].source?.label,
      repeatMistake: !correct && round > 1, retake: round > 1,
    });
    if (correct) {
      setPlacements((p) => ({ ...p, [hotspotComponentId]: labelId }));
      setSelectedLabel(null);
    }
    /* Incorrect placements return to the label bank (spec Game 02):
       nothing is written to placements, so the label stays in the bank. */
  }

  function useHint() {
    const target = bank[0];
    if (!target) return;
    setHintedItems((s) => new Set(s).add(target.id));
    setHintText(`Hint — ${target.name}'s job: ${target.fn}`);
    emit({ kind: "hint", itemId: target.id, componentId: target.id });
  }

  function finishRound(nextLedger: MasteryLedger) {
    setLedger(nextLedger);
    if (round === 1 && !revealed && pop.connections && pop.connections.length) {
      setPhase("connections");
    } else if (round === 1 && !revealed && pop.functionQuestions && pop.functionQuestions.length) {
      setPhase("function");
    } else {
      setPhase("done");
      emit({ kind: "completion", masteryBand: masteryBand(nextLedger), retake: round > 1 });
    }
  }

  function completePlacementRound() {
    const missed = roundItems.filter((id) => !placedIds.has(id) || spoiled.has(id));
    const presented = roundItems.map((id) => ({ itemId: id, firstTryCorrect: firstTry[id] === true && !spoiled.has(id) }));
    finishRound(recordRound(ledger, presented, missed));
  }

  function revealAll() {
    setRevealed(true);
    emit({ kind: "reveal" });
    const missed = roundItems.filter((id) => !placedIds.has(id));
    const presented = roundItems.map((id) => ({ itemId: id, firstTryCorrect: firstTry[id] === true && !spoiled.has(id) }));
    finishRound(recordRound(ledger, presented, missed));
  }

  function startRetake() {
    const items = ledger.owedRepeat.length ? ledger.owedRepeat : pop.components.filter((c) => !c.textDefined).map((c) => c.id);
    setRoundItems(items);
    setPlacements((p) => {
      const next = { ...p };
      items.forEach((id) => { delete next[id]; });
      return next;
    });
    setSpoiled(new Set());
    setHintedItems(new Set());
    setFeed(null);
    setHintText("");
    setRevealed(false);
    setRound((r) => r + 1);
    setPhase("place");
    startedAt.current = nowMs();
  }

  function pickConnection(connId: string, componentId: string) {
    const conn = pop.connections?.find((c) => c.id === connId);
    if (!conn || connPicks[connId]) return;
    const correct = conn.componentId === componentId;
    setConnPicks((p) => ({ ...p, [connId]: componentId }));
    setConnFeed({ fb: conn.feedback, correct });
    emit({ kind: "answer", itemId: connId, componentId, correct, retake: false });
  }

  function finishConnections() {
    if (pop.functionQuestions && pop.functionQuestions.length) {
      setPhase("function");
    } else {
      setPhase("done");
      emit({ kind: "completion", masteryBand: masteryBand(ledger) });
    }
  }

  function pickFunction(fq: FunctionQuestion, optionId: string) {
    if (fqPicks[fq.id]) return;
    const opt = fq.options.find((o) => o.id === optionId);
    if (!opt) return;
    const correct = opt.keyed === true;
    setFqPicks((pk) => ({ ...pk, [fq.id]: optionId }));
    setFqFeed({ fb: opt.feedback, correct });
    emit({ kind: "answer", itemId: fq.id, correct });
  }

  function finishFunction() {
    setPhase("done");
    emit({ kind: "completion", masteryBand: masteryBand(ledger) });
  }

  /* Events for the score: one per component in the round, plus one
     per connection once the connection round has run, plus one per
     function question once the function round has run. */
  const events: AnswerEvent[] = pop.components
    .filter((c) => roundItems.includes(c.id))
    .map((c) => ({
      itemId: c.id,
      correct: placedIds.has(c.id),
      spoiled: spoiled.has(c.id),
      hintUsed: hintedItems.has(c.id),
    }));
  for (const conn of pop.connections ?? []) {
    if (connPicks[conn.id]) {
      events.push({ itemId: conn.id, correct: true, connectionCorrect: connPicks[conn.id] === conn.componentId });
    }
  }
  for (const fq of pop.functionQuestions ?? []) {
    const pick = fqPicks[fq.id];
    if (pick) {
      events.push({ itemId: fq.id, correct: true, functionCorrect: fq.options.some((o) => o.id === pick && o.keyed === true) });
    }
  }
  const completed = phase === "done";
  const score = scoreRun(events, pop.scoring, completed && !revealed);
  const missedNow = ledger.owedRepeat;

  const vars = {
    "--tl-bg": theme.bg, "--tl-panel": theme.panel, "--tl-accent": theme.accent,
    "--tl-secondary": theme.secondary, "--tl-text": theme.text,
  } as CSSProperties;

  return (
    <div className="tl-root" data-tl-theme={theme.id} style={vars}>
      <header className="tl-head">
        <h3>{pop.title}</h3>
        <p className="tl-progress" aria-live="polite">
          {phase === "place" && `Placed ${roundPlaced} of ${roundItems.length}${round > 1 ? ` · Retake round ${round}` : ""}`}
          {phase === "connections" && "Connection round"}
          {phase === "function" && "Function round"}
          {phase === "done" && "Complete"}
        </p>
      </header>
      <ul className="tl-objectives">
        {pop.objectives.map((o) => <li key={o}>{o}</li>)}
      </ul>

      {phase !== "done" && (
        <>
          <StageArtView art={pop.art}>
            {pop.components.filter((c) => c.hotspot && c.plate !== "detail").map((c) => (
              <HotspotButton key={c.id} x={c.hotspot!.x} y={c.hotspot!.y}
                label={placements[c.id] ? `${c.name} — placed` : `Place a label here`}
                state={placements[c.id] ? "found" : "idle"}
                onPress={() => { if (selectedLabel) attempt(c.id, selectedLabel); }}
                onDropLabel={(labelId) => attempt(c.id, labelId)} />
            ))}
            {pop.components.filter((c) => placements[c.id] && c.plate !== "detail").map((c) => (
              <span key={"lbl-" + c.id} className="tl-placed-label"
                style={{ left: `${(c.hotspot?.x ?? 0) * 100}%`, top: `${(c.hotspot?.y ?? 0) * 100}%` }}>
                {c.name}
              </span>
            ))}
          </StageArtView>
          {pop.detailArt && (
            <div className="tl-detail-stage">
              {pop.detailTitle && <h4>{pop.detailTitle}</h4>}
              <StageArtView art={pop.detailArt}>
                {pop.components.filter((c) => c.hotspot && c.plate === "detail").map((c) => (
                  <HotspotButton key={c.id} x={c.hotspot!.x} y={c.hotspot!.y}
                    label={placements[c.id] ? `${c.name} — placed` : `Place a label here`}
                    state={placements[c.id] ? "found" : "idle"}
                    onPress={() => { if (selectedLabel) attempt(c.id, selectedLabel); }}
                    onDropLabel={(labelId) => attempt(c.id, labelId)} />
                ))}
                {pop.components.filter((c) => placements[c.id] && c.plate === "detail").map((c) => (
                  <span key={"lbl-" + c.id} className="tl-placed-label"
                    style={{ left: `${(c.hotspot?.x ?? 0) * 100}%`, top: `${(c.hotspot?.y ?? 0) * 100}%` }}>
                    {c.name}
                  </span>
                ))}
              </StageArtView>
            </div>
          )}
        </>
      )}

      {phase === "place" && textParts.length > 0 && (
        <div className="tl-textparts">
          <h4>Taught in text — no pin, because the plate draws nothing to point at</h4>
          <ul>
            {textParts.map((c) => <li key={c.id}><strong>{c.name}</strong> — {c.fn}</li>)}
          </ul>
        </div>
      )}

      {phase === "place" && (
        <>
          <div className="tl-bank" role="group" aria-label="Label bank">
            {bank.map((c) => (
              <button key={c.id} type="button" draggable
                className={"tl-chip" + (selectedLabel === c.id ? " tl-chip-on" : "")}
                onClick={() => setSelectedLabel(selectedLabel === c.id ? null : c.id)}
                onDragStart={(e: DragEvent) => { e.dataTransfer.setData("text/plain", c.id); }}>
                {c.name}
              </button>
            ))}
            {bank.length === 0 && <p className="tl-bank-empty">Every label is placed.</p>}
          </div>
          <div className="tl-drop-note">
            <p>Drag a label onto its component, or tap a label and then tap its component — both work.</p>
          </div>
          <div className="tl-controls">
            <button type="button" className="tl-btn" onClick={useHint} disabled={!bank.length}>
              Hint — a component&rsquo;s job{pop.scoring.hintDeduction ? ` (−${pop.scoring.hintDeduction} pts)` : ""}
            </button>
            <button type="button" className="tl-btn tl-btn-alt" onClick={revealAll}>Reveal all</button>
            {allPlaced && (
              <button type="button" className="tl-btn tl-btn-main" onClick={completePlacementRound}>
                {pop.connections && round === 1 ? "Continue to connections" : "Finish the run"}
              </button>
            )}
          </div>
          {hintText && <p className="tl-hint">{hintText}</p>}
          {feed && <FeedbackCard fb={feed.fb} correct={feed.correct} />}
        </>
      )}

      {phase === "connections" && (
        <div className="tl-connections">
          <h4>Connections — which component does each belong to?</h4>
          {(pop.connections ?? []).map((conn) => (
            <div key={conn.id} className="tl-conn-row">
              <p><strong>{conn.label}</strong>{connPicks[conn.id] ? ` — ${byId[connPicks[conn.id]]?.name ?? ""}` : ""}</p>
              {!connPicks[conn.id] && (
                <div className="tl-bank">
                  {pop.components.map((c) => (
                    <button key={c.id} type="button" className="tl-chip" onClick={() => pickConnection(conn.id, c.id)}>{c.name}</button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {connFeed && <FeedbackCard fb={connFeed.fb} correct={connFeed.correct} />}
          {(pop.connections ?? []).every((c) => connPicks[c.id]) && (
            <button type="button" className="tl-btn tl-btn-main" onClick={finishConnections}>Finish the run</button>
          )}
        </div>
      )}

      {phase === "function" && (
        <div className="tl-connections">
          <h4>Function — what does this assembly do?</h4>
          {(pop.functionQuestions ?? []).map((fq) => (
            <div key={fq.id} className="tl-conn-row">
              <p><strong>{fq.prompt}</strong>{fqPicks[fq.id] ? ` — ${fq.options.find((o) => o.id === fqPicks[fq.id])?.label ?? ""}` : ""}</p>
              {!fqPicks[fq.id] && (
                <div className="tl-bank">
                  {fq.options.map((o) => (
                    <button key={o.id} type="button" className="tl-chip" onClick={() => pickFunction(fq, o.id)}>{o.label}</button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {fqFeed && <FeedbackCard fb={fqFeed.fb} correct={fqFeed.correct} />}
          {(pop.functionQuestions ?? []).every((fq) => fqPicks[fq.id]) && (
            <button type="button" className="tl-btn tl-btn-main" onClick={finishFunction}>Finish the run</button>
          )}
        </div>
      )}

      {phase === "done" && (
        <div className="tl-done">
          <h4>Run complete{revealed ? " — revealed" : ""}</h4>
          <p className="tl-score">Game score: <strong>{score.gameScore}</strong> · {score.correctCount} of {score.totalCount} placed · Mastery: <strong>{MASTERY_BAND_LABEL[masteryBandFor(score.accuracy)]}</strong> this run · <strong>{MASTERY_BAND_LABEL[masteryBand(ledger)]}</strong> across attempts</p>
          <ul className="tl-answer-key">
            {pop.components.map((c) => (
              <li key={c.id}><strong>{c.name}</strong> — {c.fn}{c.textDefined ? " (taught in text)" : ""}</li>
            ))}
          </ul>
          {missedNow.length > 0 && (
            <div className="tl-retake">
              <p>Owed another look: {missedNow.map((id) => byId[id]?.name ?? id).join(" · ")}</p>
              <button type="button" className="tl-btn tl-btn-main" onClick={startRetake}>Repeat the missed ones</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
