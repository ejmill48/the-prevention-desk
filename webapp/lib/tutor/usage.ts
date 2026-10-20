import type { ServerAccess } from "../entitlements.server";
import { activeEntitlements } from "../entitlements";
import { productBySlug } from "../products";
import type { CertSlug, Entitlement } from "../types";
import type { Depth, TutorTier } from "./types";
import { chatCap, monthlyBudgetUsd } from "./config";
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

/** Packet ownership of any kind (drives the owner tier's 25/day cap). */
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
 * The grounding depth this user may receive for a cert (spec §2.6 table):
 * packet depth follows OWNERSHIP — PLUS alone adds no packet depth.
 * Sim-bank chunks additionally require Sim access (PLUS / all-access).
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
 */
export async function budgetExceeded(
  store: { sumCostBetween(fromIso: string, toIso: string): Promise<number> },
  now: Date = new Date(),
): Promise<boolean> {
  const budgetMicro = Math.round(monthlyBudgetUsd() * 100_000_000);
  if (budgetMicro <= 0) return true;
  const { fromIso, toIso } = ptMonthRange(now);
  const spent = await store.sumCostBetween(fromIso, toIso);
  return spent >= budgetMicro;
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
