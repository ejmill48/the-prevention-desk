import type { CertSlug } from "./types";

/**
 * THE LITTLE-BUY DRAWN RUNS — SIZE-UP + HOTSHOT (Eric's floor
 * rulings, Nov 26, 2026, 20:15 + 20:18 PST; the seat's naming
 * settlement the same evening: no distinct 20-question run exists —
 * HOTSHOT at 75 replaced it, SIZE-UP at 10 stands beside it, and
 * the Gauge is the shelf's middle step).
 *
 * Both families are ONE-RUN drawn instruments over a track's live
 * verified bank: a purchase confers exactly one run (the Gauge's
 * single-use precedent — its session grades once and stands
 * "already-graded" thereafter). SIZE-UP is the quick knowledge
 * check: 10 questions, graded on the spot. HOTSHOT is the long
 * form: 75 questions, timed, closing on a verdict.
 *
 * This module is the pure half: the family + track registry.
 * Banks, sessions, sanitizing, and grading live in
 * lib/drawn-runs.server.ts; the draw composes the Gauge's
 * stratified machinery (lib/gauge.ts) at each family's size, over
 * the bank's full gradable pool — a track whose bank cannot fill
 * its family's count does not serve (the registry below seats
 * only tracks whose banks fill today, each verified at build).
 *
 * Serving sets (PLI-verified against the banks, Nov 26, 2026):
 * SIZE-UP serves NINE tracks; FI-II joins on bank growth, CFI at
 * the flip, CFPS none. HOTSHOT serves SEVEN; FI-II joins on bank
 * growth, CFI at the flip.
 */

export type DrawnRunFamily = "sizeup" | "hotshot";

export interface DrawnRunTrack {
  /** Route + product key: the cert slug, or the desk slug for the
   *  mode tracks (driver-operator · fire-officer-1 · hazmat-*). */
  key: string;
  /** Display name, as the track's own products print it. */
  name: string;
  /** Short form for tight seats. */
  short: string;
  /** The cert track's slug, when the track is a cert. */
  cert?: CertSlug;
  /** The mode desk's slug, when the track is a desk. */
  desk?: string;
}

export const RUN_SIZE: Record<DrawnRunFamily, number> = {
  sizeup: 10,
  hotshot: 75,
};

export const RUN_PRICE: Record<DrawnRunFamily, number> = {
  sizeup: 4.99,
  hotshot: 49.99,
};

/** The family's print name, as ruled. */
export const RUN_NAME: Record<DrawnRunFamily, string> = {
  sizeup: "SIZE-UP",
  hotshot: "HOTSHOT",
};

const CERT_TRACKS: DrawnRunTrack[] = [
  { key: "ff1", name: "Firefighter I", short: "FF-I", cert: "ff1" },
  { key: "ff2", name: "Firefighter II", short: "FF-II", cert: "ff2" },
  { key: "emt", name: "NREMT EMT", short: "EMT", cert: "emt" },
  { key: "fi1", name: "ICC Fire Inspector I", short: "FI-I", cert: "fi1" },
  { key: "fi2", name: "ICC Fire Inspector II", short: "FI-II", cert: "fi2" },
];

const DESK_TRACKS: DrawnRunTrack[] = [
  { key: "driver-operator", name: "Driver/Operator", short: "D/O", desk: "driver-operator" },
  { key: "fire-officer-1", name: "Fire Officer I", short: "FO-I", desk: "fire-officer-1" },
  { key: "hazmat-operations", name: "HazMat Operations", short: "HazOps", desk: "hazmat-operations" },
  { key: "hazmat-awareness", name: "HazMat Awareness", short: "HazAw", desk: "hazmat-awareness" },
  { key: "hazmat-technician", name: "HazMat Technician", short: "HazTech", desk: "hazmat-technician" },
];

const byKey = (key: string, tracks: DrawnRunTrack[]): DrawnRunTrack => {
  const t = tracks.find((x) => x.key === key);
  if (!t) throw new Error(`drawn-run track missing: ${key}`);
  return t;
};

/** SIZE-UP's serving set: nine tracks (FF-I · FF-II · EMT · FI-I
 *  + D/O + FO-I + the three HazMat desks). FI-II joins on bank
 *  growth, as on HOTSHOT; CFI at the flip; CFPS none. */
export const SIZEUP_TRACKS: DrawnRunTrack[] = [
  byKey("ff1", CERT_TRACKS),
  byKey("ff2", CERT_TRACKS),
  byKey("emt", CERT_TRACKS),
  byKey("fi1", CERT_TRACKS),
  byKey("driver-operator", DESK_TRACKS),
  byKey("fire-officer-1", DESK_TRACKS),
  byKey("hazmat-operations", DESK_TRACKS),
  byKey("hazmat-awareness", DESK_TRACKS),
  byKey("hazmat-technician", DESK_TRACKS),
];

/** HOTSHOT's serving set: seven tracks — the banks that fill 75
 *  today (FF-I · FF-II · EMT · FI-I · D/O · FO-I · HazOps). FI-II
 *  joins on bank growth; CFI at the flip. */
export const HOTSHOT_TRACKS: DrawnRunTrack[] = [
  byKey("ff1", CERT_TRACKS),
  byKey("ff2", CERT_TRACKS),
  byKey("emt", CERT_TRACKS),
  byKey("fi1", CERT_TRACKS),
  byKey("driver-operator", DESK_TRACKS),
  byKey("fire-officer-1", DESK_TRACKS),
  byKey("hazmat-operations", DESK_TRACKS),
];

export function drawnRunTracks(family: DrawnRunFamily): DrawnRunTrack[] {
  return family === "sizeup" ? SIZEUP_TRACKS : HOTSHOT_TRACKS;
}

export function drawnRunTrack(family: DrawnRunFamily, key: string): DrawnRunTrack | null {
  return drawnRunTracks(family).find((t) => t.key === key) ?? null;
}

export function isDrawnRunTrack(family: DrawnRunFamily, value: string): boolean {
  return drawnRunTrack(family, value) !== null;
}

/** The product slug a (family, track) pair sells under. */
export function drawnRunSlug(family: DrawnRunFamily, track: DrawnRunTrack): string {
  return `${track.key}-${family}`;
}
