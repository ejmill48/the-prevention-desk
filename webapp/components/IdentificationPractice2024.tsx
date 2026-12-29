"use client";

/**
 * Day 1, slot 2 — identification practice, 2024 ROUTE (Run #9,
 * Oct 26, 2026). Same mechanics as the 2021 piece (worked lookups ·
 * checked prompts · Chapter-Map Blank-Out), re-keyed ONLY on anchors
 * verified for the 2024 books in estate-held material — every other
 * 2021 anchor is HELD (named in the build record's disposition
 * table) and does not appear here:
 *  · IFC Ch. 1 administers — 2024 IFC Ch. 1 sections resolve under
 *    IFC2024V2.0 (Lane 1 Supplement §2: §§105.5, 105.6.7).
 *  · IFC Ch. 2 defines — §202 carries definitions in the 2024 IFC
 *    (Supplement §3.1: the ERCES definition sits at §202).
 *  · IFC Ch. 9 protects — the 2024 chapter slug is "chapter-9-fire-
 *    protection-and-life-safety-systems"; §§903.3.9 / 905.4 read in
 *    full (Supplement §§1–2); §907 sits in Ch. 9 (Transition §2.1:
 *    §907.2 lithium-battery detection).
 *  · IBC Ch. 10 egress design — WA SBCC 2024 IBC Significant Changes
 *    Report: Ch. 10 "No Significant Changes" (Transition §2.2).
 *  · IBC Ch. 2 defines — settled by the completion build's Batch B
 *    reads (Oct 26, 2026): the 2024 IBC keeps definitions in
 *    Chapter 2 (state-adopted §310/Chapter 2 text + Connecticut's
 *    official 2024 IBC review minutes, "Chapter 2 - Definitions").
 *  · IFC Ch. 10 egress — settled by the completion build's Batch C1
 *    reads (Oct 26, 2026, five 2024 sources incl. ICC's own 2024
 *    IFC TOCs + WA SBCC): Chapter 10 is Means of Egress (with §1032
 *    maintenance); existing-building egress requirements apply
 *    through Chapter 11 (§1104, with §1103) — nothing moved in 2024.
 * No held anchors remain on this module.
 */
import { useState } from "react";
import { displayPermutation } from "@/lib/option-permutation";

interface Prompt {
  q: string;
  options: { label: string; why: string }[];
  answer: number;
}

const PROMPTS: Prompt[] = [
  {
    q: "A stem turns on the defined meaning of a term in the fire code. Where does the definition live?",
    options: [
      { label: "IFC · Chapter 1", why: "Chapter 1 administers — scope, enforcement, permits. Defined terms live in Chapter 2." },
      { label: "IFC · Chapter 2", why: "Definitions live in Chapter 2 of the 2024 IFC — §202 carries them, and the definition governs, even when the trade uses the word more loosely." },
      { label: "IFC · Chapter 9", why: "Chapter 9 protects — fire protection and life safety systems. Terms are defined in Chapter 2." },
      { label: "IBC · Chapter 10", why: "IBC Chapter 10 is egress design. A fire-code term is defined in IFC Chapter 2." },
    ],
    answer: 1,
  },
  {
    q: "You are handed a citation: §907. Which book, which chapter?",
    options: [
      { label: "IFC · Chapter 2", why: "Chapter 2 defines. A citation is an address: the section number carries its chapter — §907 sits in Chapter 9." },
      { label: "IFC · Chapter 9", why: "A citation is an address: §907 lives in Chapter 9, fire protection and life safety systems — in the 2024 IFC as in the 2021." },
      { label: "IFC · Chapter 10", why: "Chapter 10 is egress territory. §907's address is Chapter 9 — the section number names its chapter." },
      { label: "IBC · Chapter 10", why: "Wrong book and wrong chapter: §907 is the IFC's, in Chapter 9." },
    ],
    answer: 1,
  },
  {
    q: "Who enforces the fire code here, and what is its scope?",
    options: [
      { label: "IFC · Chapter 2", why: "Chapter 2 defines. Scope and enforcement are the front of the book — Chapter 1 administers." },
      { label: "IFC · Chapter 1", why: "The front administers: scope, enforcement, permits — Chapter 1, in the 2024 IFC as in the 2021." },
      { label: "IFC · Chapter 9", why: "Chapter 9 protects (systems). Administration — scope and enforcement — is Chapter 1." },
      { label: "IBC · Chapter 10", why: "Wrong book: enforcement of the fire code is the IFC's front chapter, Chapter 1." },
    ],
    answer: 1,
  },
  {
    q: "An existing warehouse's sprinkler system — is it being maintained the way the code requires?",
    options: [
      { label: "IFC · Chapter 9", why: "Existing building, operations question — the IFC. Systems live in Chapter 9: fire protection and life safety systems." },
      { label: "IBC · Chapter 10", why: "The IBC designs new work; an existing building's upkeep is the IFC's territory — and systems are Chapter 9." },
      { label: "IFC · Chapter 1", why: "Chapter 1 administers. The system itself — its requirements and upkeep — is Chapter 9." },
      { label: "IFC · Chapter 2", why: "Chapter 2 defines the terms. The system's requirements live in Chapter 9." },
    ],
    answer: 0,
  },
  {
    q: "Storage and handling of hazardous materials at an operating plant. Which book — decided before any page turns?",
    options: [
      { label: "The IBC — the design book", why: "The IBC designs new construction. Operations, existing buildings, hazmat, permits: the IFC." },
      { label: "The IFC — operations and materials live there", why: "Book-first decision: operations, existing buildings, hazmat, permits — the IFC. Ten seconds choosing the book saves the whole lookup in the wrong one." },
      { label: "Either — pick by the chapter number", why: "The book is decided before any page turns, from the stem's world — operations and hazmat belong to the IFC." },
    ],
    answer: 1,
  },
  {
    q: "Construction type and height-and-area limits for a proposed building. Which book?",
    options: [
      { label: "The IFC — it regulates the world as built", why: "The IFC runs operations and existing buildings. A proposed building's construction type and height-and-area are design questions: the IBC." },
      { label: "The IBC — new construction, type, height and area", why: "Book-first: new construction, construction type, height and area, egress design — the IBC." },
      { label: "Either — the chapters line up", why: "The books are parallel, not interchangeable. Design territory is the IBC's, decided before the search starts." },
    ],
    answer: 1,
  },
  {
    q: "A new school's corridors — how wide must they be designed?",
    options: [
      { label: "IFC · Chapter 9", why: "Chapter 9 is systems. Egress design for new construction is the IBC, Chapter 10." },
      { label: "IFC · Chapter 2", why: "Chapter 2 defines terms. The design values themselves are in IBC Chapter 10." },
      { label: "IBC · Chapter 10", why: "New construction, egress design: the IBC — and its Chapter 10 is the egress-design chapter, the one chapter the 2024 significant-changes record calls unchanged." },
      { label: "IBC · Chapter 2", why: "Chapter 2 defines terms. The design values themselves are in IBC Chapter 10." },
    ],
    answer: 2,
  },
  {
    q: "An existing building's exit routes — the operational rules for keeping them usable.",
    options: [
      { label: "IBC · Chapter 10", why: "IBC Chapter 10 designs egress for new work. Egress lives in both books — the existing, operational side is the IFC's Chapters 10 and 11." },
      { label: "IFC · Chapter 9", why: "Chapter 9 is systems. Operational egress for an existing building is IFC Chapter 10 (with Chapter 11 beside it)." },
      { label: "IFC · Chapter 10", why: "Egress lives in both books: design values in IBC Chapter 10; in the IFC, Chapter 10 states the means of egress and its maintenance (§1032), and Chapter 11 (§1104) applies the requirements to existing buildings — the split the 2024 books keep." },
      { label: "IFC · Chapter 2", why: "Chapter 2 defines. The operational egress rules themselves are Chapter 10's." },
    ],
    answer: 2,
  },
];

const BLANKOUT: { prompt: string; answer: string }[] = [
  { prompt: "IFC · Chapter 1", answer: "Administers — scope, enforcement, permits." },
  { prompt: "IFC · Chapter 2", answer: "Defines — the definitions everything else leans on." },
  { prompt: "IFC · Chapter 9", answer: "Protects — fire protection and life safety systems." },
  { prompt: "IFC · Chapter 10", answer: "Moves people out — means of egress, and its maintenance (§1032); existing buildings' egress duties apply through Chapter 11 (§1104)." },
  { prompt: "IBC · Chapter 2", answer: "Defines — the building code's own defined terms, in Chapter 2 as in the fire code." },
  { prompt: "IBC · Chapter 10", answer: "Egress design — the IBC's chapter on getting people out, by design." },
];

export default function IdentificationPractice2024() {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [marks, setMarks] = useState<Record<number, boolean>>({});

  const answered = Object.keys(picked).length;
  const correct = PROMPTS.reduce((n, p, i) => (picked[i] === p.answer ? n + 1 : n), 0);
  const marked = Object.keys(marks).length;
  const knew = Object.values(marks).filter(Boolean).length;

  return (
    <div>
      <p>
        The class handed you the map. Before the book gets laid out, use it: work the two
        lookups, then name the book and chapter for each prompt — answers check on the
        spot, and a miss tells you exactly which part of the map is thin. This route&apos;s
        practice runs on the anchors already verified against the 2024 books; the rest
        of the anchor set joins it as its verification lands.
      </p>
      <h3>Worked lookup 1 — a citation is an address</h3>
      <p>
        The stem concerns the fire alarm system in an existing office building.{" "}
        <strong>Book first:</strong> an existing building, a system in operation — the
        IFC. <strong>Chapter hypothesis:</strong> systems live in Chapter 9, fire
        protection and life safety systems. <strong>Address check:</strong> the alarm
        sections sit at §907 — and 907 names Chapter 9 before a page turns. Three
        decisions, no search yet: that is a worked lookup.
      </p>
      <h3>Worked lookup 2 — the defined term</h3>
      <p>
        The stem hinges on a word you use one way on the job.{" "}
        <strong>Book first:</strong> whichever book the stem lives in.{" "}
        <strong>Chapter hypothesis:</strong> if the question turns on the term, the term
        is defined — Chapter 2 of that book. <strong>The habit:</strong> read the
        definition before you argue with it; the definition governs, even when the trade
        uses the word more loosely.
      </p>
      <h3>Name the book, name the chapter</h3>
      {PROMPTS.map((p, i) => {
        const sel = picked[i];
        return (
          <div key={i} style={{ marginBottom: "1rem" }}>
            <p>
              <strong>
                {i + 1}. {p.q}
              </strong>
            </p>
            <div className="opts">
              {/* Increment 205: deterministic display permutation; the
                  pick stays in original option index space. */}
              {displayPermutation(`identification2024:${i}`, p.options.length).map((oi, di) => (
                <button
                  key={oi}
                  type="button"
                  disabled={sel !== undefined}
                  onClick={() => setPicked((s) => ({ ...s, [i]: oi }))}
                >
                  {"ABCD"[di]}. {p.options[oi].label}
                </button>
              ))}
            </div>
            {sel !== undefined ? (
              <p role={sel === p.answer ? undefined : "note"}>
                {sel === p.answer ? "✓ " : "✗ "}
                {p.options[sel].why}
                {sel !== p.answer ? ` The address is ${p.options[p.answer].label}.` : ""}
              </p>
            ) : null}
          </div>
        );
      })}
      {answered > 0 ? (
        <p>
          <strong>
            {correct} of {answered} named so far
          </strong>{" "}
          ({PROMPTS.length} prompts). The misses are the map&apos;s thin spots — they are what
          the drill stack is for.
        </p>
      ) : null}
      <h3>Chapter-Map Blank-Out</h3>
      <p>
        The drill, in its Day 1 form: say each chapter&apos;s subject from memory — out loud
        or on paper — then reveal and mark yourself honestly. The Blank-Out&apos;s second
        half, timed lookups using only the map, runs in the Rep Loop, where every set
        starts from your chapter hypothesis.
      </p>
      {BLANKOUT.map((row, i) => (
        <div key={i} style={{ marginBottom: "0.75rem" }}>
          <p>
            <strong>{row.prompt}</strong> — {revealed[i] ? row.answer : "say it first, then reveal."}
          </p>
          {revealed[i] ? (
            marks[i] === undefined ? (
              <span className="opts">
                <button type="button" onClick={() => setMarks((s) => ({ ...s, [i]: true }))}>
                  Knew it
                </button>
                <button type="button" onClick={() => setMarks((s) => ({ ...s, [i]: false }))}>
                  Missed it
                </button>
              </span>
            ) : (
              <span>{marks[i] ? "Marked: knew it." : "Marked: missed it — the reps will find it."}</span>
            )
          ) : (
            <span className="opts">
              <button type="button" onClick={() => setRevealed((s) => ({ ...s, [i]: true }))}>
                Reveal
              </button>
            </span>
          )}
        </div>
      ))}
      {marked > 0 ? (
        <p>
          <strong>
            Blank-Out: {knew} of {marked} from memory.
          </strong>
        </p>
      ) : null}
    </div>
  );
}
