/**
 * Training Lab — activity lookup + access rule (Wave L1, Oct 18, 2026).
 * Data lives in the generated lib/lab-data.ts (two tier slices); this
 * module is the hand-written seam the Lab routes share.
 *
 * Access rule (design tier law): member activities need a signed-in free
 * account; PLUS activities open for PLUS members and for owners of the
 * pathway's Exam System (packet-owner scope) — Driver/Operator activities
 * have no products yet, so they are PLUS-only until the D/O desk sells.
 * Two product-scope arms stand beside the tier law: the Reading Smoke
 * module's standalone owners open the smoke kind outright, and the
 * Read the Door module's standalone owners open the door kind outright
 * (each catalog slug is the activity's own id — the training-module
 * family of record, Eric's rulings, Oct 31, 2026). Training Division
 * members reach both kinds through the membership's PLUS containment
 * (the membership is a PLUS-carrying slug in lib/entitlements) —
 * never a parallel arm.
 */
import { LAB_MEMBER, LAB_PLUS, type LabBottle, type LabCircuit, type LabKit, type LabMayday, type LabPack, type LabPlan, type LabRadio, type LabSizeup, type LabStudio, type LabTriage } from "./lab-data";
import { MAYDAY_BATCH1, type MaydayScenarioB1 } from "./mayday-batch1";
import { TIC_SETS, type TicSet } from "./tic-data";
import { SMOKE_SETS, type SmokeSet } from "./smoke-data";
import { INTERVIEW_SETS, type InterviewSet } from "./interview-data";
import { CALL_SETS, type CallSet } from "./call-data";
import { OCCUPANCY_SETS, type OccupancySet } from "./occupancy-data";
import { DOOR_SET, DOOR_SETS, type DoorSet } from "./door-data";
import { DOOR_STAGED_SCENES } from "./door-data-staged";
import type { ServerAccess } from "./entitlements.server";

/* ── READ THE DOOR — THE LOAD (Nov 12, 2026) ─────────────────────
 * Eric's accuracy pass cleared the authored plate set as staged
 * (passed whole, no scene struck — the 31 starter questions, the
 * Plate 1 key read (Q7) included), and DOOR_SET.scenes now points
 * at the staged file's exports: the load is an import, so the
 * passed bytes never move and never drift. The pointing is
 * assembled HERE, in the serving assembler, for one mechanical
 * reason: the staged scenes key their tool sets from
 * lib/door-data.ts's DOOR_TOOL_SETS at their own module init, so
 * lib/door-data.ts cannot import the staged file without a
 * module cycle that would evaluate the staged scenes before the
 * tool sets exist. This module imports both, in this order —
 * door-data completes, the staged file completes against it, and
 * the assignment below runs before any read — so every serving
 * consumer reads the one assembled DOOR_SET. (The TIC load could
 * point inside lib/tic-data.ts itself: its staged file imports
 * types only.) The set's gate record flipped to passed in
 * lib/door-data.ts with this act, and the route's launch-state
 * entry was deleted in the same act. */
DOOR_SET.scenes = DOOR_STAGED_SCENES;

export type LabActivity =
  | { kind: "pack"; tier: string; pathway: string; data: LabPack }
  | { kind: "circuit"; tier: string; pathway: string; data: LabCircuit }
  | { kind: "radio"; tier: string; pathway: string; data: LabRadio }
  | { kind: "bottle"; tier: string; pathway: string; data: LabBottle }
  | { kind: "triage"; tier: string; pathway: string; data: LabTriage }
  | { kind: "plan"; tier: string; pathway: string; data: LabPlan }
  | { kind: "mayday"; tier: string; pathway: string; data: LabMayday }
  | { kind: "maydaybatch"; tier: string; pathway: string; data: MaydayScenarioB1 }
  | { kind: "sizeup"; tier: string; pathway: string; data: LabSizeup }
  | { kind: "kit"; tier: string; pathway: string; data: LabKit }
  | { kind: "tic"; tier: string; pathway: string; data: TicSet }
  | { kind: "door"; tier: string; pathway: string; data: DoorSet }
  | { kind: "smoke"; tier: string; pathway: string; data: SmokeSet }
  | { kind: "interview"; tier: string; pathway: string; data: InterviewSet }
  | { kind: "call"; tier: string; pathway: string; data: CallSet }
  | { kind: "occupancy"; tier: string; pathway: string; data: OccupancySet };

export interface LabCard {
  id: string; kind: string; tier: string; pathway: string;
  title: string; blurb: string; pairline: string;
  /** LAB-13 cross-list label (M-1 fix, Oct 18, 2026): present when this
   *  activity's content belongs to one pathway and is cross-listed for
   *  another — the label travels with the card through the unlock path,
   *  so a cross-listed pack is never served as the borrower's own. */
  crossList?: string;
}

/** The Firefighter gear packs are Firefighter I content, cross-listed for
 *  Firefighter II (LAB-13): the FF-II pathway trains on the same gear its
 *  sheets examine. Every other activity serves only its own pathway. */
const CROSS_LIST: Record<string, string> = {
  ladder: "Firefighter I content — cross-listed for Firefighter II (LAB-13)",
  scba: "Firefighter I content — cross-listed for Firefighter II (LAB-13)",
  hose: "Firefighter I content — cross-listed for Firefighter II (LAB-13)",
  ppe: "Firefighter I content — cross-listed for Firefighter II (LAB-13)",
  bottle1: "Firefighter I content — cross-listed for Firefighter II (LAB-13)",
  bottle2: "Firefighter I content — cross-listed for Firefighter II (LAB-13)",
  bottle3: "Firefighter I content — cross-listed for Firefighter II (LAB-13)",
  con1: "Construction ID (LAB-G) — deliberate crossover: Firefighter I/II + Inspector ladder (SUBSTRATE on CFI Activity 11; JOB-SKILLS ONLY on ICC placements)",
  con2: "Construction ID (LAB-G) — deliberate crossover: Firefighter I/II + Inspector ladder (SUBSTRATE on CFI Activity 11; JOB-SKILLS ONLY on ICC placements)",
  con3: "Construction ID (LAB-G) — deliberate crossover: Firefighter I/II + Inspector ladder (SUBSTRATE on CFI Activity 11; JOB-SKILLS ONLY on ICC placements)",
  con4: "Construction ID (LAB-G) — deliberate crossover: Firefighter I/II + Inspector ladder (SUBSTRATE on CFI Activity 11; JOB-SKILLS ONLY on ICC placements)",
  con5: "Construction ID (LAB-G) — deliberate crossover: Firefighter I/II + Inspector ladder (SUBSTRATE on CFI Activity 11; JOB-SKILLS ONLY on ICC placements)",
};

function cards(slice: { packs: LabPack[]; circuits: LabCircuit[]; radios: LabRadio[]; bottles: LabBottle[]; triages: LabTriage[]; plans: LabPlan[]; maydays: LabMayday[]; sizeups: LabSizeup[]; kits: LabKit[] }, tier: string): LabCard[] {
  return [
    ...slice.packs.map((p) => ({ id: p.id, kind: "pack", tier, pathway: p.pathway, title: p.title, blurb: p.blurb, pairline: p.pairline, crossList: CROSS_LIST[p.id] })),
    ...slice.circuits.map((c) => ({ id: c.id, kind: "circuit", tier, pathway: c.pathway, title: c.title, blurb: c.blurb, pairline: c.pairline })),
    ...slice.radios.map((r) => ({ id: r.id, kind: "radio", tier, pathway: r.pathway, title: r.title, blurb: r.brief, pairline: r.pairline })),
    ...slice.bottles.map((bt) => ({ id: bt.id, kind: "bottle", tier, pathway: bt.pathway, title: bt.title, blurb: bt.blurb, pairline: bt.pairline, crossList: CROSS_LIST[bt.id] })),
    ...slice.triages.map((r) => ({ id: r.id, kind: "triage", tier, pathway: r.pathway, title: r.title, blurb: r.blurb, pairline: r.pairline })),
    ...slice.plans.map((r) => ({ id: r.id, kind: "plan", tier, pathway: r.pathway, title: r.title, blurb: r.blurb, pairline: r.pairline })),
    ...slice.maydays.map((r) => ({ id: r.id, kind: "mayday", tier, pathway: r.pathway, title: r.title, blurb: r.brief, pairline: r.pairline })),
    ...slice.sizeups.map((r) => ({ id: r.id, kind: "sizeup", tier, pathway: r.pathway, title: r.title, blurb: r.brief, pairline: r.pairline })),
    ...slice.kits.map((r) => ({ id: r.id, kind: "kit", tier, pathway: r.pathway, title: r.title, blurb: r.brief, pairline: r.pairline })),
  ];
}

/** Public copy for an activity (radios carry their intro as `brief`). */
export function activityCopy(a: LabActivity): { title: string; blurb: string; pairline: string } {
  if (a.kind === "radio" || a.kind === "mayday" || a.kind === "maydaybatch" || a.kind === "sizeup" || a.kind === "kit" || a.kind === "tic" || a.kind === "door" || a.kind === "smoke" || a.kind === "interview" || a.kind === "call" || a.kind === "occupancy") return { title: a.data.title, blurb: a.data.brief, pairline: a.data.pairline };
  return { title: a.data.title, blurb: a.data.blurb, pairline: a.data.pairline };
}
/* MAYDAY Script Batch 1 (S1–S4) rides beside the generated slices: the
 * scenarios are hand-written, script-faithful data (lib/mayday-batch1.ts),
 * PLUS tier + FF pathway per the spec of record — the same labAllowed
 * rule as every PLUS Lab activity. */
export const LAB_CARDS: LabCard[] = [
  ...cards(LAB_MEMBER, "member"), ...cards(LAB_PLUS, "plus"),
  ...MAYDAY_BATCH1.map((s) => ({ id: s.id, kind: "maydaybatch", tier: s.tier, pathway: s.pathway, title: s.title, blurb: s.brief, pairline: s.pairline })),
  /* Read the Imager (TIC, NFPA 1010 §7.3.3) rides beside the slices
   * the same way: hand-written data in lib/tic-data.ts, PLUS tier +
   * ff2 pathway — labAllowed resolves ff2 PLUS/packet-owner access
   * with no rule change. Its authored scenes stay empty behind the
   * Step 6 accuracy gate; the card exists from build start (Presence
   * Law) and the face states the gate honestly. */
  ...TIC_SETS.map((s) => ({ id: s.id, kind: "tic", tier: s.tier, pathway: s.pathway, title: s.title, blurb: s.brief, pairline: s.pairline })),
  /* Read the Door (forcible-entry reading, NFPA 1010 §6.3.4) rides
   * beside the slices on the same pattern: hand-written data in
   * lib/door-data.ts, PLUS tier + ff1 pathway — labAllowed resolves
   * ff1 PLUS/packet-owner access under the standing tier law, and
   * the module's standalone owners through the door arm below. Its
   * authored plate set passed the accuracy pass (Nov 12, 2026, the
   * shared (a)+(c) packet) and stands loaded — see the load note
   * at this file's head; the card exists from build start
   * (Presence Law) and the face states its state honestly. */
  ...DOOR_SETS.map((s) => ({ id: s.id, kind: "door", tier: s.tier, pathway: s.pathway, title: s.title, blurb: s.brief, pairline: s.pairline })),
  /* Reading Smoke (the `smoke` kind, blueprint ASSEMBLY 2026-10-31
   * §3/§7 — ruled whole by Eric Oct 31, 2026) rides beside the slices
   * the same way: hand-written data in lib/smoke-data.ts, PLUS tier +
   * ff1 pathway (its exam anchors are the FF-I three) — labAllowed
   * resolves PLUS/packet-owner access with no rule change. Its home
   * is the Lab's Size-Up family (§7 single home). Authored scenarios
   * stay empty behind the Step 5 accuracy gate; the card exists from
   * build start (Presence Law) and the face states the gate honestly. */
  ...SMOKE_SETS.map((s) => ({ id: s.id, kind: "smoke", tier: s.tier, pathway: s.pathway, title: s.title, blurb: s.brief, pairline: s.pairline })),
  /* The Assessment Interview (the `interview` kind — EMT
   * patient-assessment interactive, OPQRST & SAMPLE; design of
   * record Division Nov 6, 2026, PLI-discharged whole, SME-passed
   * as designed by Eric, Entry 4920) rides beside the slices the
   * same way: hand-written data in lib/interview-data.ts on the
   * smoke/door/tic pattern (lib/lab-data.ts is generated and bars
   * hand-edits). One card, member tier for the unit + Patient 1;
   * Patients 2–3 and the full element ledger are PLUS inside the
   * engine, on the design's §10 tier split as authored. Its door
   * stood hidden behind LAUNCH_HIDDEN_LAB at authoring; it was
   * recorded UNHIDDEN Nov 7, 2026 (lib/launch-state.ts — the
   * hidden set is {mark-stem, clear-path}) and serves at launch
   * state (comment conformed Nov 9, 2026, Visual Census VC-6). */
  ...INTERVIEW_SETS.map((s) => ({ id: s.id, kind: "interview", tier: s.tier, pathway: s.pathway, title: s.title, blurb: s.brief, pairline: s.pairline })),
  /* The Call (the `call` kind — the EMT medical-scenario form;
   * scoping read adopted whole by Eric, Nov 6, 2026; first stock
   * PLI-discharged whole and SME-passed whole by Eric as one
   * stock, Entry 4988) rides beside the slices the same way:
   * hand-written data in lib/call-data.ts. Sibling to the
   * interviews slice — same lab, distinct slices, UNMERGED (the
   * Interview is the assessment layer; a scenario is the call
   * played whole, its history interview one phase among seven).
   * One card, member tier for the unit + Scenario 1; Scenarios
   * 2–6 and the full record are PLUS inside the engine, on the
   * scoping read's tier posture as scoped. Its door stood
   * hidden behind LAUNCH_HIDDEN_LAB at authoring; it was
   * recorded UNHIDDEN Nov 7, 2026 (lib/launch-state.ts — the
   * hidden set is {mark-stem, clear-path}) and serves at launch
   * state (comment conformed Nov 9, 2026, Visual Census VC-6). */
  ...CALL_SETS.map((s) => ({ id: s.id, kind: "call", tier: s.tier, pathway: s.pathway, title: s.title, blurb: s.brief, pairline: s.pairline })),
  /* The Occupancy, Worked (the `occupancy` kind — five-concept
   * build line C-2, Eric's ruling Nov 7, 2026: the line opens,
   * Occupancy first) rides beside the slices the same way:
   * hand-written data in lib/occupancy-data.ts. Level 1 is the
   * Walkthrough Hunt round shape (one scene · five sources · the
   * borrowed 10-action budget · prioritization · the EXAMiner
   * debrief); Levels 2–3 build on the same shape. FI-I pathway
   * first per the proposal's §2. Its scene stock is authored
   * (Division), verified (PLI), and SME-passed before it enters
   * the data file; the door stood hidden behind
   * LAUNCH_HIDDEN_LAB at authoring; it was recorded UNHIDDEN
   * Nov 7, 2026 (lib/launch-state.ts — the hidden set is
   * {mark-stem, clear-path}) AND its first scene's pool has
   * passed; it serves at launch state (comment conformed
   * Nov 9, 2026, Visual Census VC-6). */
  ...OCCUPANCY_SETS.map((s) => ({ id: s.id, kind: "occupancy", tier: s.tier, pathway: s.pathway, title: s.title, blurb: s.brief, pairline: s.pairline })),
];
export const HEART_GATE = LAB_MEMBER.heartGate;

export function findActivity(id: string): LabActivity | null {
  const oc = OCCUPANCY_SETS.find((x) => x.id === id);
  if (oc) return { kind: "occupancy", tier: oc.tier, pathway: oc.pathway, data: oc };
  const cl = CALL_SETS.find((x) => x.id === id);
  if (cl) return { kind: "call", tier: cl.tier, pathway: cl.pathway, data: cl };
  const iv = INTERVIEW_SETS.find((x) => x.id === id);
  if (iv) return { kind: "interview", tier: iv.tier, pathway: iv.pathway, data: iv };
  const dr = DOOR_SETS.find((x) => x.id === id);
  if (dr) return { kind: "door", tier: dr.tier, pathway: dr.pathway, data: dr };
  const tc = TIC_SETS.find((x) => x.id === id);
  if (tc) return { kind: "tic", tier: tc.tier, pathway: tc.pathway, data: tc };
  const sm = SMOKE_SETS.find((x) => x.id === id);
  if (sm) return { kind: "smoke", tier: sm.tier, pathway: sm.pathway, data: sm };
  const mb = MAYDAY_BATCH1.find((x) => x.id === id);
  if (mb) return { kind: "maydaybatch", tier: mb.tier, pathway: mb.pathway, data: mb };
  for (const [slice, tier] of [[LAB_MEMBER, "member"], [LAB_PLUS, "plus"]] as const) {
    const p = slice.packs.find((x) => x.id === id);
    if (p) return { kind: "pack", tier, pathway: p.pathway, data: p };
    const c = slice.circuits.find((x) => x.id === id);
    if (c) return { kind: "circuit", tier, pathway: c.pathway, data: c };
    const r = slice.radios.find((x) => x.id === id);
    if (r) return { kind: "radio", tier, pathway: r.pathway, data: r };
    const bt = slice.bottles.find((x) => x.id === id);
    if (bt) return { kind: "bottle", tier, pathway: bt.pathway, data: bt };
    const tr = slice.triages.find((x) => x.id === id);
    if (tr) return { kind: "triage", tier, pathway: tr.pathway, data: tr };
    const pl = slice.plans.find((x) => x.id === id);
    if (pl) return { kind: "plan", tier, pathway: pl.pathway, data: pl };
    const md = slice.maydays.find((x) => x.id === id);
    if (md) return { kind: "mayday", tier, pathway: md.pathway, data: md };
    const su = slice.sizeups.find((x) => x.id === id);
    if (su) return { kind: "sizeup", tier, pathway: su.pathway, data: su };
    const kt = slice.kits.find((x) => x.id === id);
    if (kt) return { kind: "kit", tier, pathway: kt.pathway, data: kt };
  }
  return null;
}

/**
 * The Reading Smoke standalone arm (Eric's ruling, Oct 31, 2026):
 * an ACTIVE entitlement row on the module's own catalog slug opens
 * the smoke kind outright. The activity test mirrors
 * lib/entitlements' ownsProduct/isActive exactly (started, not yet
 * expired); it is written locally because this seam module carries
 * no entitlement-logic import — its loaders across the audit family
 * are hand-mapped, and the predicates of record stay in
 * lib/entitlements for every other surface.
 */
function ownsReadingSmokeModule(access: ServerAccess): boolean {
  const now = Date.now();
  return (access.entitlements ?? []).some(
    (e) =>
      e.productSlug === "reading-smoke" &&
      new Date(e.startsAt).getTime() <= now &&
      (!e.expiresAt || new Date(e.expiresAt).getTime() > now),
  );
}

/**
 * The Read the Door standalone arm (Eric's ruling, Oct 31, 2026,
 * 18:07 PDT): an ACTIVE entitlement row on the module's own
 * catalog slug opens the door kind outright, on the Reading Smoke
 * arm's exact form — the same started/not-yet-expired test, written
 * locally for the same reason (this seam carries no
 * entitlement-logic import; the predicates of record stay in
 * lib/entitlements for every other surface).
 */
function ownsReadTheDoorModule(access: ServerAccess): boolean {
  const now = Date.now();
  return (access.entitlements ?? []).some(
    (e) =>
      e.productSlug === "read-the-door" &&
      new Date(e.startsAt).getTime() <= now &&
      (!e.expiresAt || new Date(e.expiresAt).getTime() > now),
  );
}

/**
 * The priced modules' Firefighter I system arm, fenced to the
 * ruled boundary (Eric's ruling via the CEO seat, Nov 1, 2026 —
 * "Fence the doors to the ruled boundary"): the modules' catalog
 * access text opens the trainers to Firefighter I Exam System
 * owners, and canAccessSystem's ff1 clause ALSO returns true on
 * an All-Access row alone — which the family-boundary ruling
 * forbids (the modules stand BESIDE All-Access, never inside
 * it; QA's decisive test, Nov 1, 2026, proved an All-Access-only
 * session opened both doors served). This arm therefore reads
 * the entitlement rows directly and admits only on a DIRECT ff1
 * system basis — the same slug set canAccessSystem honors for
 * ff1 minus its All-Access clause: the system row, the two
 * upgrade rows, the exam-room kit, and the two FI-scoped
 * bundles. Written locally in the ownership arms' form and for
 * their reason (this seam carries no entitlement-logic import).
 */
function ownsFf1SystemDirect(access: ServerAccess): boolean {
  const now = Date.now();
  return (access.entitlements ?? []).some(
    (e) =>
      (e.productSlug === "ff1-system" ||
        e.productSlug === "ff1-system-upgrade" ||
        e.productSlug === "ff1-gauge-upgrade" ||
        e.productSlug === "ff1-exam-room-kit" ||
        e.productSlug === "systems-bundle" ||
        e.productSlug === "career-track") &&
      new Date(e.startsAt).getTime() <= now &&
      (!e.expiresAt || new Date(e.expiresAt).getTime() > now),
  );
}

export function labAllowed(a: { tier: string; pathway: string; kind?: string }, access: ServerAccess): boolean {
  if (a.tier === "member") return !!access.user;
  if (access.isPlus) return true;
  /* The two priced trainers never reach the pathway fallthrough
   * below: their ruled bases are the arms above (PLUS — which
   * also carries Training Division membership through its PLUS
   * containment) plus exactly two more, the module's own row and
   * a direct FF-I system basis. The generic fallthrough's
   * canSystem admits on All-Access alone; for every other Lab
   * kind that is the standing tier law and stands untouched. */
  if (a.kind === "smoke") return ownsReadingSmokeModule(access) || ownsFf1SystemDirect(access);
  if (a.kind === "door") return ownsReadTheDoorModule(access) || ownsFf1SystemDirect(access);
  const p = a.pathway;
  if (p === "ff1" || p === "ff2" || p === "emt" || p === "fi1" || p === "fi2" || p === "cfi") return access.canSystem(p);
  return false;
}

export const STUDIO_DATA: LabStudio = LAB_MEMBER.studio;
