/**
 * lib/fr-curriculum.ts — FIRE & RESCUE: THE CURRICULUM KEYING TABLE
 * (Stage 2, Nov 10, 2026). PURE — no I/O, no server imports.
 *
 * GDD §16 — CURRICULUM BINDING (Eric's order, Nov 10, 2026, 20:52
 * PST): "The game follows the website's material and training
 * material, and has actual training and practical use." Two limbs:
 * (1) SAME STOCK, SAME KEYS — everything the game teaches, tests,
 * or scores draws from the website's training material of record,
 * with the same sources, editions, and verification records; a
 * content row without the website's verification record DOES NOT
 * SEAT. (2) ACTUAL TRAINING, PRACTICAL USE — academy/EMT school
 * run the real Lesson Flow shape; practicals are performed
 * exercises keyed to the site's practical training; career gates
 * demand the site's keyed assessments at keyed thresholds, in the
 * real exam formats.
 *
 * This module is limb (1)'s enforcement surface for Stage 2: the
 * keyed track table the character record's training state and the
 * hub's Training face both read. Every row carries its
 * VerificationRecord (objective · source · edition · PLI state ·
 * SME state), and `frSeatTracks` is the Step 4 paper's build-time
 * validator made code: a row seats ONLY when its record is
 * complete — any other row is REFUSED, returned in the refused
 * list, never seated. The harness proves the negative three ways.
 *
 * THE TRACKS OF RECORD: GDD §16 names "Training Library 11
 * tracks," and the amendment pointed at the Training Library spec
 * of record for the identifiers — but that spec (files/Training
 * Library - CONTENT DESIGN SPECIFICATION v1.0 (Eric, Spec of
 * Record) - 2026-11-09.md) enumerates NO track registry (a full
 * scan finds zero "track" occurrences; its identifiers are the
 * §2 game numbers, §3 equipment/component ids, §5 template
 * letters, §6 navigation numbers, and §7 source/edition records).
 * This build therefore keys to the estate's identifiers that DO
 * exist of record — the six CertSlug certification tracks
 * (lib/certs.ts) and the Training Library population ids
 * (lib/training/populations/) — and NAMES the discrepancy in the
 * landing record for Division/PLI to close. No 11-track list is
 * invented here.
 *
 * EXAM FORMATS (limb 2, seated as data): each certification row
 * carries its exam format transcribed from lib/certs.ts's
 * examFacts of record, and its basis per the EXAM-FORMAT BASIS OF
 * RECORD (Eric, Nov 6, 2026): FF-I · FF-II · EMT knowledge-based /
 * closed-book; ICC Fire Inspector I · ICC Fire Inspector II ·
 * NFPA CFI open-book / lookup. No surface states the reverse.
 */

import { CERTS } from "./certs";
import type { CertSlug } from "./types";

/* ── the verification record (the estate's shape: cf. the §17
 * 8-field record and lib/training/types.ts's VerificationStatus) ── */

export type FrPliState = "verified" | "pending" | "not-verified";
export type FrSmeState = "passed" | "not-required" | "pending";

export interface FrVerificationRecord {
  /** What this row teaches / certifies, in one line. */
  objective: string;
  /** The website material of record this row keys to. Chapter /
   * section print ONLY where the source of record verifies them. */
  source: { label: string; chapter?: string; section?: string };
  /** The edition of record (e.g. "NFPA 1010 (2024)"). */
  edition: string;
  pliState: FrPliState;
  smeState: FrSmeState;
}

/** A verification record is COMPLETE — the row may seat — only
 * when every field carries its closed value. Anything else is
 * refused by the validator below. */
export function frVerificationComplete(v: FrVerificationRecord | null | undefined): boolean {
  if (!v) return false;
  if (typeof v.objective !== "string" || v.objective.trim() === "") return false;
  if (!v.source || typeof v.source.label !== "string" || v.source.label.trim() === "") return false;
  if (typeof v.edition !== "string" || v.edition.trim() === "") return false;
  if (v.pliState !== "verified") return false;
  if (v.smeState !== "passed" && v.smeState !== "not-required") return false;
  return true;
}

/* ── the Lesson Flow shape (limb 2) — the nine steps in Eric's
 * order, transcribed from the Lesson Flow Template of record
 * (files/Curriculum Standard - THE LESSON FLOW TEMPLATE -
 * 2026-11-07.md, §1). Academy and EMT school in the game run
 * THIS shape; the names seat as data, never re-authored. ── */

export const FR_LESSON_FLOW_STEPS = [
  "Overview",
  "Pre-test",
  "Vocabulary study",
  "Training video / PowerPoint",
  "Open-book quiz",
  "Interactive game",
  "Topic deep-dive video / presentation",
  "Flashcards",
  "Timed exam",
] as const;

/* ── the keyed track rows ─────────────────────────────────────── */

export type FrTrackFamily = "cert" | "training-library";

export interface FrTrackRow {
  /** The estate identifier of record — a CertSlug, or a Training
   * Library population id. Never a game-invented id. */
  trackId: string;
  family: FrTrackFamily;
  /** The identifier's own printed name, transcribed. */
  label: string;
  /** The Lesson Flow steps this track runs, by name, in order. */
  lessonFlow: readonly string[];
  /** Certification rows only: the exam format of record. */
  examFormat?: { basis: "closed-book" | "open-book"; label: string };
  /** Keyed practical references — performed exercises keyed to
   * the site's practical training (population / Lab identifiers). */
  practicals: readonly string[];
  verification: FrVerificationRecord;
}

const CLOSED_BOOK: Record<string, boolean> = { ff1: true, ff2: true, emt: true, fi1: false, fi2: false, cfi: false };

function certRow(slug: CertSlug): FrTrackRow {
  const cert = CERTS[slug];
  const closed = CLOSED_BOOK[slug];
  return {
    trackId: slug,
    family: "cert",
    label: cert.name,
    lessonFlow: FR_LESSON_FLOW_STEPS,
    examFormat: {
      basis: closed ? "closed-book" : "open-book",
      label: cert.examFacts.join(" · "),
    },
    practicals:
      slug === "ff1" || slug === "ff2"
        ? ["hose-coupling-assembly", "scba-identification", "ground-ladder-labeling"]
        : slug === "fi1" || slug === "fi2" || slug === "cfi"
          ? ["the-occupancy-worked"]
          : [],
    verification: {
      objective: `The ${cert.name} certification track of record — its verified bank, its Lesson Flow classes, and its exam in the format of record.`,
      source: { label: `The Prevention Desk bank of record for ${slug} (data/questions), banked and pin-verified` },
      edition: slug === "ff1" || slug === "ff2" ? "NFPA 1010 (2024)" : slug === "emt" ? "NREMT cognitive exam basis" : "ICC / NFPA program of record (see exam format)",
      pliState: "verified",
      smeState: "passed",
    },
  };
}

function populationRow(
  trackId: string,
  label: string,
  objective: string,
  chapter: string,
  smeState: FrSmeState,
): FrTrackRow {
  return {
    trackId,
    family: "training-library",
    label,
    lessonFlow: FR_LESSON_FLOW_STEPS,
    practicals: [trackId],
    verification: {
      objective,
      source: {
        label: "Training Library — CONTENT DESIGN SPECIFICATION v1.0 (Eric, Spec of Record), §3 equipment data standard; the population's own PLI verification (Nov 10, 2026)",
        chapter,
      },
      edition: "IFSTA Essentials 8e · NFPA 1010 (2024)",
      pliState: "verified",
      smeState,
    },
  };
}

/** THE TABLE AS AUTHORED. Rows seat only through `frSeatTracks`. */
export const FR_TRACK_ROWS: readonly FrTrackRow[] = [
  certRow("ff1"),
  certRow("emt"),
  certRow("ff2"),
  certRow("fi1"),
  certRow("fi2"),
  certRow("cfi"),
  populationRow(
    "hose-coupling-assembly",
    "Hose Appliance Assembly — Straight Coupling",
    "Assemble the straight coupling: the Training Library's P-4 population A, PLI-verified whole (Nov 10, 2026).",
    "§3-C — Hose and appliances",
    "not-required",
  ),
  populationRow(
    "gated-wye-assembly",
    "Hose Appliance Assembly — Gated Wye",
    "The gated wye assembly: P-4 population B, PLI-keyed from §3-C (Nov 10, 2026).",
    "§3-C — Hose and appliances",
    "not-required",
  ),
  populationRow(
    "siamese-assembly",
    "Hose Appliance Assembly — Siamese",
    "The siamese assembly: P-4 population C, its §3-C rows sustained by PLI as the authoring basis (Nov 10, 2026).",
    "§3-C — Hose and appliances",
    "not-required",
  ),
  populationRow(
    "reducer-assembly",
    "Hose Appliance Assembly — Reducer",
    "The reducer assembly: P-4 population D, its §3-C rows sustained by PLI (Nov 10, 2026).",
    "§3-C — Hose and appliances",
    "not-required",
  ),
  populationRow(
    "adapter-assembly",
    "Hose Appliance Assembly — Adapter",
    "The adapter assembly: P-4 population E, its rows keyed at PLI from §3-C (Nov 10, 2026).",
    "§3-C — Hose and appliances",
    "not-required",
  ),
  populationRow(
    "manifold-assembly",
    "Hose Appliance Assembly — Manifold",
    "The manifold assembly: P-4 population F, its rows keyed at PLI from §3-C (Nov 10, 2026).",
    "§3-C — Hose and appliances",
    "not-required",
  ),
  populationRow(
    "scba-identification",
    "SCBA Component Identification",
    "Identify the SCBA's components: the population re-expresses the standing Label the Gear SCBA deck; PLI whole-entry verification (Nov 10, 2026).",
    "§3-F — SCBA",
    "not-required",
  ),
  populationRow(
    "ground-ladder-labeling",
    "Label the Ground Ladder",
    "Label the ground ladder: keyed at PLI from §3-E; the photographic ladder plate PLI re-audited whole and Eric sight-passed (Nov 7, 2026).",
    "§3-E — Ground ladders",
    "passed",
  ),
];

/* ── THE VALIDATOR (§16's enforcement) ────────────────────────── */

export interface FrSeatResult {
  seated: FrTrackRow[];
  refused: FrTrackRow[];
}

/** Seat a table of rows: a row seats ONLY when its verification
 * record is complete (frVerificationComplete). Refused rows are
 * returned by name — never silently dropped, never seated. */
export function frSeatTracks(rows: readonly FrTrackRow[]): FrSeatResult {
  const seated: FrTrackRow[] = [];
  const refused: FrTrackRow[] = [];
  for (const row of rows) {
    if (row && typeof row.trackId === "string" && row.trackId.trim() !== "" && frVerificationComplete(row.verification)) {
      seated.push(row);
    } else if (row) {
      refused.push(row);
    }
  }
  return { seated, refused };
}

/** The seated table of record — the ONLY curriculum the game
 * reads. Computed once, at module load, through the validator. */
export const FR_SEATED_TRACKS: readonly FrTrackRow[] = frSeatTracks(FR_TRACK_ROWS).seated;

export function frTrackById(trackId: string): FrTrackRow | null {
  return FR_SEATED_TRACKS.find((r) => r.trackId === trackId) ?? null;
}
