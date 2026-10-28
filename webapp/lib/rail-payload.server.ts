/**
 * Next-Rep Rail — the payload builder (Block 4). Server-only.
 *
 * Builds the §5 payload from the member's REAL records:
 *  - gap: the focus cert's domain scores aggregated over the last 3
 *    graded runs (lib/attempts.server.ts), with the prior window's
 *    same-domain score as the trend figure. Focus = the cert of the
 *    most recent graded run. A domain needs ≥5 scored questions in
 *    the window to be named — thinner than that, it is not a finding.
 *    When no domain is named, the by-book diagnosis (Fork 2) is
 *    consulted: the same window over the attempts' grade-time
 *    bookSplit, ≥5 IBC items (Q2), named only when the IBC bucket
 *    trails (domain primacy, Q3 — the domain gap always wins).
 *  - ownership: active entitlements, expanded through bundle
 *    composition (owning a bundle owns its packets).
 *  - prices: resolved per pattern target from the live catalogue
 *    (lib/rail-prices.ts) — never a template figure (R-9).
 *  - suppression: the member's rail state (impressions + dismissals)
 *    + the last negative event (a sim run under 70% raw — the Desk
 *    Check's failing side; named as the proxy it is).
 *  - plusTerm: the active PLUS term + its PLUS10 cap room, computed
 *    with the grant fence's own savings helper so the rail quotes
 *    the same cap the checkout enforces.
 *  - freeAlt.dueCount: NOT server state — the MissDeck lives in the
 *    member's browser (localStorage). The evaluate route merges the
 *    deck's own reported count; this builder leaves it null.
 *  - plusUsage: no server source yet (tutor cap hits are not counted
 *    server-side) — null, so NR-PLUS-01 stays silent (R-1) until its
 *    evidence exists. Named, never approximated.
 *  - stall / lookup-time metrics: no source wired — gap stays
 *    domain_pct/trend only; patterns arming on them stay silent.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import type { SessionUser } from "./types";
import { listAttempts } from "./attempts.server";
import { getProfileForExport } from "./memberdata.server";
import { getRailState } from "./rail-state.server";
import { activeEntitlements, isPlus, plusSavingsCents } from "./entitlements";
import { supabaseAdmin, supabaseAdminConfigured as supabaseConfigured } from "./supabase.server";
import { CERTS } from "./certs";
import type { CertSlug } from "./types";
import {
  ALL_RAIL_PATTERNS,
  type RailPayload,
  type SurfaceContext,
} from "./next-rep";

type GapDiagnosis = NonNullable<RailPayload["gap"]>;
import {
  BUNDLE_COMPONENTS,
  bundleCompositionLine,
  productBySlug,
  resolveSkuPrice,
} from "./rail-prices";

const OWNERSHIP_EXPANSION: Record<string, string[]> = {
  ...BUNDLE_COMPONENTS,
  "guides-bundle": ["fi1-guide", "fi2-guide", "cfi-guide", "emt-guide", "ff1-guide", "ff2-guide"],
  "systems-bundle": ["fi1-system", "fi2-system", "cfi-system", "emt-system", "ff1-system", "ff2-system"],
};

export function expandOwnership(slugs: string[]): string[] {
  const owned = new Set(slugs);
  for (const slug of slugs) {
    for (const part of OWNERSHIP_EXPANSION[slug] ?? []) owned.add(part);
  }
  return [...owned];
}

interface OrderRow {
  productSlug: string | null;
  amountCents: number;
  status: string;
  createdAt: string;
}

async function listOrders(userId: string): Promise<OrderRow[]> {
  if (supabaseConfigured()) {
    const { data, error } = await supabaseAdmin()
      .from("orders")
      .select("product_slug, amount_cents, status, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(200);
    if (error || !data) return [];
    return data.map((r) => ({
      productSlug: (r.product_slug as string | null) ?? null,
      amountCents: (r.amount_cents as number) ?? 0,
      status: (r.status as string) ?? "",
      createdAt: (r.created_at as string) ?? "",
    }));
  }
  try {
    const raw = await fs.readFile(/*turbopackIgnore: true*/ path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), ".devdb.json"),
      "utf8",
    );
    const db = JSON.parse(raw) as { orders?: OrderRow[] };
    return (db.orders ?? []).filter((o) => (o as { userId?: string }).userId === userId);
  } catch {
    return [];
  }
}

export function domainGap(
  attempts: Awaited<ReturnType<typeof listAttempts>>,
  focus: CertSlug,
): GapDiagnosis | null {
  const runs = attempts.filter((a) => a.cert === focus);
  if (runs.length === 0) return null;
  const windowRuns = runs.slice(0, 3);
  const priorRuns = runs.slice(3, 6);
  const agg = (set: typeof runs) => {
    const m = new Map<string, { total: number; correct: number }>();
    for (const r of set) {
      for (const d of r.domainScores) {
        const cur = m.get(d.domain) ?? { total: 0, correct: 0 };
        cur.total += d.total;
        cur.correct += d.correct;
        m.set(d.domain, cur);
      }
    }
    return m;
  };
  const cur = agg(windowRuns);
  const prior = agg(priorRuns);
  let worst: { domain: string; pct: number } | null = null;
  for (const [domain, v] of cur) {
    if (v.total < 5) continue;
    const pct = Math.round((v.correct / v.total) * 100);
    if (!worst || pct < worst.pct) worst = { domain, pct };
  }
  if (!worst) return null;
  const pv = prior.get(worst.domain);
  const priorValue = pv && pv.total >= 5 ? Math.round((pv.correct / pv.total) * 100) : null;
  return {
    domain: worst.domain,
    cluster: null,
    metric: "domain_pct",
    value: worst.pct,
    priorValue,
    window: windowRuns.length === 1 ? "your last run" : `last ${windowRuns.length} runs`,
    runsN: windowRuns.length,
    measuredAt: windowRuns[0].createdAt,
  };
}

/**
 * The by-book gap (IBC Fork 2, complete Oct 25, 2026) — the domain
 * diagnosis's fallback, never its rival (Q3: domain primacy; this is
 * consulted only when domainGap names nothing).
 *
 * Evidence: the attempts' grade-time bookSplit field (Q1 — recorded at
 * grade time; NO aggregation from per-answer rows, and split-less
 * attempts contribute nothing until they age out of the window).
 * Threshold (Q2, Eric's tap — the domain rule): ≥5 IBC items across
 * the focus cert's last three graded runs. The split's two buckets are
 * the domain space here, so — exactly as domainGap names the worst
 * domain — the finding names the IBC bucket only when it is the
 * trailing one; a member failing non-IBC items harder has no IBC
 * finding, and the domain signal owns their diagnosis when it can.
 * Window, runsN, and measuredAt describe the split-carrying runs —
 * the runs the evidence actually came from.
 */
export function bookGap(
  attempts: Awaited<ReturnType<typeof listAttempts>>,
  focus: CertSlug,
): GapDiagnosis | null {
  const runs = attempts.filter((a) => a.cert === focus);
  if (runs.length === 0) return null;
  const windowRuns = runs.slice(0, 3);
  const priorRuns = runs.slice(3, 6);
  const agg = (set: typeof runs) => {
    const t = { ibc: { total: 0, correct: 0 }, other: { total: 0, correct: 0 } };
    for (const r of set) {
      if (!r.bookSplit) continue;
      t.ibc.total += r.bookSplit.ibc.total;
      t.ibc.correct += r.bookSplit.ibc.correct;
      t.other.total += r.bookSplit.other.total;
      t.other.correct += r.bookSplit.other.correct;
    }
    return t;
  };
  const cur = agg(windowRuns);
  if (cur.ibc.total < 5) return null;
  const ibcPct = Math.round((cur.ibc.correct / cur.ibc.total) * 100);
  if (cur.other.total > 0) {
    const otherPct = Math.round((cur.other.correct / cur.other.total) * 100);
    if (ibcPct >= otherPct) return null;
  }
  const splitRuns = windowRuns.filter((r) => r.bookSplit);
  const prior = agg(priorRuns);
  const priorValue = prior.ibc.total >= 5 ? Math.round((prior.ibc.correct / prior.ibc.total) * 100) : null;
  return {
    domain: "IBC-sourced items",
    cluster: null,
    metric: "book_pct",
    value: ibcPct,
    priorValue,
    window: splitRuns.length === 1 ? "your last run" : `last ${splitRuns.length} runs`,
    runsN: splitRuns.length,
    measuredAt: splitRuns[0].createdAt,
  };
}

export async function buildRailPayload(
  user: SessionUser,
  entitlements: import("./types").Entitlement[],
  surface: SurfaceContext,
): Promise<RailPayload> {
  const now = new Date().toISOString();
  const attempts = await listAttempts(user);
  const profile = await getProfileForExport(user).catch(() => null);
  const railState = await getRailState(user.id);

  const active = activeEntitlements(entitlements);
  const ownershipSkus = expandOwnership(active.map((e) => e.productSlug));

  const focus = (attempts[0]?.cert ?? null) as CertSlug | null;
  // Fork 2 precedence (Q3: domain primacy) is decided HERE, in what
  // evaluateRail consumes: the domain diagnosis when one exists, the
  // by-book diagnosis only when none does. evaluateRail itself — and
  // its fenced free-fallback head — is untouched by the fork.
  const gap = focus ? (domainGap(attempts, focus) ?? bookGap(attempts, focus)) : null;

  // Prices for every pattern target, from the live catalogue.
  const prices: RailPayload["prices"] = {};
  const targets = new Set(ALL_RAIL_PATTERNS.map((pt) => pt.targetSku));
  for (const target of targets) {
    if (target === "plus") {
      const yr = productBySlug("plus-1yr");
      if (yr) prices["plus"] = { base: { totalCents: Math.round(yr.price * 100), termLabel: "1 year" } };
      continue;
    }
    prices[target] = resolveSkuPrice(target, ownershipSkus);
  }

  // Contents lines resolve PER TARGET from the catalogue: a system
  // quotes its own bank size, a guide its deck form, anything else
  // its first includes line. A target with no producible line leaves
  // its {contents} patterns silent (K-5) rather than borrowing
  // another product's words.
  const contentsByTarget: Record<string, string | null> = {};
  for (const target of targets) {
    const prod = productBySlug(target);
    if (!prod) { contentsByTarget[target] = null; continue; }
    if (prod.kind === "packet" && prod.cert && target.endsWith("-system")) {
      contentsByTarget[target] = `${CERTS[prod.cert as CertSlug].bankSize} questions`;
    } else if (prod.kind === "packet" && target.endsWith("-guide")) {
      contentsByTarget[target] = "the study guide + flashcard deck";
    } else {
      contentsByTarget[target] = prod.includes?.[0] ?? null;
    }
  }
  const contentsLine = focus ? (contentsByTarget[`${focus}-system`] ?? null) : null;

  // PLUS term + cap room (the fence's own arithmetic).
  let plusTerm: RailPayload["plusTerm"] = null;
  if (isPlus(active)) {
    const termEnt = active.find((e) => e.productSlug.startsWith("plus-"));
    const termProduct = termEnt ? productBySlug(termEnt.productSlug) : undefined;
    if (termEnt && termProduct) {
      const orders = await listOrders(user.id);
      const capCents = Math.round(termProduct.price * 100);
      const saved = orders
        .filter((o) => o.createdAt >= termEnt.startsAt && (termEnt.expiresAt ? o.createdAt < termEnt.expiresAt : true))
        .reduce((acc, o) => acc + plusSavingsCents(o.productSlug, o.amountCents), 0);
      const months = termProduct.termDays ? Math.round(termProduct.termDays / 30) : null;
      plusTerm = {
        capRemainingCents: Math.max(0, capCents - saved),
        termLabel: months === 12 ? "1-year" : months ? `${months}-month` : "PLUS",
      };
    }
  }

  const plusTerms = (() => {
    const parts: string[] = [];
    for (const slug of ["plus-3mo", "plus-6mo", "plus-1yr"]) {
      const prod = productBySlug(slug);
      if (!prod || !prod.termDays) continue;
      parts.push(slug === "plus-1yr" ? `$${prod.price} for the year` : `$${prod.price} for ${Math.round(prod.termDays / 30)} months`);
    }
    return parts.length ? parts.join(", ") : null;
  })();

  const impressions = [...railState.impressions].sort((a, b) => (a.at < b.at ? 1 : -1));
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400_000).toISOString();
  const focusPatternIds = new Set(
    ALL_RAIL_PATTERNS.filter((pt) => focus && pt.targetSku.startsWith(focus)).map((pt) => pt.id),
  );
  const lastNegative = attempts.find((a) => a.mode === "sim" && a.pct < 70);

  const careerComponents = BUNDLE_COMPONENTS["career-track"] ?? [];
  const pairSum = careerComponents.reduce((acc, c) => acc + (productBySlug(c)?.price ?? 0), 0);
  const careerTrack = productBySlug("career-track");

  return {
    examFocus: focus ?? "fi1",
    gap,
    ownershipSkus,
    catalog: {
      orderable: true,
      contentsLine,
      bundleComposition: focus ? bundleCompositionLine("career-track", ownershipSkus) : null,
    },
    prices,
    contentsByTarget,
    plusTerm,
    freeAlt: { dueCount: null, label: "MissDeck review" },
    suppression: {
      dismissedSkus: railState.dismissedSkus,
      lastPaidImpressionAt: impressions.find((i) => i.kind === "paid")?.at ?? null,
      targetImpressions30d: impressions.filter(
        (i) => i.at >= thirtyDaysAgo && focusPatternIds.has(i.patternId),
      ).length,
      recentPrimaryKinds: impressions.slice(0, 6).map((i) => i.kind),
      lastNegativeEventAt: lastNegative?.createdAt ?? null,
    },
    surface,
    examDate: profile?.examDate ?? null,
    taste: focus
      ? attempts.some((a) => a.cert === focus)
        ? { state: "taken", label: null, href: null }
        : { state: "untaken", label: `${CERTS[focus].short} sample`, href: `/cert/${focus}` }
      : { state: "none", label: null, href: null },
    plusUsage: null,
    plusTerms,
    bundlePrice: careerTrack ? `$${careerTrack.price}` : null,
    pairSum: pairSum > 0 ? `$${Math.round(pairSum)}` : null,
    now,
  };
}
