"use client";

import { Fragment, useRef, useState, useSyncExternalStore } from "react";
import { renderInlineText } from "@/lib/companion-render";
import {
  INTRO1_NOTE_PROMPTS,
  STAGE6_FENCE,
  type Intro1NotePrompt,
} from "@/lib/intro1";
import {
  NOTEBOOK_FENCE_LINE,
  parseNotebookNote,
  standNotebookNote,
  type NotebookNote,
} from "@/lib/notebook";
import { useNotebookDevice } from "./useNotebookDevice";
import TeachBackGrader from "@/components/TeachBackGrader";

/**
 * The take-notes surface inside Intro 1's training form — the
 * Notebook's first surface (Stage 6), plus the single-prompt
 * editor the unit reuses at Stage 1 (the goal) and Stage 8 (the
 * goal, re-read). Notes save to the member's DEVICE through the
 * Notebook's device store (lib/notebook.ts — device-first by
 * Eric's ruling, Nov 4, 2026: the Desk holds no Notebook store);
 * the member's key namespaces their record on this device and
 * no owner value crosses any network, because there is no
 * network in this path at all.
 *
 * THE FENCES, as built: the store is separate from the miss
 * journal's in every particular (different store, different
 * shape, different wall) and nothing here reads or writes a
 * journal row; when the device's storage refuses, the editors
 * render their honest state and save nothing — a write that
 * cannot land surfaces as words, never as a fake success.
 */

const UNAVAILABLE_LINE =
  "Your Notebook isn't open yet — the store behind it is still being stood up, so nothing can be saved right now. Your words here are not kept; check back after launch.";

/** The goal editor's unavailable wording — the Stage 1 goal
 *  mount and its Stage 8 re-read (the Panel's R-2 rider): the
 *  goal is the member's first writing act in the unit, asked
 *  before the Notebook is met at Stage 6, so this mount's
 *  unavailable state speaks to the goal, not to the store.
 *  Every other mount keeps the generic line above. */
export const GOAL_UNAVAILABLE_LINE =
  "Your goal can't be kept yet — the place that holds it is still being stood up, so anything you write here now won't be saved. Keep the sentence somewhere of your own for now; after launch it will live here, and you'll read it again at Stage 8.";

export function NotebookPromptEditor({
  prompt,
  unit,
  memberKey,
  signedIn,
  unavailableLine,
}: {
  prompt: Intro1NotePrompt;
  unit: string;
  memberKey: string | null;
  signedIn: boolean;
  /** This mount's unavailable wording, where a mount speaks
   *  in its own terms (the goal editor — GOAL_UNAVAILABLE_LINE);
   *  absent, the generic UNAVAILABLE_LINE stands. */
  unavailableLine?: string;
}) {
  const unavailableText = unavailableLine ?? UNAVAILABLE_LINE;
  const { data, commit } = useNotebookDevice(signedIn ? memberKey : null);
  /* Hydration discipline (cure of record for the #418 seating
   * arms failure): the server renders the unavailable branch —
   * the device store cannot answer there — so the branch must
   * hold through hydration and turn only after mount, when the
   * store mirror has applied. Without the gate, the first client
   * render already computes the editor branch (the availability
   * initializer answers true while the store read is still the
   * server snapshot) and hydration fails on this node. */
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const note: NotebookNote | null =
    data?.notes.find((n) => n.unit === unit && n.promptKey === prompt.key) ?? null;
  const unavailable = signedIn && (!mounted || data === null);
  const savedBody = note?.body ?? "";
  /** The member's in-progress words; null = mirror the standing
   *  note (the device record arrives at the post-hydration
   *  re-render, so the draft never initializes from it). */
  const [draft, setDraft] = useState<string | null>(null);
  const body = draft ?? savedBody;
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [errorLine, setErrorLine] = useState<string | null>(null);

  function save(nextBody: string) {
    setStatus("saving");
    setErrorLine(null);
    const parsed = parseNotebookNote({
      unit,
      promptKey: prompt.key,
      kind: prompt.kind,
      body: nextBody,
    });
    if (!parsed) {
      setStatus("error");
      setErrorLine("That didn't save — try again.");
      return;
    }
    const now = new Date().toISOString();
    const landed = commit((fresh) => standNotebookNote(fresh, parsed, now).data);
    if (!landed) {
      setStatus("error");
      setErrorLine(data === null ? unavailableText : "That didn't save — try again.");
      return;
    }
    setDraft(null);
    setStatus("saved");
  }

  if (!signedIn) {
    return (
      <div className="labcard">
        <p className="labnote">{renderInlineText(prompt.label, `np-${prompt.key}`)}</p>
        <p className="labnote">Sign in to write in your Notebook — it is yours, behind your own wall.</p>
      </div>
    );
  }
  if (unavailable) {
    return (
      <div className="labcard">
        <p className="labnote">{renderInlineText(prompt.label, `np-${prompt.key}`)}</p>
        <p className="labnote">{unavailableText}</p>
      </div>
    );
  }

  return (
    <div className="labcard">
      <p className="labnote">{renderInlineText(prompt.label, `np-${prompt.key}`)}</p>
      {prompt.kind === "draw" ? (
        <DrawEditor
          key={`${note?.id ?? "new"}:${note?.updatedAt ?? ""}`}
          initial={savedBody}
          dirty={body !== savedBody}
          onChange={setDraft}
          onSave={() => save(body)}
          status={status}
        />
      ) : (
        <>
          <textarea
            className="i1-notearea"
            rows={4}
            value={body}
            maxLength={20000}
            onChange={(e) => {
              setDraft(e.target.value);
              setStatus("idle");
            }}
            aria-label={prompt.key}
          />
          <div className="fc-actions">
            <button
              type="button"
              className="gbtn"
              aria-busy={status === "saving"}
              disabled={status === "saving" || body.trim() === "" || body === savedBody}
              onClick={() => save(body)}
            >
              {status === "saving" ? "Saving…" : "Save to your Notebook"}
            </button>
            <span role="status" className="sr-only">{status === "saving" ? "Saving…" : ""}</span>
            {status === "saved" ? <span className="labnote">Saved — yours, in your Notebook.</span> : null}
          </div>
          {prompt.key === "teach-back-door" ? (
            <TeachBackGrader unit={unit} promptKey={prompt.key} savedText={savedBody} memberKey={memberKey} />
          ) : null}
        </>
      )}
      {errorLine ? (
        <p className="labnote" role="alert">
          {errorLine}
        </p>
      ) : null}
    </div>
  );
}

/** The draw/annotate form: the member's own strokes on a drawn
 *  compartment outline, saved as SVG path data in the note's
 *  body — the picture is a note. */
function DrawEditor({
  initial,
  dirty,
  onChange,
  onSave,
  status,
}: {
  initial: string;
  dirty: boolean;
  onChange: (body: string) => void;
  onSave: () => void;
  status: "idle" | "saving" | "saved" | "error";
}) {
  const [paths, setPaths] = useState<string[]>(() =>
    initial ? initial.split("\n").filter(Boolean) : [],
  );
  const [livePath, setLivePath] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  function point(e: React.PointerEvent): { x: number; y: number } {
    const rect = svgRef.current!.getBoundingClientRect();
    return {
      x: Math.round(((e.clientX - rect.left) / rect.width) * 600),
      y: Math.round(((e.clientY - rect.top) / rect.height) * 360),
    };
  }
  function emit(next: string[]) {
    setPaths(next);
    onChange(next.join("\n"));
  }

  return (
    <div>
      <svg
        ref={svgRef}
        className="i1-draw"
        viewBox="0 0 600 360"
        role="img"
        aria-label="Draw the flow path: a compartment outline with a door"
        onPointerDown={(e) => {
          (e.target as Element).setPointerCapture?.(e.pointerId);
          const p = point(e);
          setLivePath(`M ${p.x} ${p.y}`);
        }}
        onPointerMove={(e) => {
          if (!livePath) return;
          const p = point(e);
          setLivePath((prev) => (prev ? `${prev} L ${p.x} ${p.y}` : prev));
        }}
        onPointerUp={() => {
          if (livePath) emit([...paths, livePath]);
          setLivePath(null);
        }}
      >
        {/* The compartment of record: walls, the door opening, the fire room. */}
        <rect x={40} y={60} width={520} height={240} fill="none" stroke="currentColor" strokeWidth={3} />
        <line x1={380} y1={60} x2={380} y2={230} stroke="currentColor" strokeWidth={3} />
        <line x1={380} y1={270} x2={380} y2={300} stroke="currentColor" strokeWidth={3} />
        <text x={120} y={50} fill="currentColor" fontSize={15}>hallway — your position</text>
        <text x={420} y={50} fill="currentColor" fontSize={15}>fire room</text>
        <text x={330} y={255} fill="currentColor" fontSize={13}>door</text>
        {paths.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="#e2543e" strokeWidth={3} strokeLinecap="round" />
        ))}
        {livePath ? (
          <path d={livePath} fill="none" stroke="#e2543e" strokeWidth={3} strokeLinecap="round" />
        ) : null}
      </svg>
      <div className="fc-actions">
        <button
          type="button"
          className="gbtn"
          aria-busy={status === "saving"}
          disabled={status === "saving" || paths.length === 0 || !dirty}
          onClick={onSave}
        >
          {status === "saving" ? "Saving…" : "Save the drawing to your Notebook"}
        </button>
        <span role="status" className="sr-only">{status === "saving" ? "Saving…" : ""}</span>
        <button
          type="button"
          className="gbtn ghost"
          disabled={paths.length === 0}
          onClick={() => emit([])}
        >
          Clear
        </button>
        {status === "saved" ? <span className="labnote">Saved — yours, in your Notebook.</span> : null}
      </div>
    </div>
  );
}

/** Stage 6 — the Study Notes panel. Placement per the Panel's
 *  R-3 rider: the one-line fence LEADS, and the rewrite's fence
 *  paragraph prints whole — every word as passed, its two
 *  unique facts (notes persist across units and sessions · the
 *  two-walls distinction) carried with it — below the first
 *  editor, so no wall of italics stands before the member's
 *  first prompt. No sentence of the paragraph is split or
 *  reworded; the cure is placement only. */
export default function Intro1Notes({
  unit,
  memberKey,
  signedIn,
}: {
  unit: string;
  memberKey: string | null;
  signedIn: boolean;
}) {
  return (
    <div>
      <p className="labnote">{NOTEBOOK_FENCE_LINE}</p>
      <div className="i1-stack">
        {INTRO1_NOTE_PROMPTS.map((prompt, i) => (
          <Fragment key={prompt.key}>
            <NotebookPromptEditor
              prompt={prompt}
              unit={unit}
              memberKey={memberKey}
              signedIn={signedIn}
            />
            {i === 0 ? (
              <p className="labnote">{renderInlineText(STAGE6_FENCE, "s6-fence")}</p>
            ) : null}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
