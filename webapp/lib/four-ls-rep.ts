/**
 * THE 4 Ls — THE WORKED REP, PASSED (the load act, TIC Step-7
 * pattern). This record is the packet's one worked example rep,
 * transcribed field-for-field from its document of record
 * (`files/The 4 Ls - Worked Example Rep (GREY - For Eric's
 * Accuracy Pass) - 2026-10-31.md`) and PASSED AS WRITTEN by Eric
 * (ballot tap, Oct 31, 2026, 16:17 PDT — accuracy-pass item 5
 * DISPOSED on that pass; Operations inscribed the pass on the
 * document's head, its body byte-untouched).
 *
 * It loads as PASSED CONTENT: the model rep the student reads on
 * the drill's face — its honest split standing exactly as passed
 * (LIFE hit · LIFT hit · LAYOUT hit · LOCATION reported but read
 * wrong). The census flags the inscription lane named on it (the
 * two-defensible LIFT behavior · LAYOUT's next-L leak · LOCATION's
 * four-sentence reveal) stand DISPOSED BY THE PASS AS WRITTEN —
 * Eric's verdict judged them in place; no byte of this record
 * changes to cure them.
 *
 * THE ONE CONFORM, charged at the pass's adjudication: each
 * determination's `question` prints THE CALL-OUT's sentence of
 * record (lib/four-ls-data.ts, DETERMINATIONS) — the document's
 * short-form headings were its transcription form, flagged
 * standing by the call-out lane; the passed governing text
 * carries the adopted call-out, so the questions conform to it.
 * Every other field stands byte-exact as passed.
 *
 * This module is the rep's served home: lib/four-ls-data.ts
 * re-exports it as part of the single source, and the player
 * reads it from there. The staged notes (the teaching notes'
 * records + the authoring-form probe) remain in
 * lib/four-ls-data-staged.ts, imported by the audit only — no
 * note text crosses into the served set through this module.
 * Topic 8 claims are consumed BY REFERENCE ONLY — IDs, never
 * claim text (the overlap census binds this module too).
 */

export const FOUR_LS_REP_STATUS =
  "PASSED — Eric's accuracy pass (ballot tap, Oct 31, 2026, 16:17 PDT), as written; loads as the model rep of record";

export interface FourLsRepDetermination {
  line: "LIFE" | "LIFT" | "LAYOUT" | "LOCATION";
  /** THE CALL-OUT's sentence for this line (conformed at the
   *  pass's adjudication — see the header). */
  question: string;
  filed: string;
  readout: "hit" | "missed" | "reported but read wrong";
  readoutNote: string;
  /** Topic 8 claims consumed BY REFERENCE on this line — IDs
   *  only; the claims' content lives in Topic 8. */
  claimRefs: string[];
}

export const FOUR_LS_WORKED_REP = {
  status: FOUR_LS_REP_STATUS,
  passItem: "Accuracy-pass item 5 — PASSED AS WRITTEN (Eric, ballot tap, Oct 31, 2026, 16:17 PDT)",
  source:
    "files/The 4 Ls - Worked Example Rep (GREY - For Eric's Accuracy Pass) - 2026-10-31.md — transcribed field-for-field; the document governs on any divergence. (The document's head now carries the pass inscription; its body is byte-untouched.)",
  scenario:
    "Single-story ranch × fire in the rear bedroom (Bedroom 2, Side C) × 02:40, dark. A neighbor's report: one resident, 78, living alone, truck in the drive, not seen coming out. Wind light-to-moderate, roughly 10 mph, from Side B toward Side D. Nothing opened by anyone — every opening is one the building made itself.",
  determinations: [
    {
      line: "LIFE",
      question: "What are the life hazards and survivability conditions?",
      filed: "Reported, unaccounted — one resident, believed in the sleeping area at the rear of the house.",
      readout: "hit",
      readoutNote:
        "The evidence was on the lawn before the walk started: a named resident, a truck in the drive, no one seen coming out. The life hazard is the rear sleeping area — the bedrooms run along the C/D side — and the search problem is stated before any other determination is filed.",
      claimRefs: [],
    },
    {
      line: "LIFT",
      question: "How is the smoke rising—what do its buoyancy, speed, and shape tell us about heat and fire location?",
      filed: "Lifting hard and straight — a column being pushed hard from below: a hot, well-involved fire.",
      readout: "hit",
      readoutNote:
        "Wind flag on this scenario (wind from B, ~10 mph — the column bends toward D aloft; the bend is the wind's, the lift is the fire's). The derivation keys the read on the recorded buoyancy and velocity, and the student's read matches it: the column is being driven, not drifting.",
      claimRefs: ["T8-E1"],
    },
    {
      line: "LAYOUT",
      question: "How is the building arranged, and where is the fire inside?",
      filed:
        "Single-story ranch, wood-frame, single-family. Living space and kitchen toward the front (Side A); the bedrooms run along the rear and Side D — two bedrooms showing smoke on the C/D side, one on D. One floor, no basement showing, attic above the ceiling line only.",
      readout: "hit",
      readoutNote:
        "The walk supports every line of it — and the line that matters for the fourth determination: two rear bedrooms, not one. The layout gives LOCATION a map with two candidate rooms on the fire side of the house; the smoke record has to pick between them.",
      claimRefs: [],
    },
    {
      line: "LOCATION",
      question: "Where is the fire now, and where is it going?",
      filed: "Front living room, Side A — that's where I saw smoke first, and it's been showing the whole walk.",
      readout: "reported but read wrong",
      readoutNote:
        "Showing is not seating. Side A's smoke is moderate, laminar-leaning, and slow: it has traveled the length of the house to get there. The fastest, densest, most turbulent smoke on the building is at the rear bedroom window on Side C. The fire is in Bedroom 2, Side C, traveling toward the front of the house along the ceiling — which is why the front is showing at all.",
      claimRefs: ["T8-F6", "T8-F2", "T8-F5"],
    },
  ] as FourLsRepDetermination[],
  reveal: [
    "LIFE — One resident reported, unaccounted. A 78-year-old living alone, truck in the drive, not seen out. The sleeping area is the rear of the house — Bedrooms 1 and 2 along the C/D side — and the life hazard stands until he is accounted for.",
    "LIFT — The column is lifting hard and fast, straight off the roof before the wind bends it toward D. That is a column being pushed by a large heat release: this fire is well involved, not incipient. (Wind flag: from B, ~10 mph — the bend aloft is the wind's signature, not the fire's.)",
    "LAYOUT — Single-story ranch, wood-frame, single-family. Living room and kitchen to the front (Side A); two bedrooms to the rear (Bedroom 1 on Side D, Bedroom 2 on Side C); one floor throughout. Every route to the rear bedrooms passes the front living space.",
    "LOCATION — The fire's seat is Bedroom 2, the rear bedroom on Side C: the fastest, densest, blackest smoke on the building is leaving that room's window under pressure. The Side A and Side D showings are exhaust that has traveled — read the openings against each other, and the velocity picks the room. The fire is moving toward the front of the house; the front door's flow is already running both ways at mid-door height.",
    "Your split: LIFE — hit · LIFT — hit · LAYOUT — hit · LOCATION — reported but read wrong. Three determinations stand. The one that moved is the one the smoke was always going to test: you read where the smoke showed first instead of where it moved fastest — and on this building those were opposite ends of the house.",
  ],
  /** The rep's full consumption list — six claims, IDs only,
   *  consumed by reference and never restated. */
  claimRefs: ["T8-E1", "T8-E3", "T8-F2", "T8-F5", "T8-F6", "T8-F7"],
};
