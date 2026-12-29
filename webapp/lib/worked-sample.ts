/**
 * THE WORKED SAMPLE — applied-item classification (Proof-Artifact
 * Wave 1, Artifact C, Oct 26, 2026).
 *
 * The worked-sample surface (/practice/[cert]/worked) prints the
 * pinned Free Sample Pack in full — question, keyed answer,
 * explanation, citation — readable before paying. Its advanced end
 * carries buyer-panel Q12: proof the material challenges experienced
 * firefighters, not only novices.
 *
 * The classification below was made by READING ALL 90 PACK STEMS
 * against one printed criterion (the same sentence the page prints):
 *
 *   An item is APPLIED when its stem puts the reader in a working
 *   situation — an inspection finding, a call, a patient in front of
 *   them — and asks for the judgment, disposition, classification,
 *   or calculation that follows, instead of asking for a number or
 *   a definition outright.
 *
 * No item is tagged for being "hard" in the abstract, and no
 * difficulty statistic is claimed: the tag states the item's FORM,
 * which any reader can check against the stem printed beside it.
 * Counts per pack (of 15): FI-II 4 · FI-I 9 · CFI 5 · FF-I 2 ·
 * FF-II 11 · EMT 14 (45 of 90). The FF-I pack is fundamentals-weighted — that
 * is printed on its page, not smoothed: Firefighter I is the entry
 * credential, and its two applied items are recognition (backdraft
 * signs) and hydraulics.
 *
 * scripts/worked-sample-harness.mjs proves every tagged ID is in
 * its pack and every pack item resolves; R&I's verification re-reads
 * the stems against the criterion.
 *
 * CURE F-C1 (Oct 26, 2026 — Proof-Artifact Wave 1 verify): cfi-005
 * was REMOVED from the CFI set. Adjudication against the criterion
 * above: cfi-005's stem ("A question arises about how often a
 * building's sprinkler system must be inspected, tested, and
 * maintained. The inspector identifies the controlling document
 * as:") asks the reader to RECALL which document governs — the
 * criterion's own excluded case — wearing a one-clause situational
 * wrapper; it asks for no judgment, disposition, classification,
 * or calculation that follows from a working situation. Its
 * identical-fact twin cfi-014 asks the same fact outright ("The
 * standard that governs the inspection, testing, and maintenance
 * of an existing sprinkler system is:") and is untagged; the pair
 * must carry the same tag, and the criterion forbids tagging the
 * outright-recall twin, so both stand untagged. CFI applied = 5;
 * wave total = 45 of 90. Record: files/Proof-Artifact Wave 1 -
 * Cure Record (F-C1 + F-D1) - 2026-10-26.md.
 */
import type { CertSlug } from "./types";

export const APPLIED_CRITERION =
  "An item is tagged APPLIED when its stem puts you in a working situation — an inspection finding, a call, a patient in front of you — and asks for the judgment, disposition, classification, or calculation that follows, instead of asking you to recall a number or a definition outright.";

export const APPLIED_SAMPLE_IDS: Readonly<Record<CertSlug, readonly string[]>> = {
  fi2: ["fi2-019", "fi2-020", "fi2-026", "fi2-041"],
  fi1: [
    "fi1-001", "fi1-010", "fi1-013", "fi1-023", "fi1-027",
    "fi1-030", "fi1-034", "fi1-037", "fi1-040",
  ],
  cfi: ["cfi-002", "cfi-017", "cfi-032", "cfi-036", "cfi-039"],
  ff1: ["ff1-015", "ff1-072"],
  ff2: [
    "ff2-001", "ff2-006", "ff2-008", "ff2-011", "ff2-013", "ff2-016",
    "ff2-018", "ff2-023", "ff2-026", "ff2-036", "ff2-041",
  ],
  emt: [
    "emt-001", "emt-002", "emt-003", "emt-006", "emt-010", "emt-016",
    "emt-023", "emt-035", "emt-036", "emt-049", "emt-081", "emt-087",
    "emt-088", "emt-091",
  ],
};

export function isAppliedSample(cert: CertSlug, id: string): boolean {
  return APPLIED_SAMPLE_IDS[cert].includes(id);
}
