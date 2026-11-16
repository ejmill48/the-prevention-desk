"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GROUP_SLUG_ALIASES = exports.PRODUCT_FAMILIES = exports.PRODUCT_GROUPS = void 0;
exports.familyBySlug = familyBySlug;
exports.storeDoors = storeDoors;
exports.groupBySlug = groupBySlug;
exports.isGroupSlug = isGroupSlug;
exports.productsForTrackSection = productsForTrackSection;
exports.productsForGroup = productsForGroup;
exports.groupSections = groupSections;
exports.groupForProduct = groupForProduct;
exports.storeHrefForProduct = storeHrefForProduct;
const products_1 = require("@/lib/products");
exports.PRODUCT_GROUPS = [
    {
        slug: "ff1",
        label: "FF1",
        fullName: "Firefighter I",
        line: "Firefighter I (IFSTA Essentials · NFPA 1010): the Study Guide, the Exam System, the Gauge, and the Exam Room Kit — plus the Desk's two training modules, which open free to this desk's System owners.",
        kind: "cert",
        cert: "ff1",
    },
    {
        slug: "ff2",
        label: "FF2",
        fullName: "Firefighter II",
        line: "Firefighter II (IFSTA Essentials · NFPA 1010): the Study Guide, the Exam System, and the Gauge for the second firefighter certification.",
        kind: "cert",
        cert: "ff2",
    },
    {
        slug: "emt",
        label: "EMT",
        fullName: "NREMT EMT",
        line: "The EMT desk: the Study Guide, the Exam System, the Gauge, and the EMT Voucher Bundle for the NREMT exam.",
        kind: "cert",
        cert: "emt",
    },
    {
        slug: "hazmat-awareness",
        label: "HAZMAT AWARENESS",
        fullName: "HazMat Awareness",
        line: "The Awareness desk under NFPA 470. No products are sold for this desk yet — its practicals and ERG drill stand on the desk's own face.",
        kind: "hazmat-empty",
        deskHref: "/cert/hazmat-awareness",
    },
    {
        slug: "ops",
        label: "OPS",
        fullName: "HazMat Operations",
        line: "OPS is HazMat Operations under NFPA 470. No products are sold for this desk yet — its practicals stand on the desk's own face.",
        kind: "hazmat-empty",
        deskHref: "/cert/hazmat-operations",
    },
    {
        slug: "technician",
        label: "TECHNICIAN",
        fullName: "HazMat Technician",
        line: "HazMat Technician — still completing. No products are sold for this desk yet.",
        kind: "technician",
    },
    {
        slug: "fi1",
        label: "FIRE INSPECTOR 1",
        fullName: "ICC Fire Inspector I",
        line: "ICC Fire Inspector I: the Study Guide, the Exam System, and the Gauge for the first inspector certification.",
        kind: "cert",
        cert: "fi1",
    },
    {
        slug: "fi2",
        label: "FIRE INSPECTOR 2",
        fullName: "ICC Fire Inspector II",
        line: "ICC Fire Inspector II: the Study Guide, the Exam System, the Gauge, the owner ladder, and the Exam Room Kit.",
        kind: "cert",
        cert: "fi2",
    },
    {
        slug: "cfi",
        label: "CFI",
        fullName: "NFPA Certified Fire Inspector",
        line: "The CFI desk (NFPA 1030): the Study Guide and the Exam System, presented on the desk — sales open at the credential re-base.",
        kind: "cert",
        cert: "cfi",
    },
    {
        slug: "all-access",
        label: "ALL ACCESS",
        fullName: "All-Access & PLUS",
        line: "The offers that span every desk: the All-Access Pass — all twelve packets in one pass — and Prevention Desk PLUS, the paid practice layer, in locked terms.",
        kind: "all-access",
    },
    {
        slug: "bundles",
        label: "BUNDLES",
        fullName: "Bundles",
        line: "The fixed bundles that span desks: the Guides Bundle, the Systems Bundle, the Career Track, and the Get Hired Run Pack — combinations sold as one purchase.",
        kind: "bundles",
    },
    {
        slug: "department",
        label: "DEPARTMENT",
        fullName: "Departments & Crews",
        line: "Buying for a roster and the hiring process: the Crew 5 and Crew 10 packs, the Sprint Challenge cohort, and the Background Packet Builder.",
        kind: "department",
    },
];
exports.PRODUCT_FAMILIES = [
    {
        slug: "firefighter",
        label: "FIREFIGHTER",
        line: "Firefighter I · Firefighter II, adjacent inside the family.",
        sectionLede: "Firefighter I and Firefighter II, adjacent inside one family door. Their packets stand behind their own doors.",
        members: ["ff1", "ff2"],
        doorNote: "Firefighter I: Requires HazMat Awareness and Operations — see your certifying body for whether certification or completed training satisfies it.",
    },
    {
        slug: "hazmat",
        label: "HAZMAT",
        line: "Awareness → Operations → Technician, in ladder order, adjacent inside the family.",
        sectionLede: "Awareness → Operations → Technician, in ladder order, adjacent inside one family door.",
        members: ["hazmat-awareness", "ops", "technician"],
        rungs: [
            { slug: "hazmat-awareness", status: "Rung 1", line: "NFPA 470 Chapter 5." },
            { slug: "ops", status: "Rung 2", line: "Requires HazMat Awareness." },
            {
                slug: "technician",
                status: "In development",
                line: "Requires HazMat Awareness and Operations.",
                comingRung: "Named coming rung, in development.",
            },
        ],
        footNote: "NFPA 470 Chapter 9 mission-specifics are an Operations branch, not Technician prerequisites.",
    },
    {
        // Eric's ruling (Nov 6, 2026): the inspector line takes the
        // same family treatment as FIREFIGHTER — ONE family door
        // holding the three desks adjacent. THE THREE-CREDENTIAL
        // LAW STANDS WHOLE below the door: each desk keeps its own
        // full name here and everywhere (ICC Fire Inspector I ·
        // ICC Fire Inspector II · NFPA Certified Fire Inspector),
        // its own bank, covers, citations, and shelf; "fire
        // inspector" generically never stands in for a credential.
        slug: "fire-inspector",
        label: "FIRE INSPECTOR",
        line: "ICC Fire Inspector I · ICC Fire Inspector II · NFPA Certified Fire Inspector, adjacent inside the family.",
        sectionLede: "ICC Fire Inspector I, ICC Fire Inspector II, and NFPA Certified Fire Inspector, adjacent inside one family door. Their packets stand behind their own doors.",
        members: ["fi1", "fi2", "cfi"],
        fullNameCards: true,
    },
];
function familyBySlug(slug) {
    return exports.PRODUCT_FAMILIES.find((f) => f.slug === slug);
}
/** The /store index's doors, in order: the twelve groups with the
 *  two families folded — FIREFIGHTER stands where FF1 stood (FF2
 *  folds into it), HAZMAT where Awareness stood (OPS · Technician
 *  fold into it; FIRE INSPECTOR stands where FI1 stood (FI2 ·
 *  CFI fold into it — Eric's ruling, Nov 6, 2026). Seven doors;
 *  every member route unchanged. */
function storeDoors() {
    const doors = [];
    const folded = new Set();
    for (const g of exports.PRODUCT_GROUPS) {
        if (folded.has(g.slug))
            continue;
        const fam = exports.PRODUCT_FAMILIES.find((f) => f.members[0] === g.slug);
        if (fam) {
            doors.push({ type: "family", family: fam });
            fam.members.forEach((m) => folded.add(m));
        }
        else {
            doors.push({ type: "group", group: g });
        }
    }
    return doors;
}
/** SS-010 (Pin 5, Nov 4, 2026): the short slug the Desk's
 *  doors name for the Awareness desk. QA's served read found
 *  the Awareness door leading to /store/awareness, which did
 *  not exist — the desk had no product face there. The group
 *  of record stays "hazmat-awareness" (the twelve doors stand
 *  unchanged, and no thirteenth door joins the index); the
 *  alias resolves to that group so /store/awareness serves
 *  the Awareness desk's full product face (the [group] page's
 *  Awareness rendering), and it is registered in
 *  lib/route-validity.ts STORE_GROUP_IDS in the same build —
 *  the tie stays mechanized: scripts/check-store-group-ids.mjs
 *  derives groups ∪ aliases from this module both ways. */
exports.GROUP_SLUG_ALIASES = {
    awareness: "hazmat-awareness",
};
function groupBySlug(slug) {
    const direct = exports.PRODUCT_GROUPS.find((g) => g.slug === slug);
    if (direct)
        return direct;
    const target = exports.GROUP_SLUG_ALIASES[slug];
    return target ? exports.PRODUCT_GROUPS.find((g) => g.slug === target) : undefined;
}
function isGroupSlug(slug) {
    return exports.PRODUCT_GROUPS.some((g) => g.slug === slug);
}
/** Change 3 (Nov 3, 2026) — the track-section set for a cert, per
 *  Branch B's selector design, re-homed to the store's group
 *  shelf: the cert's own products (productsForCert, unchanged)
 *  PLUS ungated products attached to this cert via
 *  Product.attachTo, in catalog order, each slug once. Cert PAGES
 *  keep productsForCert, so their sets do not change; an
 *  attachment renders only here, with the product's existing
 *  card, at the same link destination as its canonical placement.
 *  No product carries attachTo today, so every cert group's set
 *  is exactly its pre–Change 3 set until an attachment is placed
 *  by ruling. */
function productsForTrackSection(cert) {
    return products_1.PRODUCTS.filter((p) => !p.gated && (p.cert === cert || p.attachTo?.includes(cert)));
}
/** The products laid out as a group's main shelf — the same set,
 *  in the same order, that the group's cards carried on the old
 *  /products index (cert sections in catalog order; the bundles
 *  shelf in catalog order; the crew shelf crew-then-sprint). */
/** Bundle-first order for the bundles shelf (Eric's structure
 *  ruling, Nov 9, 2026): the Track box first, then the Systems
 *  Bundle, then the Guides Bundle — each in its code-year pair —
 *  ahead of every other bundle on the shelf. */
const BUNDLE_SHELF_ORDER = [
    "career-track",
    "career-track-2024",
    "systems-bundle",
    "systems-bundle-2024",
    "guides-bundle",
    "guides-bundle-2024",
];
function productsForGroup(group) {
    switch (group.kind) {
        case "cert":
            return productsForTrackSection(group.cert);
        case "all-access":
            return products_1.PRODUCTS.filter((p) => p.slug === "all-access");
        case "bundles":
            // The bundles that span desks. Cert-carrying bundles stand
            // in their cert's group; the All-Access Pass (a bundle-kind
            // product with no cert) stands in its own group.
            return products_1.PRODUCTS.filter((p) => p.kind === "bundle" && !p.gated && !p.cert && p.slug !== "all-access").sort((a, b) => {
                const ia = BUNDLE_SHELF_ORDER.indexOf(a.slug);
                const ib = BUNDLE_SHELF_ORDER.indexOf(b.slug);
                return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
            });
        case "department":
            return products_1.PRODUCTS.filter((p) => (p.kind === "crew" || p.kind === "sprint") && !p.gated);
        case "hazmat-empty":
        case "technician":
            return [];
    }
}
/** A group's named sub-shelves — families that stand inside a
 *  group under their own section head, never relabeled as the
 *  group's own products. */
function groupSections(group) {
    if (group.slug === "ff1") {
        return [
            {
                id: "modules",
                title: "Training modules",
                lede: "Interactive trainers — their own family beside the packets, not part of All-Access. They stand on this desk because their doors open free to Firefighter I Exam System owners.",
                products: products_1.PRODUCTS.filter((p) => p.kind === "module" && !p.gated),
            },
        ];
    }
    if (group.slug === "all-access") {
        return [
            {
                id: "plus",
                title: "Prevention Desk PLUS",
                products: products_1.PRODUCTS.filter((p) => p.kind === "plus_term"),
            },
        ];
    }
    if (group.slug === "department") {
        return [
            {
                id: "career-tools",
                title: "Career tools",
                lede: "Tools for the hiring process itself — not exam prep.",
                products: products_1.PRODUCTS.filter((p) => p.kind === "tool" && !p.gated),
            },
        ];
    }
    return [];
}
/** The group a product's canonical card stands in — the reverse
 *  of the assignment above, for inbound doors that target a
 *  product (the Next-Rep Rail's "See it →"). Returns null for a
 *  product with no group (gated products, the TD membership). */
function groupForProduct(product) {
    if (product.gated)
        return null;
    if (product.kind === "module")
        return groupBySlug("ff1");
    if (product.kind === "plus_term" || product.slug === "all-access")
        return groupBySlug("all-access");
    if (product.kind === "crew" || product.kind === "sprint")
        return groupBySlug("department");
    if (product.kind === "tool")
        return groupBySlug("department");
    if (product.cert) {
        const g = exports.PRODUCT_GROUPS.find((x) => x.cert === product.cert);
        return g ?? null;
    }
    if (product.kind === "bundle")
        return groupBySlug("bundles");
    return null;
}
/** The canonical store path of a product's card:
 *  /store/<group>#<anchor> — or null when the product stands in
 *  no group. The anchor is the id the product's card carries on
 *  its group page: the slug for every DoorCard; the Sprint
 *  Challenge's card carries its waitlist id, exactly as it did
 *  on the old index. */
function storeHrefForProduct(product) {
    const group = groupForProduct(product);
    if (!group)
        return null;
    const anchor = product.kind === "sprint" ? "sprint-waitlist" : product.slug;
    return `/store/${group.slug}#${anchor}`;
}
