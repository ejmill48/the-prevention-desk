import { seededRandom } from "./quizrun";

/**
 * Serve-time option permutation for the unscored practice faces
 * (Increment 198, Dec 26, 2026).
 *
 * Why: the item-integrity census found the recovered bank layer's
 * keyed answers severely skewed by position (B 60.4%, D 1.9%) while
 * the practice/remediation/scenario/exercise faces rendered options
 * in bank order — always picking B scored ~46% on seated practice
 * without reading a stem. Paid sets already shuffle per run
 * (lib/quizrun.ts); these faces did not shuffle at all.
 *
 * Design: presentation-only and deterministic. The permutation is a
 * pure function of (seedKey, option count) — seedKey carries the
 * item's registryId plus face context — so server render and client
 * hydration produce the identical order with no seed prop and no
 * hydration mismatch. Bank bytes, pins, and provenance are
 * untouched; nothing is rebalanced in the bank files.
 *
 * Index spaces: perm[displayIndex] = original (bank) option index.
 * Faces keep the learner's pick in ORIGINAL index space, so
 * practice-state records, session summaries, and remediation detail
 * keep exactly the contract they had before permutation. Only the
 * rendered order and the displayed key letter move.
 *
 * Not cured here: the longest-option cue (recovered key strictly
 * longest 67.6%) is editorial PLI/SME debt; permutation moves the
 * longest option, it does not shorten it.
 */

/** FNV-1a 32-bit — stable seed from the seed key string. */
function seedFromKey(seedKey: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < seedKey.length; i++) {
    hash ^= seedKey.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Display permutation for one item's options:
 * result[displayIndex] = original option index shown there.
 */
export function displayPermutation(seedKey: string, length: number): number[] {
  const random = seededRandom(seedFromKey(seedKey));
  const idx = Array.from({ length }, (_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const tmp = idx[i];
    idx[i] = idx[j];
    idx[j] = tmp;
  }
  return idx;
}

/** Where an original option index lands on the face (its letter slot). */
export function displayIndexOf(perm: number[], originalIndex: number): number {
  return perm.indexOf(originalIndex);
}

/**
 * Rationale letter remap/de-lettering (Inc212–217) lives in
 * lib/option-letters.ts since Inc220 — zero-import so the tutor
 * pre-generation script runs the exact shipped helpers. Re-exported
 * here so existing face imports do not move.
 */
export { deletterOptionReferences, remapOptionLetters } from "./option-letters";
