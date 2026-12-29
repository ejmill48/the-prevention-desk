"use client";

import { useState } from "react";
import type { TgMarkStemSet } from "@/lib/tg-markstem-data";
import {
  msAnswer, msCreateRun, msLockMarks, msNextItem, msReadout, msToggleMark, msTokenise,
  type MsRun,
} from "@/lib/tg-markstem";
import { displayPermutation, remapOptionLetters } from "@/lib/option-permutation";

/**
 * Mark the Stem (NGR-11) — webapp engine. Same play as the static and app
 * engines (files/site/tg-markstem.js): options covered -> mark the decisive
 * stem elements -> lock -> answer -> autopsy (clean / reading-miss /
 * knowledge-miss / broad — "broad" = marks too wide to classify, the
 * MARK-EVERYTHING cure). The autopsy overlays the student's own marks
 * beside the key marks. The readout lists per-item facts from this run only.
 * NO timer. Sets arrive pre-filtered to passed sets only (the page passes
 * msPlayableSets output); with none, the honest shell state renders.
 */

const lockBtn: React.CSSProperties = {
  minHeight: 52, padding: "12px 22px", borderRadius: 10, border: "2px solid #B3271E",
  background: "#B3271E", color: "#fff", fontWeight: 700, cursor: "pointer",
};
const optBtn: React.CSSProperties = {
  display: "block", width: "100%", minHeight: 52, padding: "12px 14px", borderRadius: 10,
  border: "2px solid var(--ink)", background: "#fff", fontWeight: 600, cursor: "pointer", textAlign: "left",
};

export default function TgMarkStem({ sets, evidence, capNote }: {
  sets: TgMarkStemSet[]; evidence: string; capNote: string;
}) {
  const [run, setRun] = useState<MsRun | null>(() => (sets.length ? msCreateRun(sets[0]) : null));

  const head = (
    <>
      <p style={{
        display: "inline-block", fontWeight: 700, border: "2px solid #B3271E", color: "#B3271E",
        borderRadius: 999, padding: "4px 12px", margin: "10px 0 4px",
      }}>{evidence}</p>
      <p className="lede" style={{ maxWidth: 680 }}>
        A hard question appears with its answers covered. First you mark what in the question itself
        decides it — the age that changes the dose, the &ldquo;except,&rdquo; the finding that rules an
        answer out, the time word. Lock your marks, the answers open, and you answer. The autopsy then
        lays your marks beside the key marks and says, for that item only, whether the miss was in the
        reading or in the knowledge. {capNote}
      </p>
    </>
  );

  if (!sets.length || !run) {
    return (
      <div>
        {head}
        <div style={{ border: "2px solid var(--ink)", borderRadius: 10, padding: "14px 16px", margin: "14px 0", background: "#F7F4EE", maxWidth: 720 }}>
          <p><b>First sets are in accuracy review.</b> The Desk prints nothing it hasn&rsquo;t passed: the
          pilot key marks for the EMT and Inspector sets are drafted and waiting on the accuracy pass.
          When a set passes, it opens here — marked stems, covered answers, and the
          reading-vs-knowledge autopsy, exactly as described above.</p>
        </div>
      </div>
    );
  }

  const set = sets[0];
  const item = set.items[run.idx];

  if (run.phase === "done") {
    return (
      <div>
        {head}
        <h3 style={{ marginTop: 18 }}>{set.name} — this run, item by item</h3>
        <ul style={{ maxWidth: 720, lineHeight: 1.7 }}>
          {msReadout(run).map((r) => (
            <li key={r.id}><b>{r.id}</b> — {r.correct ? "answered correctly (clean)" : r.outcome};
              your marks covered {Math.round(r.coverage * 100)}% of the key-marked stem text
              {r.outcome === "broad" ? `; you marked ${Math.round(r.breadth * 100)}% of the whole stem` : ""}.</li>
          ))}
        </ul>
        <p className="lede">That is the whole readout: what happened on each item in this run. Nothing is averaged, carried, or predicted.</p>
        <p><button type="button" style={lockBtn} onClick={() => setRun(msCreateRun(set))}>Run it again</button></p>
      </div>
    );
  }

  const tokens = msTokenise(item.stem);
  const last = run.results[run.results.length - 1];
  // answering: stem with key marks highlighted once marks are locked.
  // autopsy: the student's OWN marks overlaid beside the key marks — hit
  // key spans, missed key spans, and student-only spans in distinct styles.
  const overlayStyle: Record<string, React.CSSProperties> = {
    hit: { background: "#DCEBD3", borderBottom: "3px solid #2F6B2F", padding: "1px 2px", borderRadius: 3 },
    "missed-key": { background: "#FFE9D6", borderBottom: "3px solid #B3271E", padding: "1px 2px", borderRadius: 3 },
    "student-only": { background: "#E6E1F4", borderBottom: "3px dashed #5B4CAD", padding: "1px 2px", borderRadius: 3 },
  };
  const stemMarked = () => {
    if (run.phase === "marking") return null;
    const out: React.ReactNode[] = [];
    let pos = 0;
    if (run.phase === "autopsy" && last) {
      last.overlay.forEach((sg, i) => {
        out.push(<span key={`t${i}`}>{item.stem.slice(pos, sg.start)}</span>);
        out.push(<mark key={`o${i}`} style={overlayStyle[sg.kind]}>{item.stem.slice(sg.start, sg.end)}</mark>);
        pos = sg.end;
      });
      out.push(<span key="tail">{item.stem.slice(pos)}</span>);
      return <p style={{ lineHeight: 2.1, maxWidth: 720 }}>{out}</p>;
    }
    [...item.keyMarks].sort((a, b) => a.start - b.start).forEach((k, i) => {
      out.push(<span key={`t${i}`}>{item.stem.slice(pos, k.start)}</span>);
      out.push(<mark key={`k${i}`} style={{ background: "#FFE9D6", borderBottom: "3px solid #B3271E", padding: "1px 2px", borderRadius: 3 }}>{item.stem.slice(k.start, k.end)}</mark>);
      pos = k.end;
    });
    out.push(<span key="tail">{item.stem.slice(pos)}</span>);
    return <p style={{ lineHeight: 2.1, maxWidth: 720 }}>{out}</p>;
  };

  return (
    <div>
      {head}
      <h3 style={{ marginTop: 18 }}>{set.name} — item {run.idx + 1} of {set.items.length}</h3>
      {run.phase === "marking" ? (
        <p style={{ lineHeight: 2.1, maxWidth: 720 }}>
          {tokens.map((t, i) => {
            const on = run.selected.includes(i);
            return (
              <button type="button" key={i} aria-pressed={on} onClick={() => setRun((r) => (r ? msToggleMark(r, i) : r))}
                style={{
                  minHeight: 44, padding: "6px 8px", margin: "2px 1px", borderRadius: 8, font: "inherit", cursor: "pointer",
                  border: "2px solid " + (on ? "var(--ink)" : "transparent"), background: on ? "var(--ink)" : "transparent", color: on ? "#F7F4EE" : "inherit",
                }}>{t.text}</button>
            );
          })}
        </p>
      ) : stemMarked()}
      {run.phase === "marking" && (
        <>
          <p><button type="button" style={{ ...lockBtn, opacity: run.selected.length ? 1 : 0.45 }} disabled={!run.selected.length}
            onClick={() => setRun((r) => (r ? msLockMarks(r, item) : r))}>Lock my marks — show the answers</button></p>
          <p role="status" aria-live="polite">Tap the words in the stem that decide this item. The answers stay covered until your marks lock.</p>
          {/* CX3c C5: the covered-answers face is a named state for
              every reader, not a blank region. */}
          <div style={{ border: "2px dashed #5A6570", borderRadius: 10, padding: 18, background: "#F7F4EE", maxWidth: 720 }}>
            <p style={{ color: "#5A6570", margin: 0 }}>Answers covered — mark the stem first.</p>
          </div>
        </>
      )}
      {run.phase !== "marking" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, margin: "16px 0", maxWidth: 720 }}>
          {/* Increment 205: deterministic display permutation; picks
              and autopsy styling stay in original option index space. */}
          {displayPermutation(`markstem:${set.id}:${item.id}`, item.options.length).map((oi, di) => (
            <button type="button" key={oi} disabled={run.phase === "autopsy"} onClick={() => setRun((r) => (r ? msAnswer(r, item, oi) : r))}
              style={{
                ...optBtn,
                ...(run.phase === "autopsy" && oi === item.answerIndex ? { borderColor: "#B3271E", background: "#F7F4EE" } : {}),
                ...(run.phase === "autopsy" && oi === run.chosen && oi !== item.answerIndex ? { opacity: 0.65, textDecoration: "line-through" } : {}),
              }}>{"ABCD"[di]}. {item.options[oi]}</button>
          ))}
        </div>
      )}
      {/* CX3c C3: autopsy verdict fills this pre-existing status. */}
      <p role="status" className="sr-only">
        {run.phase === "autopsy" && last
          ? last.correct
            ? "Clean — answered correctly."
            : last.classification === "knowledge-miss"
              ? "Knowledge miss — your marks found the decisive elements, and the answer still missed."
              : last.classification === "broad"
                ? "Too broad to classify — the marks can't show what you spotted."
                : "Reading miss — the deciding words sat in the stem unmarked."
          : ""}
      </p>
      {run.phase === "autopsy" && last && (
        <div style={{ border: "2px solid var(--ink)", borderRadius: 10, padding: "12px 14px", margin: "12px 0", background: "#F7F4EE", maxWidth: 720 }}>
          {/* De-inferential copy: a label never asserts a read the marks
              cannot prove — each sentence states only what the marks show. */}
          <p><b>{last.correct ? "Clean — answered correctly." : last.classification === "knowledge-miss"
            ? `Knowledge miss — your marks found the decisive elements (coverage ${Math.round(last.coverage * 100)}%), and the answer still missed: that points at the knowledge, not the spotting.`
            : last.classification === "broad"
              ? `Too broad to classify — you marked ${Math.round(last.breadth * 100)}% of the whole stem, so the marks can't show what you spotted. Coverage of the decisive elements: ${Math.round(last.coverage * 100)}%.`
              : `Reading miss — your marks covered ${Math.round(last.coverage * 100)}% of the decisive elements; the deciding words sat in the stem unmarked.`}</b></p>
          <p>Your marks covered {Math.round(last.coverage * 100)}% of the key-marked stem text.</p>
          <p>On the stem above: <mark style={overlayStyle.hit}>key elements you marked</mark>{" "}
            <mark style={overlayStyle["missed-key"]}>key elements you missed</mark>{" "}
            <mark style={overlayStyle["student-only"]}>words only you marked</mark></p>
          {last.missedKey.length ? (
            <><p>Key elements not marked:</p><ul>{last.missedKey.map((k, i) => <li key={i}>&ldquo;{k.text}&rdquo; — {k.why}</li>)}</ul></>
          ) : <p>Every key element was marked.</p>}
          <p>{remapOptionLetters(item.explanation, displayPermutation(`markstem:${set.id}:${item.id}`, item.options.length))} <span style={{ color: "var(--slate)", fontSize: ".88em" }}>{item.citation ?? ""}</span></p>
          <p><button type="button" style={lockBtn} onClick={() => setRun((r) => (r ? msNextItem(r, set) : r))}>
            {run.idx + 1 >= set.items.length ? "See this run, item by item" : "Next item"}</button></p>
        </div>
      )}
    </div>
  );
}
