import type { ServerAccess } from "../entitlements.server";
import { activeEntitlements } from "../entitlements";
import { productBySlug } from "../products";
import type { CertSlug, Entitlement } from "../types";
import type { Depth, TutorTier } from "./types";
import { chatCap, evalUserIds, monthlyBudgetUsd } from "./config";
import { CERT_ORDER } from "../certs";

/**
 * Tier + scope resolution and the Desk's day math (spec §2.6).
 *
 * Scope is resolved from ENTITLEMENTS on every request — never from a
 * client-supplied flag. Bundle expansion mirrors the questions RLS policy
 * in 0001_init.sql (guides/systems bundles + career track cover the two
 * ICC inspector desks; all-access covers all six).
 *
 * Documented expansion choices for products whose certs aren't derivable:
 *  - byob-2 … byob-6: the buyer names certs at checkout; the entitlement
 *    row carries no cert list, so BYOB elevates the chat tier to "owner"
 *    but expands to NO certs (sample depth everywhere) until fulfillment
 *    records the picks. BYOB is out of the live LS map at launch, so no
 *    launch customer can hold one unexplained.
 *  - crew-5 / crew-10: seats belong to the pack owner's crew, assigned in
 *    a flow that doesn't exist yet — same treatment as BYOB.
 *  - sprint: the quarterly FI-II cohort — expands to fi2.
 */

export interface TutorScope {
  tier: TutorTier;
  /** Certs the user owns packets for (packet-depth grounding). */
  ownedCerts: CertSlug[];
  /** Daily chat cap for the tier (0 for visitors — no live AI). */
  cap: number;
  isPlus: boolean;
}

const BUNDLE_CERTS: Record<string, CertSlug[]> = {
  "guides-bundle": ["fi1", "fi2"],
  "systems-bundle": ["fi1", "fi2"],
  "career-track": ["fi1", "fi2"],
  // CFI stood held out of All-Access's tutor scope while the sale
  // fence stood (Review 002 Decision 1, Oct 26, 2026) — the same
  // coverage fence as lib/library.ts ALL_ACCESS_PACKET_SLUGS and
  // lib/entitlements.ts canAccessSystem: a paid bundle did not
  // ground the tutor in the CFI bank while CFI was non-orderable.
  // The flip (Nov 9, 2026) restored the full CERT_ORDER spread in
  // the same stroke.
  "all-access": [...CERT_ORDER],
  sprint: ["fi2"],
};

export function ownedCertsFor(entitlements: Entitlement[], now: Date = new Date()): CertSlug[] {
  const certs = new Set<CertSlug>();
  for (const e of activeEntitlements(entitlements, now)) {
    const p = productBySlug(e.productSlug);
    if (p?.cert) certs.add(p.cert);
    for (const c of BUNDLE_CERTS[e.productSlug] ?? []) certs.add(c);
  }
  return CERT_ORDER.filter((c) => certs.has(c));
}

/** Packet ownership of any kind (drives the owner tier's 25/day cap).
 *  Any non-PLUS-term purchase confers the tier — expressly including
 *  the Background Packet Builder TOOL: RATIFIED as ruled policy
 *  (U-1, Eric, seat, Oct 21, 2026, 19:58 PDT), not an accident of the
 *  kind filter. A tool-only buyer resolves to the truthful tool
 *  welcome variant (lib/tutor/welcome.ts — words are an Eric-pass
 *  item); the tier itself is ruled, not fenced. */
function ownsAnyPacket(entitlements: Entitlement[], now: Date = new Date()): boolean {
  return activeEntitlements(entitlements, now).some((e) => {
    const p = productBySlug(e.productSlug);
    return p !== undefined && p.kind !== "plus_term";
  });
}

export function resolveScope(access: ServerAccess): TutorScope {
  if (!access.user) {
    return { tier: "visitor", ownedCerts: [], cap: 0, isPlus: false };
  }
  const ownedCerts = ownedCertsFor(access.entitlements);
  if (access.isPlus) {
    return { tier: "plus", ownedCerts, cap: chatCap("plus"), isPlus: true };
  }
  if (ownsAnyPacket(access.entitlements)) {
    return { tier: "owner", ownedCerts, cap: chatCap("owner"), isPlus: false };
  }
  return { tier: "free", ownedCerts, cap: chatCap("free"), isPlus: false };
}

/**
 * The two Dispatch scopes, read off the SAME scope resolution every
 * Dispatch request goes through (Eric's site-help ruling, Oct 21,
 * 2026, 15:14 PDT, as amended 15:17 PDT; the STUDY limb superseded
 * by Eric's ruling of Nov 3, 2026):
 *
 *  - SITE-HELP (navigation, answered from the site map only) is open
 *    to every signed-in member — free included. A free member is
 *    greeted, not refused (the greeting scripts live in guard.ts).
 *  - STUDY help was members-only in the paid sense under the Oct 21
 *    ruling (packet owners and PLUS; a free member asking a study
 *    question was declined server-side). SINCE NOV 3, 2026 the free
 *    signed-in tier is a STUDY LANE: study questions are answered
 *    from the verified corpus within the tier's 25/day cap (the
 *    grounding depth stays ownership-based — depthFor below — so a
 *    free member's study answers ground at sample depth, the same
 *    depth PLUS reads on a cert it does not own). Only the visitor
 *    (anonymous) tier remains outside the study scope.
 *
 * Both predicates are pure reads of TutorScope — no caller-supplied
 * flag can widen either one.
 */
export function siteHelpEntitled(scope: TutorScope): boolean {
  return scope.tier !== "visitor";
}

export function studyEntitled(scope: TutorScope): boolean {
  return scope.tier !== "visitor";
}

/**
 * The grounding depth this user may receive for a cert (spec §2.6 table):
 * packet depth follows OWNERSHIP — PLUS alone adds no packet depth.
 * Sim-bank chunks additionally require Sim access (PLUS / all-access).
 * RATIFIED as ruled policy (U-6, Eric, seat, Oct 21, 2026, 19:58 PDT):
 * PLUS chat depth = member + Sim depth and packet citations follow
 * packet ownership — Eric's depth line, not an unfinished upgrade.
 * The entitlement audit battery's citesPacket=false probe for a PLUS
 * study ask is the standing proof of this line.
 */
export function depthFor(scope: TutorScope, access: ServerAccess, cert: CertSlug): Depth {
  return scope.ownedCerts.includes(cert) ? "packet" : "sample";
}

export function canUseSimChunks(scope: TutorScope, access: ServerAccess): boolean {
  return access.canSim() || scope.ownedCerts.includes("fi2");
}

const DEPTH_RANK: Record<Depth, number> = { sample: 1, member: 2, packet: 3 };

/** May this chunk be served to this user for this cert context? Member-layer
 *  chunks (glossary, member docs, cert blurbs) are for every signed-in tier. */
export function chunkAllowed(
  scope: TutorScope,
  access: ServerAccess,
  chunk: { depth: Depth; sim?: boolean; certs: CertSlug[] },
  cert: CertSlug,
): boolean {
  if (chunk.depth === "member") return scope.tier !== "visitor";
  const allowed = depthFor(scope, access, cert);
  if (DEPTH_RANK[chunk.depth] > DEPTH_RANK[allowed]) return false;
  if (chunk.sim && !canUseSimChunks(scope, access)) return false;
  return true;
}

/**
 * Monthly budget guard (spec §2.9): sum of cost_microcents this PT month
 * vs TUTOR_MONTHLY_BUDGET_USD. Trips the same unavailable state as the
 * kill switch — before the provider's own account limit ever does.
 *
 * F-2 cure (Oct 26, 2026; spec §5's guarantee): EVAL spend never eats
 * the student budget. The gate meters against its own $15 line
 * (scripts/tutor-gate), so the eval profiles' spend — read via the
 * F-3 per-profile read over the one eval-ID source of truth
 * (config.evalUserIds) — is subtracted before the comparison. Meter
 * discipline is S-5's, unchanged: a failing read (either one) throws
 * TutorMeterError and the caller fails CLOSED; no decision is ever
 * made from a partial sum. The cap itself is untouched — raising it
 * to make room for eval was the expressly rejected cure.
 */
export async function budgetExceeded(
  store: {
    sumCostBetween(fromIso: string, toIso: string): Promise<number>;
    sumCostBetweenForUsers(fromIso: string, toIso: string, userIds: string[]): Promise<number>;
  },
  now: Date = new Date(),
): Promise<boolean> {
  const budgetMicro = Math.round(monthlyBudgetUsd() * 100_000_000);
  if (budgetMicro <= 0) return true;
  const { fromIso, toIso } = ptMonthRange(now);
  const spent = await store.sumCostBetween(fromIso, toIso);
  const evalIds = evalUserIds();
  const evalSpent = evalIds.length
    ? await store.sumCostBetweenForUsers(fromIso, toIso, evalIds)
    : 0;
  return spent - evalSpent >= budgetMicro;
}

/**
 * F-3 per-user cost read (Oct 29, 2026 — the build limb Review 002's
 * F-4 metering finding named, carried as the stand-up sequence's
 * per-user limb): what the tutor has spent on ONE named user this PT
 * month, in cost_microcents. budgetExceeded above answers "what did
 * everyone cost" against the pool; this answers "what did THIS
 * profile cost" — the read the eval and oversight surfaces were
 * missing (per-profile run accounting, the eval $15 line's eventual
 * cap check, any single student's cost question).
 *
 * Placement: here, beside the pool read, because this module owns the
 * budget window (ptMonthRange) and every budget consumer already
 * reads through this seam. The ledger query beneath it is the
 * store's per-profile read (store.ts sumCostBetweenForUser, the
 * singular form of the F-3 set read). Meter discipline is S-5's,
 * unchanged: a failing read throws TutorMeterError and propagates —
 * no caller ever sees a partial figure presented as a total.
 *
 * This read moves no cap and no gate behavior: the $50 shared pool
 * stands as the test-phase cap (seat adjudication, Oct 29, 2026),
 * and F-2's eval-side $15 cap CHECK remains the sitting's activation
 * act — this is the read that check will stand on.
 */
export async function userCostMicrocents(
  store: {
    sumCostBetweenForUser(fromIso: string, toIso: string, userId: string): Promise<number>;
  },
  userId: string,
  now: Date = new Date(),
): Promise<number> {
  const { fromIso, toIso } = ptMonthRange(now);
  return store.sumCostBetweenForUser(fromIso, toIso, userId);
}

// ---------- The Desk's day: America/Los_Angeles (spec §2.6) ----------

const ptDayFmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Los_Angeles",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** YYYY-MM-DD of the instant, on the Pacific clock. */
export function ptDay(date: Date = new Date()): string {
  return ptDayFmt.format(date);
}

/** UTC instant range [from, to) covering the Pacific-Time month containing
 *  `date` — the budget guard's metering window. */
export function ptMonthRange(date: Date = new Date()): { fromIso: string; toIso: string } {
  const [y, m] = ptDay(date).split("-").map(Number);
  // Pacific offset is UTC-8 (PST) or UTC-7 (PDT). Rather than hard-coding,
  // probe the zone offset at mid-month via Intl round-trip.
  const offsetMs = (d: Date) => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
    }).formatToParts(d);
    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
    const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute"), get("second"));
    return asUtc - d.getTime();
  };
  const firstGuess = new Date(Date.UTC(y, m - 1, 1, 12));
  const from = new Date(Date.UTC(y, m - 1, 1) - offsetMs(firstGuess));
  const nextGuess = new Date(Date.UTC(y, m, 1, 12));
  const to = new Date(Date.UTC(y, m, 1) - offsetMs(nextGuess));
  return { fromIso: from.toISOString(), toIso: to.toISOString() };
}
