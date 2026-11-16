import type { TrainingPackage } from "./package-types";
import { PACKAGE_HAZAW_1 } from "./package-hazaw-1";

/**
 * lib/training-packages.ts — THE TRAINING LIBRARY PACKAGE
 * REGISTRY (Package Machinery — Form 1 build, Nov 11, 2026).
 *
 * SERVER USE ONLY: the registry holds converted packages
 * whole, keys in place. Callers are the package face's server
 * shell (which projects Part 4 before anything crosses) and
 * the package grader. A package seats by being converted to
 * the type (lib/package-types.ts), added here, and given its
 * face route — the machinery is generic; only data and doors
 * are per-package.
 *
 * Seats, in programme order:
 *  - Wave D · HazMat Awareness Package 1 (01597f71) — first.
 */
export const TRAINING_PACKAGES: Record<string, TrainingPackage> = {
  [PACKAGE_HAZAW_1.id]: PACKAGE_HAZAW_1,
};

export function packageById(id: string): TrainingPackage | null {
  return TRAINING_PACKAGES[id] ?? null;
}

/** The packages seated at a desk's Learn step, in number
 *  order — the door table the desk pages read. */
export function packagesForDesk(desk: string): TrainingPackage[] {
  return Object.values(TRAINING_PACKAGES)
    .filter((p) => p.desk === desk)
    .sort((a, b) => a.number - b.number);
}

/** A package's face route: the desk door + its package path. */
export function packageHref(pkg: TrainingPackage): string {
  return `${pkg.deskHref}/package-${pkg.number}`;
}
