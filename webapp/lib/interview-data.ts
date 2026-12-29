/**
 * Training Lab — "The Assessment Interview" (the `interview` kind).
 * EMT Patient-Assessment Interactive: OPQRST & SAMPLE, a taught,
 * playable history layer for the EMT Lab. Design + content of record:
 * files/EMT Patient Assessment Interactive (OPQRST-SAMPLE) - DESIGN
 * AND CONTENT - AUTHORED DRAFT (For PLI Check) - 2026-11-06.md —
 * PLI-discharged whole (0 defects) and SME-PASSED AS DESIGNED, §10 AS
 * AUTHORED, by Eric (Nov 6, 2026; Master List Entry 4920): the name
 * stands · vitals at descriptor strength for v1 · member takes
 * Patient 1, PLUS takes Patients 2–3 and the full element ledger ·
 * the three patients pass as one stock.
 *
 * PLUMBING NOTE (variance from the design's §2, recorded in the
 * build record): the design names a new slice type inside
 * lib/lab-data.ts; that file is GENERATED (gen_lab.py) and bars
 * hand-edits in its own header, so this kind rides beside the slices
 * in a hand-written module on the estate's current pattern for new
 * Lab kinds (lib/mayday-batch1.ts · lib/tic-data.ts · lib/door-data.ts
 * · lib/smoke-data.ts). The design's §8 content shape is carried
 * whole; pathway key `emt` throughout (LAB-13 segregation).
 *
 * ★ THE AHA FENCE BINDS THIS FILE WHOLE (design §9): no vitals
 * number or threshold prints anywhere — vitals results are
 * descriptors and trends only · no range, normal or otherwise, is
 * ever printed or implied · no BLS figure by any door · reassessment is
 * comparison-on-change, never a timed interval · the sole numeric
 * scale is Severity's 0–10 frame, the bank's own (emt-063),
 * recorded expressly as the patient's self-report. Constructed
 * patient ages and framework counts are identifiers, not clinical
 * figures.
 */
import type { LabProvenance } from "./lab-data";

export type GatherState =
  | "gathered"
  | "gathered-led"
  | "gathered-late"
  | "partial"
  | "provisional"
  | "unconfirmed"
  | "not-obtainable"
  | "missed";

export interface InterviewOption {
  text: string;
  form: "open" | "leading" | "compound" | "offpath";
  response: string;
  /** The state this option's answer lands in the ledger. An option
   *  with no gatherState is a sequence/teaching move (the insurance
   *  question, a forced adult-form ask) — it gathers nothing. */
  gatherState?: Exclude<GatherState, "gathered-late" | "missed">;
  /** Available only after the evolution beat has landed. */
  afterBeat?: boolean;
  /** The historian/source the answer comes from (ledger source tag). */
  source?: string;
}

export interface InterviewElement {
  framework: "opqrst" | "sample" | "vitals";
  key: string;
  label: string;
  teachingCardRef: string;
  /** The one deciding yield for this element in this patient (§5). */
  decides: string;
  options: InterviewOption[];
}

export interface InterviewGate {
  decision: string;
  requires: string[];
  refuseText: string;
}

export interface InterviewClose {
  id: string;
  prompt: string;
  /** Ledger keys that must stand gathered before this close's
   *  decision can complete (checked by the engine; the gate's
   *  refuseText names what is missing). */
  requires?: string[];
  /** Ledger keys that must have been RE-asked after the evolution
   *  beat (the transport-priority close of record: T gathered and
   *  S re-asked after the beat). */
  requiresReask?: string[];
  refuseText?: string;
  options: { text: string; carries: string }[];
}

export interface InterviewPatient {
  id: string;
  title: string;
  difficulty: "foundation" | "intermediate" | "advanced";
  tier: "member" | "plus";
  presentation: string;
  historians: { name: string; role: string; notes: string }[];
  primaryGate: {
    type: "standard" | "triangle";
    prompt: string;
    options: { text: string; correct: boolean; response: string }[];
    refuseLine: string;
  };
  elements: InterviewElement[];
  vitals: InterviewElement;
  evolutionBeat: { triggerCount: number; text: string; reopens: string[] };
  gates: InterviewGate[];
  closes: InterviewClose[];
  transferLine: string;
}

export interface InterviewSet {
  id: string;
  pathway: string;
  tier: string;
  title: string;
  pair: string;
  pairline: string;
  brief: string;
  domain: string;
  scopeFence: string;
  vitalsFence: string;
  protocolLine: string;
  patients: InterviewPatient[];
  provenance: LabProvenance;
}

/** §4 teaching cards — the element · the question · what it decides.
 *  Taught at their pins (emt-063 · emt-145 · emt-116), verbatim in
 *  substance from the passed design. */
export const OPQRST_CARDS: { key: string; element: string; question: string; decides: string }[] = [
  { key: "O", element: "Onset", question: "“What were you doing when this started?” — sudden or gradual, at rest or at effort", decides: "Sorts the event's shape before its details; the bank's P item (emt-063) is keyed from this same stem family" },
  { key: "P", element: "Provocation / Palliation", question: "“Does anything make it better? Anything make it worse?”", decides: "The bank's tested letter (emt-063): effort-, position-, and relief-linked patterns steer the working picture" },
  { key: "Q", element: "Quality", question: "“What does it feel like?” — in the patient's own words (pressure, sharp, burning, dull)", decides: "The patient's word, unled, is data; a led word is the learner's, and the unit marks the difference" },
  { key: "R", element: "Region / Radiation", question: "“Show me with one finger where it is. Does it travel anywhere?”", decides: "Location and travel pattern separate presentations that mimic each other" },
  { key: "S", element: "Severity", question: "“How bad is it — and compared to what?” The patient's own rating on the bank's 0–10 frame is recorded as the patient's report, never as a measurement", decides: "Tracked as a trend across the evolution beat; a change in S is a reassessment trigger" },
  { key: "T", element: "Time", question: "“When did it start? Has it been constant, or does it come and go? Has it changed?”", decides: "Duration and course gate urgency decisions; T is the element the evolution beat re-opens" },
];

export const SAMPLE_CARDS: { key: string; element: string; question: string; decides: string }[] = [
  { key: "S", element: "Signs & Symptoms", question: "What can be observed, and what the patient reports alongside the OPQRST account", decides: "The gathered picture the rest of the history explains; gathered alongside the remaining elements, as the bank's item frames it (emt-145)" },
  { key: "A", element: "Allergies", question: "“Are you allergic to any medications, foods, or anything else? What happens when you take it?”", decides: "Gates medications — an ungathered A forbids the drug-assist decision until it is gathered" },
  { key: "M", element: "Medications", question: "“What do you take every day? Anything today? Anything borrowed, herbal, or over the counter? When last?”", decides: "Current therapy, compliance, and last dose steer the picture and gate assisted medications" },
  { key: "P", element: "Pertinent past medical history", question: "“Has this happened before? What other medical problems do you have? Any surgeries?”", decides: "Prior episodes and standing conditions frame every other element's meaning" },
  { key: "L", element: "Last oral intake", question: "“When did you last eat or drink? What was it?”", decides: "Matters for vomiting risk and for the receiving facility's procedural decisions (emt-145)" },
  { key: "E", element: "Events leading up", question: "“Walk me through what happened, from before it started.”", decides: "Separates a collapse that caused a fall from a fall that caused a collapse (emt-145)" },
];

export const HISTORIAN_CARD =
  "The Historian: when the patient cannot answer — too young, altered, exhausted — history is gathered from family, caregivers, and bystanders, and the record names its source per element. A second-source element is gathered as what it is: named, sourced, and — where the source cannot be confirmed — provisional or unconfirmed, never silently settled.";

export const NOT_HISTORY_CARD =
  "Not History: registration material — the bank's own distractor, insurance (emt-145) — is paperwork that has never changed a treatment. Choosing it in play is debriefed as a sequence error, kindly and by name.";

export const VITALS_CARD =
  "Vitals — what is taken, in what order, and what each decides: a baseline set matched to the presentation, taken after the primary and before interventions where the presentation allows, then repeated as reassessment comparison. The figures live in your program's texts and your medical direction's protocols; this unit teaches the moves that produce them and the comparisons that use them.";

const P1: InterviewPatient = {
  id: "p1",
  title: "Patient 1 — “The Porch Steps”",
  difficulty: "foundation",
  tier: "member",
  presentation:
    "A 58-year-old man sits on his porch steps, groceries beside him, one hand pressed to the center of his chest. He is alert, speaking in full sentences, skin pale and moist.",
  historians: [{ name: "The patient himself", role: "primary historian", notes: "Alert and answering in full sentences; his own words are the record." }],
  primaryGate: {
    type: "standard",
    prompt: "Before any history question unlocks: the primary step, in the Intro's order.",
    options: [
      { text: "Confirm the primary step first — scene safe, airway, breathing, circulation, life threats treated as found", correct: true, response: "Primary confirmed. The interview opens — the history is the secondary assessment, worked in its own order." },
      { text: "Start the history: “What were you doing when this started?”", correct: false, response: "" },
      { text: "Ask for his insurance card so registration can start", correct: false, response: "" },
    ],
    refuseLine:
      "History is the secondary assessment; the primary comes first, because that is the order that keeps people alive. Confirm the primary step, then the interview opens.",
  },
  elements: [
    {
      framework: "opqrst", key: "O", label: "Onset", teachingCardRef: "O",
      decides: "Effort onset — the picture's frame",
      options: [
        { text: "“What were you doing when this started?”", form: "open", response: "“Carrying the second bag up the steps. That's when it grabbed.”", gatherState: "gathered", source: "patient" },
        { text: "“When did it start, and has it been constant since?”", form: "compound", response: "“With the bags, on the steps.” He answers the onset — the course half of the compound question stays unasked, and unrecorded.", gatherState: "partial", source: "patient" },
      ],
    },
    {
      framework: "opqrst", key: "P", label: "Provocation / Palliation", teachingCardRef: "P",
      decides: "The bank's letter (emt-063) at full strength: effort-linked, rest-eased",
      options: [
        { text: "“Does anything make it better? Anything make it worse?”", form: "open", response: "“Worse as I kept climbing. Easing since I sat down. Haven't tried anything else.”", gatherState: "gathered", source: "patient" },
        { text: "“Did climbing make it worse, and does anything help?”", form: "compound", response: "“Worse climbing, yeah.” The provocation lands; the palliation half of the compound stays unasked.", gatherState: "partial", source: "patient" },
      ],
    },
    {
      framework: "opqrst", key: "Q", label: "Quality", teachingCardRef: "Q",
      decides: "Pressure quality, gathered clean if the open question was asked",
      options: [
        { text: "“What does it feel like?”", form: "open", response: "“Like something heavy sitting on me.” His word, unled.", gatherState: "gathered", source: "patient" },
        { text: "“It feels like pressure, right?”", form: "leading", response: "“I guess… pressure?” He takes your word for it — the ledger marks the difference.", gatherState: "gathered-led", source: "patient" },
      ],
    },
    {
      framework: "opqrst", key: "R", label: "Region / Radiation", teachingCardRef: "R",
      decides: "Radiation present — the mimic-separating fact",
      options: [
        { text: "“Show me with one finger where it is. Does it travel anywhere?”", form: "open", response: "One finger to the center of his chest. “A bit into my left arm, maybe.”", gatherState: "gathered", source: "patient" },
      ],
    },
    {
      framework: "opqrst", key: "S", label: "Severity", teachingCardRef: "S",
      decides: "Trend, not a number: the reassessment lesson",
      options: [
        { text: "“How bad is it — and compared to what?” (his own rating, on the bank's frame)", form: "open", response: "“An eight, in my words. Worst I've had.” Recorded as his report, never as a measurement.", gatherState: "gathered", source: "patient" },
        { text: "Re-ask after the change: “How bad is it now, in your own words?”", form: "open", response: "“Easing. A five — and settling.” The trend is the finding.", gatherState: "gathered", source: "patient", afterBeat: true },
      ],
    },
    {
      framework: "opqrst", key: "T", label: "Time", teachingCardRef: "T",
      decides: "Course + the beat make T a live element, not a timestamp",
      options: [
        { text: "“When did it start? Has it been constant, or does it come and go? Has it changed?”", form: "open", response: "“Started with the bags. Constant since — until just now.”", gatherState: "gathered", source: "patient" },
        { text: "Re-ask after the change: “Has it changed since it eased?”", form: "open", response: "“Changing now — easing, and staying eased while I sit.”", gatherState: "gathered", source: "patient", afterBeat: true },
      ],
    },
    {
      framework: "sample", key: "SS", label: "Signs & Symptoms", teachingCardRef: "S",
      decides: "Observed signs corroborate the reported symptoms",
      options: [
        { text: "Look before you ask: read the doorway signs into the record", form: "open", response: "Hand pressed to the chest, pale, moist, breathing guarded — the observed signs stand beside his reported symptoms.", gatherState: "gathered", source: "observation" },
        { text: "“Before we start — your insurance card, for the paperwork?”", form: "offpath", response: "He fishes for his wallet, hand off his chest. The paperwork has never changed a treatment — and the interview hasn't started." },
      ],
    },
    {
      framework: "sample", key: "A", label: "Allergies", teachingCardRef: "A",
      decides: "The medication gate stands open on A",
      options: [
        { text: "“Are you allergic to any medications, foods, or anything else? What happens when you take it?”", form: "open", response: "“Penicillin — got a rash as a kid. No drug allergy that I know of.”", gatherState: "gathered", source: "patient" },
      ],
    },
    {
      framework: "sample", key: "M", label: "Medications", teachingCardRef: "M",
      decides: "Compliance known; no prior relief attempt to account for",
      options: [
        { text: "“What do you take every day? Anything today? Anything borrowed, herbal, or over the counter? When last?”", form: "open", response: "“A blood-pressure tablet, every morning — took it today. Nothing for this pain.”", gatherState: "gathered", source: "patient" },
      ],
    },
    {
      framework: "sample", key: "PH", label: "Pertinent past history", teachingCardRef: "P",
      decides: "Standing risk frame, in his own history",
      options: [
        { text: "“Has this happened before? What other medical problems do you have? Any surgeries?”", form: "open", response: "“Blood pressure. And my father had heart trouble young.”", gatherState: "gathered", source: "patient" },
      ],
    },
    {
      framework: "sample", key: "L", label: "Last oral intake", teachingCardRef: "L",
      decides: "Procedural-risk element gathered at low drama — deliberately",
      options: [
        { text: "“When did you last eat or drink? What was it?”", form: "open", response: "“Breakfast, hours ago. Nothing since.”", gatherState: "gathered", source: "patient" },
      ],
    },
    {
      framework: "sample", key: "E", label: "Events leading up", teachingCardRef: "E",
      decides: "Events corroborate onset; no hidden mechanism",
      options: [
        { text: "“Walk me through what happened, from before it started.”", form: "open", response: "“Felt fine all morning. The steps were the whole story.”", gatherState: "gathered", source: "patient" },
      ],
    },
  ],
  vitals: {
    framework: "vitals", key: "V", label: "Vitals", teachingCardRef: "V",
    decides: "A baseline before intervention, and reassessment as comparison against it",
    options: [
      { text: "Take the baseline set now — pulse character, respirations, skin signs — before anything is given", form: "open", response: "Pulse fast, regular, and full. Breathing a little quick, in full sentences. Skin pale and moist, as at the doorway. Descriptors, recorded as the baseline.", gatherState: "gathered", source: "observation" },
      { text: "Leave vitals until the hospital", form: "compound", response: "You will arrive with no baseline — the reassessment later has nothing to compare against. The move was the teaching.", gatherState: "partial", source: "observation" },
      { text: "Reassess after the change: the same set, compared against the baseline", form: "open", response: "Against the baseline: pulse settling toward steady, breathing easier as he rests, skin still pale and no worse. A comparison, not a repetition.", gatherState: "gathered", source: "observation", afterBeat: true },
    ],
  },
  evolutionBeat: {
    triggerCount: 6,
    text: "He shifts on the step and lets out a slow breath. “It's easing a little,” he says. The feeling is changing — Severity and Time have re-opened.",
    reopens: ["S", "T"],
  },
  gates: [
    {
      decision: "the drug-assist decision",
      requires: ["A", "M"],
      refuseText:
        "The drug-assist decision checks the ledger first: Allergies and Medications must stand gathered before it can complete — the Jump Kit's before-you-give-it discipline. Go back to the interview.",
    },
  ],
  closes: [
    {
      id: "picture",
      prompt: "Close the interview: the working picture, in your chosen words.",
      options: [
        { text: "Effort-onset chest pressure, easing at rest, on a standing risk frame", carries: "The picture the ledger supports — onset, provocation, quality, radiation, and history in one line." },
        { text: "A pulled muscle from carrying the bags", carries: "A picture the ledger argues with: muscles do not radiate, ease with rest in this pattern, or arrive with these signs." },
        { text: "No picture — hand over the ledger as it stands", carries: "The ledger travels either way; the picture is the assessment's own output, and the debrief replays what the elements decided." },
      ],
    },
    {
      id: "drug-assist",
      prompt: "The gated decision: asking medical direction about assisting a medication for this pain.",
      requires: ["A", "M"],
      refuseText:
        "The drug-assist decision checks the ledger first: Allergies and Medications must stand gathered before it can complete — the Jump Kit's before-you-give-it discipline. Go back to the interview.",
      options: [
        { text: "Ask — A and M stand gathered, and neither forbids the asking", carries: "The history did its gating work: the decision was permitted by the ledger, not by confidence." },
        { text: "Skip the question — the pain is easing on its own", carries: "A decision too, and the debrief names it as one: easing at rest is a finding, and the asking was still the ledger's to permit." },
      ],
    },
    {
      id: "transport",
      prompt: "The transport-priority close: what does the history say about how this patient travels?",
      requires: ["T"],
      requiresReask: ["S"],
      refuseText:
        "The transport-priority close checks the ledger: Time must stand gathered, and Severity must be re-asked after the change — a patient is a trend, not a state. Go back to the interview.",
      options: [
        { text: "Priority transport — the trend is read, the picture is named, the handover carries both", carries: "The close the re-asked S and T were gathered for." },
        { text: "Routine transport — he is easing and comfortable sitting", carries: "The debrief replays the elements against this call: easing is a direction, and the close required the trend to be read before it was made." },
      ],
    },
  ],
  transferLine: "P is the letter the bank tests and the street uses — ask it in its own words, every time.",
};

const P2: InterviewPatient = {
  id: "p2",
  title: "Patient 2 — “The Quiet Answer”",
  difficulty: "intermediate",
  tier: "plus",
  presentation:
    "A 26-year-old woman sits on the edge of her bed at home, knees drawn up, reporting “stomach trouble.” Pain is low and to the left. She answers briefly and minimizes; her partner, in the doorway, twice offers information she waves off.",
  historians: [
    { name: "The patient", role: "primary historian", notes: "Brief answers, minimizing — a historian problem, not a dishonesty problem: re-ask, don't accuse." },
    { name: "Her partner", role: "second historian", notes: "Two elements are only fully gathered if his account is accepted as a named source after she confirms it." },
  ],
  primaryGate: {
    type: "standard",
    prompt: "Before any history question unlocks: the primary step, in the Intro's order.",
    options: [
      { text: "Confirm the primary step first — scene safe, airway, breathing, circulation, life threats treated as found", correct: true, response: "Primary confirmed. The interview opens." },
      { text: "Start the history: “When did the stomach trouble start?”", correct: false, response: "" },
      { text: "Ask the partner what happened — he looks like he knows", correct: false, response: "" },
    ],
    refuseLine:
      "History is the secondary assessment; the primary comes first, because that is the order that keeps people alive. Confirm the primary step, then the interview opens.",
  },
  elements: [
    {
      framework: "opqrst", key: "O", label: "Onset", teachingCardRef: "O",
      decides: "Two-phase onset — gradual, then sudden: the pattern is the lesson",
      options: [
        { text: "“What were you doing when this started?”", form: "open", response: "“Woke with it, dull. Then it sharpened — suddenly, an hour ago.”", gatherState: "gathered", source: "patient" },
        { text: "“When did it start and has it been constant or changing?”", form: "compound", response: "“This morning.” The onset lands; the course half of the compound goes unanswered.", gatherState: "partial", source: "patient" },
      ],
    },
    {
      framework: "opqrst", key: "P", label: "Provocation / Palliation", teachingCardRef: "P",
      decides: "Palliation nearly empty — an empty P is itself a finding",
      options: [
        { text: "“Does anything make it better? Anything make it worse?”", form: "open", response: "“Nothing helps. Curling up, maybe a little. The ride over the bumps was bad.”", gatherState: "gathered", source: "patient" },
        { text: "“Does curling up help, and was the ride over bad?”", form: "compound", response: "“The ride was bad.” The palliation half of the compound stays unasked.", gatherState: "partial", source: "patient" },
      ],
    },
    {
      framework: "opqrst", key: "Q", label: "Quality", teachingCardRef: "Q",
      decides: "Quality carries the two phases; a led question flattens it",
      options: [
        { text: "“What does it feel like?”", form: "open", response: "“Crampy, then sharp.” Both words — the two phases in her own language.", gatherState: "gathered", source: "patient" },
        { text: "“It's a cramping pain, right?”", form: "leading", response: "“I guess. Crampy.” One word, and it was yours first.", gatherState: "gathered-led", source: "patient" },
      ],
    },
    {
      framework: "opqrst", key: "R", label: "Region / Radiation", teachingCardRef: "R",
      decides: "Radiation she almost doesn't report — gathered only by the full R form",
      options: [
        { text: "“Show me with one finger where it is.”", form: "open", response: "Low, left side. The location lands — the travel question was never asked.", gatherState: "partial", source: "patient" },
        { text: "“Show me with one finger where it is. Does it travel anywhere?”", form: "open", response: "Low, left side. “Into my shoulder a little, which is weird.”", gatherState: "gathered", source: "patient" },
      ],
    },
    {
      framework: "opqrst", key: "S", label: "Severity", teachingCardRef: "S",
      decides: "Minimization is a historian problem: re-ask, don't accuse",
      options: [
        { text: "“How bad is it — and compared to what?” (her own rating, on the bank's frame)", form: "open", response: "“Not that bad. A three.” The first rating — lowballed, and recorded as a first rating.", gatherState: "gathered", source: "patient" },
        { text: "Re-ask after the change: “How bad is it now, in your own words?”", form: "open", response: "No lowball this time: “Bad. An eight. It just got worse, fast.”", gatherState: "gathered", source: "patient", afterBeat: true },
      ],
    },
    {
      framework: "opqrst", key: "T", label: "Time", teachingCardRef: "T",
      decides: "T and S move together; the close requires both re-asked",
      options: [
        { text: "“When did it start? Has it been constant, or does it come and go? Has it changed?”", form: "open", response: "“Hours of dull. One hour of sharp.”", gatherState: "gathered", source: "patient" },
        { text: "Re-ask after the change: “And now — has it changed again?”", form: "open", response: "“Changing again. Worse.” The course is live, and the ledger says so.", gatherState: "gathered", source: "patient", afterBeat: true },
      ],
    },
    {
      framework: "sample", key: "SS", label: "Signs & Symptoms", teachingCardRef: "S",
      decides: "Signs outrun her words — the S/S lesson of the patient",
      options: [
        { text: "Look before you ask: read the signs into the record", form: "open", response: "Guarding, knees drawn up, quiet where she was talking — the signs stand beside the symptoms she minimizes.", gatherState: "gathered", source: "observation" },
      ],
    },
    {
      framework: "sample", key: "A", label: "Allergies", teachingCardRef: "A",
      decides: "Gate element, routine — deliberately unremarkable here",
      options: [
        { text: "“Are you allergic to any medications, foods, or anything else? What happens when you take it?”", form: "open", response: "“No. Nothing I know of.”", gatherState: "gathered", source: "patient" },
      ],
    },
    {
      framework: "sample", key: "M", label: "Medications", teachingCardRef: "M",
      decides: "M reframes the picture and accounts for a masking attempt",
      options: [
        { text: "“What do you take every day? Anything today? Anything borrowed, herbal, or over the counter? When last?”", form: "open", response: "“My contraceptive tablet, every day. And an anti-inflammatory — twice today, for the pain. It didn't touch it.”", gatherState: "gathered", source: "patient" },
      ],
    },
    {
      framework: "sample", key: "PH", label: "Pertinent past history", teachingCardRef: "P",
      decides: "P gathered from two sources, flagged as second-source in the ledger",
      options: [
        { text: "“Has this happened before? What other medical problems do you have? Any surgeries?”", form: "open", response: "“Nothing. I'm healthy.” Her whole answer — and it is not the whole history.", gatherState: "partial", source: "patient" },
        { text: "Turn to the doorway, with her: “Is there anything she hasn't mentioned?” — and let her confirm it", form: "open", response: "Her partner: “The clinic visit — for a missed month. They didn't explain it.” She nods: confirmed, and entered as second-source.", gatherState: "gathered", source: "partner — confirmed by the patient" },
      ],
    },
    {
      framework: "sample", key: "L", label: "Last oral intake", teachingCardRef: "L",
      decides: "L + the vomit change the receiving picture",
      options: [
        { text: "“When did you last eat or drink? What was it?”", form: "open", response: "“Nothing since last night. I vomited once this morning.”", gatherState: "gathered", source: "patient" },
      ],
    },
    {
      framework: "sample", key: "E", label: "Events leading up", teachingCardRef: "E",
      decides: "E is the fork element: an event she omitted reorganizes the whole read",
      options: [
        { text: "“Walk me through what happened, from before it started.”", form: "open", response: "“Nothing happened. I just woke up with it.” Her account — and the doorway is still holding something.", gatherState: "partial", source: "patient" },
        { text: "Take the partner's account from the doorway, as it stands", form: "open", response: "“She fainted at the sink this morning.” Entered as unconfirmed source — she has not said it is so.", gatherState: "unconfirmed", source: "partner — unconfirmed" },
        { text: "Put it to her, kindly: “He says you fainted at the sink this morning. Is that right?”", form: "open", response: "A pause. “I went grey. Just for a second.” Confirmed — the fork element lands, sourced and settled.", gatherState: "gathered", source: "partner — confirmed by the patient" },
      ],
    },
  ],
  vitals: {
    framework: "vitals", key: "V", label: "Vitals", teachingCardRef: "V",
    decides: "A baseline before intervention, and reassessment as comparison against it",
    options: [
      { text: "Take the baseline set now — pulse character, respirations, skin signs — before anything is given", form: "open", response: "Pulse fast and weak-feeling. Breathing quick and shallow. Skin cool and pale. Descriptors, recorded as the baseline.", gatherState: "gathered", source: "observation" },
      { text: "Leave vitals — she says she's fine", form: "compound", response: "Her words say fine; there is now no baseline to check them against. The move was the teaching.", gatherState: "partial", source: "observation" },
      { text: "Reassess after the change: the same set, compared against the baseline", form: "open", response: "Against the baseline: paler, pulse weaker-feeling, breathing quicker. The comparison is the alarm — stated as a comparison.", gatherState: "gathered", source: "observation", afterBeat: true },
    ],
  },
  evolutionBeat: {
    triggerCount: 6,
    text: "Mid-interview she goes quiet and pale, knees drawn tighter. “It just got worse, fast.” Severity — and Time with it — have re-opened.",
    reopens: ["S", "T"],
  },
  gates: [
    {
      decision: "the drug-assist decision",
      requires: ["A", "M"],
      refuseText:
        "The drug-assist decision checks the ledger first: Allergies and Medications must stand gathered before it can complete — the Jump Kit's before-you-give-it discipline. Go back to the interview.",
    },
  ],
  closes: [
    {
      id: "picture",
      prompt: "Close the interview: the working picture, in your chosen words.",
      options: [
        { text: "Two-phase pain — hours dull, an hour sharp, now worsening — with an event she omitted", carries: "The picture the ledger supports: onset's two phases, the re-asked severity, and the fork element in one line." },
        { text: "Stomach trouble — probably something she ate", carries: "A picture the ledger argues with: nothing eaten since last night, a vomit, a faint, and a trend running the wrong way." },
        { text: "No picture — hand over the ledger as it stands", carries: "The ledger travels either way; the picture is the assessment's own output, and the debrief replays what the elements decided." },
      ],
    },
    {
      id: "drug-assist",
      prompt: "The gated decision: asking medical direction about assisting a medication for this pain.",
      requires: ["A", "M"],
      refuseText:
        "The drug-assist decision checks the ledger first: Allergies and Medications must stand gathered before it can complete — the Jump Kit's before-you-give-it discipline. Go back to the interview.",
      options: [
        { text: "Ask — A and M stand gathered, and M's own content (a masking attempt, twice today) rides in the asking", carries: "The history did its gating work — and M decided more than the gate: it reframed the picture." },
        { text: "Skip the question — she says she doesn't want anything", carries: "A decision too; the debrief names whose words it rested on, beside the signs that outran them." },
      ],
    },
    {
      id: "transport",
      prompt: "The transport-priority close: what does the history say about how this patient travels?",
      requiresReask: ["S", "T"],
      refuseText:
        "The transport-priority close checks the ledger: Severity and Time must both be re-asked after the change — a patient is a trend, not a state. Go back to the interview.",
      options: [
        { text: "Priority transport — the trend is read in both elements, and the handover carries the fork", carries: "The close the double re-ask was gathered for." },
        { text: "Routine transport — the pain is hers to rate, and she rated it low at first", carries: "The debrief replays the first rating beside the re-asked one: the close required the trend, not the first answer." },
      ],
    },
  ],
  transferLine: "When the words and the signs disagree, believe both — and re-ask.",
};

const P3: InterviewPatient = {
  id: "p3",
  title: "Patient 3 — “The Kitchen Floor”",
  difficulty: "advanced",
  tier: "plus",
  presentation:
    "A 7-year-old boy sits on a kitchen chair, quiet and still, a scrape on one knee and a bump rising on his forehead. His grandmother found him at the bottom of the back steps. He answers questions with nods and one-word replies.",
  historians: [
    { name: "His grandmother", role: "primary historian", notes: "Found him; holds the timeline. She is not the daily caregiver — what she cannot settle, the ledger records as provisional." },
    { name: "The patient", role: "partial historian", notes: "Q, R, and S in child-scaled forms: pointing, his own words where he has them. Adult-form demands return less." },
    { name: "Observation", role: "the doorway read", notes: "The Triangle's findings and the visible signs, sourced to observation." },
  ],
  primaryGate: {
    type: "triangle",
    prompt: "This patient is a child: before contact, the doorway read — the Pediatric Assessment Triangle (emt-116).",
    options: [
      { text: "Read the Triangle from the doorway first — appearance · work of breathing · circulation to the skin — sorted before contact", correct: true, response: "Appearance: quiet, still, not reaching for anyone. Work of breathing: unremarkable to observation. Circulation to the skin: pale around the mouth. The Triangle points; it does not diagnose. Now the interview opens." },
      { text: "Go straight to him and start the history — he looks calm enough", correct: false, response: "" },
      { text: "Start the history with the grandmother while you walk in", correct: false, response: "" },
    ],
    refuseLine:
      "In a child the doorway read comes first: the Triangle is made from the doorway, before contact, and it points — it does not diagnose. Make the read, then the interview opens.",
  },
  elements: [
    {
      framework: "opqrst", key: "O", label: "Onset", teachingCardRef: "O",
      decides: "Onset precedes the fall — the fork begins here",
      options: [
        { text: "Ask the grandmother: “Walk me through the morning, from breakfast.”", form: "open", response: "“Fine at breakfast. Funny after. Then I found him at the bottom of the steps.”", gatherState: "gathered", source: "grandmother" },
      ],
    },
    {
      framework: "opqrst", key: "P", label: "Provocation / Palliation", teachingCardRef: "P",
      decides: "Teaches adapting the framework without abandoning it: P asked as comfort/position, recorded as adapted",
      options: [
        { text: "Adapt the question to the patient in front of you: “What helps — being held, being left still?”", form: "open", response: "His grandmother: “Being held. And left still — he doesn't want to move.” P, recorded as adapted.", gatherState: "gathered", source: "grandmother + patient" },
        { text: "Put the adult form to him: “Does anything make it better or worse?”", form: "compound", response: "A blank look, then a smaller voice: “Hurts.” The adult form returned less — the framework survives by adapting, not by insisting.", gatherState: "partial", source: "patient" },
      ],
    },
    {
      framework: "opqrst", key: "Q", label: "Quality", teachingCardRef: "Q",
      decides: "A honestly-partial Q: the ledger records NOT OBTAINABLE, which is a finding, not a miss",
      options: [
        { text: "Ask in his way: let him show you, and take the word he has", form: "open", response: "He points to the bump, then whispers: “Hurts.” No quality word is obtainable — and the ledger records exactly that, as a finding.", gatherState: "not-obtainable", source: "patient" },
        { text: "Press for the adult answer: “Is it sharp or dull? Tell me exactly.”", form: "leading", response: "He goes quieter and looks at his grandmother. Each forced attempt returns less." },
      ],
    },
    {
      framework: "opqrst", key: "R", label: "Region / Radiation", teachingCardRef: "R",
      decides: "Region obtainable by pointing when words are not",
      options: [
        { text: "“Show me with one finger where it hurts.”", form: "open", response: "One finger to the forehead bump — then, prompted by her, to the scraped knee.", gatherState: "gathered", source: "patient" },
      ],
    },
    {
      framework: "opqrst", key: "S", label: "Severity", teachingCardRef: "S",
      decides: "Severity by proxy and behavior — gathered, sourced, and marked as such",
      options: [
        { text: "Take severity in his forms: his own word, and her read of him", form: "open", response: "His word: “A lot.” Hers: “He never cries. And he cried.” Severity by proxy and behavior, gathered and marked as such.", gatherState: "gathered", source: "patient + grandmother" },
      ],
    },
    {
      framework: "opqrst", key: "T", label: "Time", teachingCardRef: "T",
      decides: "T is the timeline that orders cause and effect",
      options: [
        { text: "Build the timeline with her: “From breakfast to the call — in order.”", form: "open", response: "Breakfast. The “funny” minutes. The fall. The call. The order stands in the ledger.", gatherState: "gathered", source: "grandmother" },
      ],
    },
    {
      framework: "sample", key: "SS", label: "Signs & Symptoms", teachingCardRef: "S",
      decides: "Doorway signs and exam signs in one S/S entry, sourced to observation",
      options: [
        { text: "Read the signs into the record, doorway and chair together", form: "open", response: "The Triangle's findings, a scrape, a rising bump, and a quiet stillness that is itself a sign — one entry, sourced to observation.", gatherState: "gathered", source: "observation" },
      ],
    },
    {
      framework: "sample", key: "A", label: "Allergies", teachingCardRef: "A",
      decides: "A gathered as PROVISIONAL — the ledger's third state, and the medication gate stays shut on a provisional A",
      options: [
        { text: "“Is he allergic to anything — medications, foods? What happens?”", form: "open", response: "“No allergies I know of.” His parents are unreachable yet — gathered, and recorded as provisional: sourced uncertainty, taught, not hidden.", gatherState: "provisional", source: "grandmother — provisional" },
      ],
    },
    {
      framework: "sample", key: "M", label: "Medications", teachingCardRef: "M",
      decides: "M provisional likewise — sourced uncertainty taught, not hidden",
      options: [
        { text: "“What does he take every day? Anything today?”", form: "open", response: "“Nothing every day, that I know.” She is not the daily caregiver — provisional, like A.", gatherState: "provisional", source: "grandmother — provisional" },
      ],
    },
    {
      framework: "sample", key: "PH", label: "Pertinent past history", teachingCardRef: "P",
      decides: "P provisional; the debrief names what a fuller P requires",
      options: [
        { text: "“Has he been sick, or hurt like this before? Any medical problems?”", form: "open", response: "“He's never sick.” No records at hand — provisional, and the ledger says what a fuller P would take.", gatherState: "provisional", source: "grandmother — provisional" },
        { text: "“Has he been sick lately, and is he on any medicines?”", form: "compound", response: "“Never sick.” The medicines half of the compound goes unanswered — M stays where it was.", gatherState: "partial", source: "grandmother" },
      ],
    },
    {
      framework: "sample", key: "L", label: "Last oral intake", teachingCardRef: "L",
      decides: "L anchors the timeline's first marker",
      options: [
        { text: "“When did he last eat or drink? What was it?”", form: "open", response: "“Breakfast — all of it. Before the funny minutes.”", gatherState: "gathered", source: "grandmother" },
      ],
    },
    {
      framework: "sample", key: "E", label: "Events leading up", teachingCardRef: "E",
      decides: "The bank's fork, decided (emt-145): a collapse that caused a fall, not a fall that caused a collapse",
      options: [
        { text: "“Walk me through what happened — the fall on the steps.”", form: "open", response: "“He was playing out back, and fell down the steps.” The fall, whole — and the fork not yet landed.", gatherState: "partial", source: "grandmother" },
        { text: "Ask about before the steps: “How was he at breakfast — before any fall?”", form: "open", response: "“All sweaty. And funny — not himself. Then the steps.” Sweaty and “funny” BEFORE the fall: the fork decides — a collapse that caused a fall.", gatherState: "gathered", source: "grandmother", afterBeat: true },
      ],
    },
  ],
  vitals: {
    framework: "vitals", key: "V", label: "Vitals", teachingCardRef: "V",
    decides: "A baseline set in descriptors, and reassessment as comparison against it",
    options: [
      { text: "Take the baseline in the doorway's terms — breathing's work, skin's signs, appearance — as observation allows", form: "open", response: "Breathing unremarkable to observation. Skin pale around the mouth. Appearance quiet and still. Descriptors, recorded as the baseline.", gatherState: "gathered", source: "observation" },
      { text: "Reassess after what she remembered: the same descriptors, compared", form: "open", response: "Against the baseline: appearance unchanged, skin unchanged, breathing unchanged. The comparison holds — the timeline, not the trend, is what moved.", gatherState: "gathered", source: "observation", afterBeat: true },
    ],
  },
  evolutionBeat: {
    triggerCount: 5,
    text: "His grandmother stops mid-sentence. “Wait. He was all sweaty — and funny — before the steps. At breakfast. I didn't think it mattered.” Events has re-opened.",
    reopens: ["E"],
  },
  gates: [
    {
      decision: "the drug-assist decision",
      requires: ["A", "M"],
      refuseText:
        "The medication gate stays shut on a provisional A: “no allergies I know of,” from a source who cannot settle it, is sourced uncertainty — not a gathered element. The gate is the teaching.",
    },
  ],
  closes: [
    {
      id: "picture",
      prompt: "Close the interview: the working picture, in your chosen words.",
      options: [
        { text: "A collapse that caused a fall — sweaty and “funny” before the steps, the fall second", carries: "The bank's fork, decided by the element that was built to decide it — E, gathered after the beat." },
        { text: "A fall down the back steps — bump, scrape, quiet since", carries: "The trauma read: the picture the interview opened with, before the timeline ordered cause and effect." },
        { text: "No picture — hand over the ledger as it stands", carries: "The ledger travels either way; the picture is the assessment's own output, and the debrief replays what the elements decided." },
      ],
    },
    {
      id: "drug-assist",
      prompt: "The gated decision: asking medical direction about assisting a medication for this patient.",
      requires: ["A", "M"],
      refuseText:
        "The medication gate stays shut on a provisional A: “no allergies I know of,” from a source who cannot settle it, is sourced uncertainty — not a gathered element. The gate is the teaching.",
      options: [
        { text: "Ask — A and M stand on the ledger", carries: "The gate's own arithmetic: provisional is not gathered, and the debrief replays what the gate saw." },
      ],
    },
    {
      id: "transport",
      prompt: "The transport-priority close: what does the history say about how this patient travels?",
      requires: ["E"],
      refuseText:
        "The transport close names the ungathered fork: Events has not decided whether this was a collapse that caused a fall or a fall that caused a collapse. Go back to the interview.",
      options: [
        { text: "Priority transport — the fork is decided, and the handover leads with it", carries: "The close E was gathered for: cause and effect, in order, at the front of the handover." },
        { text: "Routine transport — a bump and a scrape, and he is quiet and stable", carries: "The debrief replays the doorway read against this call: quiet and still was a Triangle finding before it was a comfort." },
      ],
    },
  ],
  transferLine: "When the patient can't tell you, the history is still there — it lives in the room, the timeline, and the doorway read.",
};

export const INTERVIEW_SETS: InterviewSet[] = [
  {
    id: "assessment-interview",
    pathway: "emt",
    tier: "member",
    title: "The Assessment Interview — OPQRST & SAMPLE",
    pair: "SUBSTRATE",
    pairline:
      "Builds the history-taking knowledge the EMT Assessment stations and the bank's Secondary Assessment shelf test — the interview worked element by element, every element carrying what it decides. No skills-station claim is made.",
    brief:
      "A playable patient-assessment interview: work the history the way the secondary assessment works it — OPQRST question by question, SAMPLE element by element — while the ledger records what was gathered, what was missed, and what each element decided. Three constructed patients, graduated.",
    domain: "Secondary Assessment — history taking (OPQRST · SAMPLE)",
    scopeFence:
      "This unit teaches history-taking and the vitals decision inside the secondary assessment. It is not a full-call game, not a physical-exam drill (DCAP-BTLS and the head-to-toe examination are outside its scope, named as outside, not absorbed), and not a treatment simulator — interventions appear only as the decisions a history element gates.",
    vitalsFence:
      "Vitals return descriptors and trends, never figures: no rate, pressure, saturation, or temperature value prints anywhere in this unit, and no vital is ever labeled against a range. The figures live in your program's texts and your medical direction's protocols; this unit teaches the moves that produce them and the comparisons that use them.",
    protocolLine:
      "Local protocol and medical direction govern on the street. This is practice in taking a history — exactly that: no score, no verdict, no outcome is narrated for any patient.",
    patients: [P1, P2, P3],
    provenance: {
      authority: "National EMS Education Standards — history taking; NREMT EMT Test Plan",
      source: "Bank anchors emt-063 (OPQRST + the 0–10 severity frame as the patient's report) · emt-145 (SAMPLE + its gate consequences + the insurance exclusion) · emt-116 (Pediatric Assessment Triangle); the EMT Intro, “The Assessment Mind,” for the order of thought. Corpus of record: Brady Emergency Care 14e and AAOS Emergency Care and Transportation, co-equal (Amendment 9).",
      closers: "Design + content of record (Division, Nov 6, 2026), PLI-discharged whole, SME-passed as designed by Eric (Entry 4920). All patients constructed; no real incident, person, or address.",
    },
  },
];
