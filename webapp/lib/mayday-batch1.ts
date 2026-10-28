/**
 * Training Lab — MAYDAY Transmitter, Script Batch 1 (S1–S4).
 *
 * Hand-written data + pure scoring for the four scenarios Eric passed
 * AS DRAFTED at his SME pass (Oct 27, 2026): spec
 * MAYDAY-GAME-SPEC-2026-10-25.md (LAB-F), scripts
 * MAYDAY-SCRIPTS-BATCH-1-2026-10-26.md. Scenario content, debriefs and
 * taught costs are transcribed from the scripts — never rewritten. The
 * one authored layer (disclosed in the build record): chip-level
 * builder option values where the scripts name the stressed elements
 * and traps but do not script every option, branch wordings that are
 * the plain negation of a scripted taught step where the scripts name
 * no branch, and the model transmissions for S2–S4 composed from the
 * scripts' named elements (S1's model is verbatim from the scripts).
 *
 * Accuracy invariants (proven in scripts/mayday-batch1-audit.mjs):
 *  1. S1's debrief carries the VC-04 doctrine verbatim (Correction #39).
 *  2. A declaration is NEVER a scored-wrong choice: the declare
 *     classification's codomain is clean / late / never — "late" flags
 *     WHEN the call was made (the cost of the waits before it), never
 *     that making it was wrong; the worst outcome in every scenario is
 *     NOT declaring.
 *  3. Deterministic taught costs only — outcomes are pure functions of
 *     the choice sequence. No RNG anywhere in this file or the runner.
 *  4. ACT2_RULE prints on screen in Act 2 (the scripts' exact words).
 *  5. CLOSING_FRAME closes every scenario, verbatim, in closing position.
 *  6. S3's post-call self-cut SHORTENS the chain, as scripted: the pick
 *     completes the entrapment phase and play resumes at the exit node.
 *  7. S3's hesitation cost is scored, as scripted: a declaration that
 *     follows self-rescue waits yet is itself clean carries the
 *     hesitation flag (a late declaration's flag already names it).
 *  8. S2's chain degrades per beat waited, as scripted: one degradation
 *     flag per beat waited before the call, carried into the outcome.
 *
 * Tier of record (spec): PLUS + FF packet owners — pathway "ff1",
 * tier "plus", served through labAllowed like every Lab activity.
 */
import type { LabRadioField } from "./lab-data";
import { scoreTransmission } from "./lab-core";

export const ACT2_RULE = "Your department's format governs — this trainer teaches the elements, your SOP is the standard.";
export const CLOSING_FRAME = "Training aid — your department's MAYDAY policy is the standard.";

export interface MaydayBeatB1 {
  /** Visual banner for the beat's sound cue — no information by audio alone. */
  banner: string;
  /** The scripted beat text. */
  prompt: string;
  /** Label of the scripted "wait" choice at this beat. */
  waitLabel: string;
  /** Feed line shown when the student waits. */
  waitOut: string;
  /** What declaring at this beat classifies as. Never "wrong". */
  declareVerdict: "clean" | "late";
  /** Scripted note carried into the summary when declaring here. */
  declareNote: string;
  /** Scripted flag text (late / compound) when declaring here, if any. */
  lateFlag?: string;
  /** Scripted named miss drawn by WAITING at this beat, if any (S4 beat 2). */
  namedMiss?: string;
}

export interface MaydayChainNodeB1 {
  prompt: string;
  goodLabel: string;
  goodOut: string;
  /** A second acceptable pick (S3's self-cut AFTER the call). */
  altGood?: { label: string; out: string };
  /** Scripted chain shortening: taking the alt pick completes the
   *  phase the intervening nodes serve — play resumes at this node
   *  index (S3's self-cut, "can shorten the chain"). */
  altShortensTo?: number;
  branchLabel: string;
  branchOut: string;
  /** The scripted deterministic taught cost of the branch pick. */
  branchCost: string;
  /** S4's split-exits branch: accountability failure — rewinds to this node. */
  rewind?: boolean;
}

/** A builder field: LabRadioField plus an optional scripted trap note that
 *  prints in the readout when that exact option is picked. */
export interface MaydayFieldB1 extends LabRadioField {
  trap?: { option: number; note: string };
}

export interface MaydayScenarioB1 {
  id: string;
  pathway: "ff1";
  tier: "plus";
  title: string;
  pair: string;
  pairline: string;
  /** The scripted setup, printed at the intro. */
  brief: string;
  domain: string;
  beats: MaydayBeatB1[];
  /** Scripted outcome when the student never declares. */
  neverDeclaredOutcome: string;
  /** Scripted commendation for an earliest-beat declaration (S2), if any. */
  commendation?: string;
  /** Scripted hesitation cost (S3): scored when a declaration follows
   *  self-rescue waits yet is itself clean — declare first, then work
   *  the problem. A late declaration's own flag already carries the
   *  cost in its text, so the flag is never doubled. */
  hesitationFlag?: string;
  /** Scripted Act-3 degradation (S2): "each beat waited degrades the
   *  Act 3 chain" — one flag per beat waited before the call. */
  chainDegradationFlag?: string;
  lunar: MaydayFieldB1[];
  ucan: MaydayFieldB1[];
  /** Format-independent radio-discipline field, scored with either format. */
  radio: MaydayFieldB1;
  /** The model transmission (S1 verbatim; S2–S4 composed from the
   *  scripts' named elements — disclosed authored layer). */
  model: string;
  chain: MaydayChainNodeB1[];
  /** Scripted debrief lines, verbatim. */
  debrief: string[];
  /** Scripted source line. */
  sources: string;
}

/* ------------------------------------------------------------------ */
/* Pure run machinery — the component and the harness drive THESE.     */
/* ------------------------------------------------------------------ */

export interface Act1State { beat: number; declared: boolean; declareBeat: number; flags: string[]; over: boolean }
export function act1Start(): Act1State { return { beat: 0, declared: false, declareBeat: -1, flags: [], over: false }; }

export function act1Choose(sc: MaydayScenarioB1, st: Act1State, choice: "declare" | "wait"): Act1State {
  if (st.over) return st;
  const b = sc.beats[st.beat];
  if (choice === "declare") {
    const flags = [...st.flags];
    if (b.lateFlag) flags.push(b.lateFlag);
    if (st.beat === 0 && sc.commendation) flags.push(sc.commendation);
    // Scripted hesitation cost (S3): the declaration follows self-rescue
    // waits (st.beat counts them) yet is itself clean. A late
    // declaration's own flag already names this cost — never doubled.
    if (st.beat > 0 && b.declareVerdict === "clean" && sc.hesitationFlag) flags.push(sc.hesitationFlag);
    return { beat: st.beat, declared: true, declareBeat: st.beat, flags, over: true };
  }
  const flags = [...st.flags];
  if (b.namedMiss) flags.push(b.namedMiss);
  const last = st.beat + 1 >= sc.beats.length;
  return { beat: last ? st.beat : st.beat + 1, declared: false, declareBeat: -1, flags, over: last };
}

export type DeclareClass = "clean" | "late" | "never";
export function classifyDeclare(sc: MaydayScenarioB1, st: Act1State): { cls: DeclareClass; note: string } {
  if (!st.declared) return { cls: "never", note: sc.neverDeclaredOutcome };
  const b = sc.beats[st.declareBeat];
  return { cls: b.declareVerdict, note: b.declareNote };
}

export type ChainPick = "good" | "alt" | "branch";
export interface ChainState { node: number; picks: ChainPick[]; /** the node each pick was made at (parallel to picks; a shortened chain skips) */ nodes: number[]; flags: string[]; done: boolean }
export function chainStart(): ChainState { return { node: 0, picks: [], nodes: [], flags: [], done: false }; }

export function chainChoose(sc: MaydayScenarioB1, st: ChainState, pick: ChainPick): ChainState {
  if (st.done) return st;
  const n = sc.chain[st.node];
  // Tolerate a pre-shortening saved state (no nodes array): without a
  // shortening pick every recorded pick sits at its own index.
  const nodes = st.nodes && st.nodes.length === st.picks.length ? st.nodes : st.picks.map((_, i) => i);
  if (pick === "branch" && n.rewind) {
    // Accountability failure: flag it, state the lesson, rewind to the door.
    return { node: st.node, picks: [...st.picks], nodes: [...nodes], flags: [...st.flags, n.branchCost], done: false };
  }
  const flags = pick === "branch" ? [...st.flags, n.branchCost] : [...st.flags];
  const picks = [...st.picks, pick];
  const nextNodes = [...nodes, st.node];
  if (pick === "alt" && n.altShortensTo !== undefined) {
    // Scripted shortening (S3's self-cut): the pick completes the
    // entrapment phase the intervening nodes serve — play resumes at
    // the target node and the chain is shorter, as the scripts write.
    return { node: n.altShortensTo, picks, nodes: nextNodes, flags, done: n.altShortensTo >= sc.chain.length };
  }
  const node = st.node + 1;
  return { node, picks, nodes: nextNodes, flags, done: node >= sc.chain.length };
}

/** The fields scored for a run: the unscored format marker (the estate's
 *  scoreTransmission convention), the chosen format's elements, and the
 *  format-independent radio-discipline field. */
export function fieldsFor(sc: MaydayScenarioB1, format: "LUNAR" | "UCAN"): MaydayFieldB1[] {
  const fmt: MaydayFieldB1 = {
    id: "format", element: "Transmission format", label: "Format",
    options: ["LUNAR", "UCAN"], truth: format === "LUNAR" ? 0 : 1,
  };
  return [fmt, ...(format === "LUNAR" ? sc.lunar : sc.ucan), sc.radio];
}

export interface MaydayRunB1 {
  act1: Act1State;
  format: "LUNAR" | "UCAN" | null;
  answers: Record<string, number | number[] | null>;
  chain: ChainState;
}

export interface MaydayOutcomeB1 {
  declared: boolean;
  declareClass: DeclareClass;
  declareNote: string;
  act1Flags: string[];
  transmission: ReturnType<typeof scoreTransmission> | null;
  trapNotes: string[];
  chain: { node: number; pick: ChainPick }[];
  costFlags: string[];
  /** Scripted Act-3 degradation (S2): one flag per beat waited before
   *  the call — the state the chain is in when the student reaches it. */
  chainDegradation: string[];
  /** A run is "clean" for the device record when the call was clean,
   *  the transmission covered every scored element, the chain carries
   *  no taught-cost flag, and no scripted hesitation or degradation
   *  cost attaches. */
  clean: boolean;
  debrief: string[];
  sources: string;
  closingFrame: string;
}

export function evaluateRun(sc: MaydayScenarioB1, run: MaydayRunB1): MaydayOutcomeB1 {
  const dc = classifyDeclare(sc, run.act1);
  let transmission: MaydayOutcomeB1["transmission"] = null;
  const trapNotes: string[] = [];
  if (run.act1.declared && run.format) {
    const fields = fieldsFor(sc, run.format);
    transmission = scoreTransmission(fields, run.answers);
    for (const f of fields) {
      if (f.trap && run.answers[f.id] === f.trap.option) trapNotes.push(f.trap.note);
    }
  }
  const nodesOk = run.chain.nodes && run.chain.nodes.length === run.chain.picks.length;
  const chain = run.chain.picks.map((pick, i) => ({ node: nodesOk ? run.chain.nodes[i] : i, pick }));
  const costFlags = [...run.chain.flags];
  // Scripted degradation (S2): each beat waited before the call
  // degrades the chain — derived deterministically from the declare
  // beat (declareBeat counts the waits before it).
  const chainDegradation: string[] = [];
  if (sc.chainDegradationFlag && run.act1.declared) {
    for (let i = 0; i < run.act1.declareBeat; i++) chainDegradation.push(sc.chainDegradationFlag);
  }
  const hesitation = !!sc.hesitationFlag && run.act1.flags.includes(sc.hesitationFlag);
  const clean = dc.cls === "clean" && !!transmission && transmission.hit === transmission.total &&
    costFlags.length === 0 && trapNotes.length === 0 && chainDegradation.length === 0 && !hesitation;
  return {
    declared: run.act1.declared,
    declareClass: dc.cls,
    declareNote: dc.note,
    act1Flags: [...run.act1.flags],
    transmission,
    trapNotes,
    chain,
    costFlags,
    chainDegradation,
    clean,
    debrief: sc.debrief,
    sources: sc.sources,
    closingFrame: CLOSING_FRAME,
  };
}

/** Every choice the scoring path can mark, enumerated for the harness's
 *  declaration invariant: Act-1 choices carry their kind, so the proof
 *  that no declaration is ever scored wrong is a census, not a sample.
 *  Builder/chain choices are scored by element/pick, never by act. */
export function enumerateAct1Choices(sc: MaydayScenarioB1): { beat: number; kind: "declare" | "wait"; label: string }[] {
  const out: { beat: number; kind: "declare" | "wait"; label: string }[] = [];
  sc.beats.forEach((b, i) => {
    out.push({ beat: i, kind: "declare", label: "Declare the MAYDAY now" });
    out.push({ beat: i, kind: "wait", label: b.waitLabel });
  });
  return out;
}

/* ------------------------------------------------------------------ */
/* S1 — LOW AIR, MID-TASK (the VC-04 scenario, cured doctrine)         */
/* ------------------------------------------------------------------ */

const S1: MaydayScenarioB1 = {
  id: "mayday-s1",
  pathway: "ff1",
  tier: "plus",
  title: "MAYDAY Transmitter — Low Air, Mid-Task",
  pair: "LAB-F",
  pairline: "MAYDAY Transmitter · Script Batch 1 — the VC-04 scenario, cured doctrine.",
  brief: "Two-person crew, primary search, second floor of a single-family home, moderate smoke, victim reported. You are the nozzleman's partner on the search team. Air check discipline has been running: last check 2,400 psi.",
  domain: "MAYDAY Transmitter",
  beats: [
    {
      banner: "♪ One PASS chirp — your partner, in the next room",
      prompt: "Your partner's PASS chirps once in the next room — he's stopped moving to free a boot from debris. Conditions steady.",
      waitLabel: "Hold the call — get to your partner first",
      waitOut: "You move to your partner and help free the boot. The gauge clock keeps running.",
      declareVerdict: "clean",
      declareNote: "Declared at Beat 1 — acceptable, and never scored wrong. The call goes in while you still have air and options.",
    },
    {
      banner: "Gauge check — on the clock",
      prompt: "You check your gauge on the clock: 1,350 psi — lower than your mental math said, and the room you came through is now banking down. Your partner is back with you. The trained move is forming: the exit decision belongs to the lowest bottle and gets made NOW, not at the alarm.",
      waitLabel: "Hold the call — start out and call on the way",
      waitOut: "You start for the stairs without the call in. The room behind you keeps banking down.",
      declareVerdict: "clean",
      declareNote: "Declared at Beat 2 — clean. The exit decision was made by the lowest bottle, now, not at the alarm.",
    },
    {
      banner: "♪♪ LOW-AIR ALARM — your bottle",
      prompt: "Your low-air alarm activates while you are still two rooms from the stairs.",
      waitLabel: "Hold the call — you are almost at the stairs",
      waitOut: "No call goes in. The alarm keeps sounding, two rooms from the stairs.",
      declareVerdict: "late",
      declareNote: "Declared at Beat 3 — the call itself is still the right act; the lateness is the cost of the beats waited. The debrief names it.",
      lateFlag: "Late declaration — if your low-air alarm is sounding, you should already be out or almost out. The alarm is an air emergency, not an exit signal.",
    },
  ],
  neverDeclaredOutcome: "No call was ever made. The scenario ends the way the script writes it: the crew is overdue at PAR — the worst outcome in this trainer.",
  lunar: [
    { id: "location", element: "Location", label: "Location — where you are in the building",
      options: ["Division 2, second floor rear bedroom", "The street address of the house", "Somewhere upstairs"], truth: 0,
      trap: { option: 1, note: "Trap (scripted): the address is not your location — Command needs where you are in the building." } },
    { id: "unit", element: "Unit", label: "Unit",
      options: ["Engine 31 search team", "The second-due engine", "Command"], truth: 0 },
    { id: "name", element: "Name", label: "Name",
      options: ["Firefighter + your name", "Your partner's name only", "No name — the unit is enough"], truth: 0 },
    { id: "assignment-air", element: "Assignment / Air", label: "Assignment / Air",
      options: ["Primary search, my partner and I are exiting — air low, 1,350 and dropping", "Primary search, my partner and I are exiting", "Primary search — we are continuing the search"], truth: 0,
      trap: { option: 1, note: "Trap (scripted): the air was left out of the call — in this scenario, the air is the whole point of the call." } },
    { id: "resources", element: "Resources needed", label: "Resources needed — what you need",
      options: ["The stairwell kept clear and a crew at the top of the stairs", "Send help", "Another hoseline to the second floor"], truth: 0,
      trap: { option: 1, note: "Trap (scripted): “send help” names no need — the call has to say what you need." } },
  ],
  ucan: [
    { id: "unit", element: "Unit", label: "Unit",
      options: ["Engine 31 search team", "The second-due engine", "Command"], truth: 0 },
    { id: "conditions", element: "Conditions", label: "Conditions",
      options: ["Air low — 1,350 psi and dropping; the room we came through is banking down", "Conditions are fine", "There is smoke on the second floor"], truth: 0 },
    { id: "actions", element: "Actions", label: "Actions",
      options: ["Exiting together by the stairs — the lowest bottle sets the pace", "Continuing the search", "Splitting up to cover more rooms"], truth: 0 },
    { id: "needs", element: "Needs", label: "Needs — what you need",
      options: ["The stairwell kept clear and a crew at the top of the stairs", "Send help", "Another hoseline to the second floor"], truth: 0,
      trap: { option: 1, note: "Trap (scripted): “send help” names no need — the call has to say what you need." } },
  ],
  radio: { id: "radio", element: "Radio discipline", label: "Radio discipline — Command repeats emergency traffic back to you. You:",
    options: ["Acknowledge the repeat and confirm it", "Keep moving — no reply needed", "Repeat back only part of it"], truth: 0 },
  model: "Mayday, Mayday, Mayday — Division 2, second floor rear bedroom — Engine 31 search team — Firefighter [name] — primary search, my partner and I are exiting — air low, 1,350 and dropping — need the stairwell kept clear and a crew at the top of the stairs.",
  chain: [
    { prompt: "Command repeats your mayday back to you.",
      goodLabel: "Acknowledge the repeat-back", goodOut: "Acknowledged — Command knows the traffic landed.",
      branchLabel: "Start moving without acknowledging", branchOut: "You move on unacknowledged traffic.",
      branchCost: "Radio discipline miss: the repeat-back went unacknowledged — Command does not know you heard." },
    { prompt: "The room is not finished. Your partner's bottle is now the lowest on the crew.",
      goodLabel: "Exit together now — the lowest bottle sets the pace", goodOut: "The crew turns for the stairs together, on the lowest bottle.",
      branchLabel: "Finish sweeping this room first", branchOut: "You stay to finish the room.",
      branchCost: "Scripted cost: the chain degrades — your partner's bottle becomes the lowest and the exit tightens." },
    { prompt: "Orientation, on the way out.",
      goodLabel: "Wall contact to the door, hoseline hand-over-hand to the stairs", goodOut: "Reference held the whole way out.",
      branchLabel: "Cut across the open room from memory", branchOut: "You cross on memory.",
      branchCost: "Orientation is a maintained reference, not a memory — the crossing spends the reference." },
    { prompt: "At the stairs.",
      goodLabel: "Report out, PASS reset, PAR", goodOut: "Reported out, PASS reset, PAR complete — the mayday is closed.",
      branchLabel: "Head down without reporting", branchOut: "You descend unreported.",
      branchCost: "PAR is how Command knows the mayday is closed — an unreported exit leaves the rescue running." },
  ],
  debrief: ["Exit together, before the alarm. If your low-air alarm is going off, you should be out or almost out."],
  sources: "L-19 (IFSTA FF1, pp. 234/456/458/49) · L-03 (mayday is department-defined, FF2 Ch. 1, p. 38).",
};

/* ------------------------------------------------------------------ */
/* S2 — LOST ORIENTATION IN A LARGE-AREA SEARCH                        */
/* ------------------------------------------------------------------ */

const S2: MaydayScenarioB1 = {
  id: "mayday-s2",
  pathway: "ff1",
  tier: "plus",
  title: "MAYDAY Transmitter — Lost Orientation, Large-Area Search",
  pair: "LAB-F",
  pairline: "MAYDAY Transmitter · Script Batch 1 — orientation is a maintained reference, not a memory.",
  brief: "Commercial occupancy, wide-open floor plate, search on a rope bag / wall pattern off the entry point. Visibility zero. You have been on the left-hand wall pattern for what feels like longer than the plan said.",
  domain: "MAYDAY Transmitter",
  beats: [
    {
      banner: "Wall contact unbroken — the mental picture is gone",
      prompt: "You realize you have lost your mental picture of where the entry point sits relative to you. Your wall contact is unbroken; air is good (2,900). Lost orientation IS a mayday criterion in most SOPs — the early declaration is the trained answer; “re-orient first” is available and costs time.",
      waitLabel: "Re-orient first — work the pattern back",
      waitOut: "You work the pattern, spending time and air on a picture that is already gone.",
      declareVerdict: "clean",
      declareNote: "Declared at Beat 1 — clean, and commended in the debrief.",
    },
    {
      banner: "Tool sweep — no wall where the pattern says one should be",
      prompt: "A sweep of your tool finds no wall where the pattern says one should be — you have drifted off the wall into open floor. Air 2,600.",
      waitLabel: "Hold the call — sweep wider for the wall",
      waitOut: "You sweep wider, off the wall, in open floor.",
      declareVerdict: "clean",
      declareNote: "Declared at Beat 2 — the call goes in while air and options remain.",
    },
    {
      banner: "♪ Partner's voice — farther than it should sound",
      prompt: "Your partner's voice sounds farther than it should. The rope, if you were on one, is not in your hand.",
      waitLabel: "Hold the call — move toward the voice",
      waitOut: "No call goes in; the separation grows in the dark.",
      declareVerdict: "late",
      declareNote: "Declared at Beat 3 — the call is still the right act; the lateness now carries the compound flag.",
      lateFlag: "Late declaration, compound: orientation lost + crew separation.",
    },
  ],
  neverDeclaredOutcome: "No call was ever made. A lost crew that does not declare leaves the rescue with nothing to work from — the worst outcome in this trainer.",
  commendation: "Commended: lost orientation is a mayday — you called it while you still had air and options.",
  chainDegradationFlag: "Chain degraded (scripted): each beat waited degrades the chain — the search box is wider and RIT arrival longer than they needed to be.",
  lunar: [
    { id: "location", element: "Location — last known reference", label: "Location — your last known reference",
      options: ["Last reference was the entry door, left-hand pattern, approximately 60 feet in — current position unknown", "I am at the rear stockroom door", "Somewhere in the middle of the floor"], truth: 0,
      trap: { option: 1, note: "Worst miss (scripted): a confident invented location sends rescue the wrong way — unknown is stated as unknown." } },
    { id: "unit", element: "Unit", label: "Unit",
      options: ["Search team off the entry point", "The truck company", "Command"], truth: 0 },
    { id: "name", element: "Name", label: "Name",
      options: ["Firefighter + your name", "Your partner's name only", "No name — the unit is enough"], truth: 0 },
    { id: "assignment-air", element: "Assignment / Air", label: "Assignment / Air",
      options: ["Large-area search — air 2,600", "Large-area search", "Ventilation — air 2,600"], truth: 0,
      trap: { option: 1, note: "The air was left out of the call — the rescuers time their work by your bottle." } },
    { id: "resources", element: "Resources needed", label: "Resources needed — what you need",
      options: ["A search line / crew to my last reference", "Send help", "A second team to start from the other side"], truth: 0,
      trap: { option: 1, note: "Trap (scripted): “send help” names no need — the call has to say what you need." } },
  ],
  ucan: [
    { id: "unit", element: "Unit", label: "Unit",
      options: ["Search team off the entry point", "The truck company", "Command"], truth: 0 },
    { id: "conditions", element: "Conditions", label: "Conditions — what changed",
      options: ["Off the wall into open floor; last reference was the entry door, left-hand pattern, approximately 60 feet in; partner contact voice-only", "I am at the rear stockroom door", "Conditions are fine"], truth: 0,
      trap: { option: 1, note: "Worst miss (scripted): a confident invented location sends rescue the wrong way — unknown is stated as unknown." } },
    { id: "actions", element: "Actions", label: "Actions",
      options: ["Stopped, holding position, conserving air — PASS cycling to full alarm", "Still searching for the wall while moving", "Heading back the way I think we came"], truth: 0 },
    { id: "needs", element: "Needs", label: "Needs — what you need",
      options: ["A search line / crew to my last reference", "Send help", "A second team to start from the other side"], truth: 0,
      trap: { option: 1, note: "Trap (scripted): “send help” names no need — the call has to say what you need." } },
  ],
  radio: { id: "radio", element: "Radio discipline", label: "Radio discipline — Command repeats emergency traffic back to you. You:",
    options: ["Acknowledge the repeat and confirm it", "Keep moving — no reply needed", "Repeat back only part of it"], truth: 0 },
  model: "Mayday, Mayday, Mayday — search team off the entry point — last reference was the entry door, left-hand pattern, approximately 60 feet in — I am off the wall in open floor, current position unknown — partner contact voice-only — air 2,600 — need a search line and a crew to my last reference.",
  chain: [
    { prompt: "You have declared. The RIT is coming. Your air and your position are what they have to work with.",
      goodLabel: "STOP moving — hold position", goodOut: "Stopped. The search area stops growing.",
      branchLabel: "Keep searching for the wall while moving", branchOut: "You keep moving, hunting the wall.",
      branchCost: "Scripted cost: the search box widens and RIT arrival lengthens — movement without a reference spends the air and grows the search area." },
    { prompt: "While you wait, you are the RIT's best signal.",
      goodLabel: "Get low, conserve, PASS to full alarm in cycles", goodOut: "Low, conserving — the PASS cycles give the RIT your sound.",
      branchLabel: "Stay up and shout continuously", branchOut: "You shout on, standing.",
      branchCost: "Shouting spends the air the PASS alarm speaks with — the cycles are what give the RIT your sound." },
    { prompt: "Your tool sweep finds a wall. Following it reaches a door.",
      goodLabel: "Follow it to the door — and CALL THE CHANGE to Command before moving on it", goodOut: "The change is called in before you move — the crew works from your new reference.",
      branchLabel: "Move on the new reference without calling it in", branchOut: "You move on the door without a call.",
      branchCost: "Call the change of position — an uncalled move sends the crew to where you were." },
    { prompt: "The crew reaches you on the line.",
      goodLabel: "Exit together on the line, timed by the lowest bottle of the combined group", goodOut: "Out together on the line, on the group's lowest bottle.",
      branchLabel: "Exit on your own — your air is better", branchOut: "You start out alone.",
      branchCost: "Crews exit together — the combined group's lowest bottle rules, not the best one." },
  ],
  debrief: ["Orientation is a maintained reference, not a memory — wall contact, hoseline/search line back to the entry point, and call the change of position."],
  sources: "L-05 (FF1 Ch. 11, pp. 456/464/465/478) · L-07 (acknowledge + repeat emergency traffic, FF1 Ch. 3, pp. 80/85).",
};

/* ------------------------------------------------------------------ */
/* S3 — ENTANGLEMENT                                                   */
/* ------------------------------------------------------------------ */

const S3: MaydayScenarioB1 = {
  id: "mayday-s3",
  pathway: "ff1",
  tier: "plus",
  title: "MAYDAY Transmitter — Entanglement",
  pair: "LAB-F",
  pairline: "MAYDAY Transmitter · Script Batch 1 — declare first, then work the problem.",
  brief: "Basement, residential, fire above you on the first floor you passed through. Ceiling wires and duct straps have come down in the heat. You pushed through a doorway into a utility room to check a reported occupant space.",
  domain: "MAYDAY Transmitter",
  beats: [
    {
      banner: "A snag at the turn — SCBA frame caught",
      prompt: "A wire snags your SCBA frame as you turn. One pull doesn't free it. Air 2,100. Entanglement that doesn't clear on the first controlled attempt is the call.",
      waitLabel: "Work the wire free first — then decide",
      waitOut: "You work the wire silently. Help cannot start toward you — the call does not exist yet.",
      declareVerdict: "clean",
      declareNote: "Declared at Beat 1 — clean. The call exists before the self-rescue work starts.",
    },
    {
      banner: "The wrap seats deeper — regulator hose in it now",
      prompt: "The harder pull seats the wire deeper; your regulator hose is now in the wrap. Your partner is at the doorway, six feet and a world away.",
      waitLabel: "One more pull — it almost moved",
      waitOut: "Another pull, silently, with the exit route degrading above you.",
      declareVerdict: "clean",
      declareNote: "Declared at Beat 2 — help is now coming while you work the problem.",
    },
    {
      banner: "Heat pushing down the stairwell — your exit route degrading",
      prompt: "Conditions above push heat down the stairwell; your exit route is degrading while you work the problem silently.",
      waitLabel: "Keep working it — you can feel it loosening",
      waitOut: "No call goes in while the stairwell heats.",
      declareVerdict: "late",
      declareNote: "Declared at Beat 3 — the call is still the right act; the lateness now carries the compound flag.",
      lateFlag: "Late declaration, compound: entanglement + degrading exit. Self-rescue attempts before declaring are the hesitation cost this scenario exists to train out.",
    },
  ],
  neverDeclaredOutcome: "No call was ever made. Help cannot start toward you until the call exists — the worst outcome in this trainer.",
  hesitationFlag: "Hesitation cost (scripted): self-rescue attempts before declaring — declare first, then work the problem with help coming.",
  lunar: [
    { id: "location", element: "Location", label: "Location — where you are in the building",
      options: ["Basement utility room", "The street address of the house", "The first floor"], truth: 0,
      trap: { option: 1, note: "Trap (scripted): the address is not your location — the crew needs the basement utility room." } },
    { id: "unit", element: "Unit", label: "Unit",
      options: ["Engine 31 search team", "The second-due engine", "Command"], truth: 0 },
    { id: "name", element: "Name", label: "Name",
      options: ["Firefighter + your name", "Your partner's name only", "No name — the unit is enough"], truth: 0 },
    { id: "assignment-air", element: "Assignment / Air", label: "Assignment / Air",
      options: ["Checking a reported occupant space — air 2,100", "Checking a reported occupant space", "Primary search, second floor — air 2,100"], truth: 0 },
    { id: "nature", element: "Entanglement — exact nature", label: "What has you — the exact nature",
      options: ["Wire around my SCBA and regulator hose", "A fallen duct strap across my legs", "Debris on my legs"], truth: 0 },
    { id: "mobility", element: "Mobility", label: "Mobility",
      options: ["I am stationary, cannot self-extricate", "I can still move a little", "I am free and moving"], truth: 0 },
    { id: "resources", element: "Resources needed", label: "Resources needed — what you need",
      options: ["A crew with wire cutters to the basement utility room", "Send help", "Another crew to the first floor"], truth: 0,
      trap: { option: 1, note: "Trap (scripted): “send help” with no needs — the RIT arrives without the tool the scenario told you mattered." } },
  ],
  ucan: [
    { id: "unit", element: "Unit", label: "Unit",
      options: ["Engine 31 search team", "The second-due engine", "Command"], truth: 0 },
    { id: "conditions", element: "Conditions", label: "Conditions",
      options: ["Wire around my SCBA and regulator hose; I am stationary, cannot self-extricate; heat pushing down the stairwell", "I am stuck on something", "The basement is smoky"], truth: 0 },
    { id: "actions", element: "Actions", label: "Actions",
      options: ["Holding still, protecting my regulator, controlling my breathing", "Still trying to pull free", "Crawling toward the door"], truth: 0 },
    { id: "needs", element: "Needs", label: "Needs — what you need",
      options: ["A crew with wire cutters to the basement utility room", "Send help", "Another crew to the first floor"], truth: 0,
      trap: { option: 1, note: "Trap (scripted): “send help” with no needs — the RIT arrives without the tool the scenario told you mattered." } },
  ],
  radio: { id: "radio", element: "Radio discipline", label: "Radio discipline — Command repeats emergency traffic back to you. You:",
    options: ["Acknowledge the repeat and confirm it", "Keep working — no reply needed", "Repeat back only part of it"], truth: 0 },
  model: "Mayday, Mayday, Mayday — basement utility room — Engine 31 search team — Firefighter [name] — wire around my SCBA and regulator hose — I am stationary, cannot self-extricate — air 2,100 — need a crew with wire cutters to the basement utility room.",
  chain: [
    { prompt: "The call is in. The wire is still on you.",
      goodLabel: "STOP thrashing — hold still and work the problem controlled", goodOut: "Still. The wrap stops tightening.",
      altGood: { label: "Cut the wire yourself with the tool in your pocket — now that the call is in",
        out: "Cut free by your own hand — after the call. The scenario rewards declaring first and self-rescue second, in that order, and the chain shortens." },
      altShortensTo: 3,
      branchLabel: "Keep pulling and twisting to get free", branchOut: "You pull and twist at the wrap.",
      branchCost: "Scripted cost: movement tightens wire wraps." },
    { prompt: "Your regulator hose is in the wrap. Breathing is the problem now.",
      goodLabel: "Protect the airway/regulator first, control breathing, air-conservation posture", goodOut: "Airway protected, breathing controlled — the bottle lasts.",
      branchLabel: "Work the wire with both hands, regulator loose", branchOut: "Both hands on the wire; the regulator hangs loose.",
      branchCost: "The airway is protected first — a displaced regulator ends the call." },
    { prompt: "The crew is coming down. They are navigating by sound and your reports.",
      goodLabel: "Guide the crew in by voice/PASS cycles; update Command on air at each check, on the clock", goodOut: "Voice, PASS cycles, air on the clock — the crew walks your reports in.",
      branchLabel: "Stay quiet to save air — let them find you", branchOut: "You go silent and wait.",
      branchCost: "Voice and PASS cycles are how the crew finds you; air updates on the clock are how Command times the rescue." },
    { prompt: "Cut free. The stairwell is still your way out.",
      goodLabel: "Exit together, lowest bottle rules — and report the wire field on the way out", goodOut: "Out together on the lowest bottle; the wire field is reported for the next crew.",
      branchLabel: "Exit alone and skip the wire-field report", branchOut: "You head out alone, saying nothing about the wires.",
      branchCost: "The next crew walks into the same wire field unwarned." },
  ],
  debrief: ["Declare first, then work the problem — help cannot start toward you until the call exists. Mayday format is department-defined; the elements travel."],
  sources: "L-03 (FF2 Ch. 1, p. 38) · L-19 (exit together, lowest bottle).",
};

/* ------------------------------------------------------------------ */
/* S4 — CONDITIONS DETERIORATE (TI LIMITS)                             */
/* ------------------------------------------------------------------ */

const S4: MaydayScenarioB1 = {
  id: "mayday-s4",
  pathway: "ff1",
  tier: "plus",
  title: "MAYDAY Transmitter — Conditions Deteriorate (TI Limits)",
  pair: "LAB-F",
  pairline: "MAYDAY Transmitter · Script Batch 1 — the TI extends your senses; it does not replace them.",
  brief: "First floor, working fire in the rear, you are on the attack team's backup position with the thermal imager. The TIC shows a readable picture and the officer is making decisions off your calls.",
  domain: "MAYDAY Transmitter",
  beats: [
    {
      banner: "TIC frame washing gray-white at the top — glove heat rising through your knees",
      prompt: "The TIC picture washes toward uniform gray-white at the top of the frame and your glove heat is rising through the knees of your gear — the ceiling layer is dropping and heating faster than the TIC's picture suggests at your angle. The TI is an aid: your senses are reporting deterioration the screen is flattening.",
      waitLabel: "Report the deterioration up and hold position",
      waitOut: "The report goes up. You hold position on the officer's calls — the screen still reads clean.",
      declareVerdict: "clean",
      declareNote: "Declared at Beat 1 — the deterioration was reported up and the call made while the exit margin was whole.",
    },
    {
      banner: "TIC on the glass-fronted cabinet: a clean reflection picture — rollover signs behind you",
      prompt: "The TIC, pointed at the glass-fronted cabinet and the polished door on the side wall, shows you a clean reflection picture — it cannot see through the glass or read the reflective surface; the “clear room” it seems to show is an artifact. Meanwhile rollover signs start in the hallway behind you — your exit.",
      waitLabel: "Trust the screen — call the room clear",
      waitOut: "You call the room clear off the reflection picture.",
      declareVerdict: "clean",
      declareNote: "Declared at Beat 2 — senses over the screen, with the exit margin going.",
      namedMiss: "Named miss (scripted): the TI cannot see through glass or reflective surfaces; it is an aid, never a replacement for senses or search technique.",
    },
    {
      banner: "Flashover precursors in the corridor — the primary exit's margin is closing",
      prompt: "Flashover precursors in the corridor cut your primary exit's margin. The mayday decision now belongs to the whole crew's position, not one firefighter's.",
      waitLabel: "Hold the call — the officer is weighing it",
      waitOut: "No call goes in while the corridor goes.",
      declareVerdict: "late",
      declareNote: "Declared at Beat 3 — the call is still the right act; the exit margin it was made with is the cost of the waits.",
      lateFlag: "Late declaration — the mayday decision belonged to the whole crew's position, and the exit margin closed while it waited.",
    },
  ],
  neverDeclaredOutcome: "No call was ever made. The crew's position deteriorated past its exit margin without a mayday on the air — the worst outcome in this trainer.",
  lunar: [
    { id: "location", element: "Location", label: "Location — where you are in the building",
      options: ["Division 1, first floor — backup position on the attack line", "The street address of the house", "The rear of the building"], truth: 0 },
    { id: "unit", element: "Unit", label: "Unit",
      options: ["Engine 31 attack team", "The second-due engine", "Command"], truth: 0 },
    { id: "name", element: "Name", label: "Name",
      options: ["Firefighter + your name", "The officer's name only", "No name — the unit is enough"], truth: 0 },
    { id: "assignment-air", element: "Assignment / Air", label: "Assignment / Air",
      options: ["Attack team backup with the thermal imager", "Attack team backup", "Search team, second floor"], truth: 0 },
    { id: "resources", element: "Resources needed", label: "Resources needed — what you need",
      options: ["A second line to the corridor / immediate evacuation of Division 1 — per Command's call", "Send help", "A fresh TIC battery"], truth: 0,
      trap: { option: 1, note: "Trap (scripted): “send help” names no need — the call has to say what you need." } },
  ],
  ucan: [
    { id: "unit", element: "Unit", label: "Unit",
      options: ["Engine 31 attack team", "The second-due engine", "Command"], truth: 0 },
    { id: "conditions", element: "Conditions", label: "Conditions — stressed first in a conditions mayday",
      options: ["Flashover precursors in the corridor, primary exit margin closing", "The TIC shows the room clear", "Conditions are holding"], truth: 0,
      trap: { option: 1, note: "The screen's “clear room” is a reflection artifact — the TI cannot see through glass or reflective surfaces." } },
    { id: "actions", element: "Actions", label: "Actions",
      options: ["Crew gathering at the door for accountability before the exit", "Continuing the attack", "Splitting to two exits"], truth: 0 },
    { id: "needs", element: "Needs", label: "Needs — what you need",
      options: ["A second line to the corridor / immediate evacuation of Division 1 — per Command's call", "Send help", "A fresh TIC battery"], truth: 0,
      trap: { option: 1, note: "Trap (scripted): “send help” names no need — the call has to say what you need." } },
  ],
  radio: { id: "radio", element: "Radio discipline", label: "Radio discipline — Command repeats emergency traffic. You:",
    options: ["Acknowledge and confirm your crew's accountability in the repeat", "Acknowledge — nothing about accountability", "No reply — you are busy"], truth: 0 },
  model: "Mayday, Mayday, Mayday — Division 1, first floor — Engine 31 attack team, backup position with the thermal imager — conditions: flashover precursors in the corridor, primary exit margin closing — need a second line to the corridor and immediate evacuation of Division 1, per Command's call.",
  chain: [
    { prompt: "At the door, the crew gathers. The corridor is going.",
      goodLabel: "Crew accountability at the door — nobody exits alone, lowest bottle sets pace", goodOut: "Accountability held at the door — the crew moves as a crew.",
      branchLabel: "Split to two exits — it is faster", branchOut: "The crew splits toward two exits.",
      branchCost: "Accountability failure (scripted): splitting to two exits — the scenario rewinds to the door with the lesson stated. Nobody exits alone.",
      rewind: true },
    { prompt: "The way out, on the line.",
      goodLabel: "Hoseline as the orientation reference out, wall contact, call each landmark to Command", goodOut: "Reference held; every landmark called in on the way out.",
      branchLabel: "Move out freehand — the corridor is familiar", branchOut: "You move out freehand.",
      branchCost: "The hoseline is the reference — a familiar corridor under flashover precursors is not one." },
    { prompt: "The corridor goes. The primary exit is closed.",
      goodLabel: "The alternate exit is decided as a CREW, with Command informed before the move", goodOut: "One decision, made as a crew, Command informed before the move.",
      branchLabel: "Take the window alone — tell Command after", branchOut: "You go for the window alone.",
      branchCost: "The alternate-exit decision is made as a crew, with Command informed before the move — not after." },
    { prompt: "Exterior. The crew is out.",
      goodLabel: "PAR at the exterior, PASS reset, report what the TI missed", goodOut: "PAR complete — and what the TI missed is reported, so the debrief feeds the next crew.",
      branchLabel: "Skip the TI report — you are out, it is done", branchOut: "You let the TI report go.",
      branchCost: "The debrief feeds the next crew — what the TI missed is exactly the report." },
  ],
  debrief: ["Trust the heat on your knees over a flat screen: the TI extends your senses, it does not replace them."],
  sources: "L-04 (FF2 Ch. 1, p. 42 + Skill Sheet 1-3, p. 55 — TI limits, aid-not-replacement) · L-05 (orientation references) · L-19 (exit together, before the alarm).",
};

export const MAYDAY_BATCH1: MaydayScenarioB1[] = [S1, S2, S3, S4];
