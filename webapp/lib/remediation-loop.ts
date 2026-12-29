/**
 * Remediation study loop — Website Construction Increment 22
 * (Dec 23, 2026): Miss Journal → remediation catalog → practice.
 *
 * Pure, client-safe logic shared by the journal face, the lesson
 * reader's session summary, and the remediation panel, so the three
 * surfaces cannot disagree about what a focused draw is.
 *
 * Privacy fence (untouched, lib/miss-journal.ts ruling 6): a
 * journaled miss travels by registryId ONLY. The focus link carries
 * the id in the URL fragment (`#focus=…`), which browsers do not
 * send to the server — no stem, no journal words, no cause or fix
 * text ever rides the link. This module never reads journal
 * entries; it resolves an id against the remediation catalog the
 * server already built from the bound, quarantine-filtered bank
 * (lib/canonical.ts practiceItemsFor, full servable bank per
 * academy since Increment 14). An id that is not in that catalog —
 * a legacy question id, a topic entry's absence of an id, or a
 * fenced item — resolves to null and the face says so honestly;
 * no mapping is invented.
 *
 * Counts only: the draw summary is answered / matched / missed /
 * unanswered counts. No score, grade, or percentage exists in this
 * module's shapes. Posture: DEV_ONLY_UNVERIFIED, SME 0/152,
 * scoredSimulationEligible: false, Talk to Dispatch dark.
 */

/** Items in one focused practice draw: the journaled item first
 *  (the retry without help), then the academy's catalog in its
 *  bound order, wrapping at the end. Five matches the lesson
 *  reader's minimum practice window (lib/canonical.ts). */
export const REMEDIATION_DRAW_SIZE = 5;

/** The catalog shape this module resolves against — the fields the
 *  remediation page already picks for the panel (Increment 19).
 *  Structural, so the panel's own types satisfy it directly. */
export interface RemediationLoopItem {
  registryId: string;
  kind: "question" | "check";
  correctIndex: number;
}
export interface RemediationLoopTrack<T extends RemediationLoopItem> {
  trackId: string;
  trackLabel: string;
  items: T[];
}

/** One-tap link from a journaled (or recorded) miss to its focused
 *  remediation draw. RegistryId only, in the fragment. */
export function remediationFocusHref(registryId: string): string {
  return `/academies/remediation#focus=${encodeURIComponent(registryId)}`;
}

/** Read the focus id back out of a URL fragment. Anything that is
 *  not a single non-empty `#focus=` value reads as no focus. */
export function parseRemediationFocusHash(hash: string): string | null {
  const match = /^#focus=([^&]+)$/.exec(hash);
  if (!match) return null;
  try {
    const id = decodeURIComponent(match[1]).trim();
    return id === "" ? null : id;
  } catch {
    return null;
  }
}

export interface RemediationFocus<T extends RemediationLoopItem> {
  track: RemediationLoopTrack<T>;
  item: T;
  /** The focused draw: focused item first, then catalog order. */
  draw: T[];
  /** The academy's full remediation set size (catalog count). */
  catalogCount: number;
}

/** Resolve a registryId against the whole remediation catalog.
 *  RegistryIds are unique across academies in the bound banks, so
 *  the first match is the only match; the battery pins uniqueness.
 *  Null when the id is not in the servable catalog — the caller
 *  shows the honest not-in-catalog face, never a substitute item. */
export function resolveRemediationFocus<T extends RemediationLoopItem>(
  catalog: RemediationLoopTrack<T>[],
  registryId: string,
): RemediationFocus<T> | null {
  for (const track of catalog) {
    const index = track.items.findIndex((item) => item.registryId === registryId);
    if (index === -1) continue;
    const size = Math.min(REMEDIATION_DRAW_SIZE, track.items.length);
    const draw = Array.from(
      { length: size },
      (_, i) => track.items[(index + i) % track.items.length],
    );
    return { track, item: track.items[index], draw, catalogCount: track.items.length };
  }
  return null;
}

/** Catalog totals for the honest faces: academies and items
 *  searched when an id does not resolve. Counts only. */
export function remediationCatalogCounts<T extends RemediationLoopItem>(
  catalog: RemediationLoopTrack<T>[],
): { academies: number; items: number } {
  return {
    academies: catalog.length,
    items: catalog.reduce((sum, track) => sum + track.items.length, 0),
  };
}

export interface RemediationDrawSummary {
  total: number;
  answered: number;
  matched: number;
  missed: number;
  unanswered: number;
}

/** Counts-only draw summary. Unanswered is never a miss. There is
 *  deliberately no score, grade, or percentage field to render. */
export function remediationDrawSummary<T extends RemediationLoopItem>(
  draw: T[],
  answers: Record<string, number>,
): RemediationDrawSummary {
  let answered = 0;
  let matched = 0;
  for (const item of draw) {
    const picked = answers[item.registryId];
    if (picked === undefined) continue;
    answered += 1;
    if (picked === item.correctIndex) matched += 1;
  }
  return {
    total: draw.length,
    answered,
    matched,
    missed: answered - matched,
    unanswered: draw.length - answered,
  };
}
