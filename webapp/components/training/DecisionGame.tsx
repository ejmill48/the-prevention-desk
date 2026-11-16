"use client";
/**
 * Training Library — P-0 ENGINE · Template C (Decision Scenario).
 *
 * A scenario is data (contract §1.1): named scene states with a
 * known/unknown split, decision points with sourced keys, and
 * changing conditions declared as triggers. The runner walks the
 * states the population declares — a Decision Room population with a
 * single static state does not meet the standard, and
 * validatePopulation refuses one. No option keys a tactic as
 * universally correct where the scenario does not establish it; the
 * key is whatever the population's verified record keys.
 *
 * At completion the runner renders the after-action report
 * (contract §1.1(5)) in its fixed form: decisions taken · missed
 * observations · knowledge gaps (by source section) · recommended
 * lessons — from the run's own emitted after-action data.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { AfterAction, DecisionPopulation, FeedbackObject, TrackingEvent } from "@/lib/training/types";
import {
  decisionKeyed, masteryBandFor, MASTERY_BAND_LABEL, scoreRun, type AnswerEvent,
} from "@/lib/training/scoring";
import { THEMES } from "@/lib/training/themes";
import { elapsedMs, nowMs } from "@/lib/training/clock";
import FeedbackCard from "./FeedbackCard";
import { HotspotButton, StageArtView } from "./Stage";
import "./training.css";

interface Chosen { decisionId: string; optionId: string }

export default function DecisionGame({ pop, onEvent }: {
  pop: DecisionPopulation;
  onEvent?: (e: TrackingEvent) => void;
}) {
  const theme = THEMES[pop.theme];
  const startedAt = useRef(0);
  useEffect(() => { startedAt.current = nowMs(); }, []);
  const [stateId, setStateId] = useState(pop.initialStateId);
  const [visited, setVisited] = useState<string[]>([pop.initialStateId]);
  const [chosen, setChosen] = useState<Chosen[]>([]);
  const [observed, setObserved] = useState<Set<string>>(new Set());
  const [pending, setPending] = useState<{ fb: FeedbackObject; correct: boolean; nextStateId?: string; conditionText?: string } | null>(null);
  const [conditionBanner, setConditionBanner] = useState("");
  const [obsText, setObsText] = useState("");
  const [done, setDone] = useState(false);

  const stateById = useMemo(() => {
    const m: Record<string, (typeof pop.states)[number]> = {};
    pop.states.forEach((s) => { m[s.id] = s; });
    return m;
  }, [pop]);
  const state = stateById[stateId];
  const answeredIds = new Set(chosen.map((c) => c.decisionId));
  const activeDecision = pop.decisions.find((d) => d.stateId === stateId && !answeredIds.has(d.id));

  function emit(e: Omit<TrackingEvent, "populationId">) { onEvent?.({ populationId: pop.id, ...e }); }

  function observe(hotspotId: string, observation: string) {
    const key = stateId + ":" + hotspotId;
    if (!observed.has(key)) {
      setObserved((s) => new Set(s).add(key));
      emit({ kind: "answer", itemId: key, correct: true, timeMs: elapsedMs(startedAt) });
    }
    setObsText(observation);
  }

  function choose(optionId: string) {
    if (!activeDecision || pending) return;
    const opt = activeDecision.options.find((o) => o.id === optionId);
    if (!opt) return;
    const correct = decisionKeyed(pop, activeDecision.id, optionId);
    setChosen((c) => [...c, { decisionId: activeDecision.id, optionId }]);
    const condition = pop.conditions.find((c) => c.afterDecisionId === activeDecision.id);
    setPending({
      fb: opt.feedback, correct,
      nextStateId: condition ? condition.nextStateId : opt.nextStateId,
      conditionText: condition?.description,
    });
    emit({
      kind: "answer", itemId: activeDecision.id, correct,
      timeMs: elapsedMs(startedAt),
      weakArea: opt.feedback.source?.section ?? opt.feedback.source?.label,
    });
  }

  function advance() {
    if (!pending) return;
    const next = pending.nextStateId;
    if (pending.conditionText) setConditionBanner(pending.conditionText);
    setPending(null);
    setObsText("");
    if (next && next !== stateId) {
      setStateId(next);
      setVisited((v) => (v.includes(next) ? v : [...v, next]));
      return;
    }
    /* No transition: the next unanswered decision in this state
       becomes active; if none remains, the scenario is complete.
       (answeredIds is read at this render, which already includes
       the decision whose feedback is being dismissed.) */
    const remaining = pop.decisions.some((d) => d.stateId === stateId && !answeredIds.has(d.id));
    if (!remaining) {
      setDone(true);
      emit({ kind: "completion", timeMs: elapsedMs(startedAt) });
    }
  }

  const aar: AfterAction | null = useMemo(() => {
    if (!done) return null;
    const decisions = chosen.map((c) => {
      const d = pop.decisions.find((x) => x.id === c.decisionId)!;
      const opt = d.options.find((o) => o.id === c.optionId)!;
      return { decisionId: d.id, scoredAs: d.scoredAs, prompt: d.prompt, chosenLabel: opt.label, keyed: opt.keyed === true };
    });
    const missedObservations: string[] = [];
    let obsTotal = 0;
    for (const sid of visited) {
      for (const h of stateById[sid].hotspots ?? []) {
        obsTotal++;
        if (!observed.has(sid + ":" + h.id)) missedObservations.push(`${stateById[sid].name}: ${h.label}`);
      }
    }
    const gapCounts: Record<string, number> = {};
    const lessons = new Set<string>();
    for (const c of chosen) {
      const d = pop.decisions.find((x) => x.id === c.decisionId)!;
      const opt = d.options.find((o) => o.id === c.optionId)!;
      if (!opt.keyed) {
        const key = opt.feedback.source ? `${opt.feedback.source.label}${opt.feedback.source.section ? " §" + opt.feedback.source.section : ""}` : "NOT VERIFIED";
        gapCounts[key] = (gapCounts[key] ?? 0) + 1;
        if (opt.feedback.source && pop.recommendedLessons[opt.feedback.source.label]) lessons.add(pop.recommendedLessons[opt.feedback.source.label]);
        if (opt.feedback.retryPath) lessons.add(opt.feedback.retryPath);
      }
    }
    const events: AnswerEvent[] = decisions.map((d) => ({ itemId: d.decisionId, correct: d.keyed }));
    const base = scoreRun(events, pop.scoring, true);
    const gameScore = base.gameScore + observed.size * (pop.scoring.perObservation ?? 0);
    const accuracyDenom = decisions.length + obsTotal;
    const accuracy = accuracyDenom ? (decisions.filter((d) => d.keyed).length + observed.size) / accuracyDenom : 0;
    return {
      decisions,
      missedObservations,
      knowledgeGaps: Object.entries(gapCounts).map(([section, count]) => ({ section, count })),
      recommendedLessons: [...lessons],
      gameScore, accuracy, masteryBand: masteryBandFor(accuracy),
    };
  }, [done, chosen, visited, observed, pop, stateById]);

  const vars = {
    "--tl-bg": theme.bg, "--tl-panel": theme.panel, "--tl-accent": theme.accent,
    "--tl-secondary": theme.secondary, "--tl-text": theme.text,
  } as CSSProperties;

  return (
    <div className="tl-root" data-tl-theme={theme.id} style={vars}>
      <header className="tl-head">
        <h3>{pop.title}</h3>
        <p className="tl-progress" aria-live="polite">
          {done ? "After-action review" : `${state.name} · ${chosen.length} decision${chosen.length === 1 ? "" : "s"} taken`}
        </p>
      </header>

      {!done && (
        <>
          <div className="tl-dispatch">
            <p><strong>Dispatch:</strong> {pop.dispatch}</p>
            <p><strong>Objective:</strong> {pop.objective}</p>
          </div>
          {conditionBanner && <p className="tl-condition" role="alert">Conditions change: {conditionBanner}</p>}
          <p className="tl-narrative">{state.narrative}</p>
          <div className="tl-knownsplit">
            <div><h4>Known</h4><ul>{state.known.map((k) => <li key={k}>{k}</li>)}</ul></div>
            <div><h4>Unknown</h4><ul>{state.unknown.map((k) => <li key={k}>{k}</li>)}</ul></div>
          </div>
          {state.art && (
            <StageArtView art={state.art}>
              {(state.hotspots ?? []).map((h) => (
                <HotspotButton key={h.id} x={h.x} y={h.y} label={h.label}
                  state={observed.has(stateId + ":" + h.id) ? "found" : "idle"}
                  onPress={() => observe(h.id, h.observation)} />
              ))}
            </StageArtView>
          )}
          {obsText && <p className="tl-observation">{obsText}</p>}

          {activeDecision && !pending && (
            <div className="tl-decision">
              <h4>{activeDecision.prompt}</h4>
              <p className="tl-scoredas">Scored as: {activeDecision.scoredAs}</p>
              <div className="tl-options">
                {activeDecision.options.map((o) => (
                  <button key={o.id} type="button" className="tl-opt" onClick={() => choose(o.id)}>{o.label}</button>
                ))}
              </div>
            </div>
          )}
          {pending && (
            <div>
              <FeedbackCard fb={pending.fb} correct={pending.correct} />
              <button type="button" className="tl-btn tl-btn-main" onClick={advance}>
                {pending.nextStateId ? "Continue" : "Continue"}
              </button>
            </div>
          )}
          {!activeDecision && !pending && (
            <button type="button" className="tl-btn tl-btn-main" onClick={() => { setDone(true); emit({ kind: "completion", timeMs: elapsedMs(startedAt) }); }}>Finish — after-action review</button>
          )}
        </>
      )}

      {done && aar && (
        <div className="tl-aar">
          <h4>After-action review</h4>
          <p className="tl-score">Game score: <strong>{aar.gameScore}</strong> · Mastery: <strong>{MASTERY_BAND_LABEL[aar.masteryBand]}</strong></p>
          <h5>Decisions taken</h5>
          <ul>{aar.decisions.map((d) => (
            <li key={d.decisionId}><strong>{d.scoredAs}:</strong> {d.prompt} — you chose: {d.chosenLabel} ({d.keyed ? "keyed" : "not the keyed call"})</li>
          ))}</ul>
          <h5>Missed observations</h5>
          {aar.missedObservations.length
            ? <ul>{aar.missedObservations.map((m) => <li key={m}>{m}</li>)}</ul>
            : <p>None — every marked observation was checked.</p>}
          <h5>Knowledge gaps</h5>
          {aar.knowledgeGaps.length
            ? <ul>{aar.knowledgeGaps.map((g) => <li key={g.section}>{g.section} — {g.count} miss{g.count === 1 ? "" : "es"}</li>)}</ul>
            : <p>None recorded.</p>}
          <h5>Recommended lessons</h5>
          {aar.recommendedLessons.length
            ? <ul>{aar.recommendedLessons.map((l) => <li key={l}>{l}</li>)}</ul>
            : <p>No lessons mapped to this run&rsquo;s gaps.</p>}
        </div>
      )}
    </div>
  );
}
