/**
 * Training Lab — activity lookup + access rule (Wave L1, Oct 18, 2026).
 * Data lives in the generated lib/lab-data.ts (two tier slices); this
 * module is the hand-written seam the Lab routes share.
 *
 * Access rule (design tier law): member activities need a signed-in free
 * account; PLUS activities open for PLUS members and for owners of the
 * pathway's Exam System (packet-owner scope) — Driver/Operator activities
 * have no products yet, so they are PLUS-only until the D/O desk sells.
 */
import { LAB_MEMBER, LAB_PLUS, type LabBottle, type LabCircuit, type LabPack, type LabRadio } from "./lab-data";
import type { ServerAccess } from "./entitlements.server";

export type LabActivity =
  | { kind: "pack"; tier: string; pathway: string; data: LabPack }
  | { kind: "circuit"; tier: string; pathway: string; data: LabCircuit }
  | { kind: "radio"; tier: string; pathway: string; data: LabRadio }
  | { kind: "bottle"; tier: string; pathway: string; data: LabBottle };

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
};

function cards(slice: { packs: LabPack[]; circuits: LabCircuit[]; radios: LabRadio[]; bottles: LabBottle[] }, tier: string): LabCard[] {
  return [
    ...slice.packs.map((p) => ({ id: p.id, kind: "pack", tier, pathway: p.pathway, title: p.title, blurb: p.blurb, pairline: p.pairline, crossList: CROSS_LIST[p.id] })),
    ...slice.circuits.map((c) => ({ id: c.id, kind: "circuit", tier, pathway: c.pathway, title: c.title, blurb: c.blurb, pairline: c.pairline })),
    ...slice.radios.map((r) => ({ id: r.id, kind: "radio", tier, pathway: r.pathway, title: r.title, blurb: r.brief, pairline: r.pairline })),
    ...slice.bottles.map((bt) => ({ id: bt.id, kind: "bottle", tier, pathway: bt.pathway, title: bt.title, blurb: bt.blurb, pairline: bt.pairline, crossList: CROSS_LIST[bt.id] })),
  ];
}

/** Public copy for an activity (radios carry their intro as `brief`). */
export function activityCopy(a: LabActivity): { title: string; blurb: string; pairline: string } {
  if (a.kind === "radio") return { title: a.data.title, blurb: a.data.brief, pairline: a.data.pairline };
  return { title: a.data.title, blurb: a.data.blurb, pairline: a.data.pairline };
}
export const LAB_CARDS: LabCard[] = [...cards(LAB_MEMBER, "member"), ...cards(LAB_PLUS, "plus")];
export const HEART_GATE = LAB_MEMBER.heartGate;

export function findActivity(id: string): LabActivity | null {
  for (const [slice, tier] of [[LAB_MEMBER, "member"], [LAB_PLUS, "plus"]] as const) {
    const p = slice.packs.find((x) => x.id === id);
    if (p) return { kind: "pack", tier, pathway: p.pathway, data: p };
    const c = slice.circuits.find((x) => x.id === id);
    if (c) return { kind: "circuit", tier, pathway: c.pathway, data: c };
    const r = slice.radios.find((x) => x.id === id);
    if (r) return { kind: "radio", tier, pathway: r.pathway, data: r };
    const bt = slice.bottles.find((x) => x.id === id);
    if (bt) return { kind: "bottle", tier, pathway: bt.pathway, data: bt };
  }
  return null;
}

export function labAllowed(a: { tier: string; pathway: string }, access: ServerAccess): boolean {
  if (a.tier === "member") return !!access.user;
  if (access.isPlus) return true;
  const p = a.pathway;
  if (p === "ff1" || p === "ff2" || p === "emt") return access.canSystem(p);
  return false;
}
