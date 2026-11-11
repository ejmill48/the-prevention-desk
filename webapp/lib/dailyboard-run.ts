import type { AttemptRecord, CertSlug } from "./types";

/**
 * The Daily Board — Your Run computation (Three Features Web Scope §1,
 * Nov 1, 2026). Pure functions over the member's OWN attempt records
 * (lib/attempts.server.ts listAttempts — the same rows the profile's
 * Tool Roll reads). No new data source is invented here:
 *
 *  · "Recent missed sections" aggregate the domain scores the graded
 *    attempts themselves recorded — the granularity the attempts store
 *    honestly carries. The window is the member's RECENT_WINDOW most
 *    recent measured attempts; mode "inspection" rows are fenced out
 *    under the identical rule lib/readiness.server.ts carries (a Walk
 *    the Inspection walk replays one fixed, disclosed key — it is a
 *    practice walk, not a measurement, and its domains never enter
 *    this math; the two fences must never drift).
 *  · The due-cards count is NOT computed here and never could be: the
 *    Miss Deck pile is device-local by the estate's own design
 *    (lib/missdeck.ts, pd_missdeck_v1). The client island
 *    (components/RunDueStep.tsx) reads it through the deck's own
 *    loadMissStore/dueCount and applies rule 1 of the next-step rule.
 *
 * THE NEXT-STEP RULE (deterministic, stated once, here):
 *  1. Due cards first: if the device pile holds any card due today,
 *     the next step is the Miss Deck (/flashcards). [client-applied]
 *  2. Else the weakest recent section: among the sections the recent
 *     window touched, the lowest score percentage (ties: more items
 *     seen, then most recently attempted, then name) — the door is
 *     that section's cert practice face (/practice/<cert>).
 *  3. Else — no measured attempts at all — the day's track door: the
 *     cert desk of the bank today's Daily Size-Up question came from
 *     (/cert/<qotd cert>), the same question the whole Desk got today.
 *
 * fallbackStep() below computes rules 2–3 (the server's knowledge);
 * the client island overrides with rule 1 when the pile says so.
 * Nothing here writes anything: the Board records no day-chain, no
 * streak, no attempt — rendering is read-only, per the Line-Up's
 * standing posture.
 */

export const RECENT_WINDOW = 5;

export interface RecentSection {
  cert: CertSlug;
  domain: string;
  total: number;
  correct: number;
  missed: number;
  pct: number; // 0–100
  lastSeen: string; // ISO of the most recent contributing attempt
}

export interface RunSummary {
  /** Measured attempts in the window (post-fence), newest first. */
  windowRuns: number;
  /** Sections with at least one miss in the window, most misses first. */
  missedSections: RecentSection[];
  /** The weakest section the window touched (any score), or null. */
  weakestSection: RecentSection | null;
}

function aggregateRecent(attempts: AttemptRecord[]): RecentSection[] {
  const windowed = attempts
    .filter((a) => a.mode !== "inspection")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, RECENT_WINDOW);
  const byKey = new Map<string, RecentSection>();
  for (const a of windowed) {
    for (const d of a.domainScores) {
      const key = `${a.cert}:${d.domain}`;
      const cur = byKey.get(key);
      if (cur) {
        cur.total += d.total;
        cur.correct += d.correct;
        cur.missed += d.total - d.correct;
        if (a.createdAt > cur.lastSeen) cur.lastSeen = a.createdAt;
      } else {
        byKey.set(key, {
          cert: a.cert,
          domain: d.domain,
          total: d.total,
          correct: d.correct,
          missed: d.total - d.correct,
          pct: 0,
          lastSeen: a.createdAt,
        });
      }
    }
  }
  const sections = [...byKey.values()];
  for (const s of sections) {
    s.pct = s.total ? Math.round((100 * s.correct) / s.total) : 0;
  }
  return sections;
}

export function summarizeRun(attempts: AttemptRecord[]): RunSummary {
  const windowed = attempts
    .filter((a) => a.mode !== "inspection")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, RECENT_WINDOW);
  const sections = aggregateRecent(attempts);
  const missedSections = sections
    .filter((s) => s.missed > 0)
    .sort(
      (a, b) =>
        b.missed - a.missed ||
        a.pct - b.pct ||
        b.lastSeen.localeCompare(a.lastSeen) ||
        (a.domain < b.domain ? -1 : 1),
    );
  const weakestSection =
    sections.length === 0
      ? null
      : [...sections].sort(
          (a, b) =>
            a.pct - b.pct ||
            b.total - a.total ||
            b.lastSeen.localeCompare(a.lastSeen) ||
            (a.domain < b.domain ? -1 : 1),
        )[0];
  return { windowRuns: windowed.length, missedSections, weakestSection };
}

export type FallbackStep =
  | { kind: "section"; href: string; cert: CertSlug; domain: string; pct: number }
  | { kind: "track"; href: string; cert: CertSlug };

/** Rules 2–3 of the next-step rule (see the header). Rule 1 (the due
 *  pile) is applied by the client island, which owns the device read. */
export function fallbackStep(summary: RunSummary, dayCert: CertSlug): FallbackStep {
  if (summary.weakestSection) {
    const w = summary.weakestSection;
    return {
      kind: "section",
      href: `/practice/${w.cert}`,
      cert: w.cert,
      domain: w.domain,
      pct: w.pct,
    };
  }
  return { kind: "track", href: `/cert/${dayCert}`, cert: dayCert };
}
