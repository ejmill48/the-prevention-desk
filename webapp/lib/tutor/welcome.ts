import { CERTS } from "../certs";
import { activeEntitlements } from "../entitlements";
import type { ServerAccess } from "../entitlements.server";
import { productBySlug } from "../products";
import type { TutorScope } from "./usage";

/**
 * THE DISPATCH WELCOME — one variant per REAL member status
 * (Eric's ruling, Oct 21, 2026, 15:21 PDT: "Make the dispatch
 * welcome different for each member status", on top of the 15:14
 * site-help ruling and the 15:17 door amendment).
 *
 * The statuses are enumerated from the entitlement model as it
 * actually exists in this codebase — not from the ruling's shorthand:
 *
 *  - "free"      — signed in, no active entitlement (tier "free").
 *  - "owner"     — a packet-owning customer (tier "owner": guides,
 *                  systems, bundles, kits, track, sprint, BYOB).
 *  - "plus"      — a PLUS member (tier "plus"; may also own packets —
 *                  PLUS is their Dispatch tier, so PLUS greets them).
 *  - "crew-seat" — a crew/bureau SEAT HOLDER: their account carries
 *                  the seat's own entitlement — the runbook grant
 *                  (source "admin", order_id = the crew's ledger
 *                  ref, PD-CREW-…, migration 0022's identity for a
 *                  seat). Bureau has no separate entitlement shape
 *                  in the model: a bureau trains on crew packs
 *                  (the crew products' own blurb), so a bureau seat
 *                  IS a crew seat here.
 *  - "crew-buyer"— holds a crew pack (kind "crew": crew-5/crew-10)
 *                  but NO seat — seats are assigned by the team
 *                  into each person's own account (0022), so the
 *                  pack buyer resolves to owner tier with no owned
 *                  desks. A real status in the model, distinct from
 *                  both owner and seat holder, so it gets its own
 *                  truthful variant.
 *  - "tool-buyer"— a variant WITHIN the owner tier, not a sixth
 *                  status of record (U-1, RULED on the lean — Eric,
 *                  seat, Oct 21, 2026, 19:58 PDT): a buyer whose
 *                  only purchase is a career TOOL (kind "tool" —
 *                  today exactly the Background Packet Builder)
 *                  holds owner-tier Dispatch by ruling (the tier
 *                  conferral is ratified, not fenced), but the owner
 *                  variant's sentences are false for them — they
 *                  have no bundle and no picks — so they resolve to
 *                  their own truthful variant below. Its WORDS are
 *                  draft, pending Eric's pass (see the constant).
 *
 * (The owner's full-access comp, lib/ownergrant.server.ts, resolves
 * to tier "plus" with every cert — the PLUS variant is truthful for
 * it, since the account does hold exactly that scope.)
 *
 * Every variant is composed HERE, server-side, from the caller's
 * resolved scope — the welcome can never claim a status or a
 * capability the caller doesn't hold, and no variant promises
 * another tier's features. (The free variant states the free lane
 * as the member holds it — 25 study calls a day — and names what
 * PLUS adds on top; its words are Eric's passed Dispatch draft
 * (SS-003, Nov 3, 2026), superseding his Oct 21 15:17 free-door
 * direction, under which study was framed as a promotion unlock.)
 *
 * The welcome is chrome, not a message: it is served by
 * GET /api/tutor/welcome, rendered by the panel as Dispatch's
 * opening word at the head of the caller's default thread, and never
 * logged or metered.
 */

export type DispatchStatus =
  | "free"
  | "owner"
  | "plus"
  | "crew-seat"
  | "crew-buyer"
  | "tool-buyer"
  /** QA-42 cure (Oct 27, 2026): the entitlement read is DEGRADED —
   *  the member's standing is UNVERIFIED, never "free". */
  | "unverified";

/** A seat grant is the model's own identity for a crew seat: an
 *  admin grant carrying the crew's ledger order ref (0022 /
 *  CrewSeatActivation: "the seat grants' order_id, e.g. PD-CREW-0001
 *  — the crew's identity"). */
function isCrewSeatGrant(e: { source: string; orderId: string | null }): boolean {
  return e.source === "admin" && typeof e.orderId === "string" && e.orderId.startsWith("PD-CREW-");
}

function holdsCrewPack(access: ServerAccess): boolean {
  return activeEntitlements(access.entitlements).some(
    (e) => productBySlug(e.productSlug)?.kind === "crew",
  );
}

/** U-1 (RULED, Eric, seat, Oct 21, 2026): the tool-only buyer — every
 *  active entitlement is a career tool (kind "tool"). Any non-tool
 *  holding (packet, bundle, kit, track, sprint, crew) exits this
 *  branch: those buyers are packet owners in fact and keep the owner
 *  variant, BYOB sentence included where it describes them. */
function holdsOnlyTools(access: ServerAccess): boolean {
  const active = activeEntitlements(access.entitlements);
  return active.length > 0 && active.every((e) => productBySlug(e.productSlug)?.kind === "tool");
}

export function resolveDispatchStatus(access: ServerAccess, scope: TutorScope): DispatchStatus {
  // QA-42 cure (Oct 27, 2026): a degraded entitlement read resolves
  // BEFORE every tier — on an unverified set a payer would otherwise
  // be greeted as a "free member" (the Lucas incident's tutor line,
  // verbatim). The scope beneath stays fail-closed (sample depth,
  // free cap) until the read recovers; the greeting just stops
  // lying about why.
  if (access.user && access.entitlementRead.status === "degraded") return "unverified";
  if (scope.isPlus) return "plus";
  if (activeEntitlements(access.entitlements).some(isCrewSeatGrant)) return "crew-seat";
  if (holdsCrewPack(access)) return "crew-buyer";
  if (scope.tier === "owner" && holdsOnlyTools(access)) return "tool-buyer";
  if (scope.tier === "owner") return "owner";
  return "free";
}

function deskList(scope: TutorScope): string {
  return scope.ownedCerts.map((c) => CERTS[c].name).join(" · ");
}

/** The free member's welcome — the FULL DISPATCH DRAFT, passed
 *  verbatim by Eric (Nov 3, 2026, 18:02 PST; SS-003, the seat's
 *  copy pass) as the greeting of record for the free signed-in
 *  tier. It speaks from the free tier's real study lane (25 study
 *  calls a day — the free-study ruling, Nov 3, 2026) and supersedes
 *  the Oct 21 15:17 framing, under which the free greeting offered
 *  site help only and framed study as a promotion unlock. Build
 *  exactly these words — nothing paraphrased, nothing extended. */
const WELCOME_FREE =
  "Dispatch, Prevention Desk — go ahead with your traffic. I can run study questions, break down the explanations, and get you where you need to go. Signed-in members are cleared for 25 study calls a day. PLUS clears you for 150, a fresh plan every morning, and your history stays on file.";

const WELCOME_PLUS =
  "Message from Dispatch — I'm your dispatch. You're PLUS here — the full coach is yours. Study help across the question banks, every answer with the code citation behind it wherever a code section governs · edition steering for the desks that carry editions · a fresh study plan every day, built from your Tool Roll · re-evaluation after your runs · and your conversation history, kept below. Site help is yours too — ask where anything lives.";

function welcomeOwner(scope: TutorScope): string {
  const desks = deskList(scope);
  const opening = desks
    ? `You're a packet owner here — your ${scope.ownedCerts.length === 1 ? "desk is" : "desks are"} ${desks}. I can help you study across your full question banks — every answer with the code citation behind it wherever a code section governs.`
    : "You're a packet owner here — your bundle's picks aren't recorded yet, so for now I read every desk at sample depth, and your owned desks open at full depth as fulfillment records them.";
  return `Message from Dispatch — I'm your dispatch. ${opening} Edition steering is on for the desks that carry editions: declare yours here in chat or on My Career and I'll steer by it. Ask about your Tool Roll and I'll read it back — where you stand, and the next drill to run. Site help is yours too — ask where anything lives.`;
}

function welcomeCrewSeat(scope: TutorScope): string {
  const desks = deskList(scope);
  const opening = desks
    ? `You're here on a crew seat — your seat carries ${desks} at full depth. I can help you study across your seat's bank, every answer with the code citation behind it wherever a code section governs, and read your Tool Roll back.`
    : "You're here on a crew seat — your seat's material reads at full depth. I can help you study across your seat's bank, every answer with the code citation behind it wherever a code section governs, and read your Tool Roll back.";
  return `Message from Dispatch — I'm your dispatch. ${opening} Your crew's shared collections — pointers and notes your crew saves for each other — live in your Library. And I can help you navigate the site — ask where anything lives.`;
}

const WELCOME_CREW_BUYER =
  "Message from Dispatch — I'm your dispatch. You hold the crew pack: the seats are assigned by our team from the roster you send, into each person's own account — there's no seat on this account itself. Here, I can help you navigate the site, and I read every desk at sample depth. The day a seat lands in your own account, my study help follows it.";

/**
 * ⚠️ DRAFT WORDS — ERIC PASS PENDING (U-1). The tool-buyer variant
 * MECHANISM is ruled and built (Eric, seat, Oct 21, 2026, 19:58 PDT —
 * U-1 ruled on the lean: ratify the tier, build a truthful tool
 * welcome). The WORDS in this constant are drafted from ruled facts
 * only — the purchase named (the Background Packet Builder tool) ·
 * owner-tier Dispatch ratified · study scope open at SAMPLE depth ·
 * no BYOB "bundle's picks" sentence — and they are NOT Eric-passed.
 * WAVE GATE: this variant must not ship live until Eric's pass on
 * these exact words is recorded; the pass is registered as an open
 * Eric item in the U-1…U-6 implementation record (Oct 21, 2026).
 */
export const WELCOME_TOOL_BUYER_DRAFT =
  "Message from Dispatch — I'm your dispatch. You hold the Background Packet Builder — the career tool that organizes your personal-history packet — and that puts you at owner standing here: study help is open to you, and site help too. One limit, stated plain: the Builder is a tool, not a packet, so I read every desk at sample depth — the open taste every member gets — and no desk's full bank is yours yet. The day a packet lands on your account, its desk opens to me at full depth, every answer with the code citation behind it wherever a code section governs. Ask me where anything lives, or start on a desk and I'll walk it at the depth I have.";

/** The unverified member's welcome (QA-42 cure): Dispatch cannot
 *  read the account's holdings on this load, so it says exactly
 *  that — site help is fully open (it never depended on the read),
 *  study depth follows the verification, and no tier is claimed in
 *  either direction. */
const WELCOME_UNVERIFIED =
  "Message from Dispatch — I'm your dispatch. Straight with you: I can't verify your membership on this load — our side hit a snag reading what your account holds, so I won't guess at your tier. Nothing about your account changed, and what you own is still yours. Site help is fully yours right now — finding your Library, the practice doors, your Tool Roll, any door on the Desk. Study help runs at the open sample depth until your standing verifies; give it a minute and reopen me, and if it keeps happening, write to HereToHelp@thepreventiondesk.com and we'll sort it out.";

export function welcomeTextFor(status: DispatchStatus, scope: TutorScope): string {
  switch (status) {
    case "unverified":
      return WELCOME_UNVERIFIED;
    case "plus":
      return WELCOME_PLUS;
    case "crew-seat":
      return welcomeCrewSeat(scope);
    case "crew-buyer":
      return WELCOME_CREW_BUYER;
    case "tool-buyer":
      // DRAFT words — Eric pass pending (see WELCOME_TOOL_BUYER_DRAFT).
      return WELCOME_TOOL_BUYER_DRAFT;
    case "owner":
      return welcomeOwner(scope);
    case "free":
      return WELCOME_FREE;
  }
}

/** The thread the welcome opens: every member status opens on
 *  study help, where their scope lives — the free member included,
 *  since the free tier holds a real study lane (25 calls a day;
 *  the SS-003 greeting of record speaks from it). The unverified
 *  member alone opens on site help — it is the scope that is fully
 *  theirs while the read is down (QA-42 cure). */
export function welcomeDefaultScope(status: DispatchStatus): "study" | "site-help" {
  return status === "unverified" ? "site-help" : "study";
}
