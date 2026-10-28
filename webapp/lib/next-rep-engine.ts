import {
  ALL_RAIL_PATTERNS,
  SLOT_FILL,
  TASTE_POINTERS,
  type PriceCtx,
  type RailPattern,
  type RailPayload,
} from "./next-rep";

interface ResolvedPrice extends PriceCtx { ok: boolean }

/**
 * Per-pattern price resolution (Block 4): the figure comes from the
 * catalogue-resolved prices map for THIS pattern's target — never a
 * payload-wide price. PLUS variants need the member's PLUS term AND a
 * catalogue PLUS price for the target; LADDER needs a resolved ladder
 * figure (lib/rail-prices.ts only produces one when the member's
 * ownership qualifies).
 */
function priceFor(pattern: RailPattern, p: RailPayload): ResolvedPrice {
  const entry = p.prices[pattern.targetSku];
  const contentsLine = p.contentsByTarget[pattern.targetSku] ?? null;
  const fail: ResolvedPrice = { ok: false, figure: null, memberCents: null, savingsCents: null, termLabel: null, contentsLine };
  // OWNED forms are free reps to a door the member already holds —
  // no figure is resolved or rendered, and pricing never gates them.
  if (pattern.variant === "OWNED") return { ok: true, figure: null, memberCents: null, savingsCents: null, termLabel: null, contentsLine };
  if (!entry) return fail;
  if (pattern.variant === "PLUS") {
    if (!p.plusTerm || entry.plusUnitCents == null || !entry.base) return fail;
    return {
      ok: true,
      figure: entry.base,
      memberCents: entry.plusUnitCents,
      savingsCents: entry.base.totalCents - entry.plusUnitCents,
      termLabel: p.plusTerm.termLabel,
      contentsLine,
    };
  }
  if (pattern.variant === "LADDER") {
    if (!entry.ladder) return fail;
    return { ok: true, figure: entry.ladder, memberCents: null, savingsCents: null, termLabel: entry.ladder.termLabel, contentsLine };
  }
  if (!entry.base) return fail;
  return { ok: true, figure: entry.base, memberCents: null, savingsCents: null, termLabel: entry.base.termLabel, contentsLine };
}

/**
 * NEXT-REP RAIL — the guard engine (book §1 rules + §5 ranker + §7
 * sequencing, as corrected by the independent reads).
 *
 * The order of gates is the §7.4 global finding made code: taste is a
 * single hard prior gate in the ranker — before severity, before
 * every pattern, with no pattern-level exceptions. Then R-5's caps
 * bind as hard constraints in the ranker, not post-checks. When in
 * doubt, the rail renders a free rep (R-1: data or silence).
 *
 * Events (§5.3): the caller emits from the returned decision —
 * rail_impression (pattern_id + variant, "TASTE" for pointers),
 * and the click/dismiss events ride the component.
 */

export type RailDecision =
  | { kind: "pattern"; pattern: RailPattern; text: string }
  | { kind: "rep"; patternId: string; text: string; href: string }
  | { kind: "taste"; patternId: string; text: string | null; label: string; href: string }
  | { kind: "free"; label: string; dueCount: number | null }
  | { kind: "silent" };

const HOUR = 3600_000;

/** Bundle compositions for the R-6 fence: dismissing a product also
 *  closes the bundle forms that contain it. */
const BUNDLE_COMPONENTS: Record<string, string[]> = {
  "career-track": ["fi1-guide", "fi1-system", "fi2-guide", "fi2-system"],
  "all-access": ["fi1-guide", "fi1-system", "fi2-guide", "fi2-system", "cfi-guide", "cfi-system", "ff1-guide", "ff1-system", "ff2-guide", "ff2-system", "emt-guide", "emt-system"],
  "systems-bundle": ["fi1-system", "fi2-system", "cfi-system"],
  "guides-bundle": ["fi1-guide", "fi2-guide", "cfi-guide"],
};

function familyOf(pattern: RailPattern): string {
  // The family token includes its cert digit (FI1 ≠ FI2): the earlier
  // letters-only capture read both as "FI", which familyMatches then
  // treated as cross-cutting — so on a severity tie an FI-I pattern
  // could serve an FI-II member (Fork 2 arming harness, Oct 25, 2026).
  const m = pattern.id.match(/^NR-([A-Z]+\d*)-/);
  return m ? m[1] : "";
}

function familyMatches(pattern: RailPattern, p: RailPayload): boolean {
  const fam = familyOf(pattern);
  const focus: Record<string, string> = { fi1: "FI1", fi2: "FI2", cfi: "CFI", cfps: "CFPS", emt: "EMT", ff1: "FF1", ff2: "FF2" };
  if (["FI1", "FI2", "CFI", "CFPS", "EMT", "FF1", "FF2"].includes(fam)) return focus[p.examFocus] === fam;
  return true; // cross-cutting families (KIT · BPB · PLUS · PATH) arm on their metric
}

const EMPTY_CTX: PriceCtx = { figure: null, memberCents: null, savingsCents: null, termLabel: null, contentsLine: null };

function renderTemplate(template: string, p: RailPayload, ctx: PriceCtx = EMPTY_CTX): string | null {
  const slots = [...template.matchAll(/\{([a-z0-9_]+)\}/g)].map((m) => m[1]);
  const values: Record<string, string> = {};
  for (const s of new Set(slots)) {
    const fill = SLOT_FILL[s];
    const v = fill ? fill(p, ctx) : null;
    if (v == null || v === "") return null; // K-5: a missing figure kills the fire, never improvises
    values[s] = v;
  }
  return template.replace(/\{([a-z0-9_]+)\}/g, (_, s: string) => values[s]);
}

function severity(pattern: RailPattern, p: RailPayload): number {
  if (!p.gap) return 0;
  switch (p.gap.metric) {
    case "domain_pct": return 100 - p.gap.value;
    case "book_pct": return 100 - p.gap.value;
    case "trend": return Math.max(0, (p.gap.priorValue ?? p.gap.value) - p.gap.value) * 2;
    case "lookup_time": return 55;
    case "bank_stall": return 40;
    case "stage_reached": return 30;
    case "readiness_fail": return 70;
    default: return 0;
  }
}

function dismissed(pattern: RailPattern, p: RailPayload): boolean {
  const gone = new Set(p.suppression.dismissedSkus);
  if (gone.has(pattern.targetSku)) return true; // R-6: permanent, every variant
  const comps = BUNDLE_COMPONENTS[pattern.targetSku] ?? [];
  return comps.some((c) => gone.has(c)); // the bundle form of a dismissed product is closed too
}

function variantEligible(pattern: RailPattern, p: RailPayload): boolean {
  if (pattern.variant === "OWNED") {
    // The module-entitled population, exactly canAccessSystem's:
    // the system's owners (direct or via the owner upgrade) and PLUS.
    return (
      p.ownershipSkus.includes(pattern.targetSku) ||
      p.ownershipSkus.includes(`${pattern.targetSku}-upgrade`) ||
      !!p.plusTerm
    );
  }
  if (pattern.variant === "PLUS" && !p.plusTerm) return false;
  if (pattern.variant === "LADDER") {
    if (!pattern.ladderBaseSku || !p.ownershipSkus.includes(pattern.ladderBaseSku)) return false;
    if (p.ownershipSkus.includes(pattern.targetSku)) return false;
  }
  if (pattern.id === "NR-PLUS-01") {
    const u = p.plusUsage;
    if (!u || u.capHits < 2 || !u.missdeckDaily) return false; // usage evidence only (R-10)
  }
  return true;
}

export function evaluateRail(p: RailPayload): RailDecision {
  const freeFallback: RailDecision = p.freeAlt.label ? { kind: "free", label: p.freeAlt.label, dueCount: p.freeAlt.dueCount } : { kind: "silent" };

  // R-1: no diagnosed gap data, no recommendation.
  if (!p.gap) return freeFallback;

  // Freshness (K-5): a stale diagnosis never fires a paid pattern.
  const ageMs = Date.parse(p.now) - Date.parse(p.gap.measuredAt);
  if (!(ageMs >= 0) || ageMs > 30 * 24 * HOUR) return freeFallback;

  // Candidate patterns for this gap.
  const candidates = ALL_RAIL_PATTERNS.filter(
    (pt) => !pt.gated && pt.template && pt.metrics.includes(p.gap!.metric) && familyMatches(pt, p) && variantEligible(pt, p) && !dismissed(pt, p) && priceFor(pt, p).ok,
  );
  if (candidates.length === 0) return freeFallback;

  // §7 TASTE GATE — the hard prior gate (before severity, before caps
  // in effect for the pointer itself: a pointer is a free rep).
  // Where the target's taste is untaken and a taste door exists, the
  // pointer precedes the paid pattern at any severity (T-6).
  // Ranking: severity first; ties break by variant specificity — for
  // the same target, the LADDER form (ownership facts, owner price)
  // outranks PLUS (the member's actual price), which outranks BASE.
  const variantRank = (pt: RailPattern) => (pt.variant === "OWNED" ? 4 : pt.variant === "LADDER" ? 3 : pt.variant === "PLUS" ? 2 : 1);
  const top = candidates.sort(
    (a, b) => severity(b, p) - severity(a, p) || variantRank(b) - variantRank(a),
  )[0];
  // The taste gate precedes PAID patterns (§7). An OWNED winner is
  // itself a free rep to a door the member already holds — pointing
  // its owner at the sample taste instead would be a step backwards,
  // so the gate does not hijack it.
  if (p.taste.state === "untaken" && top.variant !== "OWNED") {
    if (!p.taste.href || !p.taste.label) return freeFallback; // fail closed (T-5 payload rule)
    const fullText = TASTE_POINTERS.find((t) => t.family === p.examFocus);
    const text = fullText ? renderTemplate(fullText.template, p) : null;
    return { kind: "taste", patternId: top.id, text, label: p.taste.label, href: p.taste.href };
  }
  if (p.taste.state === "none" && p.gap.runsN < top.minInstances) return freeFallback; // T-4

  // R-7/R-7a surfaces: paid renders ONLY on dashboard (all variants)
  // and library ([LADDER] only). Everything else is closed.
  const surfaceOk = p.surface === "dashboard" || (p.surface === "library" && top.variant === "LADDER");
  if (!surfaceOk) return freeFallback;

  // R-5 blackout: no paid pattern within 48h of a negative event.
  if (p.suppression.lastNegativeEventAt) {
    const since = Date.parse(p.now) - Date.parse(p.suppression.lastNegativeEventAt);
    if (since >= 0 && since < 48 * HOUR) return freeFallback;
  }
  // R-5 caps, as ranker constraints: 1 paid / 7 days globally ·
  // 2 per product / 30 days · at most 1 paid in any 3 primary slots.
  if (p.suppression.lastPaidImpressionAt) {
    const since = Date.parse(p.now) - Date.parse(p.suppression.lastPaidImpressionAt);
    if (since >= 0 && since < 7 * 24 * HOUR) return freeFallback;
  }
  if (p.suppression.targetImpressions30d >= 2) return freeFallback;
  const lastTwo = p.suppression.recentPrimaryKinds.slice(0, 2);
  if (lastTwo.includes("paid")) return freeFallback;

  // R-3: a paid pattern fires only with a real free alternative named.
  if (!p.freeAlt.label) return freeFallback;

  // An OWNED winner renders as a free rep to the module door — no
  // product link, no price; the member already holds the target.
  if (top.variant === "OWNED") {
    const text = renderTemplate(top.template!, p, priceFor(top, p));
    if (text) return { kind: "rep", patternId: top.id, text, href: `/practice/${p.examFocus}/ibc` };
    return freeFallback;
  }

  // Render the winner; a [PLUS] pattern whose figures cannot render
  // falls back to its family's BASE form (the book's own rule).
  const text = renderTemplate(top.template!, p, priceFor(top, p));
  if (text) return { kind: "pattern", pattern: top, text };
  if (top.variant === "PLUS") {
    const base = candidates.find((c) => c.variant === "BASE" && familyOf(c) === familyOf(top) && c.targetSku === top.targetSku);
    if (base?.template) {
      const bt = renderTemplate(base.template, p, priceFor(base, p));
      if (bt) return { kind: "pattern", pattern: base, text: bt };
    }
  }
  return freeFallback;
}
