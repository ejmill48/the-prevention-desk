/**
 * INTRO 8 (ORIENTATION) — FEMA EMI: The Federal Ground: the
 * orientation's authored content, as data. Every string in
 * this module is Eric-passed text, lifted VERBATIM from the
 * draft of record (files/Intro 8 (Orientation) - FEMA EMI -
 * The Federal Ground - AUTHORED DRAFT (For Eric's SME
 * Pass) - 2026-11-05.md; PLI fact-check discharged whole,
 * no corrections; Eric's SME pass Nov 5, 2026 — no edits
 * returned). Nothing here is re-drafted: a passage that
 * cannot build as written is named in the build record,
 * never smoothed in this file.
 *
 * Form: an ORIENTATION, not a class (the scoping's own
 * terms — orientations are never padded into classes). The
 * loop's substance rides in orientation form: the frame
 * (§§1–2) · the sequence (§3) · the ruled content (§4) ·
 * the wider shelf (§5) · a self-check as the Prove limb
 * (§6) · the next step (§7). No baseline battery, no
 * games/flashcard apparatus, no audio script — the draft
 * authors none, and the face follows the text. Inline
 * markers are the estate's companion subset (**bold** ·
 * *italic*), rendered by lib/companion-render at the face.
 *
 * Facts govern from the Source-Pin Pack — Intro 8 (Nov 5,
 * 2026): EMI as one of three schools inside FEMA's NDEMU ·
 * the ISP's terms (free · public · US deliverable address,
 * APO/FPO included · IACET CEUs per course) · the
 * brochure's three-step start (SID at cdp.dhs.gov/femasid
 * · enroll · training.fema.gov/is) · FEMA's published 75%
 * pass mark for IS final exams · the Desk's four in FEMA's
 * chain order (IS-100.C · IS-700.B · IS-200.C · IS-800.D)
 * from the ICS Prep Scoping of record (Nov 3, 2026) · the
 * PDS seven + certificate as the shelf's horizon. The ICS
 * settlement stands over the whole piece (Eric, Nov 3,
 * 2026): the courses, the exams, and the certificates are
 * FEMA's, taken at FEMA, under the member's own SID; the
 * Desk prepares and orients, and issues no ICS
 * certificate, ever.
 */

export const INTRO8_UNIT_SLUG = "intro-8";

export const INTRO8_TITLE = "I-8 (Orientation) — FEMA EMI: The Federal Ground";

/** The D-2 posture line, printed on the face (PLI's
 *  fact-check §4: it stands on the face). */
export const INTRO8_NOT_FEMA_LINE =
  "**This is a Prevention Desk orientation. It is not a FEMA product, and no endorsement is implied** — FEMA's public pages are cited as provenance, the way a syllabus cites its sources.";

export const INTRO8_HONEST_CENTER =
  "**This orientation's honest center, printed on its face:** for incident command, the certificate lives at FEMA — it always has. This Desk **prepares** you for FEMA's courses and **orients** you to FEMA's ground; the courses, the exams, and the certificates are FEMA's, taken at FEMA, under your own FEMA Student ID. Nothing in this orientation changes that — its whole job is to make the federal ground easy to walk: what EMI is, how you start, what the four courses in the Desk's NIMS line actually are, and what stands beyond them. **A session runs about 15 minutes.**";

export const INTRO8_OUTCOMES_HEADING = "**What you will be able to say when it's done:**";

/** The outcomes paragraph, carried as its four printed
 *  clauses (the draft prints them as one run-in list). */
export const INTRO8_OUTCOMES: string[] = [
  "EMI is FEMA's training school — now one of three schools inside FEMA's National Disaster & Emergency Management University — and its Independent Study Program is free, online, and open to you",
  "you start with a **FEMA SID**, and everything you earn there is recorded under it",
  "the Desk's four (IS-100.C · IS-700.B · IS-200.C · IS-800.D) are FEMA courses with FEMA exams, in FEMA's own order",
  "the Desk's free preparation lives behind the **NIMS TRAINING** door, and the certificate at the end of each course is issued by FEMA, never by this Desk",
];

export interface Intro8Section {
  n: number;
  name: string;
}

export const INTRO8_SECTIONS: Intro8Section[] = [
  { n: 1, name: "Whose ground it is" },
  { n: 2, name: "The two doors" },
  { n: 3, name: "How you actually start (fifteen minutes, once)" },
  { n: 4, name: "The Desk's four, on EMI's ground" },
  { n: 5, name: "Beyond the four" },
  { n: 6, name: "The orientation self-check" },
  { n: 7, name: "Your next step" },
];

/* §1 — Whose ground it is ------------------------------------------- */

export const SECTION1_BODY: string[] = [
  "The **Emergency Management Institute (EMI)** is the United States' national schoolhouse for emergency management. In FEMA's own words, EMI \"serves as the national focal point for the development and delivery of emergency management training\" — for federal, state, and local government, volunteer organizations, and the private sector alike. Its campus is the **National Emergency Training Center in Emmitsburg, Maryland**, and its structure recently grew a level: EMI is now one of three schools inside FEMA's **National Disaster & Emergency Management University (NDEMU)**, beside the School of Disaster Leadership and the School of National Resilience. When older material says \"EMI\" and newer material says \"NDEMU,\" they are naming the same house at two levels — the institute, and the university it now sits in.",
  "Why a fire-service desk points you here at all: the Incident Command System and the National Incident Management System are **federal frameworks**, maintained by FEMA — which is why this Desk's standing rule is that ICS certification runs through FEMA, full stop. The Desk can teach you the material, drill you on it, and walk you to the door. The credential on the other side of the door is FEMA's to give.",
];

/* §2 — The two doors ------------------------------------------------- */

export interface Intro8Door {
  id: "isp" | "instructor-led";
  label: string;
  body: string[];
}

export const INTRO8_DOORS: Intro8Door[] = [
  {
    id: "isp",
    label: "Door one — the Independent Study Program (ISP)",
    body: [
      "**Door one — the Independent Study Program (ISP).** This is the door almost every member uses. The ISP is FEMA's online, self-paced distance-learning program: courses are interactive, taken from any connection, and **free** — no tuition, no course fee — open to residents with a valid U.S. deliverable postal address (APO and FPO addresses included) and to the general public, not only to responders. Each course carries continuing-education units (CEUs) awarded under IACET standards, printed on the course's own page. You work the lessons at your pace, take the course's final exam online, and on passing you hold a **FEMA certificate of completion**, downloadable, with the completion on your EMI record. FEMA's published pass mark for IS final exams is **75%**.",
    ],
  },
  {
    id: "instructor-led",
    label: "Door two — instructor-led training",
    body: [
      "**Door two — instructor-led training.** EMI also runs resident courses at Emmitsburg and field-delivered courses brought to agencies (its catalog's resident and local-delivery series). These are application-based, aimed at practitioners in role, and scheduled like a school, not a website. This orientation names the door so you know it exists; the Desk's line runs through door one, and door two's admissions are FEMA's own process, read on FEMA's pages when your department sends you.",
    ],
  },
];

/* §3 — How you actually start (fifteen minutes, once) ---------------- */

export const SECTION3_LEAD =
  "FEMA's brochure prints the sequence in three steps, and it is genuinely this short:";

/** The brochure's own three steps, in its order. The two
 *  URLs print as the draft prints them; the face renders
 *  them as links to FEMA (the ICS link-out form). */
export const INTRO8_START_STEPS: string[] = [
  "**Get your FEMA Student ID (SID)** — at cdp.dhs.gov/femasid. The SID is a permanent personal number that stands in for your Social Security number on all FEMA training records. One number, for your whole career: every course, exam, and certificate you earn at FEMA hangs on it. Get it before you need it, and keep it where you keep your other credential numbers.",
  "**Enroll in the course** — through the Independent Study site.",
  "**Work at training.fema.gov/is** — the course, its lessons, and its final exam all live there.",
];

export const SECTION3_CLOSE =
  "That is the whole machinery. No account at this Desk gates it, no purchase unlocks it, and nobody's permission is required to begin door one. If a department requires these courses of you — and most do, at some level — your SID transcript is the record your training officer will ask for.";

/* §4 — The Desk's four, on EMI's ground ------------------------------ */

export const SECTION4_LEAD =
  "Behind this Desk's **NIMS TRAINING** door stand the four FEMA courses that form the standard incident-command baseline, in FEMA's own chain order, with the Desk's **free preparation** beside each — preparation only; the course and its exam are taken at FEMA.";

export interface Intro8Course {
  code: string;
  name: string;
  body: string;
}

/** THE CHAIN — FEMA's own order, ruled Nov 3, 2026:
 *  IS-100.C → IS-700.B → IS-200.C → IS-800.D. The order
 *  is content; the array carries it exactly. */
export const INTRO8_COURSES: Intro8Course[] = [
  {
    code: "IS-100.C",
    name: "Introduction to the Incident Command System",
    body: "The foundation: what ICS is, how it's organized, how you'll work inside it. FEMA's Student Manual (March 2025) runs **5 lessons**. Start here, whatever your role.",
  },
  {
    code: "IS-700.B",
    name: "An Introduction to the National Incident Management System",
    body: "The framework ICS sits inside: how the whole country's response machinery fits together. **3.5 hours · 0.4 CEUs · no prerequisites · 8 lessons.**",
  },
  {
    code: "IS-200.C",
    name: "Basic Incident Command System for Initial Response",
    body: "ICS at the working level of a single incident and an initial response organization — **8 lessons** — the course for members who will hold a role in the structure, not just work under it.",
  },
  {
    code: "IS-800.D",
    name: "National Response Framework, An Introduction",
    body: "The outermost frame: how local, state, and federal response assemble at scale. **3 hours · 0.3 CEUs · four lessons**; FEMA recommends IS-700 first — which is why it closes the chain.",
  },
];

export const SECTION4_NOTES =
  "Two honest notes. First, **FEMA does not publish its IS exams' question counts** — anyone who tells you exactly what's on the exam is guessing or worse; preparation here means learning the material, which is the only kind that survives any form of the test. Second, the order is a recommendation with a logic — each course assumes the frame of the one before — not a lock: the ISP lets you take them in the order your department requires.";

/* §5 — Beyond the four ----------------------------------------------- */

export const SECTION5_BODY: string[] = [
  "The ISP shelf runs far past the baseline — hundreds of courses across emergency management, from hazardous materials awareness to public information to continuity — all on the same free, SID-keyed machinery. One named horizon worth knowing: FEMA's **Professional Development Series (PDS)** — seven IS courses (exercises · emergency-management fundamentals · planning · leadership and influence · decision-making · effective communication · developing and managing volunteers) that together earn FEMA's **PDS certificate**, a recognized foundation credential for the emergency-management profession. The Desk doesn't prep the PDS under any current ruling; the orientation names it because a member who finishes the four should be able to see the shelf whole — and seeing it whole is what an orientation is for.",
  "And the certificates' meaning, stated plainly once: an IS certificate of completion is **FEMA's attestation that you completed FEMA's course and passed FEMA's exam** — the record departments and agencies ask for when they chart NIMS training compliance. It is not a license, and this Desk adds nothing to it and takes nothing from it.",
];

/* §6 — The orientation self-check (the Prove limb) -------------------- */

/** The draft's own device-first fence, printed in §6's
 *  heading: the answers are the member's own notebook
 *  entries — theirs, on their device, kept nowhere else. */
export const SECTION6_FENCE =
  "*(answer in your own notebook — yours, on your device, kept nowhere else)*";

/** The self-check's four questions, verbatim. They double
 *  as the orientation's Notebook note prompts (the draft
 *  authors no separate prompt set; its instruction is to
 *  answer these, in the notebook). */
export const INTRO8_SELF_CHECK_QUESTIONS: string[] = [
  "In one sentence: why do ICS certificates live at FEMA rather than at this Desk?",
  "Your SID: do you hold one? If not, the three-step sequence from §3, from memory — and the sitting in which you'll complete step one.",
  "A new member asks whether to start with IS-200 because \"it sounds more advanced.\" Your answer, with the chain's logic.",
  "Where does the Desk's preparation for these courses live, and what exactly does it prepare you for — the course, or the exam, and whose is each?",
];

export interface Intro8NotePrompt {
  key: string;
  label: string;
  kind: "text" | "draw";
}

export const INTRO8_NOTE_PROMPTS: Intro8NotePrompt[] = [
  { key: "self-check-1", kind: "text", label: INTRO8_SELF_CHECK_QUESTIONS[0] },
  { key: "self-check-2", kind: "text", label: INTRO8_SELF_CHECK_QUESTIONS[1] },
  { key: "self-check-3", kind: "text", label: INTRO8_SELF_CHECK_QUESTIONS[2] },
  { key: "self-check-4", kind: "text", label: INTRO8_SELF_CHECK_QUESTIONS[3] },
];

/* §7 — Your next step -------------------------------------------------- */

export const INTRO8_NEXT_STEPS: string[] = [
  "**If you hold no SID:** step one of §3 is your next fifteen minutes, before any course.",
  "**If you're starting the four:** IS-100.C, at FEMA — with this Desk's free preparation behind the **NIMS TRAINING** door in the Training Division, in the chain's order.",
  "**If you've finished the four:** the shelf is yours to browse at FEMA's site — and the set's last companion piece, **I-9**, bridges to AWR-160, the one outside course this library deliberately routes around rather than teaches.",
];

/* Provenance — the piece's closing note, printed on the face. -------- */

export const INTRO8_PROVENANCE =
  "*Provenance: EMI's identity, structure, the ISP's terms, the three-step start, and the CEU discipline are FEMA's, from the NDEMU Independent Study Program brochure (current edition) and FEMA's program pages, read Nov 5, 2026 · the four courses' facts ride the Division's ICS Prep Scoping of record (FEMA manuals censused first-hand, Nov 3, 2026) · the PDS is FEMA's, from its program page · the Desk's posture (preparation at the Desk, certification at FEMA) is Eric's ruling of record. The orientation teaching is The Prevention Desk's own.*";
