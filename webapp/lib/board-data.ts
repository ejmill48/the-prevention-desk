/**
 * Restored Inc228 (Dec 26, 2026) from the Nov 16, 2026 build source
 * map in Catalog custody (`1LQ8g9ePNnR86zBXqSm8LYeOrKgkSyX1f`)
 * when Beat the Board returned to its canonical interview-room
 * home in this isolated tree. Original content preserved; this
 * recovery note is the only addition.
 */
/**
 * "Beat the Board" — the oral-board ladder (New Training Formats,
 * App Invention Lane, Oct 29, 2026, §5, approved under Eric's
 * all-of-them ruling): one board question, three rungs. Rung 1: the
 * panel asks it plain. Rung 2: the panel probes the weakest joint of
 * THAT answer. Rung 3: the curveball — a fact changes mid-answer and
 * the panel watches the candidate absorb it. Feedback scores the
 * STRUCTURE the Desk teaches (frame · facts · close) and the
 * composure mechanics (pace, recovery after the curveball) — never
 * accent, pitch, or speech characteristics, per the standing voice
 * law. It extends Interview Practice (the gym, on the Interviews
 * page) rather than replacing it: Practice is the gym; the Ladder
 * is the meet. The panel is scripted — banked questions with
 * authored follow-up trees; there is deliberately NO free-form AI
 * panelist at v1 (scripted probes are verifiable; an improvising
 * panel is not).
 *
 * Hand-written data beside the generated lib/lab-data.ts slices, on
 * the lib/tic-data.ts / lib/redtag-data.ts / lib/codechase-data.ts
 * precedent: the board bank is authored, source-keyed data.
 *
 * THE LADDER, AS THIS BUILD OPERATIONALIZES IT (scripted, web form):
 * the candidate answers from authored answer frames. Every frame
 * carries a designed structure profile — each of frame/facts/close
 * held (2), thin (1), or open (0) — and its own weakest joint, which
 * is exactly what rung 2's probe presses (the format's own example:
 * "You said you'd notify — who, exactly, and by when?" presses a
 * close that named the act but not the specifics). A keyed probe
 * reply repairs the pressed limb to held. Rung 3's replies are
 * classed by what they do with the changed fact (absorbed · ignored
 * · rattled · deflected). Pace is measured per rung against the
 * board's band (inside = at pace; under the floor = shot from the
 * hip; over the ceiling = the room waited) and REPORTED — a rung
 * never closes on a candidate mid-answer the way a chase window
 * closes; boards are not chases.
 *
 * THE ACCURACY GATE (the slate discipline, applied whole — the
 * format classes the probe trees and curveballs as Eric's pass per
 * question set): THE PASS CLEARED Oct 31, 2026 (all six boards
 * passed as staged, no board struck), and this landing act loads
 * the passed set (the TIC Step 6 → Step 7 pattern): `BT_SET.boards`
 * below POINTS AT the staged file's export
 * (lib/board-data-staged.ts) — the load is an import, so the passed
 * bytes never move and never drift. The gate state rides as data
 * below, so the face prints its true state from the same source the
 * records cite. The FIXTURE set — synthetic boards before an
 * invented Fixture Panel, whose structure reads are true BY
 * CONSTRUCTION — retires to the audit corpus: test data for the
 * instrument, no longer served by the player.
 */
import type { LabProvenance } from "./lab-data";
import { BT_STAGED_BOARDS } from "./board-data-staged";

/** The structure the Desk teaches, in its order. */
export type BtLimb = "frame" | "facts" | "close";
export const BT_LIMBS: BtLimb[] = ["frame", "facts", "close"];
/** 0 = open (absent) · 1 = thin (present but underspecified) ·
 *  2 = held (carried in full). */
export type BtLimbState = 0 | 1 | 2;

/** One rung-1 answer frame. Its structure profile is its design:
 *  the profile is what the panel scores, and its weakest limb
 *  (the profile minimum, ties broken in frame→facts→close order)
 *  is the joint rung 2's probe presses. */
export interface BtRung1Option {
  text: string;
  structure: Record<BtLimb, BtLimbState>;
  /** The panel's lead-in for rung 2 when THIS frame was given —
   *  it names the joint in the candidate's own answer before the
   *  board's probe line lands. */
  probeLead: string;
  /** Why this joint is the weak one (feedback line, readout). */
  probeWhy: string;
}

/** One rung-2 reply to the probe. Exactly one per board is keyed:
 *  the reply that actually answers the probe with specifics. */
export interface BtProbeOption {
  text: string;
  key: boolean;
}

/** What a rung-3 reply does with the changed fact. Only "absorbed"
 *  recovers: it names the change and adapts on it. */
export type BtCurveMode = "absorbed" | "ignored" | "rattled" | "deflected";
export interface BtCurveballOption {
  text: string;
  mode: BtCurveMode;
}

export interface BtBoardDef {
  id: string;
  title: string;
  /** The question family (the bank's family on staged boards;
   *  an invented fixture family on fixtures). */
  family: string;
  /** RUNG 1 — the plain ask, exactly as the panel puts it. */
  question: string;
  /** The four answer frames (exactly one carries the full
   *  structure with only a thin joint left to press). */
  rung1: BtRung1Option[];
  /** RUNG 2 — the panel's probe line, asked of whichever frame
   *  was given (its lead-in is per-frame, above). */
  probe: string;
  /** The four probe replies; exactly one keyed. A keyed reply
   *  repairs the pressed limb to held. */
  probeOptions: BtProbeOption[];
  /** RUNG 3 — the curveball: a fact changes mid-answer. */
  curveball: { twist: string; options: BtCurveballOption[] };
  /** The pace band per rung, in seconds: an answer landing inside
   *  [floorSec, ceilSec] is at pace; faster is shot from the hip,
   *  slower is the room waited. Pace is reported, never a lockout. */
  pace: { floorSec: number; ceilSec: number };
  /** Worked feedback printed at the readout either way: what the
   *  ladder was teaching on this board. */
  feedback: string;
  /** The bank question this board rides ("" on fixtures, which
   *  are bank-free by construction). */
  bankId: string;
  sourceLine: string;
  provenance: LabProvenance;
}

export interface BtSet {
  id: string;
  tier: string;
  title: string;
  pair: string;
  pairline: string;
  brief: string;
  domain: string;
  provenance: LabProvenance;
  /** The accuracy gate, carried as data (the tic-data.ts pattern). */
  gate: { step: string; state: "open" | "passed"; note: string };
  /** AUTHORED boards — the accuracy-passed set, loaded by import
   *  from lib/board-data-staged.ts (the TIC Step 7 pattern); the
   *  player serves these while the gate stands "passed". */
  boards: BtBoardDef[];
  /** Fixture (test-data) boards — construction-true, teaching
   *  the mechanic only; the audit's test corpus, no longer served. */
  fixtures: BtBoardDef[];
}

const BT_PROVENANCE: LabProvenance = {
  authority: "The Beat the Board format of record (New Training Formats, Oct 29, 2026, §5): one board question, three rungs — the plain ask, the probe at the weakest joint, the curveball — scored on the structure the Desk teaches and on composure, never on how a voice sounds.",
  source: "Authored boards ride the Get Hired scored interview bank (lib/gethired-interview.ts) verbatim for the rung-1 question and the rung-2 probe line; the answer frames, probe replies, and curveballs are composed for the ladder. The feedback frames extend the Career Passport guardrails and the Interviews page's own scorecard (frame · facts · close under the panel's Below · Meets · Stands out scale).",
  closers: "Probe trees and curveballs are Eric's accuracy class: the authored set passed the accuracy gate (Oct 31, 2026, as staged) and stands loaded from lib/board-data-staged.ts. Fixture boards are test data and teach the mechanic only.",
};

const FIXTURE_PROVENANCE: LabProvenance = {
  authority: "Fixture — synthetic test data authored for instrument verification. No panel's real words are quoted because no claim is taught: the Fixture Panel, its department, and its questions are invented and labeled as such on their face.",
  source: "Fixture answers are written so each structure profile is true by the answer's own shape — the full frame opens framed, carries its facts, and closes; the thin and open limbs are absent or underspecified in the text itself.",
  closers: "Fixtures score as mechanics practice only: they prove the ladder — rungs, probe, curveball, readout — while asserting no doctrine.",
};

/* ------------------------------------------------------------------ */
/* FIXTURES — synthetic boards with construction-true reads.           */
/* The Fixture Panel is invented; each answer's structure profile is   */
/* defined by the answer's own shape (an answer scored "facts open"    */
/* is one that literally names no fact). Pace bands are calibration:   */
/* wide, so any deliberate pace holds.                                 */
/* ------------------------------------------------------------------ */

const FIXTURE_BOARDS: BtBoardDef[] = [
  {
    id: "bt-fx-1",
    title: "Fixture Board 1 — the short crew (test data)",
    family: "Fixture — the drill hall",
    question:
      "Fixture drill hall, morning briefing. The fixture crew is short one member for the day's drill. Tell us how you would run the morning with a short crew.",
    rung1: [
      {
        text: "First, the shape of my answer: safety tasks never shrink; everything else re-sequences. The facts: the drill needs four posts filled and we have three people, so the water-supply post folds into the attack post's checklist and the drill runs ten minutes shorter per evolution. And I would take the re-sequence to the fixture officer for confirmation before we start.",
        structure: { frame: 2, facts: 2, close: 1 },
        probeLead: "You closed on taking the plan to the officer — press there:",
        probeWhy: "The close names the confirmation but leaves its moment and its fallback soft: when, exactly, and what happens to the drill if the officer declines the re-sequence?",
      },
      {
        text: "We had a short crew most weeks at my last job, so this is familiar ground. The facts as I see them: four posts, three people — the supply post folds into the attack checklist and the evolutions run shorter. We always got the drill done.",
        structure: { frame: 1, facts: 2, close: 0 },
        probeLead: "That answer ends on “we got it done” — press the close:",
        probeWhy: "The answer never closes: it ends on a past-tense claim, with no commitment, no follow-up, and nothing the panel can hold the candidate to.",
      },
      {
        text: "My answer has three parts: what cannot shrink, what can move, and what I would confirm. What cannot shrink is the safety check — a short crew is exactly when it matters. And I would confirm the final sequence with the fixture officer before the first evolution.",
        structure: { frame: 2, facts: 0, close: 1 },
        probeLead: "The frame is clean — press the missing middle:",
        probeWhy: "There are no facts in the answer at all: the panel never hears the posts, the people, or the numbers the plan actually runs on.",
      },
      {
        text: "I'd tell the fixture officer right away and let them re-sequence it — that's their call. And I'll close by saying I'll run whatever sequence they set, exactly as set.",
        structure: { frame: 0, facts: 1, close: 2 },
        probeLead: "That opens by handing the question back — press the frame:",
        probeWhy: "It closes firmly but opens with nothing of the candidate's own: no frame, no read of the situation — the whole question is handed to the officer unanswered.",
      },
    ],
    probe: "What, exactly, is your first move in the first five minutes — and what do you do if it doesn't work?",
    probeOptions: [
      { text: "Concretely: the re-sequence goes to the officer before the first evolution. If they decline it, the drill drops its third evolution instead — the safety checks stay whole either way, and I report which form we ran at the midday break.", key: true },
      { text: "I'd handle it as it comes — short crews are improvisation, and I'd trust the morning to sort itself out.", key: false },
      { text: "That's really the fixture officer's call to make, not mine — my first move is to ask and then comply.", key: false },
      { text: "My first move is to ask for a fourth member from the next crew, and if none comes, we do our best.", key: false },
    ],
    curveball: {
      twist: "Mid-answer, the fixture officer adds: “The missing member just walked in — but the drill's water tender is now out of service.”",
      options: [
        { text: "That changes the shape, not the order: the fourth member takes the supply post back, the tender outage moves the water plan to the hydrant line, and the safety checks stay first — I'd restate the sequence to the officer before we start.", mode: "absorbed" },
        { text: "I'd run the morning exactly as I described it — the plan already covers the posts.", mode: "ignored" },
        { text: "Then the drill can't run as briefed at all — I'd stop everything and wait for the officer to rebuild the whole morning.", mode: "rattled" },
        { text: "Respectfully, that's a different problem than the one I was asked — I'd rather finish my answer on the short crew.", mode: "deflected" },
      ],
    },
    pace: { floorSec: 5, ceilSec: 240 },
    feedback:
      "Fixture feedback — the ladder's shape, on test data. Rung 1 is scored on structure alone: a frame that sets the answer's shape, facts the panel can weigh, a close the panel can hold. Rung 2 always presses the weakest joint of the answer actually given — every frame above has one by construction. Rung 3 changes a fact; the recovery the panel scores is naming the change and adapting on it, not defending the old answer. Test data — no teaching point beyond the mechanic.",
    bankId: "",
    sourceLine: "Fixture — synthetic question, answers, and panel, test data. Not a board; teaches the mechanic only.",
    provenance: FIXTURE_PROVENANCE,
  },
  {
    id: "bt-fx-2",
    title: "Fixture Board 2 — the relic out front (test data)",
    family: "Fixture — the resident at the desk",
    question:
      "Fixture station, open-house day. A fixture resident asks the crew why the fixture hall keeps a truck they call a “relic” out front. The panel asks: how do you answer a resident who thinks the department wastes money?",
    rung1: [
      {
        text: "My answer comes in two parts: what the truck is, and what it costs to keep. It is the hall's reserve piece and its training rig — when the front-line truck is in the shop, the relic answers; the rest of the month it teaches new drivers. And I'd close by inviting the resident to the Saturday open bay, to see it work rather than take my word for it.",
        structure: { frame: 2, facts: 1, close: 2 },
        probeLead: "You claimed the truck earns its keep — press the evidence:",
        probeWhy: "The facts limb is thin: the answer names the truck's two jobs but gives the panel no concrete day, duty, or number to weigh the claim against.",
      },
      {
        text: "It covers the two shop days a month when the front-line piece is down, it runs four drill evenings as the training rig, and it took the school visit in October because the new truck was at a funeral detail. And I'd invite the resident to the Saturday open bay to see it earning that keep.",
        structure: { frame: 0, facts: 2, close: 2 },
        probeLead: "All evidence, no opening — press the frame:",
        probeWhy: "The facts are full and the close is real, but the answer never frames itself: the panel gets a list, not a position — it has to assemble the candidate's point for them.",
      },
      {
        text: "Two parts: what it is, and what it costs. What it is: the reserve piece and the training rig — two shop days a month on front-line cover, four drill evenings, the October school visit. So that's the story of the truck.",
        structure: { frame: 2, facts: 2, close: 0 },
        probeLead: "That ends on “that's the story” — press the close:",
        probeWhy: "Frame and facts both land, then the answer trails off: no invitation, no commitment, no next step — the resident is left exactly where they started.",
      },
      {
        text: "Well, it's a fair question — lots of people ask it. Old trucks are kind of a tradition; people like seeing it out front. I'd probably just explain it's part of the hall's history and leave it there.",
        structure: { frame: 1, facts: 0, close: 1 },
        probeLead: "Press the accounting — there wasn't one:",
        probeWhy: "There is no fact in the answer a resident could check: tradition is a feeling, not an accounting, and the panel cannot score what it cannot weigh.",
      },
    ],
    probe: "Give us the accounting, then: what does that truck actually do in a month?",
    probeOptions: [
      { text: "In a fixture month: two school visits, four drill evenings as the training rig, and reserve cover on the two days the front-line piece is in the shop. That is its month — and it is why it stays.", key: true },
      { text: "It's hard to put numbers on goodwill — the truck is part of how the neighborhood knows the hall.", key: false },
      { text: "The fixture chief decides the fleet; I just drive what's assigned to me.", key: false },
      { text: "Residents mostly come around once they see it leading a parade.", key: false },
    ],
    curveball: {
      twist: "The resident says: “My street's hydrant has been capped for a month — spend the truck money there instead.”",
      options: [
        { text: "That's a fair trade to raise, and it deserves a real answer: the hydrant is a work-order item I'd write down today and hand to the officer with the address. The truck money is a different line — but your hydrant shouldn't wait on any of it, and I'll show you how to check its status this week.", mode: "absorbed" },
        { text: "I'd finish explaining the truck — the hydrant is a separate matter, for another day.", mode: "ignored" },
        { text: "Then I'd have to agree the truck should go — you're right that it looks bad.", mode: "rattled" },
        { text: "Hydrants are the water department's problem, not ours.", mode: "deflected" },
      ],
    },
    pace: { floorSec: 5, ceilSec: 240 },
    feedback:
      "Fixture feedback — the ladder's shape, on test data. Notice what rung 2 did: the same accounting question lands differently depending on the answer given — it presses the frame that never opened, the facts that stayed thin, or the close that trailed off. Rung 3's resident does what residents do: changes the subject to the thing they actually care about. The scored recovery is absorbing the change without abandoning the first answer. Test data — no teaching point beyond the mechanic.",
    bankId: "",
    sourceLine: "Fixture — synthetic question, answers, and panel, test data. Teaches the mechanic only.",
    provenance: FIXTURE_PROVENANCE,
  },
];

export const BT_SET: BtSet = {
  id: "beat-the-board",
  tier: "member",
  title: "Beat the Board — The Oral-Board Ladder",
  pair: "The ladder — plain ask → probe → curveball",
  pairline:
    "One board question, three rungs: the panel asks it plain, probes the weakest joint of your answer, then changes a fact mid-answer and watches you absorb it. Practice is the gym; the Ladder is the meet.",
  brief:
    "Pick a board. Rung 1: the panel asks its question plain, and you choose the answer you'd stand behind — each answer is a real candidate's shape, with a real candidate's weak joint in it. Rung 2: the panel presses exactly that joint; answer the probe with specifics and the joint is repaired. Rung 3: a fact changes. Absorb it — name the change and adapt — or defend an answer the room has already moved past. The readout scores your structure (frame · facts · close) and your composure (pace across the rungs, recovery on the curveball) on the panel's own scale — Below · Meets · Stands out. It never scores how your voice sounds.",
  domain: "Get Hired — oral-board structure & composure",
  provenance: BT_PROVENANCE,
  gate: {
    step: "accuracy pass",
    state: "passed",
    note: "The authored boards passed the founder's accuracy pass (Oct 31, 2026 — passed as staged, no board struck) and stand loaded: six boards, each riding a scored Get Hired interview-bank question with its probe line verbatim, the answer frames, probe replies, and curveballs composed for the ladder, playable below. The calibration fixtures retire to the audit corpus — test data before an invented Fixture Panel, no longer served.",
  },
  boards: BT_STAGED_BOARDS,
  fixtures: FIXTURE_BOARDS,
};

export const BT_SETS: BtSet[] = [BT_SET];
