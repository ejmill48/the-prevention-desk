/**
 * COMP2-4 half 1 — the score-interpretation block (Oct 18, 2026).
 *
 * Every graded run ends with a short plain-language read: what this
 * score means against the published Desk Check standard, what to do
 * next, ending at the weakest-domain door. Adapted from Limmer's
 * "what your score means" instinct, minus the black box — the anti-
 * Predictive-Scoring™: the standard is named, and its math is the
 * published Desk Check cut logic (lib/readiness.server.ts): measured
 * runs, last-three average at 75%+, every domain at 60%+.
 *
 * Composition law (with GF-2 / rank 4): the Run Autopsy classifies
 * each MISS by error type and lists the fixes; this block reads the
 * SCORE as a whole — standing vs. the two published lines — and never
 * touches error classes, per-question content, or the fix list. The
 * two agree by construction: both end at the weakest domain.
 *
 * Claim law: pace vs. the published standard only. No pass
 * probability, no readiness estimate, no prediction language — the
 * audit censuses every string this builder can emit. A single run is
 * a "reading," never a "verdict" (the verdict belongs to the
 * three-run Desk Check). Honest weakest (F-GAME S2-1): a perfect run
 * has NO weakest domain, and domains tied for lowest are named as a
 * tie — never one fabricated name.
 *
 * Save-gate law (samples): the weakest domain is named openly;
 * per-domain SCORES are member content. With full=false the block
 * names the weakest (or the tie) and prints no other domain's number.
 *
 * Mirrored implementations: files/site/missdeck.js
 * (PDMiss.interpretationHTML) and files/app/app.js — same math, same
 * copy templates; scripts/rank10-audit.mjs + the jsdom rig prove the
 * three agree on the same run shapes.
 */

export const DESK_CHECK_LINE = 75;
export const DOMAIN_FLOOR = 60;

export interface InterpDomain {
  domain: string;
  correct: number;
  total: number;
}

export interface InterpDoor {
  href: string;
  label: string;
}

export interface InterpInput {
  score: number;
  total: number;
  domains: InterpDomain[];
  kind: "sample" | "run";
  /** Save-gate: false = sample before the report is saved. */
  full: boolean;
  /** Run screens: the closing weakest-domain door (a member door,
   *  never a paid pointer). Null on a perfect run. */
  door?: InterpDoor | null;
  /** Sample screens: the Study Guide's full name. The screen's own
   *  Fix CTA is the paid pointer (funnel law: exactly one per end
   *  screen) — this block names it as the door and adds no second. */
  guideName?: string;
}

export interface InterpResult {
  pct: number;
  perfect: boolean;
  /** Domains tied at the lowest rate (empty on a perfect run). */
  weakestNames: string[];
  /** Domains under the 60% floor, weakest first. */
  drags: { domain: string; pct: number }[];
  lines: string[];
}

function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

export function buildInterpretation(input: InterpInput): InterpResult {
  const { score, total } = input;
  const pct = total ? Math.round((100 * score) / total) : 0;
  const doms = input.domains
    .filter((d) => d.total > 0)
    .map((d) => ({ domain: d.domain, pct: Math.round((100 * d.correct) / d.total) }));
  const perfect = total > 0 && score >= total;
  const minPct = doms.length ? Math.min(...doms.map((d) => d.pct)) : 100;
  const weakestNames = perfect ? [] : doms.filter((d) => d.pct === minPct).map((d) => d.domain);
  const drags = doms
    .filter((d) => d.pct < DOMAIN_FLOOR)
    .sort((a, b) => a.pct - b.pct || (a.domain < b.domain ? -1 : 1));
  const lines: string[] = [];

  /* L1 — the standing: this run read against the published standard. */
  if (input.kind === "sample") {
    lines.push(
      `A ${total}-question sample is a snapshot, not a verdict — the Desk Check verdict comes from measured runs: your last three timed runs averaging ${DESK_CHECK_LINE}% or better, with every domain at ${DOMAIN_FLOOR}% or better. Read this snapshot against that standard.`,
    );
  } else if (pct >= DESK_CHECK_LINE) {
    lines.push(
      `This run: ${pct}% — at or above the Desk Check line of ${DESK_CHECK_LINE}%. One run is a reading, not a standing: the standard reads your last three measured runs, and this one now counts toward them.`,
    );
  } else {
    lines.push(
      `This run: ${pct}% — below the Desk Check line of ${DESK_CHECK_LINE}%. One run is a reading, not a standing: the standard reads your last three measured runs, and this run is the map for the next one.`,
    );
  }

  /* L2 — the domain read: every domain against the 60% floor. */
  if (perfect) {
    lines.push(
      input.kind === "sample"
        ? "No weak domain in this sample — every domain came back at full marks."
        : "No weak domain in this run — every domain came back at full marks, so every domain is over the floor.",
    );
  } else if (!input.full) {
    // Save-gate: the weakest is named openly; no other domain number prints.
    lines.push(
      weakestNames.length > 1
        ? `Your lowest domains here are level: ${joinNames(weakestNames)} — named openly. The full per-domain read unlocks when you save the report.`
        : `Your weakest domain here is ${weakestNames[0]} — named openly. The full per-domain read unlocks when you save the report.`,
    );
  } else if (drags.length === 0) {
    const w = doms.find((d) => d.pct === minPct);
    lines.push(
      `Domain by domain, every domain in this run is at or over the ${DOMAIN_FLOOR}% floor the standard sets. The lowest is ${w?.domain} at ${minPct}% — over the floor, and still the first place the next study hour goes.`,
    );
  } else if (drags.length === doms.length) {
    lines.push(
      `Every domain in this run is under the ${DOMAIN_FLOOR}% floor: ${drags
        .map((d) => `${d.domain} (${d.pct}%)`)
        .join(", ")}. That is a starting map, not a surprise — the first reps go to the weakest.`,
    );
  } else {
    lines.push(
      `${drags.length === 1 ? "One domain is" : `${drags.length} domains are`} under the ${DOMAIN_FLOOR}% floor: ${drags
        .map((d) => `${d.domain} (${d.pct}%)`)
        .join(", ")}. The rest are at or over it.`,
    );
  }

  /* L3 — what to do next, ending at the weakest-domain door. */
  if (perfect) {
    lines.push(
      "What to do next: stack measured runs. The standard reads your last three — hold this level across them and the reading takes care of itself.",
    );
  } else if (input.kind === "sample") {
    lines.push(
      `What to do next: put the next study hour into ${joinNames(weakestNames)}. The door for ${weakestNames.length > 1 ? "them" : "it"} on this screen is the ${input.guideName ?? "Study Guide"} — this report's Fix button — the full teaching for this exam.`,
    );
  } else {
    lines.push(
      `What to do next: put the next study hour into ${joinNames(weakestNames)}, until ${weakestNames.length > 1 ? "they clear" : "it clears"} the ${DOMAIN_FLOOR}% floor — then stack the next measured run.`,
    );
  }

  return { pct, perfect, weakestNames, drags, lines };
}
