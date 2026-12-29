/**
 * The In-Track Continuation Pitch — FI-I (design of record:
 * IN-TRACK-CONTINUATION-PITCH-2026-10-26.md, PASSED AS FILED by Eric,
 * Oct 26, 2026; built Oct 26, 2026).
 *
 * "The report prescribes; the pitch fulfills the prescription." One
 * offer block, closing the Day 14 delta report, keyed to the
 * bottleneck the candidate's own Form B diagnosis (the stored fix
 * packet — the same prescription logic the report itself uses)
 * names:
 *
 *   fix kind "content-first"  → the FI-I study route (Guide/System)
 *                               worked against the named gap areas
 *   fix kind "sprint-drills"  → the PLUS drill-and-game layer +
 *                               Timed Runs + the full FI-I bank
 *   fix kind "mixed"          → NO BLOCK. The design names two
 *                               variants only; a mixed diagnosis
 *                               (fast-wrong — a guessing habit) is
 *                               neither, and no third pitch is
 *                               invented here. Named in the build
 *                               record as a design-silence case.
 *
 * Same track only — ICC Fire Inspector I. No FI-II step-up, no
 * cross-track offer, no pass promise, no urgency, no discount.
 *
 * PRICE: the block prints the CONTINUATION products' ruled catalog
 * figures, each named with its product (the reconciliation's bleed
 * guard: where numerals coincide across families, the product names
 * do the separation work) — content: Fire Inspector I Study Guide
 * $59 · Exam System $99 · pace: PLUS $39 (3 months) · $65
 * (6 months) · $99 (1 year), the filed shape per the Money home's
 * Continuation Pitch Money Pass (2026-10-26; "the filed shape is
 * FINAL on the money side" — coordinator disposition, Oct 26).
 * The founding-pricing line rides with the figures, per standing
 * law. The DIAGNOSTIC family's own figures ($495 cohort · $99/$119
 * per seat · $59 individual) NEVER print here — the reconciliation
 * governs those as not printing on surfaces — and the retail Sprint
 * Challenge's $149 never prints here either (the other family;
 * printing it would be bleed point #1). À-la-carte only: no
 * combined/bundle variant of this offer exists (Money Pass §1/§4),
 * and there is no checkout add-on anywhere (Money Pass §3).
 *
 * THE FOLLOW-UP LINE (below) is single-sourced here — its only
 * definition in the tree. The design places it in "the next
 * scheduled check-in message," but the sprint as built has NO
 * scheduled check-in surface (no email — fenced off by the design
 * itself — and no in-product scheduled message). It is therefore
 * deliberately UNWIRED: placing it on the report page would put a
 * second pitch touch on the same surface as the block. Named in
 * the build record as a gap for the seat.
 */
import type { FixPacket, PaceProfile } from "@/lib/diagnostic";

export const PITCH_OPENER =
  "Your results end here. What follows is an offer — skip it freely; nothing about your report changes either way.";

export const PITCH_HEADING = "KEEP TRAINING — SAME TRACK: FIRE INSPECTOR I";

export const PITCH_CLOSING =
  "No new track. No starting over. The work you just measured continues in the same direction.";

/** The founding-pricing line of record — prints wherever a price
 *  prints, verbatim. */
export const FOUNDING_LINE =
  "Founding prices — for the founders who join now and grow with us. When prices step up, founders keep theirs.";

/** The single follow-up line — verbatim from the design's draft
 *  copy. Single-sourced; see the header note on its placement. */
export const FOLLOW_UP_LINE =
  "Your Day 14 plan is still in your account whenever you want it — same track, picked up from your own results.";

export type PitchVariant = "content" | "pace";

/** PLUS terms of record (lib/products.ts: plus-3mo · plus-6mo ·
 *  plus-1yr — one payment per term, no auto-renewal). */
export const PLUS_TERMS = [
  { termDays: 90, label: "3 months", lineLabel: "3-month", price: 39 },
  { termDays: 180, label: "6 months", lineLabel: "6-month", price: 65 },
  { termDays: 365, label: "1 year", lineLabel: "1-year", price: 99 },
] as const;

export interface TermFit {
  examDate: string; // YYYY-MM-DD, the member's own profile date
  daysToExam: number;
  termLabel: string;
  price: number;
  /** The fit stated as a fact — never a countdown, never "before
   *  your exam" urgency (Money Pass §5.3 as adopted at the
   *  coordinator's chair, Oct 26, 2026). */
  line: string;
}

/**
 * Fit the PLUS term to the member's exam date — a KEYING RULE
 * adopted Oct 26, 2026 (Money's no-ruling note, via the
 * coordinator): the report's member already carries an exam date
 * (Profile.examDate), and the term offered is the one that covers
 * the whole runway to it: ≤90 days out → 3 months · ≤150 → 6 months
 * · beyond 150 → 1 year (a five-month runway keys the year, per the
 * Money Pass's own worked example). Returns null when no usable
 * future date exists — the filed flat shape (all three terms)
 * stands in that case.
 */
export function fitPlusTerm(
  examDate: string | null | undefined,
  now: Date = new Date(),
): TermFit | null {
  if (!examDate || !/^\d{4}-\d{2}-\d{2}$/.test(examDate)) return null;
  const exam = new Date(`${examDate}T00:00:00Z`);
  if (Number.isNaN(exam.getTime())) return null;
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const days = Math.round((exam.getTime() - today.getTime()) / 86_400_000);
  if (days <= 0) return null;
  const term =
    days <= 90 ? PLUS_TERMS[0] : days <= 150 ? PLUS_TERMS[1] : PLUS_TERMS[2];
  const months = Math.round(days / 30.44);
  const runway = months <= 1 ? "about a month from now" : `about ${months} months from now`;
  const dateText = exam.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
  return {
    examDate,
    daysToExam: days,
    termLabel: term.label,
    price: term.price,
    line: `Your exam date is ${dateText} — ${runway}. The ${term.lineLabel} term of PLUS covers that whole runway.`,
  };
}

export interface ContinuationPitch {
  variant: PitchVariant;
  /** "Your delta report names the gap: …" — built ONLY from the
   *  candidate's own stored Form B diagnosis (weak domains + their
   *  quadrant line, both printed in the report above the block). */
  bottleneckLine: string;
  body: string;
  /** The ruled catalog figures for this variant's route, every
   *  figure named with its product. À-la-carte — no combined price. */
  priceLine: string;
  /** The study route's rungs at FULL standing (content variant).
   *  NEVER DEFAULT DOWN — a keying rule adopted Oct 26, 2026
   *  (Money's no-ruling note, via the coordinator): a candidate the
   *  diagnosis prescribes this route for is offered the System at
   *  its rung; no logic here selects, recommends, or frames the
   *  cheaper rung as the default, in fixtures or in copy. */
  rungs: { name: string; price: number }[] | null;
  /** The exam-date term fit (pace variant), when the member's
   *  profile carries a usable exam date; null → flat terms print. */
  termFit: TermFit | null;
  linkLabel: string;
  linkHref: string;
}

const VARIANT_BODY: Record<PitchVariant, string> = {
  content:
    "The training that closes a content gap is study, not more testing. The Fire Inspector I study route — the Guide and System built on the same citations your Sprint used — works those exact areas, in your order.",
  pace: "The training that closes a pace gap is reps at speed. PLUS adds the drill-and-game layer, Timed Runs, and the full Fire Inspector I question bank — the same areas your report named, at exam pace, until they hold.",
};

const VARIANT_PRICE: Record<PitchVariant, string> = {
  content: "Fire Inspector I Study Guide $59 · Fire Inspector I Exam System $99",
  pace: "PLUS — $39 for 3 months · $65 for 6 months · $99 for 1 year",
};

const VARIANT_LINK: Record<PitchVariant, { label: string; href: string }> = {
  content: { label: "The Fire Inspector I study route — Guide and System", href: "/cert/fi1" },
  pace: { label: "PLUS, Timed Runs, and the full Fire Inspector I bank", href: "/cert/fi1" },
};

/**
 * ONE-ASK SUPPRESSION (Eric's validation gate, Oct 26, 2026): a
 * member who already owns the offered goods is never re-pitched
 * them. Pure over the member's ACTIVE entitlement slugs:
 *
 *   content (the study route) — suppressed when the member owns the
 *     FI-I Exam System by ownership: fi1-system · fi1-system-upgrade
 *     (the upgrade IS the System) · fi1-exam-room-kit (the Jump Bag
 *     includes it) · systems-bundle · career-track · all-access.
 *     These mirror the ownership clauses of lib/entitlements.ts
 *     canAccessSystem — deliberately WITHOUT its PLUS clause: a
 *     PLUS member does not own the study route, so a content
 *     diagnosis may still offer it. Owning only the Guide does NOT
 *     suppress: the System rung is genuinely unowned, and it prints
 *     at full standing (never-default-down).
 *   pace (the PLUS layer) — suppressed when PLUS is active, or the
 *     member holds all-access (which includes the practice layer,
 *     lib/entitlements.ts canAccessSim). An EXPIRED term does not
 *     suppress: the goods are no longer owned, and a fresh term is
 *     a new purchase, not a re-pitch.
 */
export function pitchSuppressed(
  pitch: ContinuationPitch,
  activeSlugs: ReadonlySet<string>,
  plusActive: boolean,
): boolean {
  if (pitch.variant === "pace") {
    return plusActive || activeSlugs.has("all-access");
  }
  return [
    "fi1-system",
    "fi1-system-upgrade",
    "fi1-exam-room-kit",
    "systems-bundle",
    "career-track",
    "all-access",
  ].some((slug) => activeSlugs.has(slug));
}

/**
 * Key the pitch to the candidate's Day 14 (Form B) diagnosis.
 * Returns null when no pitch is keyed — a mixed diagnosis, per the
 * header note. Pure: same stored report in, same block out.
 */
export function continuationPitchFor(
  formB: {
    profile: PaceProfile;
    fix: FixPacket;
  },
  opts?: { examDate?: string | null; now?: Date },
): ContinuationPitch | null {
  const variant: PitchVariant | null =
    formB.fix.kind === "content-first"
      ? "content"
      : formB.fix.kind === "sprint-drills"
        ? "pace"
        : null;
  if (!variant) return null;
  const areas = formB.fix.weakDomains.filter(Boolean);
  const bottleneckLine = areas.length
    ? `Your delta report names the gap: ${areas.join(" and ")} — ${formB.profile.quadrantLine}`
    : `Your delta report names the gap: ${formB.profile.quadrantLine}`;
  const termFit = variant === "pace" ? fitPlusTerm(opts?.examDate, opts?.now) : null;
  return {
    variant,
    bottleneckLine,
    body: VARIANT_BODY[variant],
    priceLine: termFit
      ? `PLUS — $${termFit.price} for ${termFit.termLabel}`
      : VARIANT_PRICE[variant],
    rungs:
      variant === "content"
        ? [
            { name: "Fire Inspector I Study Guide", price: 59 },
            { name: "Fire Inspector I Exam System", price: 99 },
          ]
        : null,
    termFit,
    linkLabel: VARIANT_LINK[variant].label,
    linkHref: VARIANT_LINK[variant].href,
  };
}
