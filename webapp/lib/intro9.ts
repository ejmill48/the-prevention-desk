/**
 * INTRO 9 (BRIDGE) — AWR-160: WMD Awareness, Across the Bridge:
 * the bridge's authored content, as data. Every string in
 * this module is Eric-passed text, lifted VERBATIM from the
 * draft of record (files/Intro 9 (Bridge) - AWR-160 - WMD
 * Awareness Across the Bridge - AUTHORED DRAFT (For Eric's
 * SME Pass) - 2026-11-05.md; PLI fact-check discharged
 * whole; Eric's SME pass Nov 5, 2026 — no edits returned).
 * Nothing here is re-drafted: a passage that cannot build
 * as written is named in the build record, never smoothed
 * in this file.
 *
 * Form: a BRIDGE on the I-8 pattern (the intro family's
 * orientation form — components/Intro8Unit.tsx is the form
 * of record): Desk-authored orientation teaching that
 * prepares the member for a course this Desk does not run,
 * and ends at the provider's door. The draft's own form
 * discipline rides whole: the frame (the header + §1) ·
 * the alignment (§2 — NFPA 470 Ch. 5) · the mechanics
 * (§3 — the eight hours) · the preparation (§4) · a
 * self-check as the Prove limb (§5) · the crossing as the
 * FINAL section (§6). No baseline battery, no lessons-with-
 * checks apparatus, no scenario, no games, no flashcard
 * deck, no audio script — the draft authors none, and the
 * face follows the text.
 *
 * The ICS/NIMS settlement stands over the whole piece
 * (Eric, Nov 3, 2026) with the D-17 doctrine (Nov 4,
 * 2026): the Desk authors its own training; certificates
 * and tests are the provider's own — AWR-160 is TEEX's
 * course, TEEX's certificate, earned at TEEX. The piece's
 * ONLY link-out is TEEX's course link, at §6, where it
 * belongs (INTRO9_COURSE_LINK_URL); no shelf, no list, no
 * other doors. The Desk issues no certification of any
 * kind here — it bridges, never certifies.
 *
 * Facts govern from the Source-Pin Pack — Intro 9 (Nov 5,
 * 2026): AWR-160-W as TEEX's page prints it (8.00 hours ·
 * 0.8 IACET CEUs · no cost, DHS/FEMA-funded · 180 days
 * from the member's own enrollment · no prerequisites,
 * IS-100/IS-700 highly recommended first · desktop-only ·
 * citizenship/permanent-resident information required
 * before a certificate issues · pre-test one attempt, no
 * passing score · post-test 70%+, five attempts, then
 * disenrollment) built to NFPA 470 (2022) Chs. 4–5 +
 * HAZWOPER 29 CFR 1910.120(q)(6)(i) · TEEX's awareness
 * fence verbatim. The seating is the pin pack's §2: Step 0
 * on its path face — the HazMat Awareness face.
 */

export const INTRO9_UNIT_SLUG = "intro-9";

export const INTRO9_TITLE = "I-9 (Bridge) — AWR-160: WMD Awareness, Across the Bridge";

/** The D-2 posture line, printed on the face (the pin
 *  pack's §3 fence: not a TEEX product, no endorsement
 *  implied, stated on its face). */
export const INTRO9_NOT_TEEX_LINE =
  "**This is a Prevention Desk bridge. It is not a TEEX product, and no endorsement is implied** — TEEX's public course page is cited as provenance, the way a syllabus cites its sources.";

/** The piece's link discipline, printed on the face at
 *  its head (the draft's header carries it): one
 *  link-out only, at the crossing. */
export const INTRO9_SINGLE_LINK_LINE =
  "**The only link out of this piece is TEEX's course link, at §6, where it belongs.**";

export const INTRO9_HONEST_CENTER =
  "**This bridge's honest center, printed on its face:** some credentials the Desk prepares you for; this one it *walks you to*. **AWR-160 — WMD/Terrorism Awareness for Emergency Responders** — is TEEX's course, federally funded, free to take, and it certifies awareness-level competence against **NFPA 470 (2022) Chapter 5** — the same chapter this Desk's own HazMat Awareness line teaches toward. So the bridge is short and honest: what the course is, what \"awareness\" does and does not make you, how the eight hours actually run, and how to arrive ready. And TEEX's own fence, carried whole, before anything else: **awareness-level training does not certify a responder to perform ongoing operations at an incident.** This piece teaches you to recognize, identify, protect, and notify — the awareness verbs. Operations belong to the next level, and to other courses. **A session runs about 15 minutes.**";

export const INTRO9_OUTCOMES_HEADING = "**What you will be able to say when it's done:**";

/** The outcomes paragraph, carried as its five printed
 *  clauses (the draft prints them as one run-in list). */
export const INTRO9_OUTCOMES: string[] = [
  "AWR-160 is TEEX's online WMD/CBRNE awareness course (AWR-160-W), 8 hours, free, DHS/FEMA-funded",
  "it is built to NFPA 470 Chapters 4–5 — the awareness chapter your own HazMat line stands on",
  "you register at TEEX, take it on a desktop (it will not run on a phone), and have 180 days",
  "you pass its post-test at 70% — with five attempts, not one",
  "TEEX recommends IS-100 and IS-700 first, which is why this bridge stands behind the FEMA orientation (I-8) in your path",
];

export interface Intro9Section {
  n: number;
  name: string;
}

export const INTRO9_SECTIONS: Intro9Section[] = [
  { n: 1, name: "What the course is" },
  { n: 2, name: "The alignment: why this bridge is short" },
  { n: 3, name: "How the eight hours actually run" },
  { n: 4, name: "Arrive ready (the bridge's preparation)" },
  { n: 5, name: "The bridge self-check" },
  { n: 6, name: "The crossing" },
];

/* §1 — What the course is -------------------------------------------- */

export const SECTION1_BODY: string[] = [
  "**AWR-160, *WMD/Terrorism Awareness for Emergency Responders***, is the standardized awareness course of the federal preparedness system: developed in the National Domestic Preparedness Consortium line, delivered online by **TEEX** — the Texas A&M Engineering Extension Service, through its National Emergency Response and Rescue Training Center — and catalogued in **FEMA's National Training and Education Division (NTED)** certified course list. It exists because the first person at a CBRNE incident is almost never a specialist: it's a firefighter, an EMT, an officer, a dispatcher — someone whose job that day becomes *recognize what this might be, protect people from it, and get the right resources moving*. The course teaches exactly that posture, in TEEX's own description: a basic awareness of **CBRNE hazards** — chemical, biological, radiological, nuclear, explosive — **how to use the Emergency Response Guidebook**, and how to prepare individuals **to lessen further injuries or property losses**.",
  "Its audience is the whole response community — emergency management, EMS, the fire service, hazardous materials, law enforcement, public health, public works, security, communications, transportation. If your department's training chart has an awareness box on it, this course is one of the standard ways that box gets checked.",
];

/* §2 — The alignment: why this bridge is short ----------------------- */

export const SECTION2_BODY: string[] = [
  "Most bridges exist because two shores are far apart. This one exists because they're the same ground, and somebody should say so on the record. TEEX builds AWR-160 to **NFPA 470 (2022), Chapter 4's competencies and Chapter 5's professional qualifications for Awareness-level personnel** (with the federal HAZWOPER awareness requirement, 29 CFR 1910.120(q)(6)(i), covered alongside). **Chapter 5 is this Desk's own HazMat Awareness chapter**: the Awareness door in your HazMat line serves its three JPRs — recognize and identify the presence of hazardous materials, initiate protective actions, and notify — and the Desk's awareness bank drills them, ERG work included. So a member who has worked the Desk's awareness line arrives at AWR-160 already speaking its language; the course formalizes it, tests it, and issues the federal system's certificate for it. The bridge's teaching is mostly *orientation*: what will be asked of you, in what order, and what the certificate does and doesn't say. (What it doesn't say bears repeating from the header: **not operations**. Awareness is the floor of the HazMat house — the Desk's own Operations line, NFPA 470 Chapters 7 and 9, is the next floor up, and AWR-160 neither replaces it nor pretends to.)",
];

/* §3 — How the eight hours actually run ------------------------------ */

export const SECTION3_ITEMS: string[] = [
  "**Register at TEEX** (the link is §6). Enrollment opens your **180-day window** — generous, and deliberately so; the course is built for people with shifts. TEEX lists the offering as subject to change on its own notice; the window runs from *your* enrollment.",
  "**The shape inside:** a **pre-test** first (one attempt; no passing score required — it's a baseline, not a gate) · then the modules in order, each with its activities and quizzes, which must be completed to move on · the content runs the five CBRNE families — for each: the indicators of an attack, methods of delivery, potential sources, and how to respond safely — with prevention-and-deterrence terms up front and **ERG work woven through** (hazard classes, response information, reading the guidebook under incident conditions).",
  "**The post-test:** pass at **70% or higher**, with **five attempts**. Fail all five and TEEX disenrolls you — you re-enroll in a future offering and run it again. Stated plainly because it changes how you prepare: the exam is demanding enough to take seriously and forgiving enough to take honestly. Prepare to pass it the first time; know that a bad day is recoverable.",
  "**The practicalities, because they end more enrollments than the test does:** the course **cannot be done on a mobile device** — plan desktop or laptop time, with a current browser · TEEX requires your **U.S. citizenship or permanent-resident information** on file before a certificate can issue — have it ready at registration, not at the finish line · on passing the final exam you **print TEEX's certificate of completion** yourself, and the course carries **0.8 IACET CEUs**.",
  "**Cost:** **there is no cost to take this course.** It runs on a DHS/FEMA cooperative agreement — no direct cost to state, county, and local agencies — and this Desk charges nothing for the bridge. If any page ever asks you to pay for AWR-160-W itself, you are on the wrong page.",
];

/* §4 — Arrive ready (the bridge's preparation) ----------------------- */

export const SECTION4_ITEMS: string[] = [
  "**Order:** TEEX **highly recommends IS-100 and IS-700 first** (or equivalents) — the ICS and NIMS frames the awareness course assumes. Your path already runs that way: **I-8's FEMA ground first, this bridge after.**",
  "**The ERG thread:** the course's working tool is the Emergency Response Guidebook. If your ERG reps are rusty, the Desk's HazMat Awareness line is the warm-up — its recognition-and-identification work is built on the same book, against the same chapter.",
  "**The mindset the course grades toward:** awareness is a *discipline of limits* — recognize, isolate, deny entry, notify, and resist the pull to do operations work in awareness clothing. Members who internalize the fence in this bridge's header tend to find the post-test's judgment questions straightforward; the course, like the standard behind it, rewards the responder who knows where their level ends.",
  "**Your department's chart:** if a training officer sent you, confirm which box this checks for them *before* you enroll — and when you finish, **report your completion the way your department records it**. This Desk records completions **as reported, never verified** — your certificate is TEEX's document, held by you; bring the fact of it back, and it stands on your shelf here as your word.",
];

/* §5 — The bridge self-check (the Prove limb) ------------------------ */

/** The draft's own device-first fence, printed in §5's
 *  heading: the answers are the member's own notebook
 *  entries — theirs, on their device, kept nowhere else. */
export const SECTION5_FENCE =
  "*(in your own notebook — yours, on your device, kept nowhere else)*";

/** The self-check's four questions, verbatim. They double
 *  as the bridge's Notebook note prompts (the draft
 *  authors no separate prompt set and no teach-back
 *  concept list; its instruction is to answer these
 *  questions, in the member's own notebook — Q1 carries
 *  the teach-back substance in the draft's own form:
 *  the fence, restated in the member's own words). */
export const INTRO9_SELF_CHECK_QUESTIONS: string[] = [
  "State the awareness fence in your own words — what AWR-160 makes you, and what it pointedly does not.",
  "A colleague says the course is \"the HazMat ops class, online.\" Correct them in two sentences, using the chapter numbers.",
  "Your enrollment checklist, from memory: device · documents · window · test terms.",
  "Why does this bridge stand behind I-8 in your path? Name the two courses TEEX wants in front of it.",
];

export interface Intro9NotePrompt {
  key: string;
  label: string;
  kind: "text" | "draw";
}

export const INTRO9_NOTE_PROMPTS: Intro9NotePrompt[] = [
  { key: "self-check-1", kind: "text", label: INTRO9_SELF_CHECK_QUESTIONS[0] },
  { key: "self-check-2", kind: "text", label: INTRO9_SELF_CHECK_QUESTIONS[1] },
  { key: "self-check-3", kind: "text", label: INTRO9_SELF_CHECK_QUESTIONS[2] },
  { key: "self-check-4", kind: "text", label: INTRO9_SELF_CHECK_QUESTIONS[3] },
];

/* §6 — The crossing (the final section) ------------------------------ */

export const SECTION6_BODY: string[] = [
  "**The provider, named factually:** the course is **TEEX's AWR-160-W**, at TEEX's own site. **What happens when you click:** you leave The Prevention Desk for TEEX's registration, on TEEX's terms; nothing about your Desk membership travels with you, and TEEX's certificate, when you earn it, is TEEX's. **Your return anchor:** back here — to the HazMat line this awareness feeds (the Operations material ahead of it, when your role calls), and to your own shelf, where your reported completion stands.",
];

/** The piece's single link-out: TEEX's AWR-160-W course
 *  page, rendered at §6 where the draft slots it ("[The
 *  course link renders here — the piece's single
 *  link-out.]"). The URL is TEEX's own course-page
 *  address, verified first-hand at this build against
 *  every fact the pin pack pins to that page (named in
 *  the build record); the draft prints no URL itself. */
export const INTRO9_COURSE_LINK_URL = "https://teex.org/class/awr160/";
export const INTRO9_COURSE_LINK_LABEL = "AWR-160-W at TEEX →";

/* Provenance — the piece's closing note, printed on the face. -------- */

export const INTRO9_PROVENANCE =
  "*Provenance: the course's facts are TEEX's, from its AWR-160 course page read Nov 5, 2026 (hours · CEUs · cost · window · assessment terms · audience · the NFPA 470 basis · the awareness fence verbatim) · the Desk-side alignment (Chapter 5 as the Awareness door's census chapter) is the estate's record of Nov 4, 2026 · the bridge doctrine is Eric's (D-17). The orientation teaching is The Prevention Desk's own.*";
