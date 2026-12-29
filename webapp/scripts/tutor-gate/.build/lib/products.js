import { CERTS, CFI_PRE_REBASE_LABEL } from "./certs.js";
/**
 * The catalog. Prices are hard business facts (Eric, Oct 15, 2026) — change
 * them here and nowhere else. Rules baked into the data:
 *  - PLUS members get 10% off Guides, Exam Systems, and the Career Track
 *    (plusPrice — Eric's scope ruling, Oct 16, 2026). Never stacked with
 *    other bundles, BYOB, crew, or owner-ladder prices: those carry no
 *    plusPrice. All-Access is already the deepest deal on the Desk.
 *  - Build Your Own Bundle: BYOB flat prices by pick count — any 2 packets
 *    $119, any 3 $169, any 4 $219, any 5 $269, any 6 $319 (slugs byob-2 …
 *    byob-6; tiered extension Oct 17, 2026 — Eric's "the more you buy, the
 *    more you save": per-packet price strictly falls as picks rise, BYOB-4
 *    stays above the Career Track's $187 as a flexibility premium, and 7+
 *    picks are refused toward All-Access).
 *  - Owner ladder: a guide owner adds that title's Exam System for $69
 *    (the *-system-upgrade items), and FI-I guide owners get the FI-II
 *    guide for $39 (fi2-guide-upgrade — RATIFIED into the ruled price
 *    table, Eric, Oct 24, 2026).
 */
const CERT_LIST = ["ff1", "emt", "ff2", "fi1", "fi2", "cfi"];
/**
 * THE CFI SALE FENCE (Review 002 Decision 1 — NO CFI SALE BEFORE THE
 * FLIP, Eric's tap, Oct 26, 2026). The CFI packets are NON-ORDERABLE
 * until the NFPA 1030 (2024) re-base flip of record (the sequencing
 * plan's five conditions: 50 items re-based · Eric's SME pass ·
 * independent verify incl. LANDED-MANIFEST filing · U-1 closed · the
 * labeling flip itself). This predicate is the one definition every
 * sale path consults: checkout URL construction (lib/checkout.ts),
 * the gift exception (lib/gifts.ts), the grant path's held fence
 * (lib/store.server.ts), and the BYOB pick list (app/products).
 * Scope, deliberately: the three CFI packet SKUs only. All-Access is
 * NOT fenced as a product — its CFI coverage is fenced where coverage
 * is computed (lib/entitlements.ts canAccessSystem,
 * lib/library.ts ALL_ACCESS_PACKET_SLUGS, lib/tutor/usage.ts
 * BUNDLE_CERTS), so the pass keeps selling its other ten packets.
 * Admin grants (owner / test / reviewer-comp) are not sales and are
 * untouched. The flip removes this fence in the same stroke as the
 * label (lib/certs.ts CFI_PRE_REBASE_LABEL).
 */
export function isCfiSaleFenced(product) {
    return product.cert === "cfi" && product.kind === "packet";
}
function certProducts(cert) {
    const info = CERTS[cert];
    // Point-of-sale naming: a desk whose products carry their own label
    // (the CFI desk sells CFI-I prep) names its products by that label.
    const pName = info.productName ?? info.name;
    const pShort = info.productShort ?? info.short;
    // N-2 (Exam 66 2024 Delta Audit): the FI-I purchase path names the
    // edition it is built on, between the cert page and the sale — Exam
    // 66 lists in two code years, and this desk teaches the 2021 year.
    const editionNote = cert === "fi1"
        ? " Built on the 2021 IFC, the 2021 IBC, and IFSTA Fire Inspection and Code Enforcement, 9th edition — the references for the 2021 code-year Exam 66."
        : "";
    // The CFI interim label rides every CFI packet blurb verbatim
    // (Review 002 Decision 1 — LABEL NOW, Oct 26, 2026): the buyer
    // reads the bank's basis on the product card itself, not in a
    // footnote. Removed in the flip's stroke (lib/certs.ts).
    const cfiNote = cert === "cfi" ? " " + CFI_PRE_REBASE_LABEL : "";
    return [
        {
            slug: `${cert}-guide`,
            name: `${pName} — Study Guide + Flashcards`,
            kind: "packet",
            cert,
            price: 59,
            plusPrice: 53.1,
            blurb: `The full study guide for ${pShort}, organized by exam domain, with the flashcard deck for daily reps.` +
                editionNote +
                cfiNote,
            includes: [
                "Domain-by-domain study guide (in your library + in-app)",
                "Flashcard deck for spaced reps",
                "Code-citation index for every topic",
                "Free updates for the life of the edition",
            ],
            ...(cert === "fi1"
                ? {
                    deliveryNote: "Climbing the whole inspector ladder one packet at a time? $236 all-in staged, or $187 today on the Track — committing saves $49.",
                }
                : {}),
        },
        {
            slug: `${cert}-system`,
            name: `${pName} — Exam System`,
            kind: "packet",
            cert,
            price: 99,
            plusPrice: 89.1,
            blurb: `The complete practice engine for ${pShort}: the full ${info.bankSize}-question bank, timed modes, and per-domain scoring that shows you exactly where you're weak.` +
                (cert === "emt"
                    ? " Twenty of the 150 questions are the newer item types the real exam now uses — multi-select and ordering — graded all-or-nothing, the way the real exam grades them."
                    : "") +
                editionNote +
                cfiNote,
            includes: [
                "Full bank with explanations + citations",
                "Timed practice at real exam pace",
                "Per-domain score breakdowns",
                "Tool Roll readiness verdict on every run — per-domain scores and your weakest domain, named",
                "Unlimited retakes — questions reshuffle every run",
            ],
        },
        {
            slug: `${cert}-system-upgrade`,
            name: `${pName} — Exam System (Guide Owner Upgrade)`,
            kind: "packet",
            cert,
            price: 69,
            blurb: `Already own the ${pShort} Study Guide? Add the full Exam System for $69 instead of $99. Owner pricing — no coupon needed.` +
                editionNote +
                cfiNote,
            includes: ["Everything in the Exam System", "Unlocks automatically on your account"],
        },
    ];
}
export const PRODUCTS = [
    ...CERT_LIST.flatMap(certProducts),
    {
        // RATIFIED (Eric, Oct 24, 2026): the $39 FI-1→FI-2 Guide owner
        // step-up stands in the ruled price table.
        slug: "fi2-guide-upgrade",
        name: "ICC Fire Inspector II — Study Guide (Inspector I Owner Price)",
        kind: "packet",
        cert: "fi2",
        price: 39,
        list: 59,
        blurb: "Own the Fire Inspector I Study Guide? Your Inspector II guide is $39 — the ladder rewards the climb, rung by rung.",
        includes: ["The full Inspector II Study Guide + Flashcards", "Unlocks automatically on your account"],
    },
    {
        slug: "guides-bundle",
        name: "Guides Bundle — Inspector I + II Study Guides",
        kind: "bundle",
        price: 98,
        list: 118,
        blurb: "Both ICC inspector study guides together — the first rung and the senior ICC inspector credential, one price.",
        includes: ["Fire Inspector I Study Guide + Flashcards", "Fire Inspector II Study Guide + Flashcards"],
    },
    {
        slug: "systems-bundle",
        name: "Systems Bundle — Inspector I + II Exam Systems",
        kind: "bundle",
        price: 119,
        list: 198,
        blurb: "Both ICC inspector Exam Systems: 189 questions of timed, scored practice across the two exams.",
        includes: ["Fire Inspector I Exam System", "Fire Inspector II Exam System"],
    },
    {
        slug: "career-track",
        name: "Full Career Track — Inspector I + II, Guides + Systems",
        kind: "bundle",
        price: 187,
        list: 316,
        plusPrice: 168.3,
        blurb: "The complete ICC inspector path: both guides, both systems, nothing held back. Our best per-dollar way up the ladder.",
        includes: [
            "Fire Inspector I Guide + Exam System",
            "Fire Inspector II Guide + Exam System",
            "Owner pricing on future prevention titles",
        ],
    },
    {
        slug: "all-access",
        name: "All-Access Pass — all 12 packets",
        kind: "bundle",
        price: 499,
        list: 948,
        // CFI conform (Review 002 Decision 1, Oct 26, 2026): until the
        // re-base flip, All-Access confers TEN packets — the CFI pair is
        // held out of its coverage (lib/library.ts ALL_ACCESS_PACKET_SLUGS
        // + lib/entitlements.ts + lib/tutor/usage.ts) and joins every
        // holder automatically at the flip, because coverage is computed
        // live, never snapshotted at purchase. The copy below states
        // exactly that; the product's name keeps "all 12 packets" as its
        // identity (the full shelf it restores to at the flip) — the
        // tension is named in the conform record for the seat.
        blurb: "Every desk, both shelves: all six certifications' Study Guides and Exam Systems — 12 packets at the full shelf. " +
            CFI_PRE_REBASE_LABEL +
            " Until the flip lands, All-Access confers the other 10 packets; the CFI pair joins every holder automatically at the flip, at no added charge.",
        includes: ["6 Study Guides + 6 Exam Systems at the full shelf", "Firefighter I & II, NREMT EMT, Fire Inspector I & II — guides and exam systems confer at purchase", "NFPA CFI-I Guide + Exam System — held out until the NFPA 1030 (2024) re-base flip, then added to every holder automatically", "All-Access is already the deepest deal on the Desk — PLUS packet pricing doesn't stack on it"],
    },
    {
        // The Jump Bag (ruled Oct 17, 2026): FI-II Guide + System + the
        // concierge layer at /kit/fi2. Bundle-class — NO plusPrice, so PLUS 10%
        // packet pricing structurally cannot stack on it.
        slug: "fi2-exam-room-kit",
        name: "ICC Fire Inspector II — The Jump Bag",
        kind: "bundle",
        cert: "fi2",
        price: 179,
        blurb: "One desk, deep: the FI-II Study Guide + Exam System, plus the concierge layer — the exact-edition materials list with purchase links, a Tab & Find plan for the books, a step-by-step scheduling walkthrough, and an exam-day checklist built from ICC's published test-site rules. Chasing both inspector desks instead? The Career Track ($187) covers the FI-I + FI-II packets — the Kit is deeper, the Track is wider. Exam booked? Kit. Still climbing? Track.",
        includes: [
            "Fire Inspector II Study Guide + Flashcards",
            "Fire Inspector II Exam System",
            "Exact-edition materials list: 2021 IFC · 2021 IBC · IFSTA Fire Inspection and Code Enforcement, 9th ed. — item numbers, ISBNs, publisher links",
            "Tab & Find plan: the chapter and section tabs that turn those books into exam tools",
            "Scheduling walkthrough: myICC → Exam 67 purchase → Pearson VUE or PRONTO",
            "Exam-day checklist from ICC's published test-site rules",
            "Bundle-class item: PLUS 10% packet pricing does not stack on the Kit",
        ],
    },
    {
        // The FF-I Jump Bag (ruled Oct 17, 2026 — the C10 mirror of the
        // FI-II Kit): FF-I Guide + System + the concierge layer at /kit/ff1.
        // Bundle-class — NO plusPrice, so PLUS 10% packet pricing structurally
        // cannot stack on it.
        slug: "ff1-exam-room-kit",
        name: "Firefighter I — The Jump Bag",
        kind: "bundle",
        cert: "ff1",
        price: 179,
        blurb: "One desk, deep: the FF-I Study Guide + Exam System, plus the concierge layer — the exact-edition materials list (IFSTA Essentials of Fire Fighting, 8th edition), the 'Find your testing authority' walkthrough (there is no national Firefighter I ticket — the Kit shows you who actually tests you), the JPR study map that pairs every NFPA 1010 Chapter 6 area with the Essentials topics and this bank's drills, and a written + skills-day checklist. Reaching for the whole shelf instead? All-Access ($499) covers every desk — the Kit is deeper on this one; the Pass is wider.",
        includes: [
            "Firefighter I Study Guide + Flashcards",
            "Firefighter I Exam System",
            "Exact-edition materials list: IFSTA Essentials of Fire Fighting, 8th ed. (written to NFPA 1010 (2024) Ch. 6) + the standard itself",
            "Find your testing authority: academy / state fire marshal / IFSAC — who tests you, and the five questions to ask them",
            "JPR study map: all 13 NFPA 1010 Chapter 6 areas paired with the Essentials topics and the bank drills that cover them",
            "Written + skills-day checklist for academy test day",
            "Bundle-class item: PLUS 10% packet pricing does not stack on the Kit",
        ],
    },
    {
        // The EMT Voucher Bundle (ruled Oct 17, 2026): Guide + System + a
        // genuine NREMT exam voucher ($104, never expires). Bundle-class — NO
        // plusPrice. The Assembly A gate OPENED Oct 17, 2026 (Eric adopted the
        // Desk Packet), so the bundle renders with the EMT line; its LS variant
        // is still created inactive at the sitting and activates only when the
        // store goes live — checkout posture is unchanged until then.
        slug: "emt-voucher-bundle",
        name: "NREMT EMT — Voucher Bundle (Guide + Exam System + Exam Voucher)",
        kind: "bundle",
        cert: "emt",
        price: 229,
        list: 262,
        blurb: "The EMT Study Guide + Flashcards and the Exam System, plus a genuine NREMT EMT exam voucher — the $104 exam fee, prepaid. Your voucher code is prepared for your order after you buy — it lands in your library and your Day 0 email as soon as it's ready, and NREMT voucher value never expires, so it waits until you are ready to schedule.",
        includes: [
            "NREMT EMT Study Guide + Flashcards",
            "NREMT EMT Exam System",
            "A genuine NREMT EMT exam voucher ($104) — code prepared for your order, delivered to your library + Day 0 email",
            "Redemption steps: apply at nremt.org → Authorization to Test → enter the code when you pay",
        ],
        deliveryNote: "How the voucher reaches you: when your order completes, one voucher code is prepared for your order and placed in your account library — permanently, because NREMT treats codes like cash and cannot replace a lost one, so the library copy is your backup — and sent in your Day 0 delivery email with the redemption steps. Preparing the code can take a little time after checkout; your library card shows its state while you wait.",
        refundNote: "Voucher terms — read before you pay: if the packet was never accessed AND your voucher code was never revealed, the standard policy above applies in full. Once the code is revealed, the $104 voucher portion is non-refundable: NREMT sells vouchers as final, non-refundable purchases, so there is no refund for us to pass on — and the code never expires, so it stays yours for any future attempt. The remaining $125 of this bundle still follows the standard policy: a full refund within 7 days if the packet was never accessed.",
    },
    {
        // Material + Shirt Bundle A1, tee form (Ruling Sheet — Material Plus
        // Shirt Bundle, Oct 21, 2026; OPTION A ADOPTED at the seat Oct 22,
        // 2026): EMT Guide + System + the EMT-1 EMT STUDENT tee, delivered as
        // a fixed-amount ($29.99 = the tee's anchor) single-use Shopify code
        // revealed in the buyer's library (migration 0029 component codes).
        // Bundle-class — NO plusPrice. GATED "shirt-bundle": renders nowhere
        // until the EMT-1 gates open (§7 design approval + sample order +
        // Sport Grey physical proof + issued-and-redeemed-in-test). The LS
        // variant is a sitting act; checkout posture is unchanged until then.
        slug: "emt-material-tee-bundle",
        name: "NREMT EMT — Material + Student Tee Bundle (Guide + Exam System + EMT-1 Tee)",
        kind: "bundle",
        cert: "emt",
        price: 139,
        list: 187.99,
        gated: "shirt-bundle",
        blurb: "The EMT Study Guide + Flashcards and the Exam System, plus the EMT-1 EMT STUDENT tee. The shirt arrives as a single-use code in your library: reveal it when you are ready, then order your tee on the Desk store — your color, your size, your phrase — paying only any size step and shipping at that checkout.",
        includes: [
            "NREMT EMT Study Guide + Flashcards",
            "NREMT EMT Exam System",
            "EMT-1 EMT STUDENT tee (Bella+Canvas 3001) — one single-use store code worth the tee's full $29.99 shelf price, revealed in your library",
            "At the store checkout you pay only any size step — 2XL +$3.00 · 3XL +$4.25 · 4XL +$6.50 · 5XL +$8.50 — and shipping, both labeled here before you pay",
        ],
        deliveryNote: "How the shirt reaches you: when your order completes, one single-use store code is assigned to your order and waits in your account library. Reveal it there when you are ready — revealing changes nothing about refunds. The code covers the tee's full $29.99 shelf price on the Desk store; you pick color, size, and phrase there, and pay only any size step and shipping at that checkout. The code is good for 90 days from your purchase.",
        refundNote: "Bundle terms — read before you pay: this bundle is whole-only. If the packet was never accessed AND your shirt code was never redeemed, the standard policy above applies in full — revealing the code does not change that, and an unredeemed code is voided on refund. Redeeming the code (placing the shirt order) is the point of no return for the shirt leg: from then the shirt is kept at its straight $29.99 price, and the material portion refunds at $109.01 within 7 days if the packet was never accessed. A redeemed shirt itself follows the store's policy — defects and wrong items are covered; there are no size or remorse returns — and any size step or shipping you paid at the store checkout is store-side under that same policy.",
    },
    {
        // Material + Shirt Bundle A1, crewneck form (the EMT-1 hero form) —
        // same ruling as the tee form above; the code's fixed amount is the
        // crewneck's $39.99 anchor. Bundle-class — NO plusPrice. GATED.
        slug: "emt-material-crew-bundle",
        name: "NREMT EMT — Material + Student Crewneck Bundle (Guide + Exam System + EMT-1 Crewneck)",
        kind: "bundle",
        cert: "emt",
        price: 149,
        list: 197.99,
        gated: "shirt-bundle",
        blurb: "The EMT Study Guide + Flashcards and the Exam System, plus the EMT-1 EMT STUDENT crewneck — the line's hero form. The shirt arrives as a single-use code in your library: reveal it when you are ready, then order your crewneck on the Desk store — your color, your size, your phrase — paying only any size step and shipping at that checkout.",
        includes: [
            "NREMT EMT Study Guide + Flashcards",
            "NREMT EMT Exam System",
            "EMT-1 EMT STUDENT crewneck (Gildan 18000) — one single-use store code worth the crewneck's full $39.99 shelf price, revealed in your library",
            "At the store checkout you pay only any size step — 2XL +$3.00 · 3XL +$4.25 · 4XL +$6.50 · 5XL +$8.50 — and shipping, both labeled here before you pay",
        ],
        deliveryNote: "How the shirt reaches you: when your order completes, one single-use store code is assigned to your order and waits in your account library. Reveal it there when you are ready — revealing changes nothing about refunds. The code covers the crewneck's full $39.99 shelf price on the Desk store; you pick color, size, and phrase there, and pay only any size step and shipping at that checkout. The code is good for 90 days from your purchase.",
        refundNote: "Bundle terms — read before you pay: this bundle is whole-only. If the packet was never accessed AND your shirt code was never redeemed, the standard policy above applies in full — revealing the code does not change that, and an unredeemed code is voided on refund. Redeeming the code (placing the shirt order) is the point of no return for the shirt leg: from then the shirt is kept at its straight $39.99 price, and the material portion refunds at $109.01 within 7 days if the packet was never accessed. A redeemed shirt itself follows the store's policy — defects and wrong items are covered; there are no size or remorse returns — and any size step or shipping you paid at the store checkout is store-side under that same policy.",
    },
    {
        // Material + Shirt Bundle A2 — the full boat (same ruling): Guide +
        // System + the NREMT voucher + the EMT-1 tee. Two component legs ride
        // two inventories: the voucher leg reuses the 0005 voucher system
        // (its SQL guard is widened to this slug by migration 0029), the
        // shirt leg draws an emt-shirt-tee component code (migration 0029).
        // Bundle-class — NO plusPrice. GATED "shirt-bundle".
        slug: "emt-full-boat-bundle",
        name: "NREMT EMT — Full Boat Bundle (Guide + Exam System + Exam Voucher + Student Tee)",
        kind: "bundle",
        cert: "emt",
        price: 249,
        list: 291.99,
        gated: "shirt-bundle",
        blurb: "Everything on the EMT desk in one order: the Study Guide + Flashcards, the Exam System, a genuine NREMT EMT exam voucher — the $104 exam fee, prepaid — and the EMT-1 EMT STUDENT tee. Both codes live in your library: the voucher code is prepared for your order after you buy, and the shirt code is assigned at purchase, ready to reveal when you are.",
        includes: [
            "NREMT EMT Study Guide + Flashcards",
            "NREMT EMT Exam System",
            "A genuine NREMT EMT exam voucher ($104) — code prepared for your order, delivered to your library + Day 0 email",
            "EMT-1 EMT STUDENT tee (Bella+Canvas 3001) — one single-use store code worth the tee's full $29.99 shelf price, revealed in your library",
            "At the store checkout you pay only any size step — 2XL +$3.00 · 3XL +$4.25 · 4XL +$6.50 · 5XL +$8.50 — and shipping, both labeled here before you pay",
        ],
        deliveryNote: "How the two codes reach you: the shirt code is assigned to your order at purchase and waits in your library — reveal it there when you are ready; revealing changes nothing about refunds. The voucher code is prepared for your order (we hold no standing inventory; each code is bought for the order it serves), lands in your library and your Day 0 email as soon as it is ready, and never expires. Preparing the voucher can take a little time after checkout; your library cards show each code's state while you wait.",
        refundNote: "Bundle terms — read before you pay: this bundle is whole-only, and each leg has its own point of no return, printed here first. Voucher: if the packet was never accessed AND the voucher code was never revealed, the standard policy applies in full; once the voucher code is revealed, the $104 voucher portion is non-refundable (NREMT sells vouchers as final purchases) — and the code never expires, so it stays yours for any future attempt. Shirt: revealing the shirt code changes nothing; redeeming it (placing the shirt order) keeps the shirt leg at its straight $29.99 price. With both legs triggered and the packet never accessed, a refund within 7 days returns $115.01. A redeemed shirt follows the store's policy — defects and wrong items are covered; no size or remorse returns — and any size step or shipping paid at the store checkout is store-side under that policy.",
    },
    {
        slug: "byob-2",
        name: "Build Your Own Bundle — any 2 packets",
        kind: "bundle",
        price: 119,
        blurb: "Your pick of any two packets on the desk at one flat price — up to $198 of list value (two Exam Systems) for $119.",
        includes: ["Any 2 packets — Study Guides and Exam Systems both eligible", "You name the certifications at checkout", "One pricing path per order — does not stack with fixed bundles, owner upgrades, or PLUS packet prices"],
    },
    {
        slug: "byob-3",
        name: "Build Your Own Bundle — any 3 packets",
        kind: "bundle",
        price: 169,
        blurb: "Your pick of any three packets on the desk at one flat price — up to $297 of list value (three Exam Systems) for $169.",
        includes: ["Any 3 packets — Study Guides and Exam Systems both eligible", "You name the certifications at checkout", "One pricing path per order — does not stack with fixed bundles, owner upgrades, or PLUS packet prices"],
    },
    {
        slug: "byob-4",
        name: "Build Your Own Bundle — any 4 packets",
        kind: "bundle",
        price: 219,
        blurb: "Your pick of any four packets on the desk at one flat price — up to $396 of list value (four Exam Systems) for $219. Chasing the inspector ladder specifically? The Career Track bundles the FI-I + FI-II four for $187 — BYOB-4 is the flexibility premium for mixing desks.",
        includes: ["Any 4 packets — Study Guides and Exam Systems both eligible", "You name the certifications at checkout", "One pricing path per order — does not stack with fixed bundles, owner upgrades, or PLUS packet prices"],
    },
    {
        slug: "byob-5",
        name: "Build Your Own Bundle — any 5 packets",
        kind: "bundle",
        price: 269,
        blurb: "Your pick of any five packets on the desk at one flat price — up to $495 of list value (five Exam Systems) for $269.",
        includes: ["Any 5 packets — Study Guides and Exam Systems both eligible", "You name the certifications at checkout", "One pricing path per order — does not stack with fixed bundles, owner upgrades, or PLUS packet prices"],
    },
    {
        slug: "byob-6",
        name: "Build Your Own Bundle — any 6 packets",
        kind: "bundle",
        price: 319,
        blurb: "Your pick of any six packets on the desk at one flat price — up to $594 of list value (six Exam Systems) for $319. Want the whole shelf instead? All-Access covers all 12 packets for $499.",
        includes: ["Any 6 packets — Study Guides and Exam Systems both eligible", "You name the certifications at checkout", "One pricing path per order — does not stack with fixed bundles, owner upgrades, or PLUS packet prices"],
    },
    {
        slug: "plus-3mo",
        name: "Prevention Desk PLUS — 3 months",
        kind: "plus_term",
        price: 39,
        termDays: 90,
        blurb: "The paid practice layer for one exam cycle. One payment of $39, locked for the whole 3-month term — no monthly plan, no auto-renewal, no surprises.",
        includes: [
            "50-question Timed Run — Fire Inspector II, at real Exam 67 pace (Tool Roll scaled-75 readout)",
            "The full FI-II Exam Bank flashcard deck — in the Desk app",
            "The PLUS games — Lookup Racer in the Desk app, plus the Training Lab's word games — two fire-code crosswords and a daily word search — plus the puzzle and QOTD archives, all on the same PLUS account",
            "Tool Roll readiness verdict on every run — per-domain scores and your weakest domain, named",
            "10% off Guides, Exam Systems, and the Career Track while you're a member",
        ],
    },
    {
        slug: "plus-6mo",
        name: "Prevention Desk PLUS — 6 months",
        kind: "plus_term",
        price: 65,
        termDays: 180,
        blurb: "Two exam cycles of PLUS. One payment of $65, locked for the whole 6-month term — no monthly plan, no auto-renewal.",
        includes: [
            "Everything in PLUS",
            "The PLUS games — Lookup Racer, plus the Training Lab's word games — two fire-code crosswords and a daily word search",
            "50-question Timed Run — Fire Inspector II, at real Exam 67 pace",
            "The full FI-II Exam Bank flashcard deck — in the Desk app",
            "Tool Roll readiness verdict on every run — per-domain scores and your weakest domain, named",
            "10% off Guides, Exam Systems, and the Career Track while you're a member",
        ],
    },
    {
        slug: "plus-1yr",
        name: "Prevention Desk PLUS — 1 year",
        kind: "plus_term",
        price: 99,
        termDays: 365,
        blurb: "A full year of PLUS — the lowest monthly cost of the three terms. One payment of $99, locked for the whole term — no monthly plan, no auto-renewal.",
        includes: [
            "Everything in PLUS",
            "The PLUS games — Lookup Racer, plus the Training Lab's word games — two fire-code crosswords and a daily word search",
            "50-question Timed Run — Fire Inspector II, at real Exam 67 pace",
            "The full FI-II Exam Bank flashcard deck — in the Desk app",
            "Tool Roll readiness verdict on every run — per-domain scores and your weakest domain, named",
            "10% off Guides, Exam Systems, and the Career Track while you're a member",
        ],
    },
    {
        slug: "crew-5",
        name: "Exam System Crew Pack — 5 seats",
        kind: "crew",
        price: 345,
        list: 495,
        blurb: "Five Exam System seats for a crew, a class, or a prevention bureau. You send the roster; our team assigns each seat into that person's own account.",
        includes: ["5 Exam System seats (any titles)", "Team-run seat assignment from your roster — one named person per seat"],
    },
    {
        slug: "crew-10",
        name: "Exam System Crew Pack — 10 seats",
        kind: "crew",
        price: 589,
        list: 990,
        blurb: "Ten Exam System seats — the department option. Train the whole bureau on one purchase. You send the roster; our team assigns each seat into that person's own account.",
        includes: ["10 Exam System seats (any titles)", "Team-run seat assignment from your roster — one named person per seat"],
    },
    {
        // Get Hired Run Pack (T-1, adopted Oct 19, 2026): a CONSUMABLE token
        // bundle — 4 Full Process loop tokens + 1 AI Review Token, granted by
        // the webhook into the unlock ledger (lib/gethired.server.ts), never
        // a durable content entitlement. KIND FLAG: ProductKind has no
        // "consumable" kind, so this uses the closest fit, "bundle" — the
        // pack IS a bundle of tokens. Consequences of that fit, all derived
        // from PRODUCTS at runtime: it renders on the /products bundles shelf
        // and in the library catalog as a "Bundle", the products-table seed
        // kind stays valid ('bundle' is in the 0001 CHECK), and the owner
        // comp grant will include its slug like every other catalog slug.
        // A true "consumable" kind would need a types + DB CHECK migration.
        // NO plusPrice by design (T-1): PLUS10 never applies to the Run Pack.
        // PORT NOTE (Get Hired Entrance port, 2026-10-22): ported verbatim
        // from the gethired-build branch's lib/products.ts. No `orderable`
        // field exists on the Product type in either tree, so there is no
        // orderable flag to carry; the pack has no Lemon Squeezy variant
        // mapping in lib/checkout.ts in either tree, so no checkout can
        // order it — the E-7 strictest posture is preserved by that fact,
        // and the webhook's Run Pack grant arm can only fire on a variant
        // that maps to this slug.
        slug: "gethired-run-pack",
        name: "Get Hired — Run Pack",
        kind: "bundle",
        price: 29,
        blurb: "Four Full Process loops of Get Hired, the Desk's practice hiring game — a two-stage practice process (application, then resume) for a fictional department, graded on the published rubric. The loops are banked on your account and never expire; each loop is consumed only when you submit its application. Get Hired is hiring-process practice — it does not teach certification exam content, and paying buys more practice loops, never a better grade: the rubric is payment-blind.",
        includes: [
            "4 Full Process loops of the Get Hired practice game — banked, never expire",
            "Each loop is consumed when you submit its application — a drawn or abandoned run spends nothing",
            "1 AI Deep Resume Review token — a separate token for one deep review; it never buys a loop",
            "A fresh draw every loop — never a re-roll of the same posting, never a re-grade of a submitted run",
            "Loops work for hiring runs and, when promotion loops ship, promotion runs at par — no promotion surcharge",
            "No PLUS discount on the Run Pack — $29 for everyone",
        ],
        refundNote: "Run Pack refund terms: refundable within 7 days only while 0 of its loops are used. A partially used pack is handled at the Desk's discretion under the standard refund policy, printed here before you pay.",
    },
    {
        slug: "sprint",
        name: "Sprint Challenge — Quarterly Cohort Seat",
        kind: "sprint",
        price: 149,
        blurb: "Eight weeks, one cohort, one exam date. Weekly assignments and timed checkpoints, paced with your cohort. Career Track owners add a seat for $49 — self-serve: the Sprint materials plus the diagnostics, no SME review time. First cohort forms at 10 seats — join the waitlist.",
        // S-1 (RULED, Eric, Oct 24, 2026): the $49 add-on seat is fully
        // self-serve. Sprint includes NO 1:1 review at any price in this
        // pass — a personal-review offer, if ever sold, prices separately
        // as its own product.
        includes: ["8-week guided study plan", "Weekly timed checkpoints", "Finisher review — self-serve, inside the cohort materials", "Career Track owners add a seat for $49", "Fully self-serve — Sprint includes no 1:1 review"],
    },
    {
        // The Background Packet Builder (ruled Oct 19, 2026): a career TOOL,
        // not exam prep — a private organizer for the member's real
        // personal-history packet. Tool-class — NO plusPrice: PLUS 10%
        // covers Guides/Systems/Track only (Eric's scope ruling); support
        // tools sit outside it, like crew and sprint.
        slug: "background-packet-builder",
        name: "Background Packet Builder — Your Personal-History Packet, Organized",
        kind: "tool",
        price: 45,
        blurb: "The real personal-history packet is where candidacies quietly end — on inconsistency, not history. This is a private organizer that walks you through the whole packet section by section, checks it for completeness and for dates and facts that don't reconcile, and teaches the method as it goes: disclosure beats discovery. It prepares the packet; it is not a background investigation, not legal advice, and no department outcome is promised or implied.",
        includes: [
            "Section-by-section builder for the whole packet: identity, residences, employment, education, certifications, references, disclosures",
            "Completeness + consistency checks — against your own answers, and (at your request) cross-checked against your own resume and practice application",
            "The disclosure-beats-discovery method, with worked honest-disclosure examples",
            "Document-gathering checklist — documents are never uploaded; the Desk never receives copies",
            "Your assembled packet worksheet, completable and readable in your private record",
        ],
        deliveryNote: "A private organizer inside your own account. Your answers are stored only in your private career record, never shared, never scored, and never shown to any department or to the Get Hired game. We never ask for Social Security numbers, license numbers, or account numbers — those belong on the department's own form.",
    },
    // DIAGNOSTIC ROUTES (Diagnostic Code Enforcement, Oct 26, 2026) —
    // the Fire Inspector I Readiness Check — 66 Sprint enrols ONLY through
    // the pilot path (Sprint Routes ruling + spec §17, Oct 26, 2026: the
    // buyer takes ONE route — 2021 or 2024 — edition-locked end to end).
    // These two entries exist so an enrolment has a catalog slug the
    // entitlement FK can bind to (entitlements.product_slug references
    // products) and the access layer's canAccessDiagnostic predicate has
    // something to resolve. They are NON-RENDERING and NON-ORDERABLE by
    // construction: kind "diagnostic" is on NO products/pricing shelf, no
    // cert (productsForCert never returns them), gated "pilot-path" (the
    // library catalog skips gated entries), NOT giftable (lib/gifts.ts),
    // and no LS variant mapping exists for either slug, so checkout and
    // the webhook can never resolve them. price: 0 is the NO-SITE-PRICE
    // sentinel — the Diagnostic carries NO public price and its surfaces
    // print none (positioning Guard 1); pilot prices live in the pilot
    // packet and Money's reconciliation, never here.
    {
        slug: "diagnostic-2021",
        name: "Fire Inspector I Readiness Check — 66 Sprint — 2021 Route (2021 IFC/IBC)",
        kind: "diagnostic",
        price: 0,
        gated: "pilot-path",
        blurb: "The 2021 route of the Readiness Check: a timed 60-question diagnostic on Day 0, up to fourteen days of Early Training keyed to what it finds, and the same check timed again at the end — when you finish, inside the 14-day window — keyed end to end to the 2021 IFC/IBC. Enrolment is issued through the pilot path; this entry is the grant the access layer binds to, not a storefront item.",
        includes: [
            "Day 0 timed diagnostic (60 questions, 2021 IFC/IBC)",
            "Fourteen days of Early Training keyed to the Day 0 profile",
            "Final timed re-check under the same conditions — when you finish, inside the 14-day window",
        ],
    },
    {
        slug: "diagnostic-2024",
        name: "Fire Inspector I Readiness Check — 66 Sprint — 2024 Route (2024 IFC/IBC)",
        kind: "diagnostic",
        price: 0,
        gated: "pilot-path",
        blurb: "The 2024 route of the Readiness Check: the same shape — a timed 60-question diagnostic on Day 0, up to fourteen days of Early Training keyed to what it finds, and the same check timed again at the end — when you finish, inside the 14-day window — keyed end to end to the 2024 IFC/IBC. Enrolment is issued through the pilot path; this entry is the grant the access layer binds to, not a storefront item. Form assembly serves when the route's cleared pool and 2024 weights clear — and assembly is not clearance: the route opens only when its full clearance checklist (Early Training anchors, tips, the verify → audit → panel pipeline, and the separate selling gate) clears (Run #9).",
        includes: [
            "Day 0 timed diagnostic (60 questions, 2024 IFC/IBC)",
            "Fourteen days of Early Training keyed to the Day 0 profile",
            "Final timed re-check under the same conditions — when you finish, inside the 14-day window",
        ],
    },
    // FIELD MODE (Run #5, Oct 27, 2026) — the second, AHJ-facing
    // product: the Diagnostic's navigation engine aimed at on-the-job
    // code lookups, organised as model code + Class II separable
    // amendment overlays (scope of record: Eric's ruling, Oct 26,
    // 2026, on the state-code research pass; build sequence WA → OH →
    // GA → MN behind the registry gate in lib/fieldmode-registry.ts).
    // This entry exists for the same reason the two above do: so a
    // Field Mode grant has a catalog slug the entitlement FK can bind
    // to (entitlements.product_slug references products) and the
    // access layer's canFieldMode predicate has something to resolve.
    // It is NON-RENDERING and NON-ORDERABLE by the same construction:
    // kind "field-mode" is on NO products/pricing shelf, no cert
    // (productsForCert never returns it), gated "pilot-path" (the
    // library catalog skips gated entries), NOT giftable
    // (lib/gifts.ts), never blanket-armed for reviewer comps
    // (lib/comp.server.ts), refused by kind in checkout (the SF-1
    // fence in lib/checkout.ts, extended to this kind at its birth
    // under the grant-gating audit's Carry C-2), and no LS variant
    // mapping exists for the slug, so checkout and the webhook can
    // never resolve it. price: 0 is the NO-SITE-PRICE sentinel — NO
    // commercial form for Field Mode has been ruled (price, shelf,
    // and whether it sells standalone or attaches to cohorts are the
    // chair's fork, named in the Run #5 build record), so its surfaces
    // print no price, exactly as the Diagnostic's do.
    {
        slug: "field-mode",
        name: "Field Mode — Jurisdiction Overlays",
        kind: "field-mode",
        price: 0,
        gated: "pilot-path",
        blurb: "Field Mode points the Readiness Check's navigation engine at the job: timed code-lookup drills and jurisdiction overlays that train finding the section on site — model code plus the state's own amendment layer, WA first — written in the Desk's own field-reference words and linking out to the publisher's and the state's own readers. Access is issued through the pilot path; this entry is the grant the access layer binds to, not a storefront item.",
        includes: [
            "Jurisdiction overlays as each registers built (WA first, then OH, GA, MN)",
            "Timed lookup drills keyed to (state, edition, section)",
            "Link-outs to the publisher's and the state's own free readers — Field Mode carries no code text",
        ],
    },
];
export const PRODUCT_MAP = Object.fromEntries(PRODUCTS.map((p) => [p.slug, p]));
export function productBySlug(slug) {
    return PRODUCT_MAP[slug];
}
export function productsForCert(cert) {
    // Gated products (e.g. the EMT voucher bundle) render nowhere until
    // their launch gate opens — the catalog still resolves them by slug so
    // the webhook/checkout plumbing can be wired ahead of the gate.
    return PRODUCTS.filter((p) => p.cert === cert && !p.gated);
}
export function money(n) {
    return n % 1 === 0 ? `$${n}` : `$${n.toFixed(2)}`;
}
