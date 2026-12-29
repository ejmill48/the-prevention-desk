import type { ClassLesson } from "@/lib/class-types";

export type { ClassLesson } from "@/lib/class-types";

/**
 * lib/class-c10.ts — CLASS C-10 (the inspector-ladder class):
 * ESS and Lithium-Ion Response — the class face's content
 * module, built on the C-1 pattern (lib/class-c1.ts is the
 * form of record; the shared shapes live in
 * lib/class-types.ts).
 *
 * CONTENT OF RECORD, two instruments:
 *  - THE LESSON SET (Division, Nov 5, 2026 — "Class C-10 —
 *    ESS & Lithium-Ion Response: The Lesson Set"): seven
 *    lessons built around the ESS Batteries packet, which
 *    PASSED Eric's accuracy pass whole on Oct 31, 2026 and
 *    stands CLOSED; the set itself presents for Eric's
 *    DELTA-ONLY pass, which stands as the set's own gate,
 *    independent of this seating (the keying filing's chain,
 *    carried whole). THE SET DOES NOT MOVE: this module
 *    seats a face over it and edits no byte of it. The
 *    lesson titles below are the set's own headings; the
 *    points are the set's own teaching sentences, compressed
 *    to one line each — the set's words, never new doctrine.
 *  - THE CATALOGUE KEYING (Division, Nov 12, 2026 — "Class
 *    C-10 — Catalogue Keying onto the Inspector Ladder
 *    (FI-I, FI-II, CFI)", §5 seating block; PLI SUSTAINED
 *    WHOLE the same day): 24 key entries over the 21
 *    lesson-track cells — DIRECT 3 · SUPPORTING 18 ·
 *    NONE 3. C10_LADDER_KEYS below is that block's
 *    ladderKeys array transcribed field-for-field in the
 *    block's own form (authored as a JSON-form literal so
 *    the build harness machine-compares it against the
 *    filing's block — keys are transcribed, never
 *    re-derived).
 *
 * THE PRINT DISCIPLINE (the filing's §2, PLI's condition,
 * verbatim law for the face): a SUPPORTING key is not a
 * coverage claim and must never print as one — the face's
 * legend states the grades in the filing's own terms, each
 * key row prints only what the block carries (grade ·
 * domain · subsection · JPR family · item), the three NONE
 * cells print as honest absences with the filing's reasons,
 * and no bank item's stem, options, or key ever prints —
 * the one item-exact key (Lesson 6 → cfi-257) prints as a
 * catalogue entry (its subsection and item id), never as
 * the item's content.
 *
 * THE FENCES, carried whole from the filing's §4: the
 * NFPA 470 fence stands (no lithium-ion JPR exists; 470 is
 * never keyed for this line; nothing keys this class to
 * any HazMat shelf) · NFPA 855 sections print only from
 * the set's read of record · the ICC tracks key to the ICC
 * codes and the CFI track to the NFPA set, no key crossing
 * the split · the class does not become an exam product by
 * being keyed — it stays responder-first.
 */

export const C10_CLASS = {
  id: "c-10",
  band: "Training Division · Class C-10",
  title: "ESS and Lithium-Ion Response",
  serves:
    "Structural responders who will meet energy storage and lithium-ion incidents, and the inspector-adjacent reader who plans for them — the set's own premise. This class carries no exam bank of its own: the packet's passed decision keys are its test form. What the keying adds is the ladder: each lesson's competence located on the three inspector tracks, at the grain the banks actually carry.",
  basis:
    "The ESS Batteries packet — passed whole at Eric's accuracy pass (Oct 31, 2026), its tactical frame pinned to FSRI primary: the battery as fuel · water as the primary suppressant · the reignition watch · TIC monitoring — and NFPA 855 (2026) at the set's read of record: EOP §4.3.2.1 · ERP §4.3.3 · HMA §4.4 · LSFT §9.2 · §9.7.6.7 · Annex G G.10. Nothing beyond that read is claimed. The keys stand on Division's catalogue keying (Nov 12, 2026), sustained whole at PLI on its own census of the three banks: exactly one ESS item stands in them (the CFI bank's cfi-257); every other key lands on a domain, a subsection, or a JPR family.",
  length:
    "A full pass through the seven lessons runs about two and a half hours in sittings — the Division's estimate, labeled as one.",
  fences:
    "The NFPA 470 fence in full: no lithium-ion JPR exists, 470 is never keyed for this line, and nothing here keys this class to any HazMat shelf. NFPA 855 sections print only from the read of record. The ICC tracks key to the ICC codes; the CFI track keys to the NFPA set; no key crosses that split. And the keying does not make this class an exam product — it stays a responder-first class whose lessons land on the inspector ladder only where they honestly land.",
} as const;

export const C10_LESSONS: ClassLesson[] = [
  {
    n: 1,
    title: "Thermal Runaway — The Event Everything Else Answers",
    point:
      "A failing cell delivers its heat to its neighbors, which fail in turn — propagation is the incident, and the battery is fuel, not an appliance that happens to burn.",
  },
  {
    n: 2,
    title: "The Gas Problem — HF and the Meter That Cannot See It",
    point:
      "Runaway vents a toxic, flammable gas mixture — hydrogen fluoride at 20–200 mg per watt-hour — and the standard 4-gas meter does not detect HF: its clean reading is silent on the hazard.",
  },
  {
    n: 3,
    title: "The Planning Architecture — EOP, ERP, and the Hazard Mitigation Analysis",
    point:
      "855 builds a paper architecture around every installation — the facility's Emergency Operations Plan (§4.3.2.1), the responders' Emergency Response Plan (§4.3.3), and the Hazard Mitigation Analysis (§4.4) — and the craft is reading it before the incident.",
  },
  {
    n: 4,
    title: "Testing as the Standard's Evidence — Large-Scale Fire Testing and Its Companions",
    point:
      "Installations are approved on demonstrated behavior at scale (§9.2), not on cell-level data sheets — and Annex G guides; it does not require.",
  },
  {
    n: 5,
    title: "Response Operations — The Tactical Frame at Work",
    point:
      "The packet's frame run as an operation: copious water as the primary suppressant, a staffed and timed reignition watch, TIC monitoring, and exposure priority — the battery itself is already committed.",
  },
  {
    n: 6,
    title: "After the Event — The Damaged/Defective/Recalled Chain",
    point:
      "A battery that has burned, been damaged, or stands defective or recalled remains a hazard in storage, handling, and transport — the DDR chain (49 CFR 173.185(f)) makes the incident's end a custody problem, and documentation is the control that travels with it.",
  },
  {
    n: 7,
    title: "The Architecture Stays Alive — Review, Refresher, and the Plan Between Incidents",
    point:
      "The ERP is reviewed annually and its refresher training runs yearly (§4.3.3) — an unreviewed plan describes a building that no longer exists.",
  },
];

/** The three inspector tracks, at their full printed names. */
export const C10_TRACK_NAMES = {
  "FI-I": "Fire Inspector I",
  "FI-II": "Fire Inspector II",
  CFI: "Certified Fire Inspector",
} as const;

export type C10Track = keyof typeof C10_TRACK_NAMES;
export type C10Grade = "DIRECT" | "SUPPORTING" | "NONE";

export type C10LadderKey = {
  track: C10Track;
  grade: C10Grade;
  domain?: string;
  subsection?: string;
  jpr?: string;
  family?: string;
  item?: string;
  reason?: string;
};

export type C10LadderLesson = { lesson: number; keys: C10LadderKey[] };

/**
 * The §5 seating block's ladderKeys array, transcribed
 * field-for-field (Division's keying filing, Nov 12, 2026,
 * §5; PLI sustained whole). JSON-form literal by design:
 * the build harness extracts this array and machine-compares
 * it against the filing's block — 24 entries, exactly once
 * each, or the build fails.
 */
export const C10_LADDER_KEYS: C10LadderLesson[] = [
  { "lesson": 1, "keys": [ { "track": "FI-I", "grade": "SUPPORTING", "domain": "Regulated Materials and Processes" }, { "track": "FI-II", "grade": "SUPPORTING", "domain": "Regulated Materials and Processes" }, { "track": "CFI", "grade": "SUPPORTING", "domain": "Storage, Handling & Use of Hazardous Substances and Materials", "jpr": "7.4" } ] },
  { "lesson": 2, "keys": [ { "track": "FI-I", "grade": "SUPPORTING", "domain": "Regulated Materials and Processes", "subsection": "Hazardous materials fundamentals" }, { "track": "FI-II", "grade": "SUPPORTING", "domain": "Regulated Materials and Processes", "subsection": "Hazardous materials fundamentals" }, { "track": "CFI", "grade": "SUPPORTING", "domain": "Storage, Handling & Use of Hazardous Substances and Materials", "jpr": "7.4" } ] },
  { "lesson": 3, "keys": [ { "track": "FI-I", "grade": "SUPPORTING", "domain": "General Inspection Administration" }, { "track": "FI-I", "grade": "SUPPORTING", "domain": "Regulated Materials and Processes" }, { "track": "FI-II", "grade": "DIRECT", "domain": "Regulated Materials and Processes" }, { "track": "FI-II", "grade": "SUPPORTING", "domain": "General Inspection Administration" }, { "track": "CFI", "grade": "DIRECT", "jpr": "7.5", "family": "Plans Review" } ] },
  { "lesson": 4, "keys": [ { "track": "FI-I", "grade": "NONE", "reason": "Test-evidence review sits outside FI-I's scope" }, { "track": "FI-II", "grade": "SUPPORTING", "domain": "Regulated Materials and Processes" }, { "track": "CFI", "grade": "SUPPORTING", "jpr": "7.5", "family": "Plans Review" } ] },
  { "lesson": 5, "keys": [ { "track": "FI-I", "grade": "NONE", "reason": "Responder operations; the ICC ladder claims nothing from it" }, { "track": "FI-II", "grade": "NONE", "reason": "Responder operations; the ICC ladder claims nothing from it" }, { "track": "CFI", "grade": "SUPPORTING", "jpr": "7.4", "family": "Field Inspection" } ] },
  { "lesson": 6, "keys": [ { "track": "FI-I", "grade": "SUPPORTING", "domain": "Regulated Materials and Processes", "subsection": "Hazardous materials fundamentals" }, { "track": "FI-II", "grade": "SUPPORTING", "domain": "Regulated Materials and Processes", "subsection": "Storage and dispensing operations" }, { "track": "CFI", "grade": "DIRECT", "domain": "Storage, Handling & Use of Hazardous Substances and Materials", "jpr": "7.4", "subsection": "Damaged battery quarantine", "item": "cfi-257" } ] },
  { "lesson": 7, "keys": [ { "track": "FI-I", "grade": "SUPPORTING", "domain": "General Inspection Administration" }, { "track": "FI-II", "grade": "SUPPORTING", "domain": "General Inspection Administration" }, { "track": "FI-II", "grade": "SUPPORTING", "domain": "Regulated Materials and Processes" }, { "track": "CFI", "grade": "SUPPORTING", "jpr": "7.2", "family": "Administration" } ] },
];

const GRADE_WORD: Record<C10Grade, string> = {
  DIRECT: "Direct",
  SUPPORTING: "Supporting",
  NONE: "No key",
};

/**
 * The key row's text after the track name — the exact string
 * the face renders beside each track, and the string the
 * build harness asserts on: a SUPPORTING row carries the
 * grade, the domain, and the block's own coordinates only —
 * the word "cover" in any form never appears in a key row;
 * coverage language lives only in the face's legend, where
 * it stands as the negation PLI's condition requires. A
 * NONE row prints the filing's reason verbatim.
 */
export function c10KeyRest(key: C10LadderKey): string {
  if (key.grade === "NONE") return `No key — ${key.reason ?? ""}`;
  const parts: string[] = [GRADE_WORD[key.grade]];
  if (key.domain) parts.push(key.domain);
  if (key.subsection) {
    parts.push(
      key.item
        ? `the bank's own subsection, “${key.subsection}”`
        : key.subsection,
    );
  }
  if (key.jpr) parts.push(`NFPA 1030 §${key.jpr}`);
  if (key.family) parts.push(`${key.family} family`);
  if (key.item) parts.push(`item ${key.item}`);
  return parts.join(" · ");
}

/** The full key row as printed: track name + the row's rest. */
export function c10KeyLine(key: C10LadderKey): string {
  return `${C10_TRACK_NAMES[key.track]} · ${c10KeyRest(key)}`;
}

/** One lesson's ladder keys, in the block's own order. */
export function c10KeysForLesson(lesson: number): C10LadderKey[] {
  return C10_LADDER_KEYS.find((l) => l.lesson === lesson)?.keys ?? [];
}
