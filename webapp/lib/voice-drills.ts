import { bankFor, domainsFor, sampleFor } from "./questions";
import { stripFlagText } from "./citation";
import { deriveKeyFacts } from "./voice-drill-core";
import type { CertSlug, Question } from "./types";

/**
 * Voice Drills — the deck builder (Phase A, Nov 1, 2026). SERVER use:
 * this module reads the full banks (answerIndex included); only the
 * per-item projection below crosses to the client, and only for decks
 * the reader's access opens (the page's gate decides, exactly as the
 * Lab's other faces do).
 *
 * DECKS. One deck per track (cert) per section (the bank's own
 * `domain` field), plus a whole-track deck. A track's FULL deck draws
 * the whole bank; its SAMPLE deck draws the pinned free sample pack
 * (lib/questions.ts SAMPLE_PACK_IDS — the same 15 every free viewer
 * gets, never rotated). Which one a reader receives follows the
 * banks' own free/PLUS split: the full deck where the reader holds
 * the track's Exam System (access.canSystem — PLUS and All-Access
 * ride inside that predicate, and the CFI sale fence binds inside it
 * too), the sample deck otherwise.
 *
 * ELIGIBILITY (structural only — the banks' own content discipline
 * already governs what practice serves, and the drills mirror it):
 * single-answer items only (type absent or "single", answerIndex a
 * real index), at least two options, a non-empty explanation, and a
 * derivable key-fact set. TEI items (multi/order) sit out Phase A:
 * their key is a set or a sequence, not a statement a candidate can
 * say. Driver/Operator and HazMat sit out with them — D/O is not a
 * CertSlug and carries no practice wiring by ruling, and the HazMat
 * desks keep their own lab (the Photo ID Deck).
 */

export const VOICE_DRILL_CERTS: readonly CertSlug[] = ["fi1", "fi2", "cfi", "ff1", "ff2", "emt"];

export interface VoiceDrillItem {
  id: string;
  cert: CertSlug;
  domain: string;
  stem: string;
  /** The correct option's text — the answer of record, revealed
   *  only after the candidate's own answer is checked. */
  answer: string;
  /** The derived key-fact set (lib/voice-drill-core.ts's rule). */
  facts: string[];
  explanation: string;
  citation: string | null;
}

export interface VoiceDrillDeck {
  cert: CertSlug;
  /** "full" = the whole bank; "sample" = the pinned free pack. */
  scope: "full" | "sample";
  /** The section (bank domain) this deck drills, or null for the
   *  whole-track deck. */
  domain: string | null;
  items: VoiceDrillItem[];
}

export interface VoiceDrillSectionOption {
  domain: string | null; // null = whole track
  count: number;
}

function eligible(q: Question): boolean {
  if (q.type !== undefined && q.type !== "single") return false;
  if (q.answerIndex < 0 || q.answerIndex >= q.options.length) return false;
  if (q.options.length < 2) return false;
  if (!q.explanation.trim()) return false;
  return true;
}

function toDrillItem(q: Question): VoiceDrillItem | null {
  const facts = deriveKeyFacts(q);
  if (facts.length === 0) return null;
  return {
    id: q.id,
    cert: q.cert,
    domain: q.domain,
    stem: stripFlagText(q.stem),
    answer: q.options[q.answerIndex],
    facts,
    explanation: q.explanation,
    citation: q.citation,
  };
}

function deckPool(cert: CertSlug, full: boolean): Question[] {
  return (full ? bankFor(cert) : sampleFor(cert)).filter(eligible);
}

/** The sections a track offers at the given scope, with item counts. */
export function voiceDrillSections(cert: CertSlug, full: boolean): VoiceDrillSectionOption[] {
  const pool = deckPool(cert, full);
  const all: VoiceDrillSectionOption = { domain: null, count: pool.length };
  if (!full) {
    // The sample pack is one short deck — it drills whole, in pack
    // order; section splits of 15 pinned items would be slivers.
    return [all];
  }
  const byDomain = domainsFor(cert).map((domain) => ({
    domain,
    count: pool.filter((q) => q.domain === domain).length,
  }));
  return [all, ...byDomain.filter((s) => s.count > 0)];
}

/** Build the deck the face renders. `domain` null = whole track. */
export function voiceDrillDeck(cert: CertSlug, full: boolean, domain: string | null): VoiceDrillDeck {
  const pool = deckPool(cert, full);
  const picked = domain === null ? pool : pool.filter((q) => q.domain === domain);
  const items = picked
    .map(toDrillItem)
    .filter((it): it is VoiceDrillItem => it !== null);
  return { cert, scope: full ? "full" : "sample", domain, items };
}
