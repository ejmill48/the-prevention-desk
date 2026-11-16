/**
 * W4 — DRAFT CONTENT MODULE — NOW THE LIVE TEST BUILD'S SOURCE OF
 * RECORD (status corrected Oct 23, 2026, MHB hunt pass: the original
 * "DO NOT SHIP, DO NOT LINK LIVE" staging line predates the Oct 22,
 * 2026 Stage 1 test build, which built the route FROM this module
 * under Eric's Stage 1 approval). Every line below still carries
 * DRAFT status for Eric's Gate 1 pass; publication still requires it.
 *
 * Page: "Support Systems: Peer Support, CISM, EAP, Chaplains"
 * Spec: Career and Wellbeing Sections — IA and Content Design —
 * 2026-10-17, §B2 W4 (`support-systems.html`).
 * Ruling order (Expansion Batch, Sheet 6, ruled Oct 21, 2026):
 * W4 → (W3 + W7 as a pair) → W5 → W8. W4 heads the wave-2 queue.
 *
 * ROUTE (built Oct 22, 2026 — Stage 1 test build, D-6; publication
 * still requires Eric's Gate 1 pass):
 *   webapp: /profession/wellbeing/support-systems
 *   static mirror: support-systems.html (both trees)
 * This module is imported by the live page
 * `app/profession/wellbeing/support-systems/page.tsx` as its content
 * source of record, and by the staged, non-imported component
 * `webapp/components/WellbeingW4Draft.tsx`. The page is reachable
 * from the corner's tab row, hub, and breadcrumbs like every built
 * Corner page. (The original staging text here said the route did
 * not exist and nothing linked to it — true when written, false
 * since the Stage 1 build; corrected Oct 23, 2026.)
 *
 * DRAFT STATUS DISCIPLINE: every content line below is a DRAFT line.
 * Each line object carries `status: "DRAFT"` in data, and each block
 * carries the same marker, for Eric's Mental Health pass (Gate 1 —
 * Eric reviews and approves ALL Mental Health Briefing copy before
 * anything publishes). No line in this module is Eric-passed copy.
 * The only exceptions are the two standing lines in §Standing lines,
 * which reproduce the already-passed Corner pattern verbatim and are
 * marked as pattern reuse — Eric still passes their use on this page.
 *
 * CONFIDENTIALITY DISCIPLINE (W4 spec, must-not-claim): confidentiality
 * is stated ONLY as programs themselves describe it, its limits are
 * named in the same breath, and it is NEVER guaranteed on this page.
 * Any line that would read as a guarantee is a Gate 1 failure.
 *
 * EXCLUSIONS — deliberately NOT in W4 (see W4_EXCLUDED_ITEMS below):
 *  - The National Domestic Violence Hotline does NOT belong on W4.
 *    Its named landing spot is W5 (see the exclusion record below).
 *  - No screening / self-check / assessment link-out belongs on W4.
 *    Its candidate landing spots, IF Eric ever rules the link-out
 *    version, are Help Now / Resources (see the exclusion record).
 */

/** Every staged line in this module carries this exact status. */
export type W4DraftStatus = "DRAFT";

export interface W4DraftLine {
  /** DRAFT — the line itself, staged for Eric's Mental Health pass. */
  text: string;
  /** DRAFT — draft status carried in data on every single line. */
  status: W4DraftStatus;
}

export interface W4DraftBlock {
  /** Stable block id, in spec order 1–6. */
  id: string;
  /** DRAFT — block number per the §B2 W4 spec (1–6). */
  number: 1 | 2 | 3 | 4 | 5 | 6;
  /** DRAFT — block heading, staged for Eric's pass. */
  heading: string;
  /** DRAFT — draft status carried in data on every block. */
  status: W4DraftStatus;
  /** DRAFT — every content line of the block, each a DRAFT line. */
  lines: readonly W4DraftLine[];
  /**
   * DRAFT — confidentiality note for this block, where the system has
   * one. Wording rule: stated only as programs describe it, limits
   * named, never guaranteed. Absent where the block has no such claim.
   */
  confidentialityNote?: string;
  /** DRAFT — spec source(s) this block must be verified against at authoring (Gate 2). */
  sources: readonly string[];
}

// ---------------------------------------------------------------------------
// Page identity — DRAFT
// ---------------------------------------------------------------------------

/** DRAFT — staged page identity; nothing here is live. */
export const W4_DRAFT_META = {
  /** DRAFT — page title, verbatim from the §B2 W4 spec heading. */
  title: "Support Systems: Peer Support, CISM, EAP, Chaplains",
  /** DRAFT — the exact future webapp route IF Eric passes this page. */
  futureRoute: "/profession/wellbeing/support-systems",
  /** DRAFT — the exact future static mirror file IF Eric passes this page. */
  futureStaticFile: "support-systems.html",
  /** STAGE 1 — the route is built and linked as the test build (the
   * header above carries the corrected record, Oct 23, 2026);
   * publication still requires Eric's Gate 1 pass. (The stagingState
   * string previously read "STAGED — NOT LIVE — NOT LINKED", true
   * when written and false since the Stage 1 build — Strand C
   * Finding C-4, corrected Oct 23, 2026.) */
  stagingState: "STAGE 1 TEST BUILD — LIVE AT /profession/wellbeing/support-systems — LINKED FROM THE CORNER'S TAB ROW, HUB, AND BREADCRUMBS — PUBLICATION AWAITS ERIC'S MENTAL HEALTH PASS (Gate 1)",
  status: "DRAFT" as W4DraftStatus,
} as const;

// ---------------------------------------------------------------------------
// Standing lines — pattern reuse from the live Corner pages (W1/W2/W6).
// These two strings are the standing framing line and the crisis short
// line exactly as they appear on the built Corner pages; they are NOT
// new copy. Their placement on W4 still awaits Eric's W4 pass.
// ---------------------------------------------------------------------------

/**
 * Standing framing line — VERBATIM pattern from the IA spec §B2 and the
 * built W1/W2 pages. Status on W4: DRAFT placement (Eric passes W4 as
 * a whole); the line's own text is the already-passed Corner pattern.
 */
export const W4_FRAMING_LINE =
  "This corner is support and resources, gathered for first responders and the people who love them. It isn’t therapy, diagnosis, or medical advice, and it doesn’t replace any of them. In crisis, call or text 988 (Suicide & Crisis Lifeline, US) — free, confidential, 24/7. You can also text HOME to 741741 (Crisis Text Line).";

/**
 * Crisis short line — VERBATIM short form closing every built Corner
 * page. Status on W4: DRAFT placement, same note as the framing line.
 */
export const W4_CRISIS_SHORT_LINE =
  "This corner is support and resources — not therapy, diagnosis, or medical advice. In crisis, call or text 988 (Suicide & Crisis Lifeline, US) — free, confidential, 24/7. You can also text HOME to 741741 (Crisis Text Line).";

/** DRAFT — page-purpose line under the H1, staged for Eric's pass. */
export const W4_PURPOSE_LINE: W4DraftLine = {
  // DRAFT line — purpose, from the §B2 W4 spec ("the map page").
  text: "This page is a map: the support systems that exist inside and around a department — what each one is, and how a person actually uses it. Which of them your department has, and how yours are reached, varies; this page names the kinds, and your own department's people can point you to the local door.",
  status: "DRAFT",
};

// ---------------------------------------------------------------------------
// The six blocks — §B2 W4 spec order. Every line is a DRAFT line.
// ---------------------------------------------------------------------------

export const W4_BLOCKS: readonly W4DraftBlock[] = [
  {
    // DRAFT — Block 1: peer support teams (spec block 1).
    id: "peer-support",
    number: 1,
    heading: "Peer support teams", // DRAFT heading
    status: "DRAFT",
    lines: [
      {
        // DRAFT line — what peer support is.
        text: "A peer support team is made up of people from this job — firefighters, EMTs, inspectors, dispatchers — who are selected and trained to listen, to support a coworker through a hard stretch, and to connect them to further help when they want it.",
        status: "DRAFT",
      },
      {
        // DRAFT line — what a peer supporter does and does not do.
        text: "A peer supporter is not a counselor and does not diagnose or treat anyone. The work is a conversation with someone who has stood where you are standing, plus a bridge: they know the other systems on this page and can walk you to the right one.",
        status: "DRAFT",
      },
      {
        // DRAFT line — how a person actually reaches peer support.
        text: "How you reach yours varies by department: many post the team roster and a contact number in the station, through the union, or through a peer-support coordinator. If you cannot find the list, asking any officer, chaplain, or EAP contact for the peer-support number is a normal first move.",
        status: "DRAFT",
      },
    ],
    // DRAFT — confidentiality as programs describe it; limits named; never guaranteed.
    confidentialityNote:
      "DRAFT — Confidentiality, as programs describe it: peer-support programs generally describe their conversations as confidential, and many states give peer-support communications some legal protection — but the limits vary by state and by program, and programs name exceptions, such as a risk of harm. This page does not guarantee confidentiality for any program. Ask your own team how they describe it and what its stated limits are before you count on them.",
    sources: ["IAFF peer-support program pages (spec §B2 W4) — VERIFY AT AUTHORING (Gate 2)"],
  },
  {
    // DRAFT — Block 2: CISM / defusings & debriefings (spec block 2).
    id: "cism",
    number: 2,
    heading: "After a hard call: defusings and debriefings (CISM)", // DRAFT heading
    status: "DRAFT",
    lines: [
      {
        // DRAFT line — what CISM is, at the level ICISF publishes.
        text: "Critical-incident stress management (CISM) is the umbrella name for the structured support departments offer after difficult incidents. Two pieces of it are the ones most people meet: the defusing and the debriefing.",
        status: "DRAFT",
      },
      {
        // DRAFT line — defusing vs debriefing, described structurally.
        text: "A defusing is short and happens soon after the incident — a chance for the involved crew to talk through what happened and hear what reactions are common. A debriefing is longer and more structured, usually held later, and is typically led by trained peer supporters together with a mental-health professional, as the CISM model describes it.",
        status: "DRAFT",
      },
      {
        // DRAFT line — what it is not; attendance norms vary (spec wording).
        text: "As these programs describe themselves, a defusing or debriefing is support, not an investigation and not a critique of tactics — what was done on the call is reviewed through other channels. Whether one is scheduled, and who is expected to attend, varies by department and by incident; attendance norms vary, and your department's policy is the one that governs yours.",
        status: "DRAFT",
      },
    ],
    // DRAFT — no confidentiality guarantee is made for group settings.
    confidentialityNote:
      "DRAFT — What is said in a group defusing or debriefing is governed by the ground rules and limits the team running it states at the start. This page does not guarantee any program's ground rules — ask the team running yours what theirs are and what limits they name.",
    sources: ["ICISF (International Critical Incident Stress Foundation) for CISM structure (spec §B2 W4) — VERIFY AT AUTHORING (Gate 2)"],
  },
  {
    // DRAFT — Block 3: EAP (spec block 3 — "the underused one").
    id: "eap",
    number: 3,
    heading: "Your EAP: the underused one", // DRAFT heading
    status: "DRAFT",
    lines: [
      {
        // DRAFT line — what an EAP typically covers (hedged as typical, per spec).
        text: "An Employee Assistance Program (EAP) is a benefit your employer already provides. It typically covers a set number of counseling sessions at no cost to you, plus referrals onward when more is needed, and it typically extends to members of your household, not only to you.",
        status: "DRAFT",
      },
      {
        // DRAFT line — how a person actually uses an EAP.
        text: "You usually do not need permission, a referral, or your chain of command to use it: the EAP number is commonly on your benefits or HR page, on a card or poster in the station, or available from HR directly. Calling the number and asking what you have is the whole first step.",
        status: "DRAFT",
      },
      {
        // DRAFT line — why people underuse it, answered with the program's own framing.
        text: "It is the most underused system on this page, often because people assume using it is reported back in detail. What an EAP itself publishes about its own confidentiality — and its stated limits — is the description that counts; the next line states that discipline rather than any program's promise.",
        status: "DRAFT",
      },
    ],
    // DRAFT — confidentiality as EAPs describe it; limits named; never guaranteed.
    confidentialityNote:
      "DRAFT — Confidentiality, as EAPs describe it: EAPs typically describe their service as confidential within stated limits, and typically state that an employer is not told what you discussed. The limits are each program's own — they are stated in the program's materials and can include safety and legal exceptions. This page does not guarantee confidentiality for any EAP. Read your own program's stated terms, or ask the EAP directly, before you rely on them.",
    sources: ["Department/employer EAP published descriptions — VERIFY AT AUTHORING (Gate 2); no EAP figure or session count is printed in this draft"],
  },
  {
    // DRAFT — Block 4: chaplains (spec block 4 — "for the religious and the not").
    id: "chaplains",
    number: 4,
    heading: "Chaplains — for the religious and the not", // DRAFT heading
    status: "DRAFT",
    lines: [
      {
        // DRAFT line — what a department chaplain does.
        text: "A department chaplain's work is presence and support: showing up after hard calls, sitting with members and families in hospitals and in the worst hours, listening, and — only where it is wanted — prayer or ritual in a person's own tradition.",
        status: "DRAFT",
      },
      {
        // DRAFT line — chaplains serve people of any faith or none.
        text: "You do not need to be religious, or of any particular faith, to use a chaplain. Chaplains in this service are there for the whole department; a good one will tell you plainly that support comes first and belief is never the price of it.",
        status: "DRAFT",
      },
      {
        // DRAFT line — how a person actually reaches a chaplain.
        text: "Reach yours the way you would reach peer support: the roster, dispatch, an officer, or the peer-support team can all connect you. If your department has no chaplain, a neighboring department's chaplain or your EAP can usually point you to chaplain support nearby — stated as a common pattern, not a promise about any department.",
        status: "DRAFT",
      },
    ],
    // DRAFT — confidentiality as chaplain programs describe it; limits vary; never guaranteed.
    confidentialityNote:
      "DRAFT — Confidentiality, as chaplain programs describe it: chaplains generally describe their conversations as held in confidence, and some traditions and states attach specific protections to them — what applies varies by chaplain, tradition, and state law, and chaplains themselves name their limits. This page does not guarantee confidentiality for any chaplain. Ask yours how they describe it.",
    sources: ["Department chaplain program descriptions — VERIFY AT AUTHORING (Gate 2)"],
  },
  {
    // DRAFT — Block 5: outside-the-department systems (spec block 5 — W6 pointer only, per rule X1: one home per topic, pointer never a restatement).
    id: "outside-the-department",
    number: 5,
    heading: "Outside the department", // DRAFT heading
    status: "DRAFT",
    lines: [
      {
        // DRAFT line — pointer line 1 of at most 3 (rule X1).
        text: "Support also exists outside your department's walls: national crisis lines, first-responder lines staffed by people from this job, and organizations whose whole work is responder and family wellbeing.",
        status: "DRAFT",
      },
      {
        // DRAFT line — pointer line 2: the directory is the one home for those entries.
        text: "Those organizations live in one place in this corner — the Resource Directory — with what each one is, who it is for, and how to reach it, verified against each organization's own page.",
        status: "DRAFT",
      },
      {
        // DRAFT line — pointer line 3: the crisis route off this page.
        text: "If what you need is right now rather than a directory, the Help Now page carries the crisis lines full-size, with nothing in front of the numbers.",
        status: "DRAFT",
      },
    ],
    sources: ["Internal pointer only — Resource Directory (W6) and Help Now (W2); no directory entry is restated on W4 (rule X1)"],
  },
  {
    // DRAFT — Block 6: how to ask (spec block 6 — three literal first sentences).
    id: "how-to-ask",
    number: 6,
    heading: "How to ask: three first sentences", // DRAFT heading
    status: "DRAFT",
    lines: [
      {
        // DRAFT line — why literal sentences, from the spec ("'reach out' is not instructions").
        text: "\"Reach out\" is not instructions. If you have decided to talk to someone and the only thing missing is the first sentence, use one of these exactly as written — they were drafted for that moment, and each one is marked DRAFT until Eric passes this page.",
        status: "DRAFT",
      },
    ],
    sources: ["Original Desk drafting for Eric's pass (Gate 1); no source claim is made for the sentences themselves"],
  },
];

// ---------------------------------------------------------------------------
// Block 6 payload — the three literal first sentences. Each is a DRAFT
// line, labeled with the door it opens. Eric may rewrite any of them
// at his pass; none is presented as passed copy.
// ---------------------------------------------------------------------------

export interface W4FirstSentence {
  /** DRAFT — which system this sentence opens. */
  door: string;
  /** DRAFT — the literal first sentence, staged for Eric's pass. */
  sentence: string;
  /** DRAFT — draft status carried in data on every sentence. */
  status: W4DraftStatus;
}

export const W4_FIRST_SENTENCES: readonly W4FirstSentence[] = [
  {
    // DRAFT first sentence 1 of 3 — to a peer supporter.
    door: "To a peer supporter",
    sentence: "“Hey — do you have a minute? Something from work has been sticking with me, and I need to say it out loud to somebody who's been there.”", // DRAFT
    status: "DRAFT",
  },
  {
    // DRAFT first sentence 2 of 3 — on the phone to the EAP.
    door: "On the phone to your EAP",
    sentence: "“Hi — I'm calling through my employer's EAP. Can you tell me what sessions I have available, and how scheduling works?”", // DRAFT
    status: "DRAFT",
  },
  {
    // DRAFT first sentence 3 of 3 — to a chaplain, or to whoever answers first.
    door: "To a chaplain — or to whoever answers first",
    sentence: "“I'm not sure you're the right door, but I don't want to carry this alone — can you help me figure out what the next step is?”", // DRAFT
    status: "DRAFT",
  },
];

// ---------------------------------------------------------------------------
// Exclusions — named landing spots for items that are NOT on W4.
// Recording them here keeps a future builder from "helpfully" adding
// them to the wrong page. Neither item appears as content in W4_BLOCKS
// or in the staged component.
// ---------------------------------------------------------------------------

export const W4_EXCLUDED_ITEMS = {
  /**
   * NOT ON W4 — National Domestic Violence Hotline.
   * Named landing spot: W5 — `families.html`, future webapp route
   * /profession/wellbeing/families ("For Families") — the natural home
   * named in the Oct 21, 2026 Mental Health audit (Area C) and in
   * Expansion Sheet 6 ("the DV Hotline entry lands with W5").
   * The audit menu additionally proposed the Hotline could be added to
   * Help Now + the Resource Directory independently of W5 under the
   * additions item — that placement, too, is Eric's ruling, and none
   * of those placements is W4.
   */
  domesticViolenceHotline: {
    status: "DRAFT" as W4DraftStatus,
    notOn: "W4 support-systems",
    landingSpot: "W5 families.html — future route /profession/wellbeing/families",
    alsoProposedFor:
      "Help Now (/profession/wellbeing/help-now) and Resource Directory (/profession/wellbeing/resources) as an independent additions-item ruling — Eric's call, not W4",
  },
  /**
   * NOT ON W4 — screening / self-check / assessment tools.
   * Audit Area C, Row 5 + Fork F-5: a Desk-built screening tool FAILS
   * Gate 3 (no diagnosis, no treatment claims, no medical advice) and
   * is recommended DO NOT BUILD under current rules. The only shape
   * left open is an outbound LINK to an established organization's own
   * assessment, and only with Eric's explicit ruling. IF he ever rules
   * that link-out version, its candidate landing spots are the two
   * existing Corner locations named here — the Resource Directory
   * (W6) as a directory entry framed as that organization's resource,
   * and Help Now (W2) — never W4, and never a Desk-built instrument.
   */
  screeningOrAssessmentLinkOut: {
    status: "DRAFT" as W4DraftStatus,
    notOn: "W4 support-systems",
    deskBuiltTool: "NOT BUILT — fails Gate 3 under current rules (audit Row 5)",
    landingSpotsIfRuled:
      "Resource Directory — /profession/wellbeing/resources (W6, as an outbound directory entry to an established org's own assessment) and Help Now — /profession/wellbeing/help-now (W2); Eric's explicit ruling required for either",
  },
} as const;

// ---------------------------------------------------------------------------
// Eric decisions owed on this staged draft (Gate 1 pass and forks).
// ---------------------------------------------------------------------------

/** DRAFT — decisions that are Eric's alone; the team does not settle these. */
export const W4_ERIC_DECISIONS: readonly string[] = [
  "DRAFT — Gate 1: Eric's line-by-line Mental Health pass on every line of all six blocks, the purpose line, and the three first sentences (rewrite authority is his).",
  "DRAFT — Gate 2: verify each block's claims against its spec source at authoring (IAFF peer-support pages; ICISF for CISM structure; NVFC Share the Load materials) before any line loses DRAFT status.",
  "DRAFT — Confidentiality wording: confirm each block's note states confidentiality only as programs describe it, with limits named, and that no line reads as a guarantee.",
  "DRAFT — Live-route decision: if passed, create /profession/wellbeing/support-systems (static: support-systems.html) and only then add the Support Systems chip to the Corner sub-nav on all Corner pages — no link exists before that ruling.",
  "DRAFT — Scheduling (audit fork F-3 / Sheet 6): when the W4 sitting lands; the ruled order is W4 → (W3 + W7 pair) → W5 → W8.",
  "DRAFT — DV Hotline placement is a W5 / additions-item ruling (see W4_EXCLUDED_ITEMS); it is not decided by passing W4.",
  "DRAFT — Screening link-out (fork F-5) remains unruled and off W4; any link-out lands only on Help Now / Resources if Eric rules it explicitly.",
];
