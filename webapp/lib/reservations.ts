import { lsStoreSlug } from "./checkout";

/**
 * FOUNDING RESERVATIONS (R-01 — the deposit test; Instrument Spec,
 * files/Deposit Test - Instrument Spec - 2026-10-25.md; ruled AS
 * BUILT by Eric, Oct 26, 2026, and the gate link ordered deployed
 * Oct 28, 2026).
 *
 * A founding reservation is a paid, refundable, 50%-down HOLD on one
 * catalog product at its founding price (spec §1). It is NOT a sale:
 * no entitlement is granted before gate-off, the deposit is never
 * revenue (a liability line — "Founding deposits held, refundable"),
 * and until gate-off it is refundable in full on request. This
 * module is the reservation catalog + the LS variant wiring for the
 * deposit-priced variants; the webhook's reservation arm
 * (app/api/webhooks/lemonsqueezy) records a paid reservation variant
 * as a reservation record ONLY (lib/store.server.ts
 * recordReservation), and the gate face (lib/gate-page.ts) links the
 * hosted checkouts built here.
 *
 * THE LINE SET (spec §2 against lib/products.ts — the derivation is
 * printed in the build record): every launch-scope line in the §2
 * table, at exactly 50% of the catalog price of record. EXCLUDED,
 * by the spec and by standing law: the CFI desk (cfi-guide /
 * cfi-system — the CFI sale fence, Review 002 Decision 1: no CFI
 * sale before the re-base flip, and a reservation is a sale-class
 * intake) · CFPS (spec §2: NEEDS WORK) · the owner-ladder rungs
 * (*-system-upgrade, fi2-guide-upgrade — §2: ladder rungs are not
 * reservable) · the A1/A2 material+shirt bundles
 * (emt-material-tee-bundle, emt-material-crew-bundle,
 * emt-full-boat-bundle — §2 exclusion) · the Diagnostic routes and
 * Field Mode (pilot-path only, never LS-sellable) · the Retake
 * Reset (sold only inside the member flow) · the Get Hired Run Pack
 * (not named in §2 — not reservable; a §2 silence is an exclusion,
 * never an invitation) · Bureau seats (no catalog product; §2
 * exclusion).
 *
 * Configuration (set at the deploy, beside the sitting's live IDs):
 *   NEXT_PUBLIC_LS_RESERVATION_VARIANTS — JSON map of reservation
 *                               slug -> LS variant id (the NUMERIC
 *                               api id), e.g.
 *                               {"reserve-fi1-guide":"123456"}.
 *                               The webhook resolves reservation
 *                               orders against this map — NEVER
 *                               against NEXT_PUBLIC_LS_VARIANTS, so
 *                               a reservation variant can never
 *                               derive a catalog product and reach
 *                               the grant path (L1-01's discipline,
 *                               one map further).
 *   NEXT_PUBLIC_LS_RESERVATION_UUIDS — JSON map of reservation
 *                               slug -> LS variant UUID (the
 *                               variant record's `slug` field);
 *                               hosted checkout URLs address a
 *                               variant by UUID, never numeric id
 *                               (Sweep #2 L5-01).
 * Until the maps exist, reservationCheckoutUrl() returns null and
 * the gate face renders the honest note state — never a dead link.
 *
 * Unconfigured vs MALFORMED follows checkout.ts's F-W2 discipline
 * exactly (Error Hunt F-W2, Oct 22, 2026): an absent or empty var
 * is the deliberate unconfigured case and stays silent; a PRESENT
 * var that does not parse to a JSON object logs loudly (naming the
 * var and the failure class — never the raw value), reads as {},
 * and is programmatically distinguishable via
 * reservationConfigProblem(). The parse below mirrors
 * lib/checkout.ts's parseVariantEnv in shape and semantics; it is a
 * second implementation only because that parser is keyed to the
 * two catalog env names and is not exported.
 */

export interface ReservationLine {
  /** `reserve-<catalog slug>` — the reservation's own identity in
   *  the env maps, the checkout custom data, and the order record's
   *  raw. Never a products.ts slug: the orders.product_slug FK and
   *  every grant derivation key on catalog slugs, and a reservation
   *  must be unresolvable as a product everywhere except here. */
  slug: string;
  /** The catalog product this reservation holds (lib/products.ts). */
  reservedSlug: string;
  /** Buyer-facing line name (the catalog product's own name). */
  name: string;
  /** The ruled founding price of the reserved product, in cents
   *  (spec §2's Full price column = lib/products.ts price). */
  fullPriceCents: number;
  /** 50% of the founding price, in cents (spec §2's Deposit
   *  column) — the ONLY amount the webhook's reservation arm
   *  accepts for this line's variant. */
  depositCents: number;
}

function line(
  reservedSlug: string,
  name: string,
  fullPriceCents: number,
  depositCents: number,
): ReservationLine {
  return { slug: `reserve-${reservedSlug}`, reservedSlug, name, fullPriceCents, depositCents };
}

export const RESERVATIONS: readonly ReservationLine[] = [
  // Study Guides — any desk (spec §2), CFI desk excluded (the fence).
  line("ff1-guide", "Firefighter I — Study Guide + Flashcards", 5900, 2950),
  line("ff2-guide", "Firefighter II — Study Guide + Flashcards", 5900, 2950),
  line("emt-guide", "NREMT EMT — Study Guide + Flashcards", 5900, 2950),
  line("fi1-guide", "ICC Fire Inspector I — Study Guide + Flashcards", 5900, 2950),
  line("fi2-guide", "ICC Fire Inspector II — Study Guide + Flashcards", 5900, 2950),
  // Exam Systems — any desk (spec §2), CFI desk excluded.
  line("ff1-system", "Firefighter I — Exam System", 10900, 5450),
  line("ff2-system", "Firefighter II — Exam System", 9900, 4950),
  line("emt-system", "NREMT EMT — Exam System", 10900, 5450),
  line("fi1-system", "ICC Fire Inspector I — Exam System", 9900, 4950),
  line("fi2-system", "ICC Fire Inspector II — Exam System", 9900, 4950),
  // Bundles and the Track (spec §2).
  line("guides-bundle", "Guides Bundle — Inspector I + II Study Guides", 9500, 4750),
  line("systems-bundle", "Systems Bundle — Inspector I + II Exam Systems", 11900, 5950),
  line("career-track", "Full Career Track — Inspector I + II, Guides + Systems", 18700, 9350),
  line("all-access", "All-Access Pass — all 12 packets", 49900, 24950),
  // Exam Room Kits — FI-II · FF-I only (spec §2).
  line("fi2-exam-room-kit", "ICC Fire Inspector II — The Jump Bag", 17900, 8950),
  line("ff1-exam-room-kit", "Firefighter I — The Jump Bag", 17900, 8950),
  // EMT Voucher Bundle (spec §2).
  line("emt-voucher-bundle", "NREMT EMT — Voucher Bundle (Guide + Exam System + Exam Voucher)", 22900, 11450),
  // Background Packet Builder (spec §2; $45 per CFO D-1).
  line("background-packet-builder", "Background Packet Builder — Your Personal-History Packet, Organized", 4500, 2250),
  // Build-Your-Own tiers RETIRED Oct 28, 2026 (Pricing Simplification
  // Move 3): no BYOB reservation lines — the product no longer exists
  // to reserve (the LS draft BYOB product is flagged, never published).
  // PLUS terms — STOOD DOWN Nov 12, 2026 (seat ruling): PLUS sells
  // direct now, and a $39 outright product carries no honest $19.50
  // hold beside it. The lines live on as records in
  // STOOD_DOWN_RESERVATIONS below — reservationBySlug still resolves
  // them for the webhook arm — but they are not in this sellable
  // table, so /checkout renders no PLUS row and no PLUS checkout
  // URL can mint.
  // Sprint cohort (spec §2).
  line("sprint", "Sprint Challenge — Quarterly Cohort Seat", 14900, 7450),
  // Crew Orders (spec §2).
  line("crew-5", "Exam System Crew Pack — 5 seats", 34500, 17250),
  line("crew-10", "Exam System Crew Pack — 10 seats", 58900, 29450),
];

export const RESERVATION_MAP: Record<string, ReservationLine> = Object.fromEntries(
  RESERVATIONS.map((r) => [r.slug, r]),
);

/**
 * STOOD-DOWN RESERVATION LINES — PLUS terms (seat ruling, Nov 12,
 * 2026). PLUS sells direct now (the catalog's own LS variants, sold
 * from /pricing and the packet desks), so the PLUS reservation
 * lines stood down from RESERVATIONS above: /checkout renders no
 * PLUS row, and reservationCheckoutUrl — gated on RESERVATION_MAP —
 * mints no PLUS checkout URL. No deposits exist on these lines
 * (none was ever taken), so nothing strands.
 *
 * The records REMAIN here, facts unchanged, for one reason: the
 * webhook's reservation arm resolves a paid variant through
 * reservationBySlug (app/api/webhooks/lemonsqueezy, the deposit
 * line), and any deposit that ever keys on these variants — a
 * payment taken while the lines stood, a refund or dispute arriving
 * after the stand-down — must still resolve to its line here, with
 * its deposit amount of record, instead of failing as an unknown
 * reservation. Stood-down lines resolve; they do not sell.
 */
export const STOOD_DOWN_RESERVATIONS: readonly ReservationLine[] = [
  line("plus-3mo", "Prevention Desk PLUS — 3 months", 3900, 1950),
  line("plus-6mo", "Prevention Desk PLUS — 6 months", 6500, 3250),
  line("plus-1yr", "Prevention Desk PLUS — 1 year", 9900, 4950),
];

export const STOOD_DOWN_RESERVATION_MAP: Record<string, ReservationLine> =
  Object.fromEntries(STOOD_DOWN_RESERVATIONS.map((r) => [r.slug, r]));

/** Resolve a reservation line by its slug: the sellable table
 *  first, then the stood-down records (the webhook arm's deposit
 *  resolution depends on the fallback; see STOOD_DOWN_RESERVATIONS). */
export function reservationBySlug(slug: string): ReservationLine | undefined {
  return RESERVATION_MAP[slug] ?? STOOD_DOWN_RESERVATION_MAP[slug];
}

/* ---------------- env variant maps (F-W2 discipline) ---------------- */

type ReservationEnvName =
  | "NEXT_PUBLIC_LS_RESERVATION_VARIANTS"
  | "NEXT_PUBLIC_LS_RESERVATION_UUIDS";

interface ReservationEnvParse {
  map: Record<string, string>;
  /** Short problem description when the var is present-but-malformed;
   *  null when absent/empty (deliberate unconfigured) or valid. */
  problem: string | null;
}

/**
 * Parse one reservation variant-map env var, F-W2 style (mirrors
 * lib/checkout.ts's parseVariantEnv). Results are cached per
 * (var, raw value); `raw` is passed in by the caller from a DIRECT
 * `process.env.NEXT_PUBLIC_LS_*` access on purpose: Next inlines
 * those literal member expressions into the client bundle; a
 * dynamic lookup would silently read undefined in the browser.
 */
const reservationEnvCache = new Map<
  ReservationEnvName,
  { raw: string; parse: ReservationEnvParse }
>();
const loggedReservationEnvProblems = new Set<string>();

function parseReservationEnv(
  envName: ReservationEnvName,
  raw: string | undefined,
): ReservationEnvParse {
  if (!raw) return { map: {}, problem: null };
  const cached = reservationEnvCache.get(envName);
  if (cached && cached.raw === raw) return cached.parse;
  let parse: ReservationEnvParse;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      !Array.isArray(parsed)
    ) {
      parse = { map: parsed as Record<string, string>, problem: null };
    } else {
      const shape = Array.isArray(parsed)
        ? "an array"
        : parsed === null
          ? "null"
          : typeof parsed;
      parse = {
        map: {},
        problem: `${envName} is set but did not parse to a JSON object (got ${shape}); treating reservation checkout as unconfigured`,
      };
    }
  } catch (e) {
    parse = {
      map: {},
      problem: `${envName} is set but is not valid JSON (${e instanceof Error ? e.message : String(e)}); treating reservation checkout as unconfigured`,
    };
  }
  reservationEnvCache.set(envName, { raw, parse });
  if (parse.problem) {
    const logKey = `${envName}:${parse.problem}`;
    if (!loggedReservationEnvProblems.has(logKey)) {
      loggedReservationEnvProblems.add(logKey);
      console.error(`[reservations] CONFIGURATION PROBLEM: ${parse.problem}`);
    }
  }
  return parse;
}

/** F-W2 fail-visible export for the reservation maps: a short
 *  description of the configuration problem when either reservation
 *  env var is PRESENT but malformed; null when properly configured
 *  AND when deliberately unconfigured. */
export function reservationConfigProblem(): string | null {
  const problems = [
    parseReservationEnv(
      "NEXT_PUBLIC_LS_RESERVATION_VARIANTS",
      process.env.NEXT_PUBLIC_LS_RESERVATION_VARIANTS,
    ).problem,
    parseReservationEnv(
      "NEXT_PUBLIC_LS_RESERVATION_UUIDS",
      process.env.NEXT_PUBLIC_LS_RESERVATION_UUIDS,
    ).problem,
  ].filter((p): p is string => p !== null);
  return problems.length > 0 ? problems.join("; ") : null;
}

/** Reservation slug -> LS variant id (the NUMERIC api id). The
 *  webhook resolves reservation orders against this map. */
export function reservationVariantMap(): Record<string, string> {
  return parseReservationEnv(
    "NEXT_PUBLIC_LS_RESERVATION_VARIANTS",
    process.env.NEXT_PUBLIC_LS_RESERVATION_VARIANTS,
  ).map;
}

/** Reservation slug -> LS variant UUID (the buy-link address). */
export function reservationVariantUuidMap(): Record<string, string> {
  return parseReservationEnv(
    "NEXT_PUBLIC_LS_RESERVATION_UUIDS",
    process.env.NEXT_PUBLIC_LS_RESERVATION_UUIDS,
  ).map;
}

export function isReservationConfigured(): boolean {
  return Object.keys(reservationVariantMap()).length > 0;
}

/** Reverse lookup for the webhook: LS variant id -> reservation
 *  slug, resolved against the RESERVATION map only. A variant id
 *  that appears in both maps (a configuration error at the sitting)
 *  still resolves here — and the webhook's reservation arm runs
 *  before the ordinary derivation, so the deposit can never be
 *  amount-checked against the full catalog price and granted. */
export function reservationSlugForVariant(
  variantId: string | number | undefined,
): string | null {
  if (variantId === undefined) return null;
  const target = String(variantId);
  for (const [slug, id] of Object.entries(reservationVariantMap())) {
    if (id === target) return slug;
  }
  return null;
}

/**
 * Build the hosted checkout URL for a founding reservation.
 *
 * Deliberately NOT built on checkoutUrl()/buyAction(): those carry
 * Eric's account-before-buy gate (Oct 18, 2026), whose purpose is
 * that a GRANT never orphans — a signed-out buyer's purchase would
 * match no account and unlock nothing. A reservation grants
 * NOTHING: the deposit record keys on the checkout email the buyer
 * types at the hosted checkout, and the gate face that links these
 * URLs is by construction a signed-out surface (it is all a
 * signed-out visitor ever receives) whose whole instrument is
 * public stranger intake (spec §§3–4). The reservation record
 * reconciles at gate-off by buyer email under the spec §4
 * balance-code act — the same email-keyed reconciliation the
 * unmatched-order pattern uses, minus any path that could turn a
 * deposit into access (the reservation order status sits outside
 * HEALABLE_STATUSES by design; see lib/store.server.ts).
 *
 * The URL carries the reservation slug as custom product_slug
 * (advisory — the webhook derives the reservation SOLELY from the
 * paid variant, L1-01 discipline; the custom value is never
 * consulted for the record's identity). No user id, no email
 * prefill, no discount code: there is nothing to aim and nothing
 * to discount — the variant's price IS the deposit.
 *
 * Returns null when the line is unknown or stood down (the gate
 * is RESERVATION_MAP, the sellable table), the store slug is
 * unset, or the line's variant UUID is unmapped — the honest note
 * state, never a dead URL (Sweep #2 L5-01).
 */
export function reservationCheckoutUrl(reservationSlug: string): string | null {
  // The sellable map ONLY: a stood-down line (see
  // STOOD_DOWN_RESERVATIONS) still resolves in reservationBySlug
  // for the webhook arm, but it must never mint a checkout URL.
  const found = RESERVATION_MAP[reservationSlug];
  if (!found) return null;
  const storeSlug = lsStoreSlug();
  const variantUuid = reservationVariantUuidMap()[reservationSlug];
  if (!storeSlug || !variantUuid) return null;
  const url = new URL(
    `https://${storeSlug}.lemonsqueezy.com/checkout/buy/${variantUuid}`,
  );
  url.searchParams.set("checkout[custom][product_slug]", reservationSlug);
  return url.toString();
}
