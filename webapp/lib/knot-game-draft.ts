/**
 * DRAFT CONTENT — BUILT INTO /lab/name-that-knot (Oct 23, 2026) —
 * ERIC'S ACCURACY PASS STILL OWED ON EVERY ITEM.
 *
 * "Name That Knot" — knot-identification game + bowline step-order pack.
 * Coverage gap G-1 (Coverage Audit — Study Guides vs Standards —
 * 2026-10-21): build a knot ID game on the built Name-the-Part pattern
 * (image → name the knot → why it's used), PLUS the LAB-B knots
 * step-order pack designed 2026-10-17 (bowline steps in order, riding
 * the shipped TEI / Lab "order" format — see lib/lab-core.ts
 * orderStart / orderAnswer and components/LabSequencer.tsx).
 *
 * STATUS: every step, key, use-line and art brief in this file is a
 * DRAFT for Eric's reserved accuracy pass (keys/art) — G-1 is flagged
 * "⚠ ERIC'S PASS (keys/art)" in the audit. Nothing here is final.
 * Advancement build (Oct 23, 2026): the complete game loop is built in
 * components/KnotGame.tsx and served behind the site gate at
 * app/lab/name-that-knot — deliberately NOT linked from the Lab hub,
 * any Lab door, the activity registry, any cert page or navigation,
 * and lib/lab-data.ts (generated) is untouched — until the pass
 * lands. The page and the game wear the DRAFT banner throughout.
 *
 * ART LAW for this draft: no knot art is fabricated. Each knot carries
 * a text / SVG-shape DESCRIPTION and an original, deliberately
 * abstract inline-SVG sketch brief marked PLACEHOLDER. A sketch shows
 * a shape family (a loop, a crossing, two loops) — it is NOT a tying
 * diagram, NOT authoritative knot art, and must be replaced or
 * approved on Eric's pass before anything ships.
 *
 * Bank substrate (already passed / landed, cited — not re-keyed here):
 * FF-I Area 11 — Ropes & Knots, items ff1-126…ff1-133 in
 * webapp/data/questions/ff1.json. The use-lines below are drafted
 * FROM those items' verified explanations; the ID keys and the
 * step-order sequence are NEW draft content and still need the pass.
 */

/* ------------------------------------------------------------------ */
/* Metadata                                                            */
/* ------------------------------------------------------------------ */

export const KNOT_GAME_DRAFT_META = {
  status: "draft",
  draft: true,
  live: false,
  id: "name-that-knot-DRAFT",
  title: "Name That Knot — DRAFT (staging only)",
  coverage: "G-1",
  designSource: "LAB-B knots step-order pack, Interactive Training Lab — Concept Design — 2026-10-17",
  auditSource: "Coverage Audit — Study Guides vs Standards — 2026-10-21, Gap G-1",
  patternSource: "Name-the-Part pattern (image → name it → why it is used), as built for the EMT heart pack in lib/lab-data.ts",
  orderEngine: "lib/lab-core.ts orderStart/orderAnswer (shipped TEI/Lab order format)",
  bankSubstrate: ["ff1-126", "ff1-127", "ff1-128", "ff1-129", "ff1-130", "ff1-131", "ff1-132", "ff1-133"],
  citationDraft: "NFPA 1010 §6.3 (knots / ropes) — as cited by bank items ff1-126…ff1-133; DRAFT, confirm on Eric's pass",
  ericPassRequired: true,
  ericPassScope: ["all ID keys", "all step-order steps and their order", "all use-lines", "all art (briefs/sketches are placeholders)"],
  stagedAt: "hidden_files/draft-content-builds-2026-10-22/knot-game/ (harness) + components/KnotGameDraftStaging.tsx (staging surface) → built Oct 23, 2026: components/KnotGame.tsx + app/lab/name-that-knot (behind the site gate, unpromoted; content still DRAFT)",
} as const;

/* ------------------------------------------------------------------ */
/* Types — deliberately self-contained (no import from generated     */
/* lab-data.ts). KnotOrderStep is structurally compatible with       */
/* LabStep ({ id, name, why }) so the shipped orderAnswer can run it. */
/* ------------------------------------------------------------------ */

export interface DraftFlag {
  /** Always the literal true in this file. A knot/step/round without it is a bug the harness catches. */
  draft: true;
  status: "draft";
}

export interface KnotArtBrief extends DraftFlag {
  kind: "placeholder-svg-brief";
  /** Plain-language shape description — a description, not tying instruction. */
  shapeDescription: string;
  /** Original abstract inline SVG sketch. Placeholder geometry only. */
  svgSketch: string;
  svgViewBox: string;
  note: "DRAFT PLACEHOLDER — abstract shape only; not a tying diagram, not authoritative knot art. Replace/approve on Eric's pass.";
}

export interface KnotIdRound extends DraftFlag {
  id: string;
  knotId: string;
  /** What the player is shown (the shape description — art is a placeholder brief). */
  prompt: string;
  options: string[];
  /** DRAFT key — index into options. Needs Eric's pass. */
  answerIndex: number;
  /** DRAFT "why it's used" line shown after answering (Name-the-Part pattern). */
  whyDraft: string;
}

export interface DraftKnot extends DraftFlag {
  id: string;
  /** DRAFT display name. */
  name: string;
  bankRefs: string[];
  /** DRAFT key facts, drafted from the cited bank items — not a final key. */
  keyDraft: string;
  /** DRAFT one-line use, Name-the-Part style. */
  useDraft: string;
  art: KnotArtBrief;
  idRound: KnotIdRound;
}

export interface KnotOrderStep extends DraftFlag {
  id: string;
  name: string;
  /** LabStep-compatible field: orderAnswer/LabSequencer read `why`. */
  why: string;
}

export interface KnotOrderPack extends DraftFlag {
  id: string;
  knotId: string;
  title: string;
  steps: KnotOrderStep[];
}

/* ------------------------------------------------------------------ */
/* Working set — exactly the G-1 / bank working set:                  */
/* bowline, figure-eight family, clove hitch, sheet bend,             */
/* handcuff knot, hoisting knots.                                     */
/* ------------------------------------------------------------------ */

const ART_NOTE = "DRAFT PLACEHOLDER — abstract shape only; not a tying diagram, not authoritative knot art. Replace/approve on Eric's pass." as const;

export const DRAFT_KNOTS: DraftKnot[] = [
  {
    draft: true, status: "draft",
    id: "bowline",
    name: "Bowline",
    bankRefs: ["ff1-126"],
    keyDraft: "DRAFT KEY: a fixed loop in the end of a rope that holds under load, does not slip or tighten/cinch, and can be untied after loading.",
    useDraft: "DRAFT USE: tying a rescue loop around a victim, and anchoring victim-packaging and hoisting evolutions (per ff1-126).",
    art: {
      draft: true, status: "draft", kind: "placeholder-svg-brief",
      shapeDescription: "Single closed loop hanging from a straight standing part; working end crosses inside the loop. Abstract: one circle below a vertical line, one short crossing stroke.",
      svgViewBox: "0 0 100 100",
      svgSketch: '<line x1="50" y1="5" x2="50" y2="38" stroke="currentColor" stroke-width="4"/><circle cx="50" cy="62" r="24" fill="none" stroke="currentColor" stroke-width="4"/><line x1="38" y1="50" x2="62" y2="74" stroke="currentColor" stroke-width="4"/>',
      note: ART_NOTE,
    },
    idRound: {
      draft: true, status: "draft",
      id: "id-bowline", knotId: "bowline",
      prompt: "DRAFT PROMPT: The shape shows one fixed loop that keeps its size under load and does not cinch down. Name that knot.",
      options: ["Clove hitch", "Bowline", "Sheet bend", "Handcuff knot"],
      answerIndex: 1,
      whyDraft: "DRAFT WHY: the bowline's fixed loop is the rescue-loop answer keyed at ff1-126 — strong, non-slipping, and untieable after bearing weight.",
    },
  },
  {
    draft: true, status: "draft",
    id: "figure-eight-family",
    name: "Figure-eight family (on a bight / follow-through)",
    bankRefs: ["ff1-130"],
    keyDraft: "DRAFT KEY: the rope path traces the numeral 8; on a bight it produces a strong, easily inspected loop in the end or middle of a rope; follow-through ties the same form around an object.",
    useDraft: "DRAFT USE: a standard anchor and hoisting loop whose dressing is easy for an inspector to verify at a glance (per ff1-130).",
    art: {
      draft: true, status: "draft", kind: "placeholder-svg-brief",
      shapeDescription: "Two stacked lobes forming a figure 8, doubled strand on the bight variant. Abstract: two overlapping circles stacked vertically.",
      svgViewBox: "0 0 100 100",
      svgSketch: '<circle cx="50" cy="30" r="16" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="50" cy="66" r="20" fill="none" stroke="currentColor" stroke-width="4"/>',
      note: ART_NOTE,
    },
    idRound: {
      draft: true, status: "draft",
      id: "id-figure-eight", knotId: "figure-eight-family",
      prompt: "DRAFT PROMPT: The shape traces a numeral 8 and finishes as a clean, inspectable loop. Name that knot family.",
      options: ["Figure-eight family", "Bowline", "Handcuff knot", "Clove hitch"],
      answerIndex: 0,
      whyDraft: "DRAFT WHY: the figure-eight family is the loop vocabulary keyed at ff1-130 — follow-through around an object, on a bight for a ready-made loop; it never cinches like a noose.",
    },
  },
  {
    draft: true, status: "draft",
    id: "clove-hitch",
    name: "Clove hitch",
    bankRefs: ["ff1-132"],
    keyDraft: "DRAFT KEY: two turns around an object that cross over each other and bite under load, yet can be adjusted or untied readily. A utility hitch — not a victim loop.",
    useDraft: "DRAFT USE: securing a rope around an object — anchoring a line, or beginning the hoist / tie-off of a hoseline (per ff1-132).",
    art: {
      draft: true, status: "draft", kind: "placeholder-svg-brief",
      shapeDescription: "A vertical post (rounded rectangle) wrapped by two diagonal strokes crossing in an X over its face. Abstract: post + X.",
      svgViewBox: "0 0 100 100",
      svgSketch: '<rect x="42" y="8" width="16" height="84" rx="6" fill="none" stroke="currentColor" stroke-width="4"/><line x1="25" y1="30" x2="75" y2="62" stroke="currentColor" stroke-width="4"/><line x1="75" y1="30" x2="25" y2="62" stroke="currentColor" stroke-width="4"/>',
      note: ART_NOTE,
    },
    idRound: {
      draft: true, status: "draft",
      id: "id-clove-hitch", knotId: "clove-hitch",
      prompt: "DRAFT PROMPT: The shape wraps twice around a post, the turns crossing so they grip the object. Name that knot.",
      options: ["Sheet bend", "Figure-eight on a bight", "Clove hitch", "Bowline"],
      answerIndex: 2,
      whyDraft: "DRAFT WHY: the clove hitch is the wrap-and-grip hitch keyed at ff1-132 — the standard start for hoisting a charged line or tying off to an anchor.",
    },
  },
  {
    draft: true, status: "draft",
    id: "sheet-bend",
    name: "Sheet bend",
    bankRefs: ["ff1-131"],
    keyDraft: "DRAFT KEY: joins two rope ends — including ropes of different diameters — by tucking one working end through a bight formed in the other rope and around both parts.",
    useDraft: "DRAFT USE: joining two ropes when a longer working length is needed, e.g. extending a hoisting line or tag line mid-evolution (per ff1-131).",
    art: {
      draft: true, status: "draft", kind: "placeholder-svg-brief",
      shapeDescription: "Two rope ends meeting in the middle: a U-shaped bight from the left, a straight end from the right passing up through the U and around it. Abstract: U + crossing stroke.",
      svgViewBox: "0 0 100 100",
      svgSketch: '<path d="M10 35 V60 a15 15 0 0 0 30 0 V35" fill="none" stroke="currentColor" stroke-width="4"/><line x1="90" y1="70" x2="55" y2="70" stroke="currentColor" stroke-width="4"/><line x1="55" y1="70" x2="55" y2="42" stroke="currentColor" stroke-width="4"/>',
      note: ART_NOTE,
    },
    idRound: {
      draft: true, status: "draft",
      id: "id-sheet-bend", knotId: "sheet-bend",
      prompt: "DRAFT PROMPT: The shape joins two separate rope ends — one visibly thicker than the other — into one longer line. Name that knot.",
      options: ["Handcuff knot", "Clove hitch", "Bowline", "Sheet bend"],
      answerIndex: 3,
      whyDraft: "DRAFT WHY: joining is the sheet bend's one trade, keyed at ff1-131 — it grips even across a size mismatch that defeats a square knot.",
    },
  },
  {
    draft: true, status: "draft",
    id: "handcuff-knot",
    name: "Handcuff knot",
    bankRefs: ["ff1-128"],
    keyDraft: "DRAFT KEY: two adjustable/locking loops built in the middle of one rope, placed around a victim's wrists or ankles to give rescuers a purchase point for a drag.",
    useDraft: "DRAFT USE: dragging a downed victim out of a hazard area when there is nothing better to hold (per ff1-128).",
    art: {
      draft: true, status: "draft", kind: "placeholder-svg-brief",
      shapeDescription: "Two equal loops side by side, joined at the centre of one rope, tails leaving together. Abstract: two circles touching at the centre.",
      svgViewBox: "0 0 100 100",
      svgSketch: '<circle cx="32" cy="55" r="18" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="68" cy="55" r="18" fill="none" stroke="currentColor" stroke-width="4"/><line x1="50" y1="37" x2="50" y2="12" stroke="currentColor" stroke-width="4"/>',
      note: ART_NOTE,
    },
    idRound: {
      draft: true, status: "draft",
      id: "id-handcuff", knotId: "handcuff-knot",
      prompt: "DRAFT PROMPT: The shape shows two matching adjustable loops side by side in the middle of one rope. Name that knot.",
      options: ["Bowline", "Handcuff knot", "Sheet bend", "Figure-eight family"],
      answerIndex: 1,
      whyDraft: "DRAFT WHY: the handcuff knot's two loops slip over a victim's wrists or ankles for a drag — its one job, keyed at ff1-128.",
    },
  },
  {
    draft: true, status: "draft",
    id: "hoisting-knots",
    name: "Hoisting knots (tool hoist — hitch + tag line)",
    bankRefs: ["ff1-129", "ff1-132", "ff1-130"],
    keyDraft: "DRAFT KEY (category, not one knot): a tool is secured so it travels head-up with the handle trailing, the attachment placed so the head rides up, and a tag line controls the load so it cannot swing, spin, or snag. Attachment knot/hitch choice is DRAFT — Eric to name the taught hitch(es) on his pass.",
    useDraft: "DRAFT USE: hoisting a tool such as an axe to a roof or upper floor, controlled by a tag line (per ff1-129).",
    art: {
      draft: true, status: "draft", kind: "placeholder-svg-brief",
      shapeDescription: "A vertical hoist line with a simple tool silhouette (axe-like: head block at top, handle trailing down) and a thin diagonal tag line leaving the load. Abstract shapes only — not a rigging diagram.",
      svgViewBox: "0 0 100 100",
      svgSketch: '<line x1="50" y1="5" x2="50" y2="30" stroke="currentColor" stroke-width="4"/><rect x="38" y="30" width="24" height="10" fill="none" stroke="currentColor" stroke-width="4"/><line x1="50" y1="40" x2="50" y2="78" stroke="currentColor" stroke-width="4"/><line x1="56" y1="60" x2="88" y2="88" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3"/>',
      note: ART_NOTE,
    },
    idRound: {
      draft: true, status: "draft",
      id: "id-hoisting", knotId: "hoisting-knots",
      prompt: "DRAFT PROMPT: The shape shows a tool riding head-up on a hoist line, steered by a second thin line. Name that set-up.",
      options: ["Handcuff knot", "Sheet bend", "Hoisting set-up (hitch + tag line)", "Clove hitch alone, no tag line"],
      answerIndex: 2,
      whyDraft: "DRAFT WHY: ff1-129 keys the hoist, not just the knot — head-up, handle trailing, tag line as brake and steering; the tag line is never optional decoration.",
    },
  },
];

/* ------------------------------------------------------------------ */
/* Bowline step-order pack — LAB-B design, shipped order format.      */
/* EVERY step and its position is DRAFT for Eric's pass. The familiar */
/* rabbit-hole teaching sequence is used as the draft skeleton only.  */
/* ------------------------------------------------------------------ */

export const BOWLINE_ORDER_PACK_DRAFT: KnotOrderPack = {
  draft: true, status: "draft",
  id: "order-bowline-DRAFT",
  knotId: "bowline",
  title: "Bowline — steps in order (DRAFT)",
  steps: [
    {
      draft: true, status: "draft", id: "bow-1",
      name: "Form a small loop in the standing part",
      why: "DRAFT WHY: make a small loop in the standing part with the working end laying over it — the 'hole' the rest of the knot is built through. Size the main loop for its job as you form it.",
    },
    {
      draft: true, status: "draft", id: "bow-2",
      name: "Pass the working end up through the small loop",
      why: "DRAFT WHY: bring the working end up through the small loop from underneath, leaving enough tail to finish and dress the knot.",
    },
    {
      draft: true, status: "draft", id: "bow-3",
      name: "Carry the working end around behind the standing part",
      why: "DRAFT WHY: take the working end around the back of the standing part — this wrap is what lets the finished loop hold without cinching.",
    },
    {
      draft: true, status: "draft", id: "bow-4",
      name: "Bring the working end back down through the small loop",
      why: "DRAFT WHY: return the working end down through the small loop the way it came up, completing the knot's structure.",
    },
    {
      draft: true, status: "draft", id: "bow-5",
      name: "Dress and set the knot, then check the loop and tail",
      why: "DRAFT WHY: hold the loop and pull the standing part to set the knot neat and compact; confirm the loop is fixed (it does not slip or tighten) and the tail is adequate before the knot is loaded. DRAFT — tail length and safety/back-up treatment are Eric's call on his pass.",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* ID-round scoring — deterministic, Name-the-Part / scoreCloser      */
/* style. Pure: same picks in, same result out, every time.          */
/* ------------------------------------------------------------------ */

export function scoreKnotIdRoundsDraft(rounds: KnotIdRound[], picks: (number | null | undefined)[]) {
  let right = 0;
  const rows = rounds.map((r, i) => {
    const picked = picks[i] ?? null;
    const ok = picked === r.answerIndex;
    if (ok) right++;
    return { roundId: r.id, knotId: r.knotId, ok, picked, answerIndex: r.answerIndex, draft: true as const };
  });
  return {
    right,
    total: rounds.length,
    clean: rounds.length > 0 && right === rounds.length,
    misses: rows.filter((r) => !r.ok).map((r) => r.roundId),
    rows,
    draft: true as const,
  };
}

/** Convenience views for the staging surface / harness. */
export const KNOT_ID_ROUNDS_DRAFT: KnotIdRound[] = DRAFT_KNOTS.map((k) => k.idRound);
export const KNOT_GAME_DRAFT_COUNTS = {
  knots: DRAFT_KNOTS.length,
  idRounds: KNOT_ID_ROUNDS_DRAFT.length,
  bowlineOrderSteps: BOWLINE_ORDER_PACK_DRAFT.steps.length,
} as const;
