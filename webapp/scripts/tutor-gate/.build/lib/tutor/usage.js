import { activeEntitlements } from "../entitlements.js";
import { productBySlug } from "../products.js";
import { chatCap, evalUserIds, monthlyBudgetUsd } from "./config.js";
import { CERT_ORDER } from "../certs.js";
const BUNDLE_CERTS = {
    "guides-bundle": ["fi1", "fi2"],
    "systems-bundle": ["fi1", "fi2"],
    "career-track": ["fi1", "fi2"],
    // CFI held out of All-Access's tutor scope until the re-base flip
    // (Review 002 Decision 1, Oct 26, 2026) — the same coverage fence
    // as lib/library.ts ALL_ACCESS_PACKET_SLUGS and lib/entitlements.ts
    // canAccessSystem: a paid bundle must not ground the tutor in the
    // CFI bank while CFI is non-orderable. The flip restores the full
    // CERT_ORDER spread in the same stroke.
    "all-access": CERT_ORDER.filter((c) => c !== "cfi"),
    sprint: ["fi2"],
};
export function ownedCertsFor(entitlements, now = new Date()) {
    const certs = new Set();
    for (const e of activeEntitlements(entitlements, now)) {
        const p = productBySlug(e.productSlug);
        if (p?.cert)
            certs.add(p.cert);
        for (const c of BUNDLE_CERTS[e.productSlug] ?? [])
            certs.add(c);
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
function ownsAnyPacket(entitlements, now = new Date()) {
    return activeEntitlements(entitlements, now).some((e) => {
        const p = productBySlug(e.productSlug);
        return p !== undefined && p.kind !== "plus_term";
    });
}
export function resolveScope(access) {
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
 * 2026, 15:14 PDT, as amended 15:17 PDT):
 *
 *  - SITE-HELP (navigation, answered from the site map only) is open
 *    to every signed-in member — free included. A free member is
 *    greeted, not refused (the greeting/decline scripts live in
 *    guard.ts).
 *  - STUDY help stays members-only in the paid sense: packet owners
 *    and PLUS. A free member asking a study question is declined
 *    server-side with the greeting's framing — a door with a
 *    welcome, not a wall.
 *
 * Both predicates are pure reads of TutorScope — no caller-supplied
 * flag can widen either one.
 */
export function siteHelpEntitled(scope) {
    return scope.tier !== "visitor";
}
export function studyEntitled(scope) {
    return scope.tier === "owner" || scope.tier === "plus";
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
export function depthFor(scope, access, cert) {
    return scope.ownedCerts.includes(cert) ? "packet" : "sample";
}
export function canUseSimChunks(scope, access) {
    return access.canSim() || scope.ownedCerts.includes("fi2");
}
const DEPTH_RANK = { sample: 1, member: 2, packet: 3 };
/** May this chunk be served to this user for this cert context? Member-layer
 *  chunks (glossary, member docs, cert blurbs) are for every signed-in tier. */
export function chunkAllowed(scope, access, chunk, cert) {
    if (chunk.depth === "member")
        return scope.tier !== "visitor";
    const allowed = depthFor(scope, access, cert);
    if (DEPTH_RANK[chunk.depth] > DEPTH_RANK[allowed])
        return false;
    if (chunk.sim && !canUseSimChunks(scope, access))
        return false;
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
export async function budgetExceeded(store, now = new Date()) {
    const budgetMicro = Math.round(monthlyBudgetUsd() * 100_000_000);
    if (budgetMicro <= 0)
        return true;
    const { fromIso, toIso } = ptMonthRange(now);
    const spent = await store.sumCostBetween(fromIso, toIso);
    const evalIds = evalUserIds();
    const evalSpent = evalIds.length
        ? await store.sumCostBetweenForUsers(fromIso, toIso, evalIds)
        : 0;
    return spent - evalSpent >= budgetMicro;
}
// ---------- The Desk's day: America/Los_Angeles (spec §2.6) ----------
const ptDayFmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
});
/** YYYY-MM-DD of the instant, on the Pacific clock. */
export function ptDay(date = new Date()) {
    return ptDayFmt.format(date);
}
/** UTC instant range [from, to) covering the Pacific-Time month containing
 *  `date` — the budget guard's metering window. */
export function ptMonthRange(date = new Date()) {
    const [y, m] = ptDay(date).split("-").map(Number);
    // Pacific offset is UTC-8 (PST) or UTC-7 (PDT). Rather than hard-coding,
    // probe the zone offset at mid-month via Intl round-trip.
    const offsetMs = (d) => {
        const parts = new Intl.DateTimeFormat("en-US", {
            timeZone: "America/Los_Angeles",
            year: "numeric", month: "2-digit", day: "2-digit",
            hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
        }).formatToParts(d);
        const get = (t) => Number(parts.find((p) => p.type === t)?.value ?? 0);
        const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute"), get("second"));
        return asUtc - d.getTime();
    };
    const firstGuess = new Date(Date.UTC(y, m - 1, 1, 12));
    const from = new Date(Date.UTC(y, m - 1, 1) - offsetMs(firstGuess));
    const nextGuess = new Date(Date.UTC(y, m, 1, 12));
    const to = new Date(Date.UTC(y, m, 1) - offsetMs(nextGuess));
    return { fromIso: from.toISOString(), toIso: to.toISOString() };
}
