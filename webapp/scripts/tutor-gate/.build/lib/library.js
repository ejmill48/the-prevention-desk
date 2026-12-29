import { CERT_ORDER, CERTS } from "./certs.js";
import { activeEntitlements, canAccessSystem, ladderRung, ownsProduct } from "./entitlements.js";
import { PRODUCTS, productBySlug } from "./products.js";
import { BANK_REVIEWS } from "./reviewed.js";
/**
 * B1 (profile): every owned product gets the door its shape implies.
 * The library must OPEN what it lists. (Moved here from the profile
 * page so /profile and /library render the same doors from one map.)
 */
export function studyLinksFor(slug) {
    const p = productBySlug(slug);
    const cert = p?.cert;
    const systemLink = (c) => ({
        href: `/practice/${c}/system`,
        label: `Open the ${CERTS[c].short} Exam System →`,
    });
    const deskLink = (c) => ({
        href: `/cert/${c}`,
        label: `Open the ${CERTS[c].short} desk — guide home →`,
    });
    if (cert && slug === `${cert}-guide`)
        return [deskLink(cert)];
    if (cert && (slug === `${cert}-system` || slug === `${cert}-system-upgrade`)) {
        return [systemLink(cert)];
    }
    switch (slug) {
        case "fi2-guide-upgrade":
            return [deskLink("fi2")];
        case "fi2-exam-room-kit":
            return [{ href: "/kit/fi2", label: "Open your Jump Bag concierge layer →" }, systemLink("fi2")];
        case "ff1-exam-room-kit":
            return [{ href: "/kit/ff1", label: "Open your Jump Bag concierge layer →" }, systemLink("ff1")];
        case "emt-voucher-bundle":
        case "emt-material-tee-bundle":
        case "emt-material-crew-bundle":
        case "emt-full-boat-bundle":
            return [deskLink("emt"), systemLink("emt")];
        case "guides-bundle":
            return [deskLink("fi1"), deskLink("fi2")];
        case "systems-bundle":
            return [systemLink("fi1"), systemLink("fi2")];
        case "career-track":
            return [deskLink("fi1"), systemLink("fi1"), deskLink("fi2"), systemLink("fi2")];
        case "all-access":
            return CERT_ORDER.map((c) => systemLink(c));
        case "crew-5":
        case "crew-10":
            // The pack's own doors (Integrity Audit, Oct 20, 2026): seats
            // live in the seat holders' accounts, not the buyer's — the
            // buyer's links are the assignment path, never system doors the
            // seam would refuse.
            return [
                { href: "/seat-assignment", label: "How your crew seats are assigned →" },
                { href: "/officers", label: "For Officers & Departments →" },
            ];
        case "sprint":
            return [deskLink("fi2")];
        case "background-packet-builder":
            return [{ href: "/profile/background-packet", label: "Open your Background Packet Builder →" }];
        default:
            if (p?.kind === "plus_term") {
                return [
                    { href: "/practice/fi2/sim", label: "Open the Timed Run →" },
                    { href: "/qotd/archive", label: "Open the QOTD archive →" },
                ];
            }
            return [{ href: "/products", label: "See it in the catalog →" }];
    }
}
const KIND_TYPE = {
    packet: "Study packet",
    bundle: "Bundle",
    plus_term: "PLUS",
    crew: "Crew pack",
    sprint: "Cohort",
    tool: "Tool",
};
/**
 * The ruled All-Access snapshot: the 12 packets on the shelf — six Study
 * Guides + six Exam Systems (lib/products.ts, the all-access entry). Pinned
 * EXPLICITLY, never derived from the catalog (Hunt #4 H4-05: the kind-filter
 * this replaces silently absorbed every later packet-kind product — the
 * ladder rungs today, and the CFPS Guide tomorrow, which the Pricing Review
 * prices explicitly OUTSIDE All-Access — breaking the "all 12 packets on
 * the shelf at purchase" promise in the Desk's own display).
 */
export const ALL_ACCESS_PACKET_SLUGS = [
    "ff1-guide",
    "ff1-system",
    "emt-guide",
    "emt-system",
    "ff2-guide",
    "ff2-system",
    "fi1-guide",
    "fi1-system",
    "fi2-guide",
    "fi2-system",
    // "cfi-guide" + "cfi-system" are HELD OUT until the NFPA 1030
    // (2024) re-base flip (Review 002 Decision 1 — NO CFI SALE BEFORE
    // THE FLIP, Oct 26, 2026): an All-Access purchase must not confer
    // the CFI packets while CFI is non-orderable. Restoring these two
    // lines IS the flip's coverage stroke — because coverage is
    // computed live from this list, every All-Access holder gains the
    // CFI pair automatically when it lands, exactly as the catalog
    // copy on the pass now states.
];
/** Bundle → the per-cert product slugs it covers, for the library's
 *  "yours via …" access label. Mirrors studyLinksFor's mapping. */
const COVERS = {
    "guides-bundle": ["fi1-guide", "fi2-guide"],
    "systems-bundle": ["fi1-system", "fi2-system"],
    "career-track": ["fi1-guide", "fi1-system", "fi2-guide", "fi2-system"],
    "emt-voucher-bundle": ["emt-guide", "emt-system"],
    // The material + shirt bundles (Option A, seat, Oct 22, 2026) include
    // the same EMT packet pair; the shirt leg is a component code, never
    // library coverage, so it appears nowhere here.
    "emt-material-tee-bundle": ["emt-guide", "emt-system"],
    "emt-material-crew-bundle": ["emt-guide", "emt-system"],
    "emt-full-boat-bundle": ["emt-guide", "emt-system"],
    // The Jump Bags include their cert's Study Guide + Exam System
    // (Hunt #4 H4-04: without these entries a Kit owner's library rendered
    // the Kit's own promised guide "Not yet yours").
    "fi2-exam-room-kit": ["fi2-guide", "fi2-system"],
    "ff1-exam-room-kit": ["ff1-guide", "ff1-system"],
    "all-access": [...ALL_ACCESS_PACKET_SLUGS],
    // crew-5 / crew-10 deliberately ABSENT (Discount & Group-Seat
    // Integrity Audit, Oct 20, 2026): a crew pack is not coverage of the
    // systems for the BUYER's account — it is seats for OTHER named
    // people, each granted into that person's own account at activation
    // (Bureau Bridge Runbook + /seat-assignment). Mapping the pack to
    // all six systems here made the buyer's library claim "Yours — via
    // crew pack" on every Exam System while the access seam
    // (lib/entitlements.ts canAccessSystem, which ignores crew slugs)
    // refused those same doors — a display claim the seam does not
    // honor — and blocked the buyer from purchasing a system for
    // themselves. A seat holder's access comes from their own seat
    // entitlement row, never from the pack slug.
};
/** slug → the owned slug that covers it (itself, or a bundle). */
export function coveringSlug(slug, ownedSlugs) {
    if (ownedSlugs.has(slug))
        return slug;
    for (const owned of ownedSlugs) {
        if (COVERS[owned]?.includes(slug))
            return owned;
    }
    return null;
}
function isBankBacked(slug, cert) {
    if (!cert)
        return false;
    return slug === `${cert}-system` || slug === `${cert}-system-upgrade`;
}
export function buildLibraryCatalog(domainsByCert = {}) {
    const items = [];
    const certTerms = (c) => [
        CERTS[c].short,
        CERTS[c].name,
        CERTS[c].org,
        ...(domainsByCert[c] ?? []),
    ];
    for (const p of PRODUCTS) {
        if (p.gated)
            continue;
        const cert = p.cert ?? null;
        const item = {
            key: `product:${p.slug}`,
            title: p.name,
            cert,
            type: KIND_TYPE[p.kind] ?? "Study packet",
            access: p.kind === "plus_term" ? "plus" : "product",
            productSlug: p.slug,
            doors: studyLinksFor(p.slug),
            catalogHref: "/products",
            terms: [
                p.slug.replaceAll("-", " "),
                p.blurb,
                ...(cert ? certTerms(cert) : ["all certifications", "bundle"]),
                ...(p.includes ?? []),
            ],
        };
        if (cert && isBankBacked(p.slug, cert)) {
            const review = BANK_REVIEWS[cert];
            if (review)
                item.bankReview = review;
        }
        items.push(item);
    }
    for (const c of CERT_ORDER) {
        const review = BANK_REVIEWS[c];
        items.push({
            key: `sample:${c}`,
            title: `${CERTS[c].short} — free 15-question sample`,
            cert: c,
            type: "Sample",
            access: "member",
            doors: [{ href: `/practice/${c}`, label: `Play the ${CERTS[c].short} sample →` }],
            catalogHref: `/cert/${c}`,
            terms: [...certTerms(c), "diagnostic", "sample", "free"],
            ...(review ? { bankReview: review } : {}),
        });
        items.push({
            key: `desk:${c}`,
            title: `${CERTS[c].short} desk — guide home & prep path`,
            cert: c,
            type: "Desk",
            access: "member",
            doors: [{ href: `/cert/${c}`, label: `Open the ${CERTS[c].short} desk →` }],
            catalogHref: `/cert/${c}`,
            terms: [...certTerms(c), "desk", "pathway", "exam facts"],
        });
        // Doctrine Fix Pass FIX-05 (B-5): the decks are NAMED on the shelf,
        // with real doors. The deck player lives in the Desk app; the
        // library names every deck and doors to it, surface labeled. The
        // starter deck rides with membership; the full deck rides with
        // the Study Guide (and PLUS), exactly as the homepage prints.
        items.push({
            key: `deck:${c}`,
            title: `${CERTS[c].short} flashcard deck — starter deck`,
            cert: c,
            type: "Tool",
            access: "member",
            doors: [{ href: "/app/demo.html", label: "Open your flashcard decks — in the Desk app →" }],
            catalogHref: "/products",
            terms: [...certTerms(c), "flashcards", "deck", "starter deck", "cards"],
        });
        items.push({
            key: `deck-full:${c}`,
            title: `${CERTS[c].short} flashcard deck — 15-card deck (in the Study Guide)`,
            cert: c,
            type: "Tool",
            access: "product",
            productSlug: `${c}-guide`,
            doors: [{ href: "/app/demo.html", label: "Open your flashcard decks — in the Desk app →" }],
            catalogHref: `/cert/${c}`,
            terms: [...certTerms(c), "flashcards", "deck", "full deck", "cards", "study guide"],
        });
    }
    items.push({
        key: "tool:calculators",
        title: "Code calculators",
        cert: null,
        type: "Tool",
        access: "member",
        doors: [{ href: "/calculators", label: "Open the calculators →" }],
        catalogHref: "/calculators",
        terms: ["calculator", "occupant load", "egress", "math", "code"],
    }, {
        key: "tool:lab",
        title: "Interactive Training Lab",
        cert: null,
        type: "Tool",
        access: "member",
        doors: [{ href: "/lab", label: "Open the Lab →" }],
        catalogHref: "/lab",
        terms: ["lab", "training", "labeling", "gate circuit", "hands-on"],
    }, {
        key: "tool:missdeck",
        title: "The Second Look — due-cards review: your misses, due back at the Desk",
        cert: null,
        type: "Tool",
        access: "member",
        doors: [{ href: "/profile", label: "Open your Second Look on your profile →" }],
        catalogHref: "/profile",
        terms: ["miss deck", "due", "review", "flashcards", "spaced"],
    }, {
        key: "tool:qotd",
        title: "The Daily Size-Up",
        cert: null,
        type: "Tool",
        access: "member",
        doors: [{ href: "/qotd", label: "Today's question →" }],
        catalogHref: "/qotd",
        terms: ["daily question", "qotd", "streak"],
    }, {
        // F-4 cure (Oct 21, 2026): no posters file exists anywhere in the
        // production set (upload manifest, assemble-manifest, and snapshot
        // all zero), and no existing surface honestly serves printable
        // Big Numbers posters — the Library itself would be a circular
        // door, and the calculators/one-pager are different tools. The
        // entry therefore stays on the shelf UNLINKED (no doors) rather
        // than claiming a substitute; catalogHref points at /library,
        // the existing surface this entry lives on (never rendered for
        // a member-shelf item, whose access is always "has").
        key: "shelf:posters",
        title: "Big Numbers Posters — printable one-pagers",
        cert: null,
        type: "Tool",
        access: "member",
        doors: [],
        catalogHref: "/library",
        terms: ["posters", "big numbers", "printable", "one-pager", "clearances", "distances"],
    }, {
        key: "starter:lookup-drills",
        title: "Timed Code-Lookup Drills — Members Starter 10",
        cert: "fi2",
        type: "Tool",
        access: "member",
        doors: [{ href: "/library/starter-10", label: "Run the Starter 10 drills →" }],
        catalogHref: "/library/starter-10",
        terms: ["lookup", "drills", "timed", "starter 10", "kit", "find it fast", "code lookup"],
    }, {
        key: "starter:tab-highlight",
        title: "Tab & Highlight Setup Guide — 2021 IFC / IBC",
        cert: "fi2",
        type: "Tool",
        access: "member",
        doors: [{ href: "/library/tab-highlight", label: "Set up your book →" }],
        catalogHref: "/library/tab-highlight",
        terms: ["tab", "highlight", "setup", "book", "ifc", "ibc", "kit"],
    }, {
        key: "starter:exam-day-checklist",
        title: "Exam-Day Checklist",
        cert: null,
        type: "Tool",
        access: "member",
        doors: [{ href: "/library/exam-day-checklist", label: "Open the checklist →" }],
        catalogHref: "/library/exam-day-checklist",
        terms: ["exam day", "checklist", "test day", "starter"],
    }, {
        key: "plus:sim",
        title: "Timed Run — Fire Inspector II, full timed run",
        cert: "fi2",
        type: "Archive",
        access: "plus",
        doors: [{ href: "/practice/fi2/sim", label: "Open the Timed Run →" }],
        catalogHref: "/products",
        terms: [...certTerms("fi2"), "exam sim", "timed", "simulation"],
        ...(BANK_REVIEWS.fi2 ? { bankReview: BANK_REVIEWS.fi2 } : {}),
    }, {
        key: "plus:qotd-archive",
        title: "QOTD archive — every daily question so far",
        cert: null,
        type: "Archive",
        access: "plus",
        doors: [{ href: "/qotd/archive", label: "Open the QOTD archive →" }],
        catalogHref: "/products",
        terms: ["qotd", "archive", "daily question", "back catalog"],
    });
    return items;
}
export const LIBRARY_KEYS = new Set(buildLibraryCatalog().map((i) => i.key));
export function filterLibrary(items, favorites, filter) {
    const q = filter.query.trim().toLowerCase();
    return items.filter((item) => {
        if (filter.cert !== "all" && item.cert !== filter.cert)
            return false;
        if (filter.type !== "all" && item.type !== filter.type)
            return false;
        if (filter.favoritesOnly && !favorites.has(item.key))
            return false;
        if (!q)
            return true;
        const hay = [item.title, item.type, ...item.terms].join(" ").toLowerCase();
        return q.split(/\s+/).every((word) => hay.includes(word));
    });
}
/** The product slugs that ARE a cert's Exam System door: the System
 *  itself, and the guide-owner upgrade whose whole content is that
 *  System (the serving predicate honors both — lib/entitlements.ts). */
function isSystemSlug(slug, cert) {
    return slug === `${cert}-system` || slug === `${cert}-system-upgrade`;
}
/** Name what opened a System item when ownership-by-cover did not:
 *  PLUS (the paid practice layer), else the held product the serving
 *  predicate honors beyond COVERS — the system upgrade, or the
 *  cert's Jump Bag where COVERS names no entry for it. */
function systemAccessVia(list, cert, plus) {
    if (plus)
        return "PLUS";
    for (const slug of [`${cert}-system-upgrade`, `${cert}-exam-room-kit`]) {
        if (ownsProduct([...list], slug))
            return productBySlug(slug)?.name ?? slug;
    }
    return null;
}
/** The certs a product's COVERS entry consists of ENTIRELY — non-null
 *  only when the product is nothing but Exam System access (today:
 *  the Systems Bundle). Mixed products — guides + systems (Career
 *  Track, All-Access), the kits, the voucher bundle — return null:
 *  the practice layer holds none of their other layers, so their
 *  cards stay ownership-resolved. */
function systemOnlyCoverCerts(slug) {
    if (!slug)
        return null;
    const covered = COVERS[slug];
    if (!covered || covered.length === 0)
        return null;
    const certs = [];
    for (const s of covered) {
        const cert = Object.keys(CERTS).find((c) => s === `${c}-system`);
        if (!cert)
            return null;
        certs.push(cert);
    }
    return certs;
}
/** Resolve one item's access for a signed-in member.
 *
 * Product items resolve by ownership — directly, or via a covering
 * bundle/kit (COVERS). A cert's Exam System item ALSO resolves
 * through the same predicate the serving surfaces use
 * (canAccessSystem), because the practice layer is wider than
 * ownership: PLUS opens every System by ruled design, and a held
 * system-upgrade entitlement IS the System at the seam. Without
 * the predicate, display denied what service grants (Entitlement
 * Integrity Audit F-2, Oct 21, 2026: a PLUS reader of a crew
 * collection was told "Your account doesn't include this one" on
 * the System pointer — doors withheld, sentence false — in the
 * same response where the question seam, which does consult
 * canSystem, resolved entitled; and the Library printed "Not yet
 * yours" over Systems the same account opens by direct
 * navigation). The one bundle whose whole content is Systems (the
 * Systems Bundle) resolves the same way, and only when the
 * predicate opens EVERY System it covers. Guides, kits, and the
 * mixed bundles keep ownership-only resolution — the practice
 * layer does not hold them, and calling them "yours" would
 * overclaim in the other direction. */
export function itemAccess(item, ownedSlugs, plus, entitlements = []) {
    if (item.access === "member")
        return { has: true, via: null };
    if (item.access === "plus")
        return { has: plus, via: plus ? "PLUS" : null };
    const cover = item.productSlug ? coveringSlug(item.productSlug, ownedSlugs) : null;
    if (cover) {
        return { has: true, via: cover === item.productSlug ? null : (productBySlug(cover)?.name ?? cover) };
    }
    if (item.cert && isSystemSlug(item.productSlug, item.cert)) {
        if (canAccessSystem([...entitlements], item.cert)) {
            return { has: true, via: systemAccessVia(entitlements, item.cert, plus) };
        }
    }
    const coverCerts = systemOnlyCoverCerts(item.productSlug);
    if (coverCerts && coverCerts.every((c) => canAccessSystem([...entitlements], c))) {
        return { has: true, via: plus ? "PLUS" : null };
    }
    return { has: false, via: null };
}
export function purchaseGate(list, product, now = new Date()) {
    const owned = new Set(activeEntitlements(list, now).map((e) => e.productSlug));
    if (owned.has(product.slug))
        return { state: "owned", via: null };
    const cover = coveringSlug(product.slug, owned);
    if (cover)
        return { state: "owned", via: productBySlug(cover)?.name ?? cover };
    const rung = ladderRung(product.slug);
    if (rung) {
        // Already holding what the rung delivers (e.g. the Career Track under
        // a system-upgrade) — the rung would sell content in hand.
        const deliveredCover = coveringSlug(rung.delivers, owned);
        if (deliveredCover) {
            return { state: "owned", via: productBySlug(deliveredCover)?.name ?? deliveredCover };
        }
        if (!coveringSlug(rung.prerequisite, owned)) {
            return {
                state: "ladder-locked",
                prerequisiteSlug: rung.prerequisite,
                prerequisiteName: productBySlug(rung.prerequisite)?.name ?? rung.prerequisite,
            };
        }
    }
    return { state: "open" };
}
