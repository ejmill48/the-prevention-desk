/**
 * DRIVER/OPERATOR INTRO (STEP 0) — The Machine, the Road,
 * the Water: Reading the Driver/Operator Path: the unit's
 * authored content, as data. Every string in this module
 * is Eric-passed text, lifted VERBATIM from the draft of
 * record (files/Driver-Operator Intro (Step 0) - The
 * Machine, the Road, the Water - Reading the
 * Driver-Operator Path - AUTHORED DRAFT (For Eric's SME
 * Pass) - 2026-11-06.md; PLI fact-check discharged clean,
 * 0 defects; Eric's SME pass Nov 6, 2026 at the seat —
 * the pass stands whole). Nothing here is re-drafted: a
 * passage that cannot build as written is named in the
 * build record, never smoothed in this file.
 *
 * Form: a FULL intro in prose form (the draft's own
 * authoring record: the loop's limbs in intro form — the
 * order §1 · the frame §2 · the map §3 · added info and
 * deep-dive §4 · practice interlock §5 · the Prove limb
 * as a Notebook self-check §6 · the next step §7). The
 * face follows the text: no baseline battery, no
 * lessons-with-checks apparatus, no scenario, no games,
 * no flashcard deck, no audio script — the draft authors
 * none, and its §5 flashcard passage describes the
 * LIBRARY's practice stock, not a deck for this unit.
 * The §6 self-check IS the take-notes element (the I-8
 * precedent): its five questions double as Notebook
 * prompts, and §5's teach-back stands as the sixth.
 * Inline markers are the estate's companion subset
 * (**bold** · *italic*), rendered by lib/companion-render
 * at the face.
 *
 * Facts govern from the draft's premise of record: the
 * Driver/Operator bank stands at 120 items, at pin
 * 6d58af04 · the domain census 30 · 26 · 24 · 22 · 18 ·
 * the standard's frame is NFPA 1010 (2024) Ch. 11 (×34)
 * and Ch. 12 (×86) AT CHAPTER GRAIN ONLY — the two
 * not-in-estate pinpoint layers (the NFPA 1010 (2024)
 * per-JPR sub-section map · the NFPA 1002 (2017) JPR
 * requisite-knowledge text) are named as owed on the
 * face, exactly as the draft prints them · the study map
 * is IFSTA PADO 4e · the roadway-safety neighbor is NFPA
 * 1091 (2019), TIMP, on C-14's variance closure.
 *
 * CONFORM (PLI Claims Annex grade, Nov 11, 2026 — A3 + B7):
 * two premises of the draft's day have since been ruled
 * past. The Driver/Operator pair was RULED into existence
 * Nov 9, 2026 (Study Guide $59 · Exam System $99; catalog
 * rows stand, /pricing prints them), and the bank grew
 * to 120 items (pin 6d58af04…). §5's candor and the §5
 * practice bullet's bank count are conformed to those
 * facts at their loci below; the draft's remaining text
 * stands verbatim as passed. §§3–4 conform as well, on PLI's settlement (3dd2237c
 * §4) and Division's draft of record (4f63c060): §3's
 * lead-in, the five domain counts, the chapter line,
 * the fence's certifying passage, and §4's method
 * share now speak at the 120-bank grain, on the census
 * measured from the bank's own bytes (domains 30 · 26 ·
 * 24 · 22 · 18 · Ch. 11 ×34 · Ch. 12 ×86 · worked math
 * 26 of 120), and the fence prints the nine-flagged-
 * items passage as the founding fifty's marked history
 * only. The open locus this note carried is CLOSED by
 * that conform; PLI re-verifies on the landed bytes.
 */

export const DO_INTRO_UNIT_SLUG = "driver-operator-intro";
export const DO_INTRO_CERT = "driver-operator" as const;

export const DO_INTRO_TITLE =
  "Driver/Operator Intro (Step 0) — The Machine, the Road, the Water: Reading the Driver/Operator Path";

export const DO_INTRO_HONEST_CENTER =
  "**The honest center of this intro, printed where you meet it:** the driver/operator's seat is the one seat on the rig where two crafts meet in one pair of hands — **the driving craft** (a heavy vehicle, moved lawfully and positioned deliberately) and **the pump craft** (water, moved at pressure, in quantities the fire actually needs). Every other seat works the fire. This seat works the machine, the road, and the water that make the fire workable — and its failures are unforgiving in a specific way: a mistake at the panel or the wheel is visited on *other people's* operations, downstream, at the nozzle, in the street. So this track's discipline is not speed and it is not flair. It is **sequence**: know the machine before you move it, position it before you pump from it, prove the water before you promise it. **A first session runs about 35 minutes.**";

export const DO_INTRO_OUTCOMES_HEADING = "**What you will be able to say when it's done:**";

/** The outcomes paragraph, carried as its five printed
 *  clauses (the draft prints them as one run-in list). */
export const DO_INTRO_OUTCOMES: string[] = [
  "a driver/operator's work runs in a fixed order — the machine, the road, the water, the pump, and proof throughout — and the order itself is the discipline",
  "the track rests on two crafts, and you know which craft each part of the work belongs to",
  "the bank's five domains and their counts, and the standard's two chapters beneath them, at the grain the Desk can honestly claim",
  "hydraulics on this track is worked math — no formula without a worked line — and you have worked one",
  "what this track does *not* yet contain, stated as plainly as what it does",
];

export interface DoIntroSection {
  n: number;
  name: string;
}

export const DO_INTRO_SECTIONS: DoIntroSection[] = [
  { n: 1, name: "The operator's order of thought" },
  { n: 2, name: "Two crafts, one seat" },
  { n: 3, name: "The map: five domains, two chapters — at the grain the Desk can honestly claim" },
  { n: 4, name: "The math is worked, honestly" },
  { n: 5, name: "How practice works here — and what this track does not yet contain" },
  { n: 6, name: "The knowledge check" },
  { n: 7, name: "Your next step" },
];

/* §1 — The operator's order of thought ------------------------------- */

export const DO_SECTION1_LEAD =
  "Strip away the chrome and the panel lights, and a driver/operator's competence is a *sequence* — the same sequence, worked the same way, on the working fire and the quiet alarm:";

/** The sequence itself — the draft's six numbered steps,
 *  each carried whole (its bold head and its text, as
 *  printed). The order is content; the array carries it
 *  exactly. */
export const DO_INTRO_ORDER_STEPS: string[] = [
  "**The machine first.** Apparatus checks, maintenance, and the knowledge of your own rig — its systems, its limits, its defects found in the bay and not on the street. The operator who discovers the machine at the incident has already spent the crew's margin.",
  "**The road second.** Driving as a legal and physical discipline: a vehicle of this weight obeys physics without appeal, and the law holds its driver to the standard of the profession. The run is part of the incident, not the trip to it — most apparatus tragedies happen in this step, in motion, before any water moves.",
  "**Position before pressure.** Where the apparatus stops decides what it can do: the attack it can feed, the aerial it can raise, the street it blocks or keeps open, the collapse zone it respects. A pump in the wrong place is a pump that watches. Positioning is a decision made once, at arrival, with the whole incident in view — which is why it is taught as thinking, not parking.",
  "**The water, understood.** Where water comes from, what a pump actually does to it, and the arithmetic that connects the hydrant or the tank to the nozzle: pressure is spent — on friction, on elevation, on appliances — and the operator's job is to account for every pound of the spending before the line is charged.",
  "**The pump, operated.** Intakes, discharges, pressures set and held, relays and drafts worked as systems — the panel as an instrument panel, read continuously, not a set of handles pulled once.",
  "**Proof, throughout.** Testing — of the apparatus, the pump, the systems — and communication: the radio discipline and the record-keeping that make one rig's work legible to the incident around it. An untested pump is a rumor; an unannounced position is a hazard.",
];

export const DO_SECTION1_CLOSE =
  "Notice what the order *is*: **knowledge of the machine precedes motion, motion precedes commitment, and understanding precedes pressure.** Most beginner error in this seat is sequence error: charging a line before the water supply is proven, positioning for the visible fire instead of the incident it will become, discovering the rig's defect at the panel instead of the bay. The whole of your driver/operator education, this track included, is the long project of making the order automatic. When a study question confuses you, the first diagnostic is the same one the EMTs use: *which step of the sequence is this question standing in, and what does that step demand?*";

/* §2 — Two crafts, one seat -------------------------------------------- */

/** The frame's four paragraphs, in the draft's order:
 *  the driving craft · the pump craft · the one seat ·
 *  the roadway neighbor. */
export const DO_INTRO_CRAFTS: string[] = [
  "The track is built on the seat's two crafts, and keeping them distinct is the beginning of competence in both.",
  "**The driving craft** is the older and the more legally exposed. It owns the apparatus as a vehicle: inspection and maintenance, the defensive driving of a heavy emergency vehicle, the laws and policies that govern the run, the positioning decision at arrival, and the safety of everyone the rig passes or carries. Its failures are kinetic and immediate. Its excellence looks boring from outside — smooth, early, unhurried — and that boredom is the achievement.",
  "**The pump craft** is the more mathematical. It owns the apparatus as a water machine: the theory of what a pump is and does, the hydraulics that price every hose lay in pressure, the operation of the panel under changing demand, the drafting and relay work that extends a water supply beyond the hydrant's reach, and the testing that proves the machine will do tomorrow what its gauges claim today. Its failures are hydraulic and downstream — felt at a nozzle two hundred feet away, by someone else, at the worst moment. Its excellence is accounting: every pressure known, every loss priced, nothing promised that the water cannot keep.",
  "One seat holds both because the incident does: the same person who threads the rig through traffic at dawn is the person standing at the panel an hour later, holding the attack line's pressure steady while the building decides what it will do. The crafts examine separately — the bank's shelves keep them distinguishable, as §3 shows — but they certify together, in one operator, and this intro teaches them the way the seat holds them: two crafts, one order of thought, no seam at the moment of arrival where the first hands the second its position and its water.",
];

export const DO_SECTION2_NEIGHBOR =
  "A neighbor stands named here because the seat cannot be taught without him: the roadway itself is a work zone, and **roadway safety — the C-14 ground, NFPA 1091's Traffic Incident Management Personnel frame — is this line's safety conscience.** The operator positions the apparatus as a shield as much as a pump; the discipline of working the street — warning, placement, visibility, the protection of everyone outside the rig — rides beside both crafts wherever this track teaches the road.";

/* §3 — The map: five domains, two chapters ----------------------------- */

export const DO_SECTION3_LEAD =
  "The track's practice stock is the **Driver/Operator bank: 120 questions**, passed whole and loaded, and its shape is the track's map. Read the counts as the track's honest weights — where the work is, in the proportions the bank was composed to:";

/** The five domains — the draft's five bullets, each
 *  carried whole (name · count · the gloss, as printed). */
export const DO_INTRO_DOMAINS: string[] = [
  "**Pump Operations — 30.** The panel worked as a system: intakes, discharges, pressure control, the operations that keep water moving to the fire.",
  "**Hydraulics — Worked Math — 26.** The track's signature shelf (see §4): friction loss, elevation, nozzle pressure — every key a calculation, worked, not recalled.",
  "**Apparatus Checks, Maintenance, Safety & Driving — 24.** The driving craft's floor: the machine known in the bay, and the run made lawfully.",
  "**Water & Pump Theory — 22.** What water is, what a pump does to it, the principles the panel's handles merely express.",
  "**Positioning, Testing & Communications — 18.** The arrival decision, the proof of the machine, and the radio-and-record discipline around both.",
];

export const DO_SECTION3_CHAPTERS =
  "Beneath the domains sits the standard's frame. The bank is keyed to **NFPA 1010 (2024)**: its **Chapter 11 (Driver/Operator General)** carries 34 of the 120 — the general operator's ground, inside which the pumper certification itself examines — and its **Chapter 12 (Driver/Operator Pumper)** carries 86. Each item also rides a study-map chapter of the track's text, IFSTA's *Pumping and Aerial Apparatus Driver/Operator Handbook* (PADO), 4th edition.";

export const DO_SECTION3_FENCE =
  "**Now the fence, printed at the strength the record requires.** The bank's citations stand at **chapter level** — NFPA 1010 Ch. 11 and Ch. 12, whole — and this intro claims exactly that grain and no finer. Two pinpoint layers are **not in the estate**, and the track names them as owed rather than dressing the gap: the **NFPA 1010 (2024) per-JPR sub-section map** for Chapters 11–12, and the **NFPA 1002 (2017) JPR requisite-knowledge text** — the older standard whose JPR numbers the state's pumper skills sheets cite, and whose requisite enumerations no file on this Desk holds. Both are owed at the library sitting, where one read of the standards discharges them together; until that read lands, no item on this track claims to be tested against requisite enumerations, and none does. What the chapter grain *does* certify is real, and the founding fifty's record stands as this track's marked history: every one of the original 50 was written against the two chapters' ground, passed Eric's accuracy gate item by item — the nine items that gate flagged were passed **individually**, never inside a batch, and their settled forms stand settled — and loaded only after the whole 50 stood approved. The bank has since grown to 120, every item of the grown bank keyed to the same two chapters — Chapter 11 carrying 34, Chapter 12 carrying 86 — and the census above is the grown bank's own, read from its bytes. Chapter-level honesty is not a lesser claim dressed up; it is the claim, at the strength the evidence carries, which is the only kind this library prints.";

/* §4 — The math is worked, honestly ------------------------------------ */

export const DO_SECTION4_LEAD =
  "Every track in this library has a signature discipline. This one's is arithmetic.";

export const DO_SECTION4_TEACHING =
  "Hydraulics frightens candidates out of proportion to its difficulty, because it is usually taught as a formula sheet — a wall of coefficients to memorize, attached to nothing. This track teaches it the way the Wave 1 bank was built: **every hydraulics key in the bank was re-solved cold against its formula before it was allowed to stand**, and the intro carries that posture as its law: *no formula without a worked line.* A formula you have not pushed numbers through is not knowledge; it is a rumor about knowledge, and it will desert you at the panel.";

export const DO_SECTION4_EQUATION_LEAD =
  "The worked line's shape is the pump craft's central equation, and it is bookkeeping, not magic:";

export const DO_SECTION4_EQUATION =
  "**Pump discharge pressure = nozzle pressure + friction loss + elevation loss + appliance loss.**";

export const DO_SECTION4_BUDGET =
  "The panel does not create pressure from nothing and the nozzle does not receive it for free; every foot of hose, every story of height, every device in the line takes its price, and the operator's discharge pressure is the sum that leaves the nozzle its working share. Work one line, with the losses given — the *given* is the method; on a real lay you measure or compute each term by its own rule, and §3's shelf is where those rules are drilled:";

/** The worked line — the draft's blockquote, carried
 *  whole (its givens, its sum, and its closing sentence). */
export const DO_SECTION4_WORKED =
  "*The nozzle needs 50. The lay's friction takes 30. The line climbs two floors, and elevation takes 10. No appliances in the line.* **The panel reads: 50 + 30 + 10 + 0 = 90.** Change one term — a longer lay, a higher floor — and the sum changes by exactly that term, no more and no less. That is the whole mystery: pressure is a budget, the operator is its accountant, and the arithmetic is addition performed under pressure of a different kind.";

export const DO_SECTION4_METHOD =
  "Study method for the math shelf, and it is a method, stated as one: **work every problem twice — once forward, for the answer, and once backward, checking that the answer's parts sum to its whole.** The bank's explanations work their lines in the open for exactly this reason: a key you can re-derive is a key you own, and an answer you merely recognize belongs to the question bank, not to you. Candidates who fear the math shelf should hear the track's arithmetic plainly: twenty-six of one hundred twenty questions are worked math, the formulas are few, and every one of them is this section's budget wearing different clothes.";

export const DO_SECTION4_THEORY =
  "The theory shelf beneath the math deserves its sentence: a pump does not *make* pressure the way a faucet makes flow — it takes water as it finds it, from a hydrant's residual or a draft's lift, and adds energy to it; the operator who understands that sentence understands why intake pressure is guarded, why drafting is a craft, and why the panel's gauges are read as a system. Theory first, arithmetic second, handles third — §1's order, inside the pump craft itself.";

/* §5 — How practice works here ------------------------------------------ */

export const DO_SECTION5_LEAD =
  "The proving instrument is the bank itself, worked the way this library works every bank:";

/** The practice interlock — the draft's four bullets,
 *  each carried whole. */
export const DO_INTRO_PRACTICE: string[] = [
  "**The bank — 120 questions** on §3's five shelves, every one with its reasoning written out. Work the shelves in §1's order: the machine's shelf before the math, the math before the panel's — the sequence is the syllabus.",
  "**Flashcards, in the library's four types** — Recall (produce it), Recognition (spot it), Comparison (separate the pair that gets confused), Application (use it in a situation). This track lives disproportionately in Application: the panel is a place, not a definition, and its questions should be too.",
  "**Your Notebook** — the notes you take in this program live on **your device, and nowhere else**; the Desk holds no copy. The teach-back habit runs through it: *explain it in your own words* — the operator's order, start to finish, as if teaching a new driver. In this program the teach-back check grades your explanation on its concepts, right here on your device — never on style; if you cannot explain the order plainly, the order is not yet yours.",
  "**The miss journal** — when practice questions beat you, the ones that matter get written down with their cause, inside your own wall, visible to no one else. On this track, read your misses by shelf: a cluster in the math is a method problem, a cluster in positioning is a *seeing* problem, and they cure differently.",
];

export const DO_SECTION5_CANDOR =
  "**And the candor this library prints wherever a track's edge runs:** this track today is its bank and this intro — a passed, loaded floor and the door that fronts it. **The Driver/Operator products exist** — a Study Guide at $59 and an Exam System at $99, priced of record, standing in the catalog and on /pricing in their launch state: the sequence's steps ⑤ and ⑥ landed, and the desk names the pair on its face. What this intro promises is only what stands. What is here is here whole — 120 passed questions and the order of thought that organizes them. What is not here is named, not implied. That is the deal this Desk makes on every track, and the youngest track keeps it in the same words as the oldest.";

/* §6 — The knowledge check (the Prove limb) ------------------------------ */

/** The draft's own device-first fence, printed in §6's
 *  heading: the answers are the member's own Notebook
 *  entries — theirs, on their device, kept nowhere
 *  else. */
export const DO_SECTION6_FENCE =
  "*(answer in your Notebook — yours, on your device, kept nowhere else)*";

/** The knowledge check's five questions, verbatim. They
 *  double as the unit's Notebook note prompts (the
 *  draft authors no separate prompt set; its
 *  instruction is to answer these, in the Notebook) —
 *  the self-check IS the take-notes element, on the
 *  I-8 precedent. No whys are authored and none are
 *  built: the check is the member's own, self-graded
 *  by the rereads its questions name. */
export const DO_INTRO_SELF_CHECK_QUESTIONS: string[] = [
  "Recite the operator's order of thought from §1, and say *why* the order is the order — what goes wrong, in one sentence, when pressure comes before position.",
  "The two crafts: name one failure that belongs wholly to the driving craft and one that belongs wholly to the pump craft, and say where each failure is *felt*.",
  "Work the line: the nozzle needs 50, friction takes 45, elevation takes 5, an appliance takes 10. What does the panel read — and then check your answer backward, the way §4 teaches.",
  "Which chapter of NFPA 1010 carries the larger share of this track's bank, and what grain — chapter or sub-section — do the bank's citations honestly claim? Say what is owed before a finer claim could print.",
  "In your own words: why is a pump operator an accountant? Name the four terms of the budget, and the one place each is paid.",
];

export interface DoIntroNotePrompt {
  key: string;
  label: string;
  kind: "text" | "draw";
}

export const DO_INTRO_NOTE_PROMPTS: DoIntroNotePrompt[] = [
  { key: "self-check-1", kind: "text", label: DO_INTRO_SELF_CHECK_QUESTIONS[0] },
  { key: "self-check-2", kind: "text", label: DO_INTRO_SELF_CHECK_QUESTIONS[1] },
  { key: "self-check-3", kind: "text", label: DO_INTRO_SELF_CHECK_QUESTIONS[2] },
  { key: "self-check-4", kind: "text", label: DO_INTRO_SELF_CHECK_QUESTIONS[3] },
  { key: "self-check-5", kind: "text", label: DO_INTRO_SELF_CHECK_QUESTIONS[4] },
  {
    key: "teach-back-operators-order",
    kind: "text",
    /** §5's teach-back passage, carried verbatim from
     *  "explain it in your own words" to the bullet's
     *  end (its lead clause — "The teach-back habit
     *  runs through it:" — is the bullet's frame, and
     *  prints on the face inside §5 itself). */
    label:
      "*explain it in your own words* — the operator's order, start to finish, as if teaching a new driver. In this program the teach-back check grades your explanation on its concepts, right here on your device — never on style; if you cannot explain the order plainly, the order is not yet yours.",
  },
];

/* §7 — Your next step ------------------------------------------------------ */

export const DO_INTRO_NEXT_STEPS: string[] = [
  "**If you are new to the seat entirely:** reread §1 until the order is a reflex, then begin with the Apparatus Checks shelf — the sequence's first step is the gentlest door into the work, and it is the bay, where mistakes are free.",
  "**If you drive but have not pumped:** go at the center — Water & Pump Theory into Hydraulics, worked twice per §4's method, forward and backward, until the budget balances without effort.",
  "**If you operate already:** work the bank whole and let the miss journal tell you which craft your errors live in; then read C-14's roadway-safety ground with an operator's eyes — the street you position in is the incident's first protective act.",
];

export const DO_SECTION7_CLOSE =
  "The thread continues into the bank's five shelves, standing open as the practice this intro points to — and the track grows the way every track here grows: each next piece announced when it is built and passed, in the open, at the grain it can honestly claim.";

/* Provenance — the piece's closing note, printed on the face. -------------- */

export const DO_INTRO_PROVENANCE =
  "*Provenance: the bank's shape, domain counts, chapter split, and pass state are the Desk's own files, read first-hand Nov 6, 2026 (bank pin `23d53821` · the Wave 1 authoring record, Oct 28, 2026 · the Gate Reconciliation return, Nov 5, 2026) · the standard's frame is NFPA 1010 (2024) Chs. 11–12 at chapter grain, and the study map is IFSTA PADO 4e, as the bank's citations carry them · the roadway-safety neighbor is NFPA 1091 (2019), TIMP, on C-14's variance closure of record · the two not-in-estate pinpoint layers are named from the Pin Family return (Nov 6, 2026) · the teaching — the order of thought, the two crafts, the worked-math posture — is The Prevention Desk's own.*";
