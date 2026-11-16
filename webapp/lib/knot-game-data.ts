/**
 * "Name That Knot" — BUILT content of record (App lane, Nov 10, 2026).
 *
 * Lineage: advanced from lib/knot-game-draft.ts (Coverage Audit gap
 * G-1), whose keys, step order and use-lines Eric PASSED at the seat
 * Nov 7, 2026 (lib/launch-state.ts records the pass and its scope:
 * "keys, step order, and use-lines... the citation stands DRAFT and
 * the art pass is its own sitting"). This file is that art sitting,
 * landed: the placeholder SVG shape briefs are replaced by Eric's own
 * rope photographs (supplied Nov 10, 2026, seated byte-exact under
 * public/lab/scenes/), and every face now carries the full three-check
 * form — name it · what it's for · tell it apart — each check with a
 * complete feedback object.
 *
 * CONTENT LAW (unchanged from the draft): no knot fact is invented
 * here. Identification keys and option sets are the draft's, as
 * passed. Use checks are the bank items' own stems and options
 * (ff1-126…ff1-132, all reviewStatus "verified"). Distinguishing
 * checks are built from the draft's keyed facts and the bank items'
 * explanations. Feedback sources print each knot's bank item and
 * ITS citation, verbatim from data/questions/ff1.json.
 *
 * THE FOLLOW-THROUGH DISPOSITION: the figure-eight family's third
 * member, the follow-through, carries NO photograph in this game.
 * Eric's supply 5 for it is a scan of a third-party vendor chart —
 * CD's adjudication (Nov 9, 2026) classes chart material as FORM
 * REFERENCE, never face material — so the follow-through is taught
 * in text inside the family face, from ff1-130's own explanation
 * ("follow-through for tying around an object, on a bight for a
 * ready-made loop"), and it is the family's tell-it-apart key. The
 * family face carries the two photographed members: the plain
 * figure-eight (supply 3) and the figure eight on a bight (supply 4,
 * the form ff1-130 keys).
 *
 * SERVING STATE: the game serves HIDDEN behind
 * LAUNCH_HIDDEN_LAB (lib/launch-state.ts) until the unhide pair
 * lands — this build is the named finish; the QA graphics cold read
 * at display size is the second condition, still owed.
 *
 * NF-6 CURE (App, Nov 13, 2026): QA sustained Slippy's NF-6 limb 1 —
 * the face's own furniture answered Check 1 (the knot's name stood
 * as the face's h2, the key line printed above the options, and the
 * photographs' alt texts named the knots). Under Division's
 * knot-sequence ruling, every photo here now also carries
 * altWithheld / captionWithheld — the same photograph described
 * with the knot's name removed — and KnotGame withholds every
 * name-bearing surface (heading · key line · alt · caption) until
 * the face's id check is answered; the reveal restores them
 * together, the key line printing at the reveal as the earned
 * study anchor for Checks 2–3. No question, option, key,
 * photograph, or scoring byte changes under this cure.
 */

export const KNOT_GAME_META = {
  id: "name-that-knot",
  title: "Name That Knot",
  coverage: "G-1",
  contentPass: "Keys, step order and use-lines passed by Eric at the seat, Nov 7, 2026 (lib/launch-state.ts).",
  artPass: "Eric's own rope photographs, supplied Nov 10, 2026; seated byte-exact at /lab/scenes/knot-*.jpeg.",
  bankSubstrate: ["ff1-126", "ff1-128", "ff1-129", "ff1-130", "ff1-131", "ff1-132"],
  draftSource: "lib/knot-game-draft.ts (draft of record; this file is its built successor — marker labels stripped on the recorded pass, substance unchanged)",
} as const;

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface KnotFeedback {
  /** The correct answer, restated. */
  answer: string;
  /** Why that answer is right — from the bank explanation / passed key. */
  explanation: string;
  /** Why it matters on the fireground. */
  why: string;
  /** Bank item + its printed citation. */
  source: string;
  /** How the learner recovers this check. */
  retry: string;
}

export type KnotCheckKind = "id" | "use" | "tell";

export interface KnotCheck {
  id: string;
  knotId: string;
  kind: KnotCheckKind;
  prompt: string;
  options: string[];
  answerIndex: number;
  feedback: KnotFeedback;
}

export interface KnotPhoto {
  src: string;
  alt: string;
  caption: string;
  /**
   * NF-6 cure (Nov 13, 2026): the same photograph described with the
   * knot's name removed. KnotGame renders this pair until the face's
   * id check is answered, and the naming pair (alt · caption) from
   * the reveal on — see the cure note in this file's header.
   */
  altWithheld: string;
  captionWithheld: string;
}

export interface KnotFace {
  id: string;
  name: string;
  bankRefs: string[];
  /** The passed key fact, one line. */
  keyLine: string;
  /** The passed use line, one line. */
  useLine: string;
  photos: KnotPhoto[];
  /** Exactly three checks, in play order: id · use · tell. */
  checks: [KnotCheck, KnotCheck, KnotCheck];
}

export interface KnotOrderStep {
  id: string;
  name: string;
  why: string;
}

const SRC = {
  bowline: "Bank item ff1-126 · NFPA 1010 §6.3 (knots)",
  handcuff: "Bank item ff1-128 · NFPA 1010 §6.3 (knots — handcuff knot)",
  hoisting: "Bank item ff1-129 · NFPA 1010 §6.3 (hoisting tools and equipment)",
  figureEight: "Bank item ff1-130 · NFPA 1010 §6.3 (knots — figure eight family)",
  sheetBend: "Bank item ff1-131 · NFPA 1010 §6.3 (knots — sheet bend)",
  cloveHitch: "Bank item ff1-132 · NFPA 1010 §6.3 (knots — clove hitch)",
} as const;

/* ------------------------------------------------------------------ */
/* The six faces — the draft's working set, in the draft's order.      */
/* ------------------------------------------------------------------ */

export const KNOT_FACES: KnotFace[] = [
  {
    id: "bowline",
    name: "Bowline",
    bankRefs: ["ff1-126"],
    keyLine: "A fixed loop in the end of a rope that holds under load, does not slip or tighten/cinch, and can be untied after loading.",
    useLine: "Tying a rescue loop around a victim, and anchoring victim-packaging and hoisting evolutions.",
    photos: [
      {
        src: "/lab/scenes/knot-bowline.jpeg",
        alt: "Photograph of a bowline tied in rope: one fixed loop below the standing part.",
        caption: "The bowline — Eric's photograph, Nov 10, 2026.",
        altWithheld: "Photograph of a knot tied in rope: one fixed loop below the standing part.",
        captionWithheld: "Eric's photograph, Nov 10, 2026.",
      },
    ],
    checks: [
      {
        id: "bowline-id", knotId: "bowline", kind: "id",
        prompt: "The photograph shows one fixed loop that keeps its size under load and does not cinch down. Name that knot.",
        options: ["Clove hitch", "Bowline", "Sheet bend", "Handcuff knot"],
        answerIndex: 1,
        feedback: {
          answer: "Bowline.",
          explanation: "The bowline forms a fixed loop that holds under load yet unties afterward, even after bearing weight — which is why it anchors victim-packaging and hoisting evolutions.",
          why: "A square knot slips under load and is a bandage knot, not a life-safety knot; confusing the two is exactly the trap this knot is tested against.",
          source: SRC.bowline,
          retry: "The reveal stays on this face until you move on — re-read the key line, then the readout names every missed check so the set can be run again clean.",
        },
      },
      {
        id: "bowline-use", knotId: "bowline", kind: "use",
        prompt: "The knot most commonly taught for tying a rescue loop around a victim — a strong loop that will not slip or tighten under load — is the bowline. What is its job?",
        options: [
          "Join two ropes together — including ropes of different diameters — when a longer working length is needed",
          "Tying a rescue loop around a victim, and anchoring victim-packaging and hoisting evolutions",
          "Secure a rope around an object — to anchor a line or to begin hoisting and tying off a hoseline",
          "Two adjustable loops placed around a victim's wrists or ankles, to assist in dragging the victim",
        ],
        answerIndex: 1,
        feedback: {
          answer: "Tying a rescue loop around a victim, and anchoring victim-packaging and hoisting evolutions.",
          explanation: "The bowline's fixed loop is the rescue-loop answer keyed at ff1-126 — strong, non-slipping, and untieable after bearing weight.",
          why: "Joining ropes is the sheet bend's trade and wrapping an object is the clove hitch's; the bowline's one job is the loop that can carry a person.",
          source: SRC.bowline,
          retry: "The reveal stays on this face until you move on — re-read the use line, then the readout names every missed check so the set can be run again clean.",
        },
      },
      {
        id: "bowline-tell", knotId: "bowline", kind: "tell",
        prompt: "Loops hang all over this set. What tells you this one is the bowline, and not a figure-eight?",
        options: [
          "Its rope path traces the numeral 8",
          "It is a single fixed loop that holds under load, does not slip or tighten, and can be untied after loading",
          "It is built from two turns around an object that cross over each other",
          "It finishes as two loops side by side in the middle of one rope",
        ],
        answerIndex: 1,
        feedback: {
          answer: "A single fixed loop that holds under load, does not slip or tighten, and can be untied after loading.",
          explanation: "The numeral 8 belongs to the figure-eight family; the crossing turns are the clove hitch; the twin loops are the handcuff knot. The bowline's tell is the one fixed loop, formed around the standing part.",
          why: "Naming the tell — not just the knot — is what holds up on a dark fireground, when the loop in your gloves has to be right before it is loaded.",
          source: SRC.bowline,
          retry: "The reveal stays on this face until you move on — compare the tells side by side, then the readout names every missed check so the set can be run again clean.",
        },
      },
    ],
  },
  {
    id: "figure-eight-family",
    name: "Figure-eight family (on a bight / follow-through)",
    bankRefs: ["ff1-130"],
    keyLine: "The rope path traces the numeral 8; on a bight it produces a strong, easily inspected loop in the end or middle of a rope; follow-through ties the same form around an object.",
    useLine: "A standard anchor and hoisting loop whose dressing is easy for an inspector to verify at a glance.",
    photos: [
      {
        src: "/lab/scenes/knot-figure-eight-bight.jpeg",
        alt: "Photograph of a figure eight on a bight: a doubled-rope loop whose path traces the numeral 8.",
        caption: "Figure eight on a bight — the family's keyed working loop (ff1-130). Eric's photograph, Nov 10, 2026.",
        altWithheld: "Photograph of a knot tied in doubled rope: a loop whose path traces the numeral 8.",
        captionWithheld: "The family's keyed working loop (ff1-130). Eric's photograph, Nov 10, 2026.",
      },
      {
        src: "/lab/scenes/knot-figure-eight.jpeg",
        alt: "Photograph of a plain figure-eight knot tied in a single strand of rope.",
        caption: "The plain figure-eight — the family's base form, the numeral 8 on a single strand. Eric's photograph, Nov 10, 2026.",
        altWithheld: "Photograph of a knot tied in a single strand of rope.",
        captionWithheld: "The family's base form — the numeral 8 on a single strand. Eric's photograph, Nov 10, 2026.",
      },
    ],
    checks: [
      {
        id: "figure-eight-id", knotId: "figure-eight-family", kind: "id",
        prompt: "The first photograph shows the family's working loop: doubled rope, a path that traces a numeral 8, dressing you can read at a glance. Name that knot family.",
        options: ["Figure-eight family", "Bowline", "Handcuff knot", "Clove hitch"],
        answerIndex: 0,
        feedback: {
          answer: "The figure-eight family.",
          explanation: "The figure-eight family is the loop vocabulary keyed at ff1-130 — follow-through around an object, on a bight for a ready-made loop; it never cinches like a noose.",
          why: "Doubled rope and visible dressing make this the loop an inspector can verify at a glance — that inspectability is why it is the standard anchor loop.",
          source: SRC.figureEight,
          retry: "The reveal stays on this face until you move on — re-read the key line, then the readout names every missed check so the set can be run again clean.",
        },
      },
      {
        id: "figure-eight-use", knotId: "figure-eight-family", kind: "use",
        prompt: "A figure eight on a bight is tied to produce:",
        options: [
          "A strong, easily inspected loop in the end or middle of a rope — a standard anchor and hoisting loop that can be untied after loading more readily than many alternatives",
          "A knot for joining two ropes of very different diameters",
          "A sliding noose that tightens on the load",
          "A decorative finish for a rope's end",
        ],
        answerIndex: 0,
        feedback: {
          answer: "A strong, easily inspected loop in the end or middle of a rope — a standard anchor and hoisting loop.",
          explanation: "That is ff1-130's keyed answer whole: the on-a-bight form is the ready-made loop, doubled rope with visible dressing.",
          why: "Joining dissimilar ropes belongs to the sheet bend, and a sliding noose is the one thing this family never is — mixing either up puts the wrong knot under load.",
          source: SRC.figureEight,
          retry: "The reveal stays on this face until you move on — re-read the use line, then the readout names every missed check so the set can be run again clean.",
        },
      },
      {
        id: "figure-eight-tell", knotId: "figure-eight-family", kind: "tell",
        prompt: "The job changes: the same form is needed tied around an anchor object, not as a ready-made loop. Which member of the family is that?",
        options: [
          "Figure eight on a bight",
          "Figure-eight follow-through",
          "The plain figure-eight on a single strand",
          "A bowline on the same anchor",
        ],
        answerIndex: 1,
        feedback: {
          answer: "The figure-eight follow-through.",
          explanation: "ff1-130's own line draws the split: follow-through for tying around an object, on a bight for a ready-made loop. The follow-through carries no photograph in this game — it is taught here in text, from that keyed line; the chart scan in Eric's supply is a form reference, never face material.",
          why: "Picking the wrong member is not a vocabulary slip: a ready-made loop cannot be formed around a closed anchor, and the follow-through exists for exactly that job.",
          source: SRC.figureEight,
          retry: "The reveal stays on this face until you move on — hold the split in mind (bight = ready-made loop, follow-through = around an object), then the readout names every missed check so the set can be run again clean.",
        },
      },
    ],
  },
  {
    id: "clove-hitch",
    name: "Clove hitch",
    bankRefs: ["ff1-132"],
    keyLine: "Two turns around an object that cross over each other and bite under load, yet can be adjusted or untied readily. A utility hitch — not a victim loop.",
    useLine: "Securing a rope around an object — anchoring a line, or beginning the hoist / tie-off of a hoseline.",
    photos: [
      {
        src: "/lab/scenes/knot-clove-hitch.jpeg",
        alt: "Photograph of a clove hitch: two turns of rope crossing over each other around an object.",
        caption: "The clove hitch — Eric's photograph, Nov 10, 2026.",
        altWithheld: "Photograph of a knot: two turns of rope crossing over each other around an object.",
        captionWithheld: "Eric's photograph, Nov 10, 2026.",
      },
    ],
    checks: [
      {
        id: "clove-hitch-id", knotId: "clove-hitch", kind: "id",
        prompt: "The photograph wraps twice around an object, the turns crossing so they grip it. Name that knot.",
        options: ["Sheet bend", "Figure-eight on a bight", "Clove hitch", "Bowline"],
        answerIndex: 2,
        feedback: {
          answer: "Clove hitch.",
          explanation: "The clove hitch is the wrap-and-grip hitch keyed at ff1-132 — the standard start for hoisting a charged line or tying off to an anchor.",
          why: "It bites under load yet can be worked loose afterward — that combination is why it, and not a loop knot, starts the hoseline hoist.",
          source: SRC.cloveHitch,
          retry: "The reveal stays on this face until you move on — re-read the key line, then the readout names every missed check so the set can be run again clean.",
        },
      },
      {
        id: "clove-hitch-use", knotId: "clove-hitch", kind: "use",
        prompt: "The clove hitch is most often used at Firefighter I level to:",
        options: [
          "Form a fixed rescue loop that will not slip under load",
          "Secure a rope around an object — for example to anchor a line or to begin hoisting and tying off a hoseline — with a hitch that grips the object and can be adjusted or untied readily",
          "Join two ropes of equal diameter permanently",
          "Coil a rope for storage",
        ],
        answerIndex: 1,
        feedback: {
          answer: "Secure a rope around an object — to anchor a line or begin hoisting and tying off a hoseline.",
          explanation: "That is ff1-132's keyed answer whole: two turns around a rail, post, or hose butt that bite under load yet can be worked loose afterward.",
          why: "A fixed life-safety loop is the bowline's job; the clove hitch is a utility hitch and is not a victim loop — using it as one is the error this check exists to catch.",
          source: SRC.cloveHitch,
          retry: "The reveal stays on this face until you move on — re-read the use line, then the readout names every missed check so the set can be run again clean.",
        },
      },
      {
        id: "clove-hitch-tell", knotId: "clove-hitch", kind: "tell",
        prompt: "What marks this wrap as a clove hitch — and not the hoisting set-up it so often starts?",
        options: [
          "Two turns around the object that cross over each other and bite under load — a utility hitch that can still be adjusted or untied",
          "A tool riding head-up with a tag line controlling the load",
          "A fixed rescue loop for a victim",
          "A join between two rope ends",
        ],
        answerIndex: 0,
        feedback: {
          answer: "Two turns around the object that cross over each other and bite under load — a utility hitch that can still be adjusted or untied.",
          explanation: "That crossing-turn bite is the draft's keyed fact and ff1-132's: the hitch grips the object itself. The hoisting set-up adds a load and a tag line on top of hitch work; the clove hitch alone carries neither.",
          why: "Calling every wrap a hoist rig — or every rig a hitch — blurs exactly the line ff1-129 and ff1-132 draw between securing a rope and moving a load.",
          source: SRC.cloveHitch,
          retry: "The reveal stays on this face until you move on — compare the tells side by side, then the readout names every missed check so the set can be run again clean.",
        },
      },
    ],
  },
  {
    id: "sheet-bend",
    name: "Sheet bend",
    bankRefs: ["ff1-131"],
    keyLine: "Joins two rope ends — including ropes of different diameters — by tucking one working end through a bight formed in the other rope and around both parts.",
    useLine: "Joining two ropes when a longer working length is needed, e.g. extending a hoisting line or tag line mid-evolution.",
    photos: [
      {
        src: "/lab/scenes/knot-sheet-bend.jpeg",
        alt: "Photograph of a sheet bend joining two rope ends of visibly different thickness.",
        caption: "The sheet bend — Eric's photograph, Nov 10, 2026.",
        altWithheld: "Photograph of a knot joining two rope ends of visibly different thickness.",
        captionWithheld: "Eric's photograph, Nov 10, 2026.",
      },
    ],
    checks: [
      {
        id: "sheet-bend-id", knotId: "sheet-bend", kind: "id",
        prompt: "The photograph joins two separate rope ends — one visibly thicker than the other — into one longer line. Name that knot.",
        options: ["Handcuff knot", "Clove hitch", "Bowline", "Sheet bend"],
        answerIndex: 3,
        feedback: {
          answer: "Sheet bend.",
          explanation: "Joining is the sheet bend's one trade, keyed at ff1-131 — it grips even across a size mismatch that defeats a square knot.",
          why: "It is the knot reached for when a hoisting line or a tag line must be extended mid-evolution — the join has to hold while the work continues.",
          source: SRC.sheetBend,
          retry: "The reveal stays on this face until you move on — re-read the key line, then the readout names every missed check so the set can be run again clean.",
        },
      },
      {
        id: "sheet-bend-use", knotId: "sheet-bend", kind: "use",
        prompt: "The sheet bend is the knot used to:",
        options: [
          "Tie a rescue loop around a victim's torso so the victim can be lowered from a window above the ground to the street below",
          "Anchor a ladder to a parapet",
          "Finish the end of a rope so it cannot fray",
          "Join two ropes together — including ropes of different diameters — when a longer working length is needed",
        ],
        answerIndex: 3,
        feedback: {
          answer: "Join two ropes together — including ropes of different diameters — when a longer working length is needed.",
          explanation: "That is ff1-131's keyed answer whole: one working end tucked through a bight formed in the other rope, around both parts.",
          why: "\"Which knot joins two ropes\" is among the most reliably tested knot facts at this level — and on the fireground it is the difference between a longer line and a parted one.",
          source: SRC.sheetBend,
          retry: "The reveal stays on this face until you move on — re-read the use line, then the readout names every missed check so the set can be run again clean.",
        },
      },
      {
        id: "sheet-bend-tell", knotId: "sheet-bend", kind: "tell",
        prompt: "Two knots claim joining work. What makes this one the sheet bend, and not a square knot?",
        options: [
          "It joins the ends by tucking one working end through a bight formed in the other rope — and it grips even across a size mismatch that defeats a square knot",
          "It is two loops reefed flat, and it doubles as the bandage knot",
          "It cannot be untied after it has been loaded",
          "It only holds when both ropes are the same diameter",
        ],
        answerIndex: 0,
        feedback: {
          answer: "One working end tucked through a bight in the other rope — gripping even across a size mismatch that defeats a square knot.",
          explanation: "ff1-131 keys the grip across the mismatch; ff1-126 adds the other half of the tell — a square knot slips under load and is a bandage knot, not a joining knot for work.",
          why: "The square-knot confusion is the classic joining error: it looks like a join, dresses like a join, and lets go under load.",
          source: SRC.sheetBend,
          retry: "The reveal stays on this face until you move on — compare the tells side by side, then the readout names every missed check so the set can be run again clean.",
        },
      },
    ],
  },
  {
    id: "handcuff-knot",
    name: "Handcuff knot",
    bankRefs: ["ff1-128"],
    keyLine: "Two adjustable/locking loops built in the middle of one rope, placed around a victim's wrists or ankles to give rescuers a purchase point for a drag.",
    useLine: "Dragging a downed victim out of a hazard area when there is nothing better to hold.",
    photos: [
      {
        src: "/lab/scenes/knot-handcuff.jpeg",
        alt: "Photograph of a handcuff knot: two matching adjustable loops side by side in the middle of one rope.",
        caption: "The handcuff knot — Eric's photograph, Nov 10, 2026.",
        altWithheld: "Photograph of a knot: two matching adjustable loops side by side in the middle of one rope.",
        captionWithheld: "Eric's photograph, Nov 10, 2026.",
      },
    ],
    checks: [
      {
        id: "handcuff-id", knotId: "handcuff-knot", kind: "id",
        prompt: "The photograph shows two matching adjustable loops side by side in the middle of one rope. Name that knot.",
        options: ["Bowline", "Handcuff knot", "Sheet bend", "Figure-eight family"],
        answerIndex: 1,
        feedback: {
          answer: "Handcuff knot.",
          explanation: "The handcuff knot's two loops slip over a victim's wrists or ankles for a drag — its one job, keyed at ff1-128.",
          why: "It is tested because it is the knot firefighters forget they know — and the drag it makes possible happens when there is nothing better to hold.",
          source: SRC.handcuff,
          retry: "The reveal stays on this face until you move on — re-read the key line, then the readout names every missed check so the set can be run again clean.",
        },
      },
      {
        id: "handcuff-use", knotId: "handcuff-knot", kind: "use",
        prompt: "The handcuff knot is tied so that:",
        options: [
          "It can permanently join two rope ends of different sizes so the joined rope can bear a working load safely in rescue work on the fireground",
          "Its two adjustable loops can be placed around a victim's wrists or ankles to assist in dragging the victim out of a hazard area",
          "It anchors a ladder to a parapet wall",
          "It ties a charged hoseline off to a stair rail",
        ],
        answerIndex: 1,
        feedback: {
          answer: "Its two adjustable loops can be placed around a victim's wrists or ankles to assist in dragging the victim out of a hazard area.",
          explanation: "That is ff1-128's keyed answer whole: two locking loops built in the middle of a rope, giving rescuers a purchase point for a drag.",
          why: "Joining ropes is the sheet bend's family, ladder work is lashing, and hose ties are clove-hitch work — the handcuff knot's one job is the victim drag.",
          source: SRC.handcuff,
          retry: "The reveal stays on this face until you move on — re-read the use line, then the readout names every missed check so the set can be run again clean.",
        },
      },
      {
        id: "handcuff-tell", knotId: "handcuff-knot", kind: "tell",
        prompt: "Loops again — but this rope carries two of them. What separates the handcuff knot from the bowline?",
        options: [
          "Two adjustable, locking loops built in the middle of one rope — sized on the spot for a victim's wrists or ankles",
          "One fixed loop in the end of the rope that never changes size",
          "A loop tied around an object with two crossing turns",
          "Two rope ends joined so the line runs longer",
        ],
        answerIndex: 0,
        feedback: {
          answer: "Two adjustable, locking loops built in the middle of one rope.",
          explanation: "ff1-128 builds the pair mid-rope and sizes them on the victim; the bowline is the single fixed loop, the crossing turns are the clove hitch, and joining ends is the sheet bend.",
          why: "Mid-rope and adjustable is the whole tell: when a victim is down, the knot has to be built where the rope lies and fitted to the person in front of you.",
          source: SRC.handcuff,
          retry: "The reveal stays on this face until you move on — compare the tells side by side, then the readout names every missed check so the set can be run again clean.",
        },
      },
    ],
  },
  {
    id: "hoisting-knots",
    name: "Hoisting knots (tool hoist — hitch + tag line)",
    bankRefs: ["ff1-129", "ff1-132", "ff1-130"],
    keyLine: "A tool is secured so it travels head-up with the handle trailing, the attachment placed so the head rides up, and a tag line controls the load so it cannot swing, spin, or snag.",
    useLine: "Hoisting a tool such as an axe to a roof or upper floor, controlled by a tag line.",
    photos: [
      {
        src: "/lab/scenes/knot-hoisting.jpeg",
        alt: "Photograph of a hoisting set-up: an axe hitched head-up on a hoist line for raising to a roof.",
        caption: "The hoisting set-up, axe hitched for the hoist — Eric's photograph, Nov 10, 2026.",
        altWithheld: "Photograph of a set-up: an axe hitched head-up on a hoist line for raising to a roof.",
        captionWithheld: "Axe hitched for the hoist — Eric's photograph, Nov 10, 2026.",
      },
    ],
    checks: [
      {
        id: "hoisting-id", knotId: "hoisting-knots", kind: "id",
        prompt: "The photograph shows a tool riding head-up on a hoist line, rigged to be steered as it climbs. Name that set-up.",
        options: ["Handcuff knot", "Sheet bend", "Hoisting set-up (hitch + tag line)", "Clove hitch alone, no tag line"],
        answerIndex: 2,
        feedback: {
          answer: "The hoisting set-up (hitch + tag line).",
          explanation: "ff1-129 keys the hoist, not just the knot — head-up, handle trailing, tag line as brake and steering; the tag line is never optional decoration.",
          why: "\"Clove hitch alone, no tag line\" is the near miss this check is built on: the hitch may start the rig, but the set-up is what travels safely.",
          source: SRC.hoisting,
          retry: "The reveal stays on this face until you move on — re-read the key line, then the readout names every missed check so the set can be run again clean.",
        },
      },
      {
        id: "hoisting-use", knotId: "hoisting-knots", kind: "use",
        prompt: "When hoisting a tool such as an axe to a roof or upper floor, the working details are:",
        options: [
          "No tag line is needed on a calm day",
          "The tool should ride blade-down toward the crew below",
          "Any single knot, tied anywhere on the handle, is sufficient",
          "Secure the tool so it travels head-up — the attachment placed so the head rides up and the handle trails — and control it with a tag line so it cannot swing, spin, or snag on the building",
        ],
        answerIndex: 3,
        feedback: {
          answer: "Head-up, handle trailing, and a tag line controlling the load so it cannot swing, spin, or snag.",
          explanation: "That is ff1-129's keyed answer whole: rigged head-up, the tool climbs predictably and comes over the edge working-end first for the receiving firefighter.",
          why: "A hoisted tool is a pendulum with an edge — rigged carelessly it spins, catches on cornices and wires, and threatens the crew below; and calm days end mid-hoist.",
          source: SRC.hoisting,
          retry: "The reveal stays on this face until you move on — re-read the use line, then the readout names every missed check so the set can be run again clean.",
        },
      },
      {
        id: "hoisting-tell", knotId: "hoisting-knots", kind: "tell",
        prompt: "Hitch work shows up inside this set-up too. What makes the photograph a hoisting set-up, and not just a clove hitch?",
        options: [
          "The load itself: a tool secured head-up with its handle trailing, and a tag line on it as brake and steering",
          "The hitch is tied twice for extra strength",
          "The rope in the photograph is life safety rope",
          "The tool hangs from the middle of its handle",
        ],
        answerIndex: 0,
        feedback: {
          answer: "The load: a tool secured head-up, handle trailing, with a tag line as brake and steering.",
          explanation: "ff1-129 keys the whole rig. And the rope point cuts the other way: utility rope hoists tools and hose, while life safety rope is constructed, rated, inspected and logged for supporting human loads (ff1-127) — the two families are never casually swapped.",
          why: "The set-up is a system — attachment, ride, and control — and grading only the knot misses the two parts that keep the load off the crew below.",
          source: SRC.hoisting,
          retry: "The reveal stays on this face until you move on — compare the tells side by side, then the readout names every missed check so the set can be run again clean.",
        },
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Bowline step-order pack — the LAB-B design on the shipped order     */
/* format (lib/lab-core.ts orderStart/orderAnswer run these steps).    */
/* Steps and their order as passed Nov 7, 2026; substance unchanged    */
/* from BOWLINE_ORDER_PACK_DRAFT in lib/knot-game-draft.ts.            */
/* ------------------------------------------------------------------ */

export const BOWLINE_ORDER_PACK: { id: string; knotId: string; title: string; steps: KnotOrderStep[] } = {
  id: "order-bowline",
  knotId: "bowline",
  title: "Bowline — steps in order",
  steps: [
    {
      id: "bow-1",
      name: "Form a small loop in the standing part",
      why: "Make a small loop in the standing part with the working end laying over it — the 'hole' the rest of the knot is built through. Size the main loop for its job as you form it.",
    },
    {
      id: "bow-2",
      name: "Pass the working end up through the small loop",
      why: "Bring the working end up through the small loop from underneath, leaving enough tail to finish and dress the knot.",
    },
    {
      id: "bow-3",
      name: "Carry the working end around behind the standing part",
      why: "Take the working end around the back of the standing part — this wrap is what lets the finished loop hold without cinching.",
    },
    {
      id: "bow-4",
      name: "Bring the working end back down through the small loop",
      why: "Return the working end down through the small loop the way it came up, completing the knot's structure.",
    },
    {
      id: "bow-5",
      name: "Dress and set the knot, then check the loop and tail",
      why: "Hold the loop and pull the standing part to set the knot neat and compact; confirm the loop is fixed (it does not slip or tighten) and the tail is adequate before the knot is loaded.",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Scoring — deterministic, Name-the-Part / scoreCloser style. Pure:   */
/* same picks in, same result out, every time. Misses are named by     */
/* knot + check, never rounded away.                                   */
/* ------------------------------------------------------------------ */

export const KNOT_CHECKS_IN_PLAY_ORDER: KnotCheck[] = KNOT_FACES.flatMap((f) => f.checks);

export interface KnotScoreRow {
  checkId: string;
  knotId: string;
  knotName: string;
  kind: KnotCheckKind;
  ok: boolean;
  picked: number | null;
  answerIndex: number;
  /** "Bowline — Tell it apart" style label for the readout. */
  label: string;
}

const KIND_NOUN: Record<KnotCheckKind, string> = {
  id: "Name it",
  use: "What it's for",
  tell: "Tell it apart",
};

export function scoreKnotGame(faces: KnotFace[], picks: Record<string, number | null | undefined>) {
  const rows: KnotScoreRow[] = [];
  for (const face of faces) {
    for (const c of face.checks) {
      const picked = picks[c.id] ?? null;
      rows.push({
        checkId: c.id,
        knotId: face.id,
        knotName: face.name,
        kind: c.kind,
        ok: picked === c.answerIndex,
        picked,
        answerIndex: c.answerIndex,
        label: face.name + " — " + KIND_NOUN[c.kind],
      });
    }
  }
  const right = rows.filter((r) => r.ok).length;
  const byKind = (Object.keys(KIND_NOUN) as KnotCheckKind[]).map((kind) => {
    const kr = rows.filter((r) => r.kind === kind);
    return { kind, right: kr.filter((r) => r.ok).length, total: kr.length };
  });
  return {
    right,
    total: rows.length,
    clean: rows.length > 0 && right === rows.length,
    misses: rows.filter((r) => !r.ok),
    rows,
    byKind: Object.fromEntries(byKind.map((b) => [b.kind, { right: b.right, total: b.total }])) as Record<
      KnotCheckKind,
      { right: number; total: number }
    >,
  };
}
