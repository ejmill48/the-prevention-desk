"use client";
/**
 * The Incident Commander Challenge (FF-II Academy model module) —
 * the Fireground Decision Simulator's reference script played
 * whole: the module's face (framing · incident · objectives ·
 * vocabulary · the teaching pass), the five incident stages
 * (eleven decision nodes, each stage closing on its check), the
 * Stage 6 examination, and the debrief — resolution state, the
 * R-1…R-6 rubric profile graded from the run's own decision log,
 * and the log itself. Every scored interaction returns a complete
 * feedback object from lib/ff2-icc.ts — the authored consequence
 * or Why, with the keyed move named — never a bare verdict. A
 * call-ending pick terminates the run at its node (critical
 * fail): the debrief plays in full, per the constitution.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ICC_COMPLETION_LINE,
  ICC_EXAM,
  ICC_FLASHCARD_SEEDS,
  ICC_FRAMING,
  ICC_INCIDENT,
  ICC_INSTRUCTOR_NOTES,
  ICC_JPR_MAP,
  ICC_MEDIA_SEATS,
  ICC_META,
  ICC_OBJECTIVES,
  ICC_OPENING_STATE,
  ICC_SKILLS_FORM,
  ICC_SKILLS_NOTE,
  ICC_STAGES,
  ICC_SUBTITLE,
  ICC_TEACHING,
  ICC_TITLE,
  ICC_VOCABULARY,
  gradeIccRubric,
  iccItemFeedback,
  iccLogEntry,
  iccNodeFeedback,
  iccResolution,
  scoreIccItems,
  type IccLogEntry,
  type IccScoredItem,
} from "@/lib/ff2-icc";
import { displayIndexOf, displayPermutation, remapOptionLetters } from "@/lib/option-permutation";

type Phase = "face" | "run" | "exam" | "done";
type StepKind = "node" | "check";

const LS_KEY = "pd_ff2_icc_v1";

function lsGet<T>(k: string, d: T): T {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : d;
  } catch {
    return d;
  }
}
/* CX3c C2: the best-resolution write reports its outcome. */
function lsSet(k: string, v: unknown): boolean {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}

const LETTERS = ["A", "B", "C", "D"] as const;

export default function IncidentCommanderChallenge() {
  const [phase, setPhase] = useState<Phase>("face");
  const [stageIdx, setStageIdx] = useState(0);
  const [stepKind, setStepKind] = useState<StepKind>("node");
  const [nodeIdx, setNodeIdx] = useState(0);
  const [examIdx, setExamIdx] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [log, setLog] = useState<IccLogEntry[]>([]);
  const [itemPicks, setItemPicks] = useState<(string | null)[]>([]);
  const [terminatedAt, setTerminatedAt] = useState<string | null>(null);
  const [best, setBest] = useState<string>(
    () => lsGet<{ best?: string }>(LS_KEY, {}).best ?? "",
  );
  const [saveFailed, setSaveFailed] = useState(false);
  const doneRef = useRef<HTMLHeadingElement>(null);
  /* CX3c C3: debrief arrival takes focus once (zero live markers before). */
  useEffect(() => {
    if (phase === "done") doneRef.current?.focus();
  }, [phase]);

  const stage = ICC_STAGES[stageIdx];
  const node = stepKind === "node" ? stage?.nodes[nodeIdx] : undefined;
  const checkItem: IccScoredItem | undefined =
    stepKind === "check" && stage ? (stage.check ?? undefined) : undefined;
  const examItem = phase === "exam" ? ICC_EXAM[examIdx] : undefined;

  const nodeFb = node && pick ? iccNodeFeedback(node, pick) : null;
  const itemFb =
    pick && (checkItem || examItem)
      ? iccItemFeedback((checkItem ?? examItem)!, pick)
      : null;

  const resolution = useMemo(
    () => (phase === "done" ? iccResolution(log, terminatedAt === null) : null),
    [phase, log, terminatedAt],
  );
  const rubric = useMemo(
    () => (phase === "done" ? gradeIccRubric(log) : []),
    [phase, log],
  );
  const scoredItems: IccScoredItem[] = useMemo(() => {
    /* A terminated run ended at a node inside stage `stageIdx`, so
       only the checks of the stages before it were reached. */
    const checks = ICC_STAGES.slice(
      0,
      terminatedAt ? stageIdx : ICC_STAGES.length,
    )
      .map((s) => s.check)
      .filter((c): c is IccScoredItem => c !== null);
    return terminatedAt ? checks : [...checks, ...ICC_EXAM];
  }, [terminatedAt, stageIdx]);
  const itemScore = useMemo(
    () =>
      phase === "done" ? scoreIccItems(itemPicks, scoredItems) : null,
    [phase, itemPicks, scoredItems],
  );

  function startRun() {
    setPhase("run");
    setStageIdx(0);
    setStepKind("node");
    setNodeIdx(0);
    setPick(null);
    setLog([]);
    setItemPicks([]);
    setTerminatedAt(null);
    setExamIdx(0);
  }

  function finish(finalLog: IccLogEntry[], termAt: string | null) {
    setPhase("done");
    const res = iccResolution(finalLog, termAt === null);
    const rank = (r: string) =>
      r === "UNDER CONTROL" ? 3 : r === "ESCALATED" ? 2 : 1;
    if (!best || rank(res) > rank(best)) {
      setBest(res);
      setSaveFailed(!lsSet(LS_KEY, { best: res }));
    }
  }

  function chooseNode(letter: string) {
    if (pick || !node) return;
    setPick(letter);
    const entry = iccLogEntry(node, letter);
    const nextLog = [...log, entry];
    setLog(nextLog);
    if (entry.cf !== null) setTerminatedAt(node.id);
  }

  function chooseItem(letter: string) {
    if (pick) return;
    setPick(letter);
    setItemPicks((p) => [...p, letter]);
  }

  function advance() {
    if (phase === "run") {
      if (terminatedAt) {
        finish(log, terminatedAt);
        return;
      }
      if (stepKind === "node") {
        if (nodeIdx + 1 < stage.nodes.length) {
          setNodeIdx(nodeIdx + 1);
        } else {
          setStepKind("check");
        }
        setPick(null);
        return;
      }
      /* stage check done → next stage or the exam */
      if (stageIdx + 1 < ICC_STAGES.length) {
        setStageIdx(stageIdx + 1);
        setStepKind("node");
        setNodeIdx(0);
        setPick(null);
      } else {
        setPhase("exam");
        setExamIdx(0);
        setPick(null);
      }
      return;
    }
    if (phase === "exam") {
      if (examIdx + 1 < ICC_EXAM.length) {
        setExamIdx(examIdx + 1);
        setPick(null);
      } else {
        finish(log, null);
      }
    }
  }

  /* ------------------------------ face ------------------------------ */
  if (phase === "face") {
    return (
      <div>
        <p className="lede" style={{ maxWidth: 760 }}>{ICC_FRAMING}</p>
        <h2 style={{ marginTop: 28 }}>The incident</h2>
        <p style={{ maxWidth: 760 }}>{ICC_INCIDENT}</p>
        <dl style={{ maxWidth: 760 }}>
          {ICC_OPENING_STATE.map((f) => (
            <div key={f.label} style={{ marginBottom: 6 }}>
              <dt style={{ fontWeight: 700, display: "inline" }}>{f.label}: </dt>
              <dd style={{ display: "inline", margin: 0 }}>{f.value}</dd>
            </div>
          ))}
        </dl>
        <h2 style={{ marginTop: 28 }}>By the end of this module you will be able to</h2>
        <ol style={{ maxWidth: 760 }}>
          {ICC_OBJECTIVES.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ol>
        <p style={{ maxWidth: 760, color: "var(--slate)" }}>{ICC_JPR_MAP}</p>
        <h2 style={{ marginTop: 28 }}>Vocabulary</h2>
        <dl style={{ maxWidth: 760 }}>
          {ICC_VOCABULARY.map((v) => (
            <div key={v.term} style={{ marginBottom: 8 }}>
              <dt style={{ fontWeight: 700 }}>{v.term}</dt>
              <dd style={{ margin: "2px 0 0" }}>{v.def}</dd>
            </div>
          ))}
        </dl>
        <h2 style={{ marginTop: 28 }}>The teaching pass</h2>
        {ICC_TEACHING.map((t) => (
          <div key={t.heading} style={{ maxWidth: 760, marginBottom: 14 }}>
            <h3 style={{ margin: "0 0 4px" }}>{t.heading}</h3>
            <p style={{ margin: 0 }}>{t.body}</p>
          </div>
        ))}
        <p style={{ maxWidth: 760, color: "var(--slate)" }}>
          <strong>Instructor notes.</strong> {ICC_INSTRUCTOR_NOTES}
        </p>
        <h2 style={{ marginTop: 28 }}>Media seats — named, not sourced</h2>
        <ul style={{ maxWidth: 760 }}>
          {ICC_MEDIA_SEATS.map((m) => (
            <li key={m.id}>
              <strong>{m.id}</strong> — {m.seat}
            </li>
          ))}
        </ul>
        <p style={{ maxWidth: 760, color: "var(--slate)" }}>
          No stock imagery is carried; no image is generated around these seats.
        </p>
        <div className="actions" style={{ marginTop: 24 }}>
          <button className="btn" onClick={startRun} type="button">
            Begin — Stage 1 · Dispatch
          </button>
        </div>
        {best ? (
          <p className="labnote" style={{ marginTop: 12 }}>
            Your best resolution on this device: {best}.
          </p>
        ) : null}
      </div>
    );
  }

  /* ------------------------------ done ------------------------------ */
  if (phase === "done" && resolution && itemScore) {
    return (
      <div>
        <p className="qotd-domain">Debrief — Incident 01</p>
        <h2 ref={doneRef} tabIndex={-1} style={{ margin: "8px 0 6px" }}>Resolution: {resolution}</h2>
        <p role="alert" className="labnote">
          {saveFailed
            ? "Your best resolution could not be saved on this device — this debrief stands for this visit, but the best on the face will not carry over."
            : ""}
        </p>
        {terminatedAt ? (
          <p style={{ maxWidth: 760 }}>
            The run terminated at {terminatedAt} on a critical fail. The debrief
            below plays in full — the log is the record the rubric grades from.
          </p>
        ) : (
          <p style={{ maxWidth: 760 }}>
            The run completed all six stages. The rubric grades decisions in a
            simulation; it certifies nothing.
          </p>
        )}
        <h3 style={{ marginTop: 24 }}>Rubric profile — graded from the decision log</h3>
        <ul style={{ maxWidth: 760 }}>
          {rubric.map((r) => (
            <li key={r.id} style={{ marginBottom: 8 }}>
              <strong>
                {r.id} · {r.family}
              </strong>{" "}
              [{r.jpr}] — <strong>{r.grade}</strong>
              <br />
              <span style={{ color: "var(--slate)" }}>{r.basis}</span>
            </li>
          ))}
        </ul>
        <h3 style={{ marginTop: 24 }}>
          Scored items: {itemScore.right} of {itemScore.total} — {itemScore.pct}% ·{" "}
          {itemScore.band}
        </h3>
        <p style={{ maxWidth: 760, color: "var(--slate)" }}>
          The eleven scored items (five stage checks + the six-item examination)
          {terminatedAt
            ? " — only the checks the run reached are counted; the examination was not reached."
            : "."}
        </p>
        <h3 style={{ marginTop: 24 }}>The decision log</h3>
        <ol style={{ maxWidth: 760 }}>
          {log.map((e, i) => {
            const n = ICC_STAGES.flatMap((s) => s.nodes).find(
              (x) => x.id === e.nodeId,
            );
            const opt = n?.options.find((o) => o.letter === e.pick);
            const displayPick = n && e.pick ? LETTERS[displayIndexOf(displayPermutation(`icc-node:${n.id}`, n.options.length), LETTERS.indexOf(e.pick as typeof LETTERS[number]))] : null;
            return (
              <li key={i} style={{ marginBottom: 10 }}>
                <strong>{e.nodeId}</strong> — you chose {displayPick ?? "—"} (
                {e.branchClass}
                {e.cf ? ` · ${e.cf}` : ""})
                <br />
                {opt ? opt.consequence : ""}
              </li>
            );
          })}
        </ol>
        <h3 style={{ marginTop: 24 }}>Flashcard seeds — deck: icc-challenge</h3>
        <dl style={{ maxWidth: 760 }}>
          {ICC_FLASHCARD_SEEDS.map((s) => (
            <div key={s.term} style={{ marginBottom: 6 }}>
              <dt style={{ fontWeight: 700, display: "inline" }}>{s.term} → </dt>
              <dd style={{ display: "inline", margin: 0 }}>{s.back}</dd>
            </div>
          ))}
        </dl>
        <h3 style={{ marginTop: 24 }}>Skills checklist — form</h3>
        <ul style={{ maxWidth: 760 }}>
          {ICC_SKILLS_FORM.map((row) => (
            <li key={row}>{row}</li>
          ))}
        </ul>
        <p style={{ maxWidth: 760, color: "var(--slate)" }}>{ICC_SKILLS_NOTE}</p>
        <p style={{ maxWidth: 760 }}>
          <strong>{ICC_COMPLETION_LINE}</strong>
        </p>
        <div className="actions" style={{ marginTop: 20 }}>
          <button className="btn" onClick={startRun} type="button">
            Run it again
          </button>
        </div>
      </div>
    );
  }

  /* --------------------------- run / exam --------------------------- */
  const activeItem = checkItem ?? examItem;
  return (
    <div>
      <p className="qotd-domain">
        {phase === "exam"
          ? "Stage 6 · Exam — closed-book"
          : `Stage ${stage.n} · ${stage.name}`}
      </p>
      {node ? (
        <>
          <h2 style={{ margin: "8px 0 4px" }}>{node.id}</h2>
          <p style={{ color: "var(--slate)", margin: "0 0 10px" }}>{node.jpr}</p>
          <p style={{ maxWidth: 760 }}>{node.situation}</p>
          <div style={{ display: "grid", gap: 10, maxWidth: 760 }}>
            {displayPermutation(`icc-node:${node.id}`, node.options.length).map((oi, di) => { const o = node.options[oi]; return (
              <button
                key={o.letter}
                type="button"
                className={pick === o.letter ? "btn" : "btn ghost"} aria-pressed={pick === o.letter}
                onClick={() => chooseNode(o.letter)}
                disabled={pick !== null}
                style={{ textAlign: "left", whiteSpace: "normal" }}
              >
                <strong>{LETTERS[di]} · </strong>
                {o.text}
              </button>
            ); })}
          </div>
          {nodeFb ? (
            <section className="card" style={{ marginTop: 18, maxWidth: 760 }}>
              <p style={{ margin: "0 0 6px" }}>
                <strong>
                  {nodeFb.correct
                    ? "Keyed path."
                    : nodeFb.criticalFail
                      ? `Call-ending failure — ${nodeFb.criticalFail}.`
                      : "Recorded — the incident answers."}
                </strong>
              </p>
              <p style={{ margin: "0 0 6px" }}>{nodeFb.consequence}</p>
              {!nodeFb.correct ? (
                <p style={{ margin: 0, color: "var(--slate)" }}>
                  The keyed move that was available: {LETTERS[displayIndexOf(displayPermutation(`icc-node:${node.id}`, node.options.length), LETTERS.indexOf(nodeFb.key as typeof LETTERS[number]))]} · {nodeFb.keyText}
                </p>
              ) : null}
              <div className="actions" style={{ marginTop: 12 }}>
                <button className="btn" onClick={advance} type="button">
                  {terminatedAt ? "End the run — to the debrief" : "Continue"}
                </button>
              </div>
            </section>
          ) : null}
        </>
      ) : activeItem ? (
        <>
          <h2 style={{ margin: "8px 0 4px" }}>{activeItem.id}</h2>
          <p style={{ color: "var(--slate)", margin: "0 0 10px" }}>
            {activeItem.jpr}
            {checkItem ? " · Stage check" : " · Examination"}
          </p>
          <p style={{ maxWidth: 760 }}>{activeItem.stem}</p>
          <div style={{ display: "grid", gap: 10, maxWidth: 760 }}>
            {displayPermutation(`icc:${activeItem.id}`, activeItem.options.length).map((i, di) => (
              <button
                key={LETTERS[i]}
                type="button"
                className={pick === LETTERS[i] ? "btn" : "btn ghost"} aria-pressed={pick === LETTERS[i]}
                onClick={() => chooseItem(LETTERS[i])}
                disabled={pick !== null}
                style={{ textAlign: "left", whiteSpace: "normal" }}
              >
                <strong>{LETTERS[di]} · </strong>
                {activeItem.options[i]}
              </button>
            ))}
          </div>
          {itemFb ? (
            <section className="card" style={{ marginTop: 18, maxWidth: 760 }}>
              <p style={{ margin: "0 0 6px" }}>
                <strong>
                  {itemFb.correct
                    ? `Correct — key ${LETTERS[displayIndexOf(displayPermutation(`icc:${activeItem.id}`, activeItem.options.length), LETTERS.indexOf(itemFb.key as typeof LETTERS[number]))]}.`
                    : `Key: ${LETTERS[displayIndexOf(displayPermutation(`icc:${activeItem.id}`, activeItem.options.length), LETTERS.indexOf(itemFb.key as typeof LETTERS[number]))]} · ${itemFb.keyText}`}
                </strong>
              </p>
              <p style={{ margin: "0 0 6px" }}>
                <strong>Why:</strong> {remapOptionLetters(itemFb.why, displayPermutation(`icc:${activeItem.id}`, activeItem.options.length))}
              </p>
              <p style={{ margin: 0, color: "var(--slate)" }}>Pin: {itemFb.pin}</p>
              <div className="actions" style={{ marginTop: 12 }}>
                <button className="btn" onClick={advance} type="button">
                  Continue
                </button>
              </div>
            </section>
          ) : null}
        </>
      ) : null}
      <p className="labnote" style={{ marginTop: 16 }}>
        {ICC_TITLE} — {ICC_SUBTITLE} · {ICC_META}
      </p>
    </div>
  );
}
