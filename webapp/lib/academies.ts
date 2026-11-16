import type { AcademyModule } from "./academy-types";
import { ACADEMY_HAZTECH_MODULES } from "./academy-haztech";
import { hazmatBankFor } from "./questions";
import type { Question } from "./types";

/**
 * lib/academies.ts — THE ACADEMY REGISTRY (Academy Seating
 * Machinery build, Nov 12, 2026; the design of record §4.1 —
 * mirrors lib/training-packages.ts's registry form).
 *
 * SERVER USE ONLY: the registry resolves check rosters
 * against the banks (keys live in the banks, behind the
 * grade seam — a roster carries ids, never content). Callers
 * are the module faces' server shells, the desk door table,
 * and the grade route.
 *
 * Seats, in programme order:
 *  - HazMat Technician Academy — the eleven modules
 *    (lib/academy-haztech.ts), behind the Technician desk's
 *    Learn step (D6).
 */
export const ACADEMY_MODULES: Record<string, AcademyModule[]> = {
  "hazmat-technician": ACADEMY_HAZTECH_MODULES,
};

/** The bank pin each academy's checks grade against at this
 *  seating — the pin the completion record binds (Division's
 *  requirement, carried into the form (a) ruling: module ID ·
 *  bank pin · learner). A bank re-pin is a governed act; the
 *  build battery asserts this value against the bank file's
 *  own sha256, so a silent drift fails the battery, never the
 *  member's record. */
export const ACADEMY_BANK_PINS: Record<string, string> = {
  "hazmat-technician": "728c31e2",
};

export function academyBankPin(academy: string): string | null {
  return ACADEMY_BANK_PINS[academy] ?? null;
}

/** An academy's modules in authored-number order — the desk
 *  door table's read and the chain's order of record. */
export function modulesForAcademy(academy: string): AcademyModule[] {
  return [...(ACADEMY_MODULES[academy] ?? [])].sort((a, b) => a.number - b.number);
}

export function moduleById(id: string): AcademyModule | null {
  for (const modules of Object.values(ACADEMY_MODULES)) {
    const found = modules.find((m) => m.id === id);
    if (found) return found;
  }
  return null;
}

/** A module's face route: the desk door + its module path. */
export function academyHref(mod: AcademyModule): string {
  return `${mod.deskHref}/module-${mod.number}`;
}

/** The bank a module's academy draws its checks from. One
 *  academy is seated; a future academy registers its bank
 *  here beside its data. */
function academyBank(academy: string): Question[] {
  if (academy === "hazmat-technician") return hazmatBankFor("hazmat-technician");
  return [];
}

/** A module's check roster resolved against its academy's
 *  bank, IN ROSTER ORDER (the authored draw order, not the
 *  bank's). SERVER ONLY — the items carry their keys; what
 *  crosses to a client is toPublicSet's projection. An id
 *  that fails to resolve is a build-time harness failure
 *  (the design's §4.5 accounting proof), never a runtime
 *  skip: resolution here is total or the seating is broken,
 *  and the battery is what proves it total. */
export function academyCheckQuestions(mod: AcademyModule): Question[] {
  const bank = academyBank(mod.academy);
  const byId = new Map(bank.map((q) => [q.id, q]));
  const resolved: Question[] = [];
  for (const id of mod.check) {
    const q = byId.get(id);
    if (q) resolved.push(q);
  }
  return resolved;
}
