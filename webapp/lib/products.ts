import { CERTS, CFI_PRE_REBASE_LABEL } from "./certs";
import type { CertSlug, Product } from "./types";

/**
 * The catalog. Prices are hard business facts (Eric, Oct 15, 2026) — change
 * them here and nowhere else. Rules baked into the data:
 *  - PLUS is the practice layer only: every packet sells at the one
 *    shelf price to everyone. The PLUS member packet price (PLUS10)
 *    RETIRED Oct 28, 2026 (Pricing Simplification Move 1) — the
 *    catalog carries no member packet price; the Training Division
 *    15% member seat price is the estate's only member price.
 *  - Build Your Own Bundle (BYOB) RETIRED Oct 28, 2026 (Pricing
 *    Simplification Move 3): the byob-2 … byob-6 entries are gone from
 *    the catalog and no surface sells a build-your-own path; the bundle
 *    story is the fixed bundles (Guides Bundle · Systems Bundle ·
 *    Career Track · All-Access). The pick-law module (lib/byob.ts)
 *    stands as provisioning machinery of record, inert without a
 *    catalog slug to order.
 *  - Owner ladder: a guide owner adds that title's Exam System for $69
 *    (the *-system-upgrade items), and FI-I guide owners get the FI-II
 *    guide for $39 (fi2-guide-upgrade — RATIFIED into the ruled price
 *    table, Eric, Oct 24, 2026).
 */

const CERT_LIST: CertSlug[] = ["ff1", "emt", "ff2", "fi1", "fi2", "cfi"];

/**
 * THE CFI SALE FENCE (Review 002 Decision 1 — NO CFI SALE BEFORE THE
 * FLIP, Eric's tap, Oct 26, 2026). The CFI packets are NON-ORDERABLE
 * until the NFPA 1030 (2024) re-base flip of record (the sequencing
 * plan's five conditions: 50 items re-based · Eric's SME pass ·
 * independent verify incl. LANDED-MANIFEST filing · U-1 closed · the
 * labeling flip itself). This predicate is the one definition every
 * sale path consults: checkout URL construction (lib/checkout.ts),
 * the gift exception (lib/gifts.ts), the grant path's held fence
 * (lib/store.server.ts).
 * Scope, deliberately: the three CFI packet SKUs — and, since the
 * priced limb's verification cure (Money's condition, Nov 4, 2026),
 * the CFI intro-line row: its $29 stands uniform per track by ruling,
 * accepted ONLY as data pre-flip, so the row fences with its track's
 * packets (present in the catalog; its price and offer print only at
 * the flip; pass/membership conference holds it out in
 * lib/library.ts COVERS and lib/intro-line.ts, as below). All-Access
 * is NOT fenced as a product — its CFI coverage is fenced where
 * coverage is computed (lib/entitlements.ts canAccessSystem,
 * lib/library.ts ALL_ACCESS_PACKET_SLUGS, lib/tutor/usage.ts
 * BUNDLE_CERTS), so the pass keeps selling its other ten packets.
 * Admin grants (owner / test / reviewer-comp) are not sales and are
 * untouched. The flip removes this fence in the same stroke as the
 * label (lib/certs.ts CFI_PRE_REBASE_LABEL).
 */
export function isCfiSaleFenced(product: Product): boolean {
  return (
    product.cert === "cfi" &&
    (product.kind === "packet" || product.kind === "intro-line")
  );
}

function certProducts(cert: CertSlug): Product[] {
  const info = CERTS[cert];
  // Point-of-sale naming: a desk whose products carry their own label
  // (the CFI desk sells CFI-I prep) names its products by that label.
  const pName = info.productName ?? info.name;
  const pShort = info.productShort ?? info.short;
  // N-2 (Exam 66 2024 Delta Audit): the FI-I purchase path names the
  // edition it is built on, between the cert page and the sale — Exam
  // 66 lists in two code years, and this desk teaches the 2021 year.
  const editionNote =
    cert === "fi1"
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
      blurb:
        `The full study guide for ${pShort}, organized by exam domain, with the flashcard deck for daily reps.` +
        editionNote +
        cfiNote,
      includes: [
        "Domain-by-domain study guide (in your library + in-app)",
        "Flashcard deck for spaced reps",
        "Code-citation index for every topic",
      ],
      ...(cert === "fi1"
        ? {
            deliveryNote:
              "Climbing the whole inspector ladder one packet at a time? The Full Career Track covers both inspector desks today for $187 — one purchase instead of four.",
          }
        : {}),
    },
    {
      slug: `${cert}-system`,
      name: `${pName} — Exam System`,
      kind: "packet",
      cert,
      price: 99,
      blurb:
        `The complete practice engine for ${pShort}: the full question bank, timed modes, and per-domain scoring that shows you exactly where you're weak.` +
        (cert === "emt"
          ? " The newer item types the real exam now uses — multi-select and ordering — are in the bank, graded all-or-nothing, the way the real exam grades them."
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
      blurb:
        `Already own the ${pShort} Study Guide? Add the full Exam System for $69 instead of $99. Owner pricing — no coupon needed.` +
        editionNote +
        cfiNote,
      includes: ["Everything in the Exam System", "Unlocks automatically on your account"],
    },
  ];
}

/**
 * THE GAUGE (adopted at the seat, Oct 29, 2026, on Money's scoping —
 * Offer 2 of files/New-Product Scoping - Two Fresh Shelf Offers -
 * Money - 2026-10-29.md, price of record in the Oct 29 addendum on
 * the price-of-record reference): a $29 self-serve diagnostic door,
 * one per live exam track (FF-I · FF-II · EMT · FI-I · FI-II — CFI
 * carries none: the line is fenced pre-flip, and Money proposed no
 * CFI interest offer). Each Gauge is a timed 50-question diagnostic
 * drawn from the track's live bank, an automated score report mapped
 * to the exam's domains, and the track's study map. Its own kind
 * ("gauge"): it grants the Gauge run (lib/entitlements.ts
 * canAccessGauge) and no bank access — it is a measurement door,
 * not a packet. The products-table kind widening for "gauge" is
 * staged-not-applied as migration 0058, on the 0055 pattern.
 *
 * Completion rides the owner ladder's own form: the
 * `{cert}-gauge-upgrade` rung ($70, list $99) belongs to Gauge
 * owners and delivers the track's Exam System — $29 + $70 is the
 * $99 shelf price exactly. No discount is claimed or given anywhere:
 * what is sold is sequencing (proof before commitment) plus the
 * report as standalone value. The rung's grant fence is the
 * ladder's (lib/entitlements.ts LADDER_RUNGS + lib/store.server.ts).
 */
const GAUGE_TRACKS: CertSlug[] = ["ff1", "ff2", "emt", "fi1", "fi2"];

function gaugeProducts(cert: CertSlug): Product[] {
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  const pShort = info.productShort ?? info.short;
  return [
    {
      slug: `${cert}-gauge`,
      name: `${pName} — The Gauge`,
      kind: "gauge",
      cert,
      price: 29,
      blurb:
        `Fifty timed questions drawn from the live ${pShort} bank, an automated score report mapped to the exam's domains, and the track's study map. The proof before the commitment: see exactly where you stand, domain by domain, before you buy the full Exam System. Self-serve end to end, no SME time.`,
      includes: [
        "Timed 50-question diagnostic drawn from the live bank",
        "Automated score report mapped to the exam's domains",
        "Your study map — weakest domains first, with the doors to the material that trains them",
        "Owners complete to the full Exam System at the Gauge owner completion price — the two together cost exactly the Exam System's shelf price",
      ],
    },
    {
      slug: `${cert}-gauge-upgrade`,
      name: `${pName} — Exam System (Gauge Owner Completion)`,
      kind: "packet",
      cert,
      price: 70,
      list: 99,
      blurb:
        `You ran the ${pShort} Gauge. Complete it into the full Exam System for $70 — with the $29 Gauge, that is the $99 shelf price exactly. Owner pricing — no coupon needed.`,
      includes: ["Everything in the Exam System", "Unlocks automatically on your account"],
    },
  ];
}

/**
 * THE INTRO LINE (Pathway Simplification Items 2–6, adopted whole
 * Nov 4, 2026; the fee RULED the same day — Eric's tap: $29 per
 * track, whole line, Money's filed figure adopted as presented).
 * One row per packet track, in the seam's track order
 * (lib/intro-line.ts INTRO_LINE_TRACKS — kept as a local literal
 * here because the seam imports this catalog for its completion
 * arithmetic; the smoke binds the two sets equal). The line is
 * the ladder's Learn step as a TEACHING object in its own right —
 * the intro classes (I-1…I-9) per track — distinct from the
 * packet that tests the same ground, and its own kind
 * ("intro-line"): not a packet (the gift gate's packet/bundle
 * kinds leave it OUT, per Item 8 / Q-B NO), not in PLUS (Item 5 —
 * PLUS's includes gain nothing; conference lives in the seam and
 * in the library's COVERS, never here).
 *
 * Conference (Shape B-1): the line is FREE INSIDE All-Access and
 * inside the Training Division membership, and carries the $29
 * fee outside them; the fee CREDITS in full toward the same
 * track's Guide or System (Item 4 — the completion arithmetic
 * computes in lib/intro-line.ts from these rows' own prices).
 * Inside All-Access the line stands at a straight price equal to
 * its fee (Item 6, as flipped), counted per conferred track in
 * the pass's composition print and in its `list` below.
 *
 * COMMERCE POSTURE (the Gauge / module form): the compiled
 * catalog carries the rows; NO Lemon Squeezy variant maps to any
 * intro slug, so no checkout can order the line today — selling
 * waits on the launch gates and the LS storefront stands closed.
 * Its LS objects and its products-table seed (with the kind
 * CHECK widening, on the 0058/0061 pattern) are Launch Sitting
 * acts, like every priced product's.
 */
const INTRO_LINE_TRACKS_OF_RECORD: CertSlug[] = ["ff1", "ff2", "fi1", "fi2", "emt", "cfi"];

function introLineProducts(cert: CertSlug): Product[] {
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  const pShort = info.productShort ?? info.short;
  return [
    {
      // The slug form is the seam's (lib/intro-line.ts
      // introLineSlugFor) — spelled literally here against the
      // import cycle, and bound equal to the seam's form by the
      // build smoke.
      slug: `intro-line-${cert}`,
      name: `${pName} — Intro Line`,
      kind: "intro-line",
      cert,
      price: 29,
      blurb:
        `The Learn step for ${pShort}: the track's intro classes as one teaching line — the material that teaches the ground the track's packet then tests. ` +
        `Free inside All-Access and inside the Training Division membership; bought on its own, its fee credits in full toward this track's Study Guide or Exam System.`,
      includes: [
        "Every intro class on this track, as one line — one fee for the whole line, never per class",
        "The Learn step of the ladder: the teaching material for the ground this track's packet tests",
        "Free inside All-Access and inside the Training Division membership — no separate charge there",
        "Bought outside them, the fee credits in full toward this track's Study Guide or Exam System",
      ],
    },
  ];
}

export const PRODUCTS: Product[] = [
  ...CERT_LIST.flatMap(certProducts),
  ...GAUGE_TRACKS.flatMap(gaugeProducts),
  ...INTRO_LINE_TRACKS_OF_RECORD.flatMap(introLineProducts),
  {
    // RATIFIED (Eric, Oct 24, 2026): the $39 FI-1→FI-2 Guide owner
    // step-up stands in the ruled price table.
    slug: "fi2-guide-upgrade",
    name: "ICC Fire Inspector II — Study Guide (Inspector I Owner Price)",
    kind: "packet",
    cert: "fi2",
    price: 39,
    list: 59,
    blurb:
      "Own the Fire Inspector I Study Guide? Your Inspector II guide is $39 — the ladder rewards the climb, rung by rung.",
    includes: ["The full Inspector II Study Guide + Flashcards", "Unlocks automatically on your account"],
  },
  {
    slug: "guides-bundle",
    name: "Guides Bundle — Inspector I + II Study Guides",
    kind: "bundle",
    price: 95,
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
    blurb: "Both ICC inspector Exam Systems: timed, scored practice across the two exams.",
    includes: ["Fire Inspector I Exam System", "Fire Inspector II Exam System"],
  },
  {
    slug: "career-track",
    name: "Full Career Track — Inspector I + II, Guides + Systems",
    kind: "bundle",
    price: 187,
    list: 316,
    blurb: "The complete ICC inspector path: both guides, both systems, nothing held back. Our per-dollar way up the ladder.",
    includes: [
      "Fire Inspector I Guide + Exam System",
      "Fire Inspector II Guide + Exam System",
    ],
  },
  {
    slug: "all-access",
    name: "All-Access Pass — all 12 packets",
    kind: "bundle",
    price: 499,
    // Pathway Simplification (Nov 4, 2026 — Money's facts call, adopted
    // whole): a composition print states the CONFERRED sum of the day,
    // never a hybrid. Ten packets confer today — five Guides (5 × $59)
    // and five Systems (5 × $99) across FF-I, FF-II, FI-I, FI-II and
    // EMT: $295 + $495 = $790. At the CFI
    // re-base flip the pair joins at its flip prices ($79 + $119) and
    // the sum re-strikes to $988. The old $948 (the ten PLUS the CFI
    // pair at its fenced $59/$99 — prices it will never be sold at)
    // is RETIRED estate-wide.
    // Item 6 (as flipped) + the fee ruling (Nov 4, 2026): the intro
    // line stands inside the pass at a straight price equal to its
    // outside fee — $29 PER TRACK, WHOLE LINE (Item 3's unit),
    // counted once per conferred TRACK of the day, never per
    // packet: five tracks confer today (FF-I, FF-II, FI-I, FI-II,
    // EMT — the CFI track is held out pre-flip with its packets),
    // 5 × $29 = $145, so the pass's straight sum is
    // $790 + $145 = $935 today, re-striking at the flip to
    // $988 + (6 × $29) = $1,162. (Cure, Nov 4, 2026 — Money's
    // verification: the build's first strike counted the fee once
    // per conferred PACKET, $1,080, overstating the sum by $145;
    // the multiplier is tracks.) The /pricing composition print
    // computes the same figures from the catalog at print time;
    // the build smoke binds the two equal so this stored sum can
    // never silently diverge from the printed one.
    list: 935,
    // CFI conform (Review 002 Decision 1, Oct 26, 2026): until the
    // re-base flip, All-Access confers TEN packets — the CFI pair is
    // held out of its coverage (lib/library.ts ALL_ACCESS_PACKET_SLUGS
    // + lib/entitlements.ts + lib/tutor/usage.ts) and joins every
    // holder automatically at the flip, because coverage is computed
    // live, never snapshotted at purchase. The copy below states
    // exactly that; the product's name keeps "all 12 packets" as its
    // identity (the full shelf it restores to at the flip) — the
    // tension is named in the conform record for the seat.
    blurb:
      "Every desk, both shelves: all six certifications' Study Guides and Exam Systems — 12 packets at the full shelf. " +
      CFI_PRE_REBASE_LABEL +
      " Until the flip lands, All-Access confers the other 10 packets; the CFI pair joins every holder automatically at the flip, at no added charge.",
    includes: ["6 Study Guides + 6 Exam Systems at the full shelf", "Firefighter I & II, NREMT EMT, Fire Inspector I & II — guides and exam systems confer at purchase", "NFPA CFI-I Guide + Exam System — held out until the NFPA 1030 (2024) re-base flip, then added to every holder automatically", "The intro line on every conferring track — the Learn step's teaching classes, free inside the pass at no separate charge", "All-Access is every packet on the shelf at one shelf price — one purchase.", "The training modules are not packets, and they are not included in All-Access."],
  },
  {
    // The Jump Bag (ruled Oct 17, 2026): FI-II Guide + System + the
    // concierge layer at /kit/fi2. Bundle-class.
    slug: "fi2-exam-room-kit",
    name: "ICC Fire Inspector II — The Jump Bag",
    kind: "bundle",
    cert: "fi2",
    price: 179,
    blurb:
      "One desk, deep: the FI-II Study Guide + Exam System, plus the concierge layer — the exact-edition materials list with purchase links, a Tab & Find plan for the books, a step-by-step scheduling walkthrough, and an exam-day checklist built from ICC's published test-site rules. Chasing both inspector desks instead? The Career Track ($187) covers the FI-I + FI-II packets — the Kit is deeper, the Track is wider. Exam booked? Kit. Still climbing? Track.",
    includes: [
      "Fire Inspector II Study Guide + Flashcards",
      "Fire Inspector II Exam System",
      "Exact-edition materials list: 2021 IFC · 2021 IBC · IFSTA Fire Inspection and Code Enforcement, 9th ed. — item numbers, ISBNs, publisher links",
      "Tab & Find plan: the chapter and section tabs that turn those books into exam tools",
      "Scheduling walkthrough: myICC → Exam 67 purchase → Pearson VUE or PRONTO",
      "Exam-day checklist from ICC's published test-site rules",
      "Bundle-class item — one shelf price for everyone",
    ],
  },
  {
    // The FF-I Jump Bag (ruled Oct 17, 2026 — the C10 mirror of the
    // FI-II Kit): FF-I Guide + System + the concierge layer at /kit/ff1.
    // Bundle-class.
    slug: "ff1-exam-room-kit",
    name: "Firefighter I — The Jump Bag",
    kind: "bundle",
    cert: "ff1",
    price: 179,
    blurb:
      "One desk, deep: the FF-I Study Guide + Exam System, plus the concierge layer — the exact-edition materials list (IFSTA Essentials of Fire Fighting, 8th edition), the 'Find your testing authority' walkthrough (there is no national Firefighter I ticket — the Kit shows you who actually tests you), the JPR study map that pairs every NFPA 1010 Chapter 6 area with the Essentials topics and this bank's drills, and a written + skills-day checklist. Reaching for the whole shelf instead? All-Access ($499) covers every desk — the Kit is deeper on this one; the Pass is wider.",
    includes: [
      "Firefighter I Study Guide + Flashcards",
      "Firefighter I Exam System",
      "Exact-edition materials list: IFSTA Essentials of Fire Fighting, 8th ed. (written to NFPA 1010 (2024) Ch. 6) + the standard itself",
      "Find your testing authority: academy / state fire marshal / IFSAC — who tests you, and the five questions to ask them",
      "JPR study map: all 13 NFPA 1010 Chapter 6 areas paired with the Essentials topics and the bank drills that cover them",
      "Written + skills-day checklist for academy test day",
      "Bundle-class item — one shelf price for everyone",
    ],
  },
  {
    // The EMT Voucher Bundle (ruled Oct 17, 2026): Guide + System + a
    // genuine NREMT exam voucher ($104, never expires). Bundle-class.
    // The Assembly A gate OPENED Oct 17, 2026 (Eric adopted the
    // Desk Packet), so the bundle renders with the EMT line; its LS variant
    // is still created inactive at the sitting and activates only when the
    // store goes live — checkout posture is unchanged until then.
    slug: "emt-voucher-bundle",
    name: "NREMT EMT — Voucher Bundle (Guide + Exam System + Exam Voucher)",
    kind: "bundle",
    cert: "emt",
    price: 229,
    list: 262,
    blurb:
      "The EMT Study Guide + Flashcards and the Exam System, plus a genuine NREMT EMT exam voucher — the $104 exam fee, prepaid. Your voucher code is prepared for your order after you buy — it lands in your library and your Day 0 email as soon as it's ready, and NREMT voucher value never expires, so it waits until you are ready to schedule.",
    includes: [
      "NREMT EMT Study Guide + Flashcards",
      "NREMT EMT Exam System",
      "A genuine NREMT EMT exam voucher (the $104 NREMT exam fee, prepaid) — code prepared for your order, delivered to your library + Day 0 email",
      "Redemption steps: apply at nremt.org → Authorization to Test → enter the code when you pay",
    ],
    deliveryNote:
      "How the voucher reaches you: when your order completes, one voucher code is prepared for your order and placed in your account library — permanently, because NREMT treats codes like cash and cannot replace a lost one, so the library copy is your backup — and sent in your Day 0 delivery email with the redemption steps. Preparing the code can take a little time after checkout; your library card shows its state while you wait.",
    refundNote:
      "Voucher terms — read before you pay: if the packet was never accessed AND your voucher code was never revealed, the standard policy above applies in full. Once the code is revealed, the $104 voucher portion is non-refundable: NREMT sells vouchers as final, non-refundable purchases, so there is no refund for us to pass on — and the code never expires, so it stays yours for any future attempt. The remaining $125 of this bundle still follows the standard policy: a full refund within 7 days if the packet was never accessed.",
  },
  {
    // Material + Shirt Bundle A1, tee form (Ruling Sheet — Material Plus
    // Shirt Bundle, Oct 21, 2026; OPTION A ADOPTED at the seat Oct 22,
    // 2026): EMT Guide + System + the EMT-1 EMT STUDENT tee, delivered as
    // a fixed-amount ($29.99 = the tee's anchor) single-use Shopify code
    // revealed in the buyer's library (migration 0029 component codes).
    // Bundle-class. GATED "shirt-bundle": renders nowhere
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
    blurb:
      "The EMT Study Guide + Flashcards and the Exam System, plus the EMT-1 EMT STUDENT tee. The shirt arrives as a single-use code in your library: reveal it when you are ready, then order your tee on the Desk store — your color, your size, your phrase — paying only any size step and shipping at that checkout.",
    includes: [
      "NREMT EMT Study Guide + Flashcards",
      "NREMT EMT Exam System",
      "EMT-1 EMT STUDENT tee (Bella+Canvas 3001) — one single-use store code worth the tee's full $29.99 shelf price, revealed in your library",
      "At the store checkout you pay only any size step — 2XL +$3.00 · 3XL +$4.25 · 4XL +$6.50 · 5XL +$8.50 — and shipping, both labeled here before you pay",
    ],
    deliveryNote:
      "How the shirt reaches you: when your order completes, one single-use store code is assigned to your order and waits in your account library. Reveal it there when you are ready — revealing changes nothing about refunds. The code covers the tee's full $29.99 shelf price on the Desk store; you pick color, size, and phrase there, and pay only any size step and shipping at that checkout. The code is good for 90 days from your purchase.",
    refundNote:
      "Bundle terms — read before you pay: this bundle is whole-only. If the packet was never accessed AND your shirt code was never redeemed, the standard policy above applies in full — revealing the code does not change that, and an unredeemed code is voided on refund. Redeeming the code (placing the shirt order) is the point of no return for the shirt leg: from then the shirt is kept at its straight $29.99 price, and the material portion refunds at $109.01 within 7 days if the packet was never accessed. A redeemed shirt itself follows the store's policy — defects and wrong items are covered; there are no size or remorse returns — and any size step or shipping you paid at the store checkout is store-side under that same policy.",
  },
  {
    // Material + Shirt Bundle A1, crewneck form (the EMT-1 hero form) —
    // same ruling as the tee form above; the code's fixed amount is the
    // crewneck's $39.99 anchor. Bundle-class. GATED.
    slug: "emt-material-crew-bundle",
    name: "NREMT EMT — Material + Student Crewneck Bundle (Guide + Exam System + EMT-1 Crewneck)",
    kind: "bundle",
    cert: "emt",
    price: 149,
    list: 197.99,
    gated: "shirt-bundle",
    blurb:
      "The EMT Study Guide + Flashcards and the Exam System, plus the EMT-1 EMT STUDENT crewneck — the line's hero form. The shirt arrives as a single-use code in your library: reveal it when you are ready, then order your crewneck on the Desk store — your color, your size, your phrase — paying only any size step and shipping at that checkout.",
    includes: [
      "NREMT EMT Study Guide + Flashcards",
      "NREMT EMT Exam System",
      "EMT-1 EMT STUDENT crewneck (Gildan 18000) — one single-use store code worth the crewneck's full $39.99 shelf price, revealed in your library",
      "At the store checkout you pay only any size step — 2XL +$3.00 · 3XL +$4.25 · 4XL +$6.50 · 5XL +$8.50 — and shipping, both labeled here before you pay",
    ],
    deliveryNote:
      "How the shirt reaches you: when your order completes, one single-use store code is assigned to your order and waits in your account library. Reveal it there when you are ready — revealing changes nothing about refunds. The code covers the crewneck's full $39.99 shelf price on the Desk store; you pick color, size, and phrase there, and pay only any size step and shipping at that checkout. The code is good for 90 days from your purchase.",
    refundNote:
      "Bundle terms — read before you pay: this bundle is whole-only. If the packet was never accessed AND your shirt code was never redeemed, the standard policy above applies in full — revealing the code does not change that, and an unredeemed code is voided on refund. Redeeming the code (placing the shirt order) is the point of no return for the shirt leg: from then the shirt is kept at its straight $39.99 price, and the material portion refunds at $109.01 within 7 days if the packet was never accessed. A redeemed shirt itself follows the store's policy — defects and wrong items are covered; there are no size or remorse returns — and any size step or shipping you paid at the store checkout is store-side under that same policy.",
  },
  {
    // Material + Shirt Bundle A2 — the full boat (same ruling): Guide +
    // System + the NREMT voucher + the EMT-1 tee. Two component legs ride
    // two inventories: the voucher leg reuses the 0005 voucher system
    // (its SQL guard is widened to this slug by migration 0029), the
    // shirt leg draws an emt-shirt-tee component code (migration 0029).
    // Bundle-class. GATED "shirt-bundle".
    slug: "emt-full-boat-bundle",
    name: "NREMT EMT — Full Boat Bundle (Guide + Exam System + Exam Voucher + Student Tee)",
    kind: "bundle",
    cert: "emt",
    price: 249,
    list: 291.99,
    gated: "shirt-bundle",
    blurb:
      "Everything on the EMT desk in one order: the Study Guide + Flashcards, the Exam System, a genuine NREMT EMT exam voucher — the $104 exam fee, prepaid — and the EMT-1 EMT STUDENT tee. Both codes live in your library: the voucher code is prepared for your order after you buy, and the shirt code is assigned at purchase, ready to reveal when you are.",
    includes: [
      "NREMT EMT Study Guide + Flashcards",
      "NREMT EMT Exam System",
      "A genuine NREMT EMT exam voucher ($104) — code prepared for your order, delivered to your library + Day 0 email",
      "EMT-1 EMT STUDENT tee (Bella+Canvas 3001) — one single-use store code worth the tee's full $29.99 shelf price, revealed in your library",
      "At the store checkout you pay only any size step — 2XL +$3.00 · 3XL +$4.25 · 4XL +$6.50 · 5XL +$8.50 — and shipping, both labeled here before you pay",
    ],
    deliveryNote:
      "How the two codes reach you: the shirt code is assigned to your order at purchase and waits in your library — reveal it there when you are ready; revealing changes nothing about refunds. The voucher code is prepared for your order (we hold no standing inventory; each code is bought for the order it serves), lands in your library and your Day 0 email as soon as it is ready, and never expires. Preparing the voucher can take a little time after checkout; your library cards show each code's state while you wait.",
    refundNote:
      "Bundle terms — read before you pay: this bundle is whole-only, and each leg has its own point of no return, printed here first. Voucher: if the packet was never accessed AND the voucher code was never revealed, the standard policy applies in full; once the voucher code is revealed, the $104 voucher portion is non-refundable (NREMT sells vouchers as final purchases) — and the code never expires, so it stays yours for any future attempt. Shirt: revealing the shirt code changes nothing; redeeming it (placing the shirt order) keeps the shirt leg at its straight $29.99 price. With both legs triggered and the packet never accessed, a refund within 7 days returns $115.01. A redeemed shirt follows the store's policy — defects and wrong items are covered; no size or remorse returns — and any size step or shipping paid at the store checkout is store-side under that policy.",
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
      // Pathway Simplification (Nov 4, 2026 — CD's everything-cure,
      // adopted whole): no bare "Everything in PLUS" opener prints
      // anywhere; the term cards ENUMERATE, on the 3-month card's
      // standing pattern. The entries below carry the detail.
      "Six months of PLUS: the 50-question Timed Run, the full FI-II flashcard deck, the PLUS games, and the Tool Roll verdict on every run",
      "The PLUS games — Lookup Racer, plus the Training Lab's word games — two fire-code crosswords and a daily word search",
      "50-question Timed Run — Fire Inspector II, at real Exam 67 pace",
      "The full FI-II Exam Bank flashcard deck — in the Desk app",
      "Tool Roll readiness verdict on every run — per-domain scores and your weakest domain, named",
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
      // Pathway Simplification (Nov 4, 2026): the everything-cure, as
      // on the 6-month card above — the term ENUMERATES its contents.
      "A full year of PLUS: the 50-question Timed Run, the full FI-II flashcard deck, the PLUS games, and the Tool Roll verdict on every run",
      "The PLUS games — Lookup Racer, plus the Training Lab's word games — two fire-code crosswords and a daily word search",
      "50-question Timed Run — Fire Inspector II, at real Exam 67 pace",
      "The full FI-II Exam Bank flashcard deck — in the Desk app",
      "Tool Roll readiness verdict on every run — per-domain scores and your weakest domain, named",
    ],
  },
  {
    // Training Division Membership (Commerce Wiring Batch, Oct 28,
    // 2026 — Money's Terms Posture adopted whole by the seat's tap,
    // charter A-13/A-14/A-17/A-18): a SEPARATE priced SKU at $199 for
    // one annual term (one payment, no auto-renew) that CONTAINS PLUS
    // itself — the contains-PLUS composition is expressed in the
    // entitlement layer (lib/entitlements.ts isPlusCarryingSlug), not
    // in this copy alone. It is its own kind ("td_membership", a
    // term-family kind beside plus_term) and its own slug
    // ("training-division-membership"); the legacy reserved seam slug
    // "training-officer-addon" is RETIRED by this batch (see the
    // disposition block in lib/entitlements.ts). The membership
    // supersedes the PLUS add-on concept: a holder with a personal
    // PLUS term runs two independent terms, and PLUS alone never
    // includes the membership. The member seat discount (15% on
    // department seat purchases) is computed price-side in
    // lib/entitlements.ts (tdSeatPriceFor), never as a catalog
    // member-price field. The products-table kind CHECK widening
    // for "td_membership" is migration 0055, APPLIED (live read-back,
    // Nov 1, 2026: the check's 9-value set ends 'td_membership' and
    // this row stands live in the products table). The membership's
    // presentation of record is /pricing under the ruled hold
    // posture, its price published by Eric's ruling; the figure-free
    // door to it from the digital store's landing (/store, Nov 2,
    // 2026) is wayfinding, not storefront placement (seat reading,
    // Nov 2, 2026).
    slug: "training-division-membership",
    name: "Training Division Membership",
    kind: "td_membership",
    price: 199,
    termDays: 365,
    blurb: "The Training Division, for one officer's own account — the department training officer's practice home, with PLUS itself inside it. One payment of $199 for a full year — no auto-renewal. It contains no exam packets; packets live on the ladder.",
    includes: [
      "PLUS itself, for the whole membership term — the PLUS games and the timed runs",
      "The Training Division practice home — Find Training, Table Talk, Crew Training, Officer Development, Field Mode, Plan & Run, and Records",
      "15% off department seat purchases while your membership is active (member-of-record accounts)",
    ],
  },
  {
    // READING SMOKE — the first priced TRAINING MODULE (Eric's
    // ruling, Oct 31, 2026, 16:06 PDT, adopting Money's priced
    // recommendation whole — files/Pricing Check - Reading Smoke
    // Commercial Number - Money Recommendation - 2026-10-31.md):
    // $179 standalone · included in the Training Division
    // membership · the department facilitated form rides the ruled
    // Facilitated Cohort at $495/cohort (max 10) — that form is a
    // /pricing Departments constant, Desk-issued on the pilot path
    // like the Diagnostic's cohorts; it is NOT a catalog row and
    // carries no checkout.
    // FAMILY BOUNDARY (ruled with the price): training modules
    // stand as their own family BESIDE All-Access — this product
    // is NOT inside the twelve packets, and All-Access's
    // composition does not change (no COVERS set names this slug).
    // ACCESS (lib/lab-lookup labAllowed's smoke arm): PLUS members
    // and Firefighter I Exam System owners open the trainer as
    // before; Training Division members open it through the
    // membership's PLUS containment (lib/entitlements
    // isPlusCarryingSlug) — no parallel wiring; a standalone owner
    // opens it outright on this slug's own active row.
    // COMMERCE POSTURE (the Gauge's form): the compiled catalog
    // carries the product; no Lemon Squeezy variant maps to this
    // slug, so no checkout can order it today — its LS object
    // joins the Launch Sitting stack beside the Gauge's, and the
    // products-table kind CHECK widening for "module" is
    // staged-not-applied as migration 0061 (the seed act rides
    // the sitting, as every priced product's does).
    slug: "reading-smoke",
    name: "Reading Smoke — the Interactive Trainer",
    kind: "module",
    price: 179,
    blurb:
      "The smoke-reading trainer: walk all four sides of a generated building, read the smoke — volume, velocity, density, color — file the structured size-up, and take the coverage readout: what you hit, what you missed, and what you reported but read wrong. A training aid, never an evaluation. Yours outright — no term, no renewal.",
    includes: [
      "The full Reading Smoke trainer — generated buildings across the archetypes, the four reads, the structured size-up, and the coverage readout",
      "Fixture checks today; authored scenario batches join the trainer as each passes the founder's accuracy pass",
      "Yours outright — one payment, no term, no auto-renewal",
      "Also included in the Training Division membership, and open to PLUS members and Firefighter I Exam System owners at no extra charge",
    ],
  },
  {
    // READ THE DOOR — the second priced TRAINING MODULE (Eric's
    // ruling, Oct 31, 2026, 18:07 PDT, adopting Money's priced
    // recommendation whole — files/Pricing Check - Forcible Entry
    // Commercial Number - Money Recommendation - 2026-10-31.md;
    // the packet stands conformed at Operations §6): $179
    // standalone · included in the Training Division membership ·
    // the fence priced in. The (c) FF-I bank growth carries no
    // separate number — it deepens the FF-I packet family's banks.
    // FAMILY BOUNDARY (the module family's ruled posture): this
    // product stands BESIDE All-Access, not inside the twelve
    // packets; no COVERS set names this slug, and All-Access's
    // composition does not change.
    // ACCESS (lib/lab-lookup labAllowed's door arm): PLUS members
    // and Firefighter I Exam System owners open the trainer as
    // before; Training Division members open it through the
    // membership's PLUS containment (lib/entitlements
    // isPlusCarryingSlug) — no parallel wiring; a standalone owner
    // opens it outright on this slug's own active row.
    // THE FENCE, PRICED IN (QA's copy-fence limb): the price buys
    // door assessment and tactical decision-making — the read and
    // the call, never the hands. No copy for this product may
    // imply hands-on skill or certification.
    // COMMERCE POSTURE (the Gauge / Reading Smoke form): the
    // compiled catalog carries the product; no Lemon Squeezy
    // variant maps to this slug, so no checkout can order it
    // today — its LS object joins the Launch Sitting stack, and
    // the products-table kind CHECK already learns "module" in
    // staged-not-applied migration 0061 (the seed act rides the
    // sitting, as every priced product's does).
    slug: "read-the-door",
    name: "Read the Door — Forcible-Entry Reading",
    kind: "module",
    price: 179,
    blurb:
      "The forcible-entry reading trainer: read a door whose configuration is never stated — swing, material, locks, and added security — commit the method call and first move, then take the cutaway reveal and the coverage readout. It teaches door assessment and tactical decision-making: the read and the call, never the hands. Yours outright — no term, no renewal.",
    includes: [
      "The full Read the Door trainer — the read (swing · material · locks · added security), the call (method · tool set · first move), the cutaway reveal, and the coverage readout, plus the tool-anatomy leg",
      "Fixture doors today; the authored door set joins through its standing loading act",
      "Door assessment and tactical decision-making only — this training does not teach hands-on forcible-entry skill and does not certify it",
      "Yours outright — one payment, no term, no auto-renewal",
      "Also included in the Training Division membership, and open to PLUS members and Firefighter I Exam System owners at no extra charge",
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
    // NO member price by design (T-1): one shelf price on the Run Pack.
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
    blurb:
      "Four Full Process loops of Get Hired, the Desk's practice hiring game — a two-stage practice process (application, then resume) for a fictional department, graded on the published rubric. The loops are banked on your account and never expire; each loop is consumed only when you submit its application. Get Hired is hiring-process practice — it does not teach certification exam content, and paying buys more practice loops, never a better grade: the rubric is payment-blind.",
    includes: [
      "4 Full Process loops of the Get Hired practice game — banked, never expire",
      "Each loop is consumed when you submit its application — a drawn or abandoned run spends nothing",
      "1 AI Deep Resume Review token — a separate token for one deep review; it never buys a loop",
      "A fresh draw every loop — never a re-roll of the same posting, never a re-grade of a submitted run",
      "Loops work for hiring runs and, when promotion loops ship, promotion runs at par — no promotion surcharge",
      "One price on the Run Pack — $29 for everyone",
    ],
    refundNote:
      "Run Pack refund terms: refundable within 7 days only while 0 of its loops are used. A partially used pack is handled at the Desk's discretion under the standard refund policy, printed here before you pay.",
  },
  {
    slug: "sprint",
    name: "Sprint Challenge — Quarterly Cohort Seat",
    kind: "sprint",
    price: 149,
    blurb:
      "Eight weeks, one cohort, one exam date. Weekly assignments and timed checkpoints, paced with your cohort. Career Track owners add a seat for $49 — self-serve: the Sprint materials plus the diagnostics, no SME review time. First cohort forms at 10 seats — join the waitlist.",
    // S-1 (RULED, Eric, Oct 24, 2026): the $49 add-on seat is fully
    // self-serve. Sprint includes NO 1:1 review at any price in this
    // pass — a personal-review offer, if ever sold, prices separately
    // as its own product.
    includes: ["8-week guided study plan", "Weekly timed checkpoints", "Finisher review — self-serve, inside the cohort materials", "Career Track owners add a seat for $49", "Fully self-serve — Sprint includes no 1:1 review", "The Sprint is a cohort seat, not a packet, and is not in All-Access"],
  },
  {
    // The Background Packet Builder (ruled Oct 19, 2026): a career TOOL,
    // not exam prep — a private organizer for the member's real
    // personal-history packet. Tool-class: one shelf price — support
    // tools were never member-priced, like crew and sprint.
    slug: "background-packet-builder",
    name: "Background Packet Builder — Your Personal-History Packet, Organized",
    kind: "tool",
    price: 45,
    blurb:
      "The real personal-history packet is where candidacies quietly end — on inconsistency, not history. This is a private organizer that walks you through the whole packet section by section, checks it for completeness and for dates and facts that don't reconcile, and teaches the method as it goes: disclosure beats discovery. It prepares the packet; it is not a background investigation, not legal advice, and no department outcome is promised or implied.",
    includes: [
      "Section-by-section builder for the whole packet: identity, residences, employment, education, certifications, references, disclosures",
      "Completeness + consistency checks — against your own answers, and (at your request) cross-checked against your own resume and practice application",
      "The disclosure-beats-discovery method, with worked honest-disclosure examples",
      "Document-gathering checklist — documents are never uploaded; the Desk never receives copies",
      "Your assembled packet worksheet, completable and readable in your private record",
    ],
    deliveryNote:
      "A private organizer inside your own account. Your answers are stored only in your private career record, never shared, never scored, and never shown to any department or to the Get Hired game. We never ask for Social Security numbers, license numbers, or account numbers — those belong on the department's own form.",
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
    blurb:
      "The 2021 route of the Readiness Check: a timed 60-question diagnostic on Day 0, up to fourteen days of Early Training keyed to what it finds, and the same check timed again at the end — when you finish, inside the 14-day window — keyed end to end to the 2021 IFC/IBC. Enrolment is issued through the pilot path; this entry is the grant the access layer binds to, not a storefront item.",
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
    blurb:
      "The 2024 route of the Readiness Check: the same shape — a timed 60-question diagnostic on Day 0, up to fourteen days of Early Training keyed to what it finds, and the same check timed again at the end — when you finish, inside the 14-day window — keyed end to end to the 2024 IFC/IBC. Enrolment is issued through the pilot path; this entry is the grant the access layer binds to, not a storefront item. Form assembly serves when the route's cleared pool and 2024 weights clear — and assembly is not clearance: the route opens only when its full clearance checklist (Early Training anchors, tips, the verify → audit → panel pipeline, and the separate selling gate) clears (Run #9).",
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
    blurb:
      "Field Mode points the Readiness Check's navigation engine at the job: timed code-lookup drills and jurisdiction overlays that train finding the section on site — model code plus the state's own amendment layer, WA first — written in the Desk's own field-reference words and linking out to the publisher's and the state's own readers. Access is issued through the pilot path; this entry is the grant the access layer binds to, not a storefront item.",
    includes: [
      "Jurisdiction overlays as each registers built (WA first, then OH, GA, MN)",
      "Timed lookup drills keyed to (state, edition, section)",
      "Link-outs to the publisher's and the state's own free readers — Field Mode carries no code text",
    ],
  },
  {
    // U10 RESCUE DOOR (Second Attempt) — the Retake Reset (Oct 27,
    // 2026; build record: files/U10 Rescue Door - Build Record -
    // Re-Spec - 2026-10-27.md). A staffed engagement sold ONLY inside
    // the member flow at /second-attempt, against an entered result
    // on file: the readout, the diagnosis, the dated retake plan, and
    // the drill set, assembled from instruments that already exist.
    // price = the STANDALONE price ($59). The $29 owner price is NOT
    // a second SKU and never a shelf price: it is computed by the
    // access layer (lib/second-attempt.ts resetOfferFor) from
    // verified packet ownership, so it can only ever be quoted to an
    // account the mechanism has verified owns the packet — the $30
    // delta is the drill access the owner already paid for, and the
    // copy says exactly that (a decomposition, never a "failure
    // discount"). The retired PLUS10 never scoped to this product
    // (the sheet's §4.1 fence), and it carries no member price. The
    // kind is fenced at birth on every
    // minting path — checkout refuse-by-kind (lib/checkout.ts), gifts
    // (lib/gifts.ts), reviewer comp (lib/comp.server.ts) — the
    // grant-gating Carry C-2 duty: a generic checkout URL could
    // neither require the entered result nor bind the computed price.
    // gated "pilot-path" like the diagnostic + field-mode entries:
    // the library catalog skips it, no cert claims it, and it renders
    // on no public shelf in this build — the door's copy returns
    // through the pipeline for Eric's pass before any sale posture
    // opens.
    slug: "retake-reset",
    name: "Retake Reset",
    kind: "retake-reset",
    price: 59,
    gated: "pilot-path",
    blurb:
      "The road back, staffed: your entered result read back as distance and diagnosis, a dated retake plan, and drills from the packet. The Desk guarantees its response — never the outcome.",
    includes: [
      "The readout: your result rendered as distance from the standard and the retake clock your regulator runs",
      "The diagnosis: where the marks went, from the Desk's own measurement — your report says how far, the diagnostic says where",
      "A dated, day-by-day retake plan built on the retake date you choose",
      "Targeted drills drawn from the packet, worked through your Miss Deck",
    ],
  },
];

export const PRODUCT_MAP: Record<string, Product> = Object.fromEntries(
  PRODUCTS.map((p) => [p.slug, p]),
);

export function productBySlug(slug: string): Product | undefined {
  return PRODUCT_MAP[slug];
}

export function productsForCert(cert: CertSlug): Product[] {
  // Gated products (e.g. the EMT voucher bundle) render nowhere until
  // their launch gate opens — the catalog still resolves them by slug so
  // the webhook/checkout plumbing can be wired ahead of the gate.
  return PRODUCTS.filter((p) => p.cert === cert && !p.gated);
}

export function money(n: number): string {
  return n % 1 === 0 ? `$${n}` : `$${n.toFixed(2)}`;
}
