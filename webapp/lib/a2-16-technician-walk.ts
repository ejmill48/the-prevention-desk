import walkJson from "../data/audit-activities/a2-16-technician-walk.json";

/**
 * A2-16 (Audit Wave, Batch 2) — "THE TECHNICIAN WALK": NFPA 470
 * Chapter 11's traversal as a Gate Circuits path (the Sets 1–4
 * form of record): ten gates in the chapter's own order — the
 * base the chapter builds on → Analyze → Plan → PPE select/use →
 * implementation in the ICS → control functions → rescue + decon
 * → evaluate/report → terminate → the chapter whole. The student
 * names each gate from the FULL name bank, from memory; `fn` is
 * the teaching line — the job the station does, and the one
 * consequence that makes it matter. The closer is five items
 * verbatim from the bank. Modes as staged: walk · recall.
 *
 * CONTENT OF RECORD: the Division's staged artifact (files/Audit
 * Wave - A2-16 TECHNICIAN WALK GATE CIRCUITS PATH (Staged) -
 * 2026-11-10.json · 10,471 B · sha256 d22d677b…) is copied
 * BYTE-IDENTICAL at data/audit-activities/a2-16-technician-
 * walk.json — ingested, never re-authored. Authoring record:
 * Division, Nov 10, 2026 (joint A2-04 + A2-16 record, af4f602e…).
 *
 * VERIFICATION CHAIN: PLI's check sustained the walk whole —
 * gate coverage reproduced 40 of 40 (the gates' keyedTo sets
 * total exactly 40 references, 40 distinct, the union exactly
 * haztech-001…040 against the verified tranche) and closers
 * verbatim 5 of 5. The tranche then BANKED at App
 * (hazmat-technician.json · sha256 5b6e2894…) and PLI's
 * re-verification of the banking landing released this build.
 * This seating re-proves both batteries against the BANKED
 * bytes (the banking moved only the reviewStatus fields): the
 * coverage union stands exactly the banked bank's 40 ids, and
 * every closer item stands byte-equal to its banked item
 * (q · o · a · n) — proven by this build's harness.
 *
 * FENCES, as sustained and preserved on the built face:
 *  - NO FIGURE PRINTS: no ERG value, distance, or threshold
 *    figure anywhere in the path (NH-TW-2) — PLI's fence scans
 *    over the source bank returned zero, and this path prints
 *    no figure the bank does not carry.
 *  - NO TECHNIQUE IS GATED: technique step-sequences stand in
 *    the NOT HELD register (NH-TW-1, behind GATE T-2), never
 *    gated on air; the specialty stations are named at frame
 *    grain inside Gate 10 only (NH-TW-3).
 *  - The fail-closed rule holds per gate: a station no verified
 *    stock keys stands in the register, never gated.
 *
 * FORM NOTE: the Gate Circuits engine of record (lib/lab-data.ts
 * LabCircuit) carries spatial gate coordinates; this artifact
 * carries none — coordinates/diagram are CD's and the build's
 * per the authoring record, and none was invented here. The
 * walk therefore seats by the dedicated-module pattern of its
 * Audit Wave siblings (A2-12 · A2-15): its own module, component
 * and route, the naming mechanic at list grain — traversal
 * order in walk mode, the fn lines re-ordered in recall mode —
 * with the generated registry untouched.
 *
 * SERVING STATE: the activity stands BUILT in the Lab at
 * /lab/technician-walk, HIDDEN behind LAUNCH_HIDDEN_LAB
 * (lib/launch-state.ts) inside the Lab batch gate as the line
 * stands — its route renders the honest withheld face until the
 * review chain's unhide act (deleting that entry) restores it.
 * Unhide is not this build's act.
 */

export interface TechWalkGate {
  gate: number;
  name: string;
  fn: string;
  keyedTo: string[];
}

export interface TechWalkCloserItem {
  id: string;
  domain: string;
  q: string;
  o: string[];
  a: number;
  n: string;
}

export interface TechWalkNotHeld {
  id: string;
  name: string;
  reason: string;
}

export interface TechWalkActivity {
  pathId: string;
  title: string;
  tier: string;
  form: string;
  basis: string;
  nameBank: string[];
  gates: TechWalkGate[];
  closer: TechWalkCloserItem[];
  notHeld: TechWalkNotHeld[];
  modes: string[];
}

export const TECH_WALK: TechWalkActivity =
  walkJson as unknown as TechWalkActivity;

/** The ten gates, in the chapter's traversal order. */
export const TECH_WALK_GATES: TechWalkGate[] = TECH_WALK.gates;

/** The full name bank of ten, as staged. */
export const TECH_WALK_NAME_BANK: string[] = TECH_WALK.nameBank;

/** The five verbatim bank closers, as staged. */
export const TECH_WALK_CLOSER: TechWalkCloserItem[] = TECH_WALK.closer;

/** The NOT HELD register — named on the face, never gated. */
export const TECH_WALK_NOT_HELD: TechWalkNotHeld[] = TECH_WALK.notHeld;

/* ------------------------------------------------------------------ */
/* Scoring — every scored interaction returns a complete feedback      */
/* object (the engine contract: a bare "WRONG" is unrenderable).       */
/* Elements: one naming per gate (10) + one pick per closer item (5).  */
/* ------------------------------------------------------------------ */

export interface TechWalkFeedback {
  correct: boolean;
  /** The gate's own name (naming elements) or the closer's keyed option text. */
  key: string;
  /** The teaching line: the gate's `fn`, or the closer item's explanation. */
  why: string;
}

export interface TechWalkElementResult {
  kind: "gate" | "closer";
  ref: string;
  pick: string | null;
  feedback: TechWalkFeedback;
}

export interface TechWalkScore {
  total: number;
  right: number;
  pct: number;
  band: "Mastered" | "Proficient" | "Developing" | "Needs review";
  elements: TechWalkElementResult[];
}

/** Score bands of record: <70 Needs review · 70–79 Developing ·
 *  80–89 Proficient · 90–100 Mastered. */
export function techWalkBand(pct: number): TechWalkScore["band"] {
  if (pct >= 90) return "Mastered";
  if (pct >= 80) return "Proficient";
  if (pct >= 70) return "Developing";
  return "Needs review";
}

export function scoreTechWalk(
  gatePicks: (string | null)[],
  closerPicks: (number | null)[],
): TechWalkScore {
  const elements: TechWalkElementResult[] = [];
  TECH_WALK_GATES.forEach((gate, i) => {
    const pick = gatePicks[i] ?? null;
    elements.push({
      kind: "gate",
      ref: `gate-${gate.gate}`,
      pick,
      feedback: {
        correct: pick === gate.name,
        key: gate.name,
        why: gate.fn,
      },
    });
  });
  TECH_WALK_CLOSER.forEach((item, i) => {
    const pickIdx = closerPicks[i] ?? null;
    const pick = pickIdx === null ? null : (item.o[pickIdx] ?? null);
    elements.push({
      kind: "closer",
      ref: item.id,
      pick,
      feedback: {
        correct: pickIdx === item.a,
        key: item.o[item.a],
        why: item.n,
      },
    });
  });
  const right = elements.filter((e) => e.feedback.correct).length;
  const total = elements.length;
  const pct = total === 0 ? 0 : Math.round((right / total) * 100);
  return { total, right, pct, band: techWalkBand(pct), elements };
}
