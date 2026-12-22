import { CERTS } from "./certs";
import {
  HOTSHOT_TRACKS,
  RUN_NAME,
  RUN_PRICE,
  SIZEUP_TRACKS,
  drawnRunSlug,
  type DrawnRunFamily,
  type DrawnRunTrack,
} from "./drawn-runs";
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
 * THE $109 COMPANION-TRACK SYSTEMS (Eric's ruling, Nov 8, 2026 —
 * the companion sale forms, Form 1): the Exam System prices $109
 * on the two companion tracks (FF-I and EMT — the tracks whose
 * Systems carry the Pre-Academy / Pre-EMT School companions) and
 * $99 on every other track. Money's re-issued table on the $109
 * basis (Nov 8, 2026) is the sums of record; every figure that
 * derives from a System's price (All-Access composition, intro
 * completion credits, crew anchors, the Gauge completion rung)
 * computes from this map, never from a second literal.
 */
const SYSTEM_PRICE: Partial<Record<CertSlug, number>> = { ff1: 109, emt: 109, cfi: 119 };
const systemPriceFor = (cert: CertSlug): number => SYSTEM_PRICE[cert] ?? 99;

/** THE CFI PAIR OF RECORD (D-5, ruled at the seat Nov 8, 2026;
 * restored to this catalog and to /pricing by the flip, Nov 9,
 * 2026 — flip package P-1 + Rider 2): the CFI Study Guide at $79
 * and the CFI Exam System at $119. The pair stands beside
 * SYSTEM_PRICE so the All-Access stored sum and the pricing
 * composition print take the pair from one locus — the print sums
 * the conferred packets from this catalog, so once the pair joins
 * the confer set the print and the stored `list` move together. */
export const CFI_PAIR = { guide: 79, system: 119 } as const;

/** THE CFPS PAIR OF RECORD (Pair 3 — ruled prices, Eric's
 * Catalog Roadmap act, Oct 16, 2026: the Certified Fire
 * Protection Specialist Study Guide at $79 and Exam System at
 * $119, standing beside the CFI pair at the same figures; the
 * pair seated in this catalog Nov 11, 2026 on P&D's build
 * paper + PLI's Verified Fact Annex of the same day). CFPS is
 * a DESK, not a CertSlug — the six-cert registry is bank-shaped
 * (pinned samples, desk roads, bank-keyed machinery) and CFPS
 * has no bank of record (lib/desk-facts.ts), so the pair seats
 * as desk-keyed rows below (CFPS_PRODUCTS) on the
 * Driver/Operator precedent (lib/types.ts: a desk joins no
 * CERT_ORDER), its prices taken from this one locus exactly as
 * the CFI pair's are. The Pricing Review prices the pair
 * explicitly OUTSIDE All-Access: the pass's packet snapshot is
 * pinned by slug (lib/library.ts ALL_ACCESS_PACKET_SLUGS) and
 * gains no CFPS slug from this seating, and NO CFPS bundle
 * price exists or is created here — a bundle price for the
 * pair is Eric's ruling, sought separately, never derived. */
export const CFPS_PAIR = { guide: 79, system: 119 } as const;

/**
 * THE CFI SALE FENCE — LIFTED AT THE FLIP (Nov 9, 2026). The fence
 * stood on Review 002 Decision 1 (Eric's tap, Oct 26, 2026): the
 * CFI packets and the CFI intro-line row were NON-ORDERABLE until
 * the NFPA 1030 (2024) re-base flip of record (the sequencing
 * plan's five conditions: 50 items re-based · Eric's SME pass ·
 * independent verify incl. LANDED-MANIFEST filing · U-1 closed ·
 * the labeling flip itself). The flip landed Nov 9, 2026, and this
 * predicate — the one definition every sale path consults
 * (checkout URL construction lib/checkout.ts, the gift gate
 * lib/gifts.ts, the grant path lib/store.server.ts) — returns
 * false from the flip's own stroke (Sequencing Plan Step 5),
 * restoring the CFI pair at its flip prices (CFI_PAIR, $79/$119)
 * and the intro-line row at its $29. The predicate and its
 * consumers stand so the fence's history keeps one locus; the
 * grant path's held-status semantics for orders completed while
 * the fence stood (lib/store.server.ts CFI_HELD_STATUS) are
 * untouched. Scope while it stood, for the record: the three CFI
 * packet SKUs plus the CFI intro-line row; All-Access was never
 * fenced as a product — its CFI coverage was fenced where
 * coverage is computed, and those carve-outs lifted in the same
 * stroke.
 */
export function isCfiSaleFenced(product: Product): boolean {
  return false;
}

/**
 * B6 CONFORM (PLI Claims Annex grade, Nov 11, 2026): "Timed
 * practice at real exam pace" is strike-named at the FI-I · CFI ·
 * FF-I doors — their served system exams are own-pace on their
 * faces (no timer, no pass mark). Those three desks' System copy
 * (blurb + includes) states the product's actual form in the exam
 * faces' own words; FI-II's Timed Run honors the timed claim and
 * keeps it, and the ungraded desks (FF-II · EMT) keep the standing
 * line untouched. The timed claim may return to a struck door
 * when a timed product seats there.
 */
// TIMING TRUTH CONFORM (Nov 11, 2026): QA's Completeness Census
// graded the FF-II · EMT system steps untimed as shown; the switch
// now covers them, so their generated System blurb + includes state
// the own-pace form. FI-I · CFI · FF-I outputs are byte-unchanged
// and FI-II keeps the timed claim — its Timed Run honors it.
const OWN_PACE_CERTS: CertSlug[] = ["fi1", "cfi", "ff1", "ff2", "emt"];
const paceModesPhrase = (cert: CertSlug): string =>
  OWN_PACE_CERTS.includes(cert) ? "own-pace practice" : "timed modes";
const paceIncludesLine = (cert: CertSlug): string =>
  OWN_PACE_CERTS.includes(cert)
    ? "Own-pace practice — work through at your own pace"
    : "Timed practice at real exam pace";

function certProducts(cert: CertSlug): Product[] {
  const info = CERTS[cert];
  // Point-of-sale naming: a desk whose products carry their own label
  // (the CFI desk's "NFPA Certified Fire Inspector") names its
  // products by that label.
  const pName = info.productName ?? info.name;
  const pShort = info.productShort ?? info.short;
  // N-2 (Exam 66 2024 Delta Audit): the FI-I purchase path names the
  // edition it is built on, between the cert page and the sale — Exam
  // 66 lists in two code years, and this desk teaches the 2021 year.
  const editionNote =
    cert === "fi1"
      ? " Built on the 2021 IFC and the 2021 IBC — the printed references for the 2021 code-year Exam 66 — and prepared with IFSTA Fire Inspection and Code Enforcement, 9th edition, a preparation text only."
      : "";

  // THE YEAR EDITIONS (Inspector Year-Pick rider — Eric's ruling,
  // Nov 7, 2026, ~17:09 PST): each inspector Guide + System sells
  // in two year editions; the edition is a property of the
  // purchase. The standing slugs ARE the 2021 editions (their
  // banks already serve); the -2024 editions carry the same
  // prices (the ruling sets no separate edition prices — prices
  // are Eric's, untouched) and activate by data: their banks
  // stand PLI-verified (fi1-2024 6e8a4f82 · fi2-2024 48a4b5db,
  // accounts closed entire Nov 7, 2026). The FI-I 2024 edition's
  // note names its own references; the 2021 note above stands
  // for the 2021 edition only. The store shelf's PRESENTATION of
  // the editions is CD's form question (on sight) — this build
  // wires the catalog rows the shelf will present; no face is
  // redesigned here.
  const editionNote2024 =
    cert === "fi1"
      ? " Built on the 2024 IFC and the 2024 IBC — the printed references for the 2024 code-year Exam 66 — and prepared with IFSTA Fire Inspection and Code Enforcement, 9th edition, a preparation text only."
      : "";
  const editionProducts: Product[] =
    cert === "fi1" || cert === "fi2"
      ? [
          {
            slug: `${cert}-guide-2024`,
            name: `${pName} — Study Guide + Flashcards (2024 code year)`,
            kind: "packet",
            cert,
            ...bundleFoldGate(cert),
            editionYear: 2024,
            price: 59,
            blurb:
              `The full study guide for ${pShort}, organized by exam domain, with the flashcard deck for daily reps.` +
              editionNote2024,
            includes: [
              "Domain-by-domain study guide (in your library + in-app)",
              "Flashcard deck for spaced reps",
              "Code-citation index for every topic",
            ],
          },
          {
            slug: `${cert}-system-2024`,
            name: `${pName} — Exam System (2024 code year)`,
            kind: "packet",
            cert,
            ...bundleFoldGate(cert),
            editionYear: 2024,
            price: systemPriceFor(cert),
            blurb:
              `The complete practice engine for ${pShort}: the full question bank, ${paceModesPhrase(cert)}, and per-domain scoring that shows you exactly where you're weak.` +
              editionNote2024,
            includes: [
              "Full bank with explanations + citations",
              paceIncludesLine(cert),
              "Per-domain score breakdowns",
              "Tool Roll readiness verdict on every run — per-domain scores and your weakest domain, named",
              "Unlimited retakes — questions reshuffle every run",
            ],
          },
          {
            slug: `${cert}-system-upgrade-2024`,
            name: `${pName} — Exam System (Guide Owner Upgrade) (2024 code year)`,
            kind: "packet",
            cert,
            editionYear: 2024,
            price: 69,
            blurb:
              `Already own the ${pShort} Study Guide (2024 code year)? Add the full Exam System for $69 instead of $${systemPriceFor(cert)}. Owner pricing — no coupon needed.` +
              editionNote2024,
            includes: ["Everything in the Exam System", "Unlocks automatically on your account"],
          },
        ]
      : [];

  return [
    ...certProductsBase(cert),
    ...editionProducts,
  ];
}

/**
 * THE BUNDLE FOLD (Composition F — Eric's keystone ruling, Dec 12,
 * 2026: "Plans are the product — packets fold into the bundles"):
 * on these tracks the Guide/System singles stop selling standalone
 * — the gate closes every sale door (pricing · desks · store ·
 * gifts, all of which filter on `gated`) while the catalog keeps
 * resolving the rows: bundles confer them, owners keep them, and
 * the library admits the gate by name (lib/library.ts). CFI joined
 * the set on Eric's ruling (Dec 13, 2026): its PLANS become its
 * product (Study $59.99 / Certified $104.99 — the rows stand in
 * the plan maps), superseding Composition D's packet-form
 * presentation for the track. Fire Officer I holds no generated
 * rows here; its seats stand on Eric's word, outstanding.
 * The owner-ladder rungs (system-upgrade rows) are never
 * gated: legacy single owners keep their rung claims.
 */
const BUNDLE_FOLD_CERTS: ReadonlySet<CertSlug> = new Set(["ff1", "ff2", "emt", "fi1", "fi2", "cfi"]);
const bundleFoldGate = (cert: CertSlug): { gated?: "bundle-fold" } =>
  BUNDLE_FOLD_CERTS.has(cert) ? { gated: "bundle-fold" as const } : {};

function certProductsBase(cert: CertSlug): Product[] {
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  const pShort = info.productShort ?? info.short;
  const editionNote =
    cert === "fi1"
      ? " Built on the 2021 IFC and the 2021 IBC — the printed references for the 2021 code-year Exam 66 — and prepared with IFSTA Fire Inspection and Code Enforcement, 9th edition, a preparation text only."
      : "";
  const baseProducts: Product[] = [
    {
      slug: `${cert}-guide`,
      name: `${pName} — Study Guide + Flashcards`,
      kind: "packet",
      cert,
      ...bundleFoldGate(cert),
      ...(cert === "fi1" || cert === "fi2" ? { editionYear: 2021 as const } : {}),
      price: cert === "cfi" ? CFI_PAIR.guide : 59,
      blurb:
        `The full study guide for ${pShort}, organized by exam domain, with the flashcard deck for daily reps.` +
        editionNote,
      includes: [
        "Domain-by-domain study guide (in your library + in-app)",
        "Flashcard deck for spaced reps",
        "Code-citation index for every topic",
      ],
      ...(cert === "fi1"
        ? {
            deliveryNote:
              "Climbing the whole inspector ladder one step at a time? The Full Career Track covers both inspector desks today for $187 — one purchase instead of four.",
          }
        : {}),
    },
    {
      slug: `${cert}-system`,
      name: `${pName} — Exam System`,
      kind: "packet",
      cert,
      ...bundleFoldGate(cert),
      ...(cert === "fi1" || cert === "fi2" ? { editionYear: 2021 as const } : {}),
      price: systemPriceFor(cert),
      blurb:
        `The complete practice engine for ${pShort}: the full question bank, ${paceModesPhrase(cert)}, and per-domain scoring that shows you exactly where you're weak.` +
        (cert === "emt"
          ? " The newer item types the real exam now uses — multi-select and ordering — are in the bank, graded all-or-nothing, the way the real exam grades them."
          : "") +
        editionNote,
      includes: [
        "Full bank with explanations + citations",
        paceIncludesLine(cert),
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
      ...(cert === "fi1" || cert === "fi2" ? { editionYear: 2021 as const } : {}),
      price: 69,
      blurb:
        `Already own the ${pShort} Study Guide? Add the full Exam System for $69 instead of $${systemPriceFor(cert)}. Owner pricing — no coupon needed.` +
        editionNote,
      includes: ["Everything in the Exam System", "Unlocks automatically on your account"],
    },
  ];
  return baseProducts;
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
 * `{cert}-gauge-upgrade` rung belongs to Gauge owners and
 * delivers the track's Exam System at the rung that completes
 * to the track's shelf price exactly — $29 + $70 = $99 on the
 * $99 tracks; $29 + $80 = $109 on FF-I and EMT (the $109
 * companion-track basis, Nov 8, 2026). No discount is claimed or given anywhere:
 * what is sold is sequencing (proof before commitment) plus the
 * report as standalone value. The rung's grant fence is the
 * ladder's (lib/entitlements.ts LADDER_RUNGS + lib/store.server.ts).
 */
const GAUGE_TRACKS: CertSlug[] = ["ff1", "ff2", "emt", "fi1", "fi2"];

function gaugeProducts(cert: CertSlug): Product[] {
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  const pShort = info.productShort ?? info.short;
  // THE FOLD (Eric, Nov 26, 2026): the completion rung re-strikes
  // to $75.99 flat on every track — $29 + $75.99 = $104.99, the
  // Certified plan's price. The rung now completes the Gauge into
  // the track's Certified plan (which carries the Exam System's
  // layer), not to the System's shelf. The pre-fold arithmetic
  // (shelf - 29) stands in git history; owners who completed
  // under it keep what they hold.
  const completion = 75.99;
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
        "Owners complete into the Certified plan at the Gauge owner completion price — the two together cost exactly the Certified plan's price",
      ],
    },
    {
      slug: `${cert}-gauge-upgrade`,
      name: `${pName} — Certified Plan (Gauge Owner Completion)`,
      kind: "packet",
      cert,
      price: completion,
      blurb:
        `You ran the ${pShort} Gauge. Complete it into the Certified plan for $${completion} — with the $29 Gauge, that is the $104.99 Certified price exactly. Owner pricing — no coupon needed.`,
      includes: ["Everything in the Certified plan for this track", "Unlocks automatically on your account"],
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
        `The Learn step for ${pShort}: the track's intro classes as one teaching line — the material that teaches the ground the track's Exam System then tests. ` +
        `Free inside All-Access and inside the Training Division membership; bought on its own, its fee credits in full toward this track's Study Guide or Exam System.`,
      includes: [
        "Every intro class on this track, as one line — one fee for the whole line, never per class",
        "The Learn step of the ladder: the teaching material for the ground this track's Exam System tests",
        "Free inside All-Access and inside the Training Division membership — no separate charge there",
        "Bought outside them, the fee credits in full toward this track's Study Guide or Exam System",
      ],
    },
  ];
}

/**
 * THE COMPANIONS (Eric's ruling, Nov 8, 2026 — the companion
 * sale forms, Forms 1-3): Pre-Academy (Recruit Foundation) rides
 * the Firefighter I track and Pre-EMT School rides the EMT
 * track — the funnel-head pair, one shared student dashboard,
 * six modules each, each with its own readiness report. The
 * sale forms of record:
 *  - Form 1: the companions are INCLUDED in their tracks' Exam
 *    Systems, which price $109 on FF-I and EMT for exactly this
 *    reason (the SYSTEM_PRICE map above). The conference wiring
 *    (includes print + entitlement) lands with the pair's own
 *    build — nothing prints for a surface that is not built.
 *  - Form 2: standalone, $29 each, $49 the pair — owned, no
 *    expiry. PLUS does not confer the companions.
 *  - Form 3: $39 for both — a registered free account's FIRST
 *    purchase, once per account, enforced at checkout
 *    (lib/companions.ts carries the eligibility rule; the
 *    pair's checkout path consumes it when it builds). Form 3
 *    carries no composition print (no list on its row).
 * COMMERCE POSTURE (the intro-line form): the compiled catalog
 * carries the rows; NO Lemon Squeezy variant maps to any
 * companion slug, checkoutUrl refuses the kind by construction,
 * and the reviewer-comp arm refuses it — selling waits on the
 * pair's surfaces and the launch gates. The products-table
 * kind widening for "companion" is staged-not-applied as
 * migration 0068, on the 0058/0061 pattern.
 */
const COMPANION_PRODUCTS: Product[] = [
  {
    slug: "pre-academy",
    name: "Pre-Academy (Recruit Foundation)",
    kind: "companion",
    cert: "ff1",
    price: 29,
    blurb:
      "The recruit foundation for the fire path: six modules that get a recruit ready for the academy and the Firefighter I track — how the fire service works, the gear, the ground the academy will test from day one. Yours permanently, no expiry.",
    includes: [
      "Six modules on the shared student dashboard",
      "Its own readiness report",
      "Included in the Firefighter I Exam System",
    ],
  },
  {
    slug: "pre-emt-school",
    name: "Pre-EMT School",
    kind: "companion",
    cert: "emt",
    price: 29,
    blurb:
      "The foundation for the EMT path: six modules that get a student ready for EMT school and the EMT track — the body, the vocabulary, the way EMS work is organized. Familiarization, not protocols. Yours permanently, no expiry.",
    includes: [
      "Six modules on the shared student dashboard",
      "Its own readiness report",
      "Included in the EMT Exam System",
    ],
  },
  {
    slug: "companions-pair",
    name: "Pre-Academy + Pre-EMT School — Both Companions",
    kind: "companion",
    price: 49,
    list: 58,
    blurb:
      "Both companions, one purchase: the recruit foundation for the fire path and the foundation for the EMT path. Owned, no expiry.",
    includes: ["Pre-Academy (Recruit Foundation)", "Pre-EMT School"],
  },
  {
    slug: "companions-first",
    name: "Both Companions — First Purchase",
    kind: "companion",
    price: 39,
    blurb:
      "Both companions at the first-purchase price: a registered free account's first purchase, once per account.",
    includes: ["Pre-Academy (Recruit Foundation)", "Pre-EMT School"],
  },
];

/**
 * THE CFPS PAIR'S ROWS (Pair 3, seated Nov 11, 2026 — P&D's
 * build paper + PLI's Verified Fact Annex; the pair's prices
 * stand at CFPS_PAIR above, the exam facts at lib/certs.ts
 * CFPS_TRACK). Desk-keyed rows on the Driver/Operator
 * precedent: no cert, so no cert face, sample pack, or bank
 * machinery gains a CFPS limb from this seating; the pair
 * stands on the shelf beside the CFI pair via attachTo (the
 * Change 3 attachment renders on the CFI track section of the
 * store shelf only — cert pages keep productsForCert and do
 * not change). The includes lines describe the pair itself;
 * no bank count or sample claim stands on either row (CFPS
 * teaching stock is Training Library programme work on its
 * own sequence — no face here promises stock that does not
 * exist).
 *
 * THE OWNER ROW (the pair's owner path of record — Catalog
 * Roadmap, Eric, Oct 16, 2026; seat conform Nov 11, 2026):
 * FI-II guide owners take the CFPS Guide at $55 (−30%),
 * delivered by in-product code from the FI-II Guide once CFPS
 * ships, fenced by the ladder (lib/entitlements.ts
 * LADDER_RUNGS: cfps-guide-upgrade, prerequisite fi2-guide).
 * THE OWNER CLASS IS FI-II GUIDE OWNERS ONLY (F-13 correction,
 * Oct 17, 2026): an earlier wider wording also named a CFI-II
 * class — that program closed to new applicants June 30, 2026
 * and stands corrected out; no row, rung, or face in this
 * build names it, so no code is promised to a closed
 * program's owners.
 */
const CFPS_PRODUCTS: Product[] = [
  {
    slug: "cfps-guide",
    name: "NFPA Certified Fire Protection Specialist — Study Guide + Flashcards",
    kind: "packet",
    desk: "cfps",
    attachTo: ["cfi"],
    price: CFPS_PAIR.guide,
    blurb:
      "The full study guide for CFPS, organized by exam domain, with the flashcard deck for daily reps.",
    includes: [
      "Domain-by-domain study guide (in your library + in-app)",
      "Flashcard deck for spaced reps",
      "Keyed to the printed Fire Protection Handbook, 21st edition (2023) — the one reference the exam allows",
    ],
  },
  {
    // DOWN FROM THE FACES (Eric's ruling at the seat, Nov 22, 2026):
    // the CFPS bank is zero, so the System is not offered anywhere
    // the site sells until the bank is real — gated "bank-pending"
    // renders nowhere (every face filters gated rows) while the
    // catalog still resolves the slug for the checkout plumbing.
    // The Guide and the owner row stand and keep selling.
    slug: "cfps-system",
    name: "NFPA Certified Fire Protection Specialist — Exam System",
    kind: "packet",
    desk: "cfps",
    attachTo: ["cfi"],
    gated: "bank-pending",
    price: CFPS_PAIR.system,
    blurb:
      "The complete practice engine for CFPS: practice questions with explanations, timed modes at the real exam's own shape, and per-domain scoring that shows you exactly where you're weak.",
    includes: [
      "Practice questions with explanations, keyed to the exam's eight blueprint areas",
      "Timed practice at the real exam's shape — 100 questions, 3 hours, open book",
      "Per-domain score breakdowns",
      "Unlimited retakes — questions reshuffle every run",
    ],
  },
  {
    slug: "cfps-guide-upgrade",
    name: "NFPA Certified Fire Protection Specialist — Study Guide (Inspector II Owner Price)",
    kind: "packet",
    desk: "cfps",
    attachTo: ["cfi"],
    price: 55,
    list: CFPS_PAIR.guide,
    blurb:
      "Own the ICC Fire Inspector II Study Guide? Your Certified Fire Protection Specialist guide is $55 — the ladder rewards the climb, rung by rung.",
    includes: ["The full Certified Fire Protection Specialist Study Guide + Flashcards", "Unlocks automatically on your account"],
  },
];

/**
 * THE LITTLE-BUY DRAWN RUNS (Eric's floor rulings, Nov 26, 2026,
 * 20:15 + 20:18 PST): SIZE-UP ($4.99, 10 questions — the quick
 * knowledge check) and HOTSHOT ($49.99, 75 questions, timed, with
 * a verdict) — one drawn run per purchase over the track's live
 * verified bank, on the Gauge's single-use conferral precedent.
 * Their own kind ("drawn-run"; the products-table widening is
 * migration 0083). The registry + serving sets live in
 * lib/drawn-runs.ts; sessions + grading in
 * lib/drawn-runs.server.ts. Copy here is draft for CD's face-copy
 * judgment in the P-1 pass.
 */
function drawnRunProduct(family: DrawnRunFamily, track: DrawnRunTrack): Product {
  const sizeup = family === "sizeup";
  return {
    slug: drawnRunSlug(family, track),
    name: `${track.name} — ${RUN_NAME[family]}`,
    kind: "drawn-run",
    ...(track.cert ? { cert: track.cert } : {}),
    ...(track.desk ? { desk: track.desk } : {}),
    price: RUN_PRICE[family],
    blurb: sizeup
      ? `Ten questions drawn from the live ${track.short} bank, graded on the spot — the quick knowledge check. See where you stand in minutes, with the why for every answer.`
      : `Seventy-five questions drawn from the live ${track.short} bank, timed, closing on a verdict — where you stand, domain by domain, before the full Exam System.`,
    includes: sizeup
      ? [
          "10 questions drawn from the live bank",
          "Graded on the spot, with the why for every answer",
          "One run per purchase",
        ]
      : [
          "75 questions drawn from the live bank",
          "Timed, at the Desk's diagnostic pace",
          "A verdict report — domain by domain",
          "One run per purchase",
        ],
  };
}

const DRAWN_RUN_PRODUCTS: Product[] = [
  ...SIZEUP_TRACKS.map((t) => drawnRunProduct("sizeup", t)),
  ...HOTSHOT_TRACKS.map((t) => drawnRunProduct("hotshot", t)),
];

/**
 * THE THREE PLANS — the pricing fold (Eric, Nov 26, 2026,
 * ~20:30 PST; the Sales Sheet adopted whole 21:30 the same
 * evening, order of record in the goal files). Membership
 * $159.99/yr (a 12-month term, never auto-renews) · Study
 * $59.99/cert · Certified $104.99/cert · the Study → Certified
 * upgrade +$45 (the two-step $104.99, the outright price — Eric's $45 step ruling, Dec 12, 2026
 * — the step is $45 flat, Eric's ruling, Dec 12, 2026).
 *
 * Every plan row carries gated: "fold": the catalog resolves
 * the slugs now (the entitlement seam, the webhook arms, and
 * the checkout plumbing build against real rows), while every
 * face keeps filtering gated rows out until the fold's face
 * pass seats the plans on the tier faces by direct read.
 * Conferral shapes live in lib/entitlements.ts (Membership
 * through the isPlus successor; per-cert plan reads; the flip
 * as one state) and the grant arms in lib/store.server.ts.
 */
function planProducts(cert: CertSlug): Product[] {
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  const pShort = info.productShort ?? info.short;
  return [
    {
      slug: `study-${cert}`,
      name: `${pName} — Study Plan`,
      kind: "study-plan",
      cert,
      price: 59.99,
      gated: "fold",
      blurb:
        `The ${pShort} study layer: Drills, interactive training, the why behind every answer, and the ${pShort} Study Guide + flashcards. One payment — no term.`,
      includes: [
        "Drills and interactive training",
        "Explanations — the why behind every answer",
        `The ${pShort} Study Guide + flashcards`,
        "An extra Gauge run",
        "3 passports a month for the getting-hired game",
        "A quiz at the end",
      ],
    },
    {
      slug: `certified-${cert}`,
      name: `${pName} — Certified Plan`,
      kind: "certified-plan",
      cert,
      price: 104.99,
      gated: "fold",
      blurb:
        `The Study plan plus the full practice system: the ${pShort} full gated bank, ${paceIncludesLine(cert) === "Timed practice at real exam pace" ? "timed practice at real exam pace" : "own-pace practice with per-domain scoring"}, the Tool Roll verdict, and one full run-through with a breakdown of the answers.`,
      includes: [
        "Everything in the Study plan",
        "The full gated bank for this track",
        paceIncludesLine(cert),
        "The Tool Roll verdict",
        "2 quiz attempts",
        "One full run-through of the exam, with a breakdown (serves Fire Inspector II today; builds across the tracks)",
      ],
    },
    {
      slug: `upgrade-${cert}`,
      name: `${pName} — Certified Plan (Study Owner Upgrade)`,
      kind: "plan-upgrade",
      cert,
      price: 45,
      gated: "fold",
      blurb:
        `Start half, go full: upgrade this track's Study plan to the Certified plan for $45 — $59.99 + $45 = $104.99 in all, the outright Certified price.`,
      includes: ["Flips the Study plan to Certified — one state, never two stacked plans", "Study allotments already used stay used"],
    },
  ];
}

/**
 * THE SEVENTH PLAN LINE — DRIVER/OPERATOR (the seat's ruling,
 * Nov 27, 2026, 21:46 PST): the fold's three plans seat on the
 * Driver/Operator desk in the same form as the six cert lines —
 * Study $59.99 · Certified $104.99 · the Study → Certified
 * upgrade +$45 (the same flat step, by the same
 * design). D/O is a DESK, not a cert (the pair's seating plan
 * of record, Nov 9, 2026): the rows key to the desk identifier,
 * carry no cert, and confer through the desk's own pair —
 * Study covers the Driver/Operator Study Guide, Certified
 * covers the Guide + the Exam System (lib/library.ts COVERS) —
 * keyed to the driver-operator bank. The seam learns the line
 * through the track forms in lib/entitlements.ts
 * (planTierForTrack · planUpgradeTrack · the flip fence · the
 * grant expansion · the ladder rung), and the allotment arm in
 * lib/plan-allotments.server.ts mints its passports at the
 * Study/Certified rate. Migration 0087 seeds the rows.
 */
function doPlanProducts(): Product[] {
  return [
    {
      slug: "study-do",
      name: "Driver/Operator — Study Plan",
      kind: "study-plan",
      desk: "driver-operator",
      price: 59.99,
      gated: "fold",
      blurb:
        "The Driver/Operator study layer: the Study Guide organized by the desk's domains, the flashcard deck for daily reps, and the why behind every answer in the bank. One payment — no term.",
      includes: [
        "The Driver/Operator Study Guide + flashcards",
        "Explanations — the why behind every answer",
        "Drills and interactive training",
        "3 passports a month for the getting-hired game",
        "A quiz at the end",
      ],
    },
    {
      slug: "certified-do",
      name: "Driver/Operator — Certified Plan",
      kind: "certified-plan",
      desk: "driver-operator",
      price: 104.99,
      gated: "fold",
      blurb:
        "The Study plan plus the full practice system: the full Driver/Operator bank — 200 questions — worked as practice with per-domain scoring that shows you exactly where you're weak.",
      includes: [
        "Everything in the Study plan",
        "The full gated bank for this track — 200 questions",
        "Own-pace practice — work through at your own pace",
        "Per-domain score breakdowns",
        "2 quiz attempts",
      ],
    },
    {
      slug: "upgrade-do",
      name: "Driver/Operator — Certified Plan (Study Owner Upgrade)",
      kind: "plan-upgrade",
      desk: "driver-operator",
      price: 45,
      gated: "fold",
      blurb:
        "Start half, go full: upgrade this track's Study plan to the Certified plan for $45 — $59.99 + $45 = $104.99 in all, the outright Certified price.",
      includes: ["Flips the Study plan to Certified — one state, never two stacked plans", "Study allotments already used stay used"],
    },
  ];
}

const PLAN_PRODUCTS: Product[] = [
  {
    slug: "membership",
    name: "Membership — The Prevention Desk",
    kind: "membership",
    price: 159.99,
    termDays: 365,
    gated: "fold",
    blurb:
      "The whole Desk for a year: every track's study guides, the member questions layer, the Trouble Deck, the tutor, one Gauge run, and a passport a month. One payment, a 12-month term, never auto-renews.",
    includes: [
      "Study guides — every track (the full library)",
      "The Desk app",
      "Member questions — the Question of the Day layer + archives",
      "The Trouble Deck",
      "The tutor — Talk to Dispatch",
      "One Gauge run (the timed diagnostic)",
      "1 passport a month (the getting-hired game)",
      "Professional profile — your My Career record and its Career Passport",
      "Resume builder — stands in the Get Hired family",
      "Application help — the Practice Application and the graded application round",
      "Tips & tricks — a memory tip rides the bank; the hiring set stands in the Get Hired family",
      "Advice — the tutor and the game's coach commentary",
    ],
  },
  ...CERT_LIST.flatMap(planProducts),
  ...doPlanProducts(),
];

export const PRODUCTS: Product[] = [
  ...CERT_LIST.flatMap(certProducts),
  ...GAUGE_TRACKS.flatMap(gaugeProducts),
  ...DRAWN_RUN_PRODUCTS,
  ...PLAN_PRODUCTS,
  ...INTRO_LINE_TRACKS_OF_RECORD.flatMap(introLineProducts),
  ...COMPANION_PRODUCTS,
  ...CFPS_PRODUCTS,
  {
    // RATIFIED (Eric, Oct 24, 2026): the $39 FI-1→FI-2 Guide owner
    // step-up stands in the ruled price table.
    slug: "fi2-guide-upgrade-2024",
    name: "ICC Fire Inspector II — Study Guide (Inspector I Owner Price) (2024 code year)",
    kind: "packet",
    cert: "fi2",
    editionYear: 2024,
    price: 39,
    list: 59,
    blurb:
      "Own the Fire Inspector I Study Guide (2024 code year)? Your Inspector II guide is $39 — the ladder rewards the climb, rung by rung.",
    includes: ["The full Inspector II Study Guide + Flashcards (2024 code year)", "Unlocks automatically on your account"],
  },
  {
    // The Inspector bundles' 2021 code-year rows (Inspector
    // Year-Pick, Nov 7, 2026; G2-5 sales wiring, Nov 9, 2026): the
    // bare slugs ARE the 2021 editions, as the bare per-cert slugs
    // are — the -2024 rows below are their 2024 twins at the same
    // ruled prices. These rows stand referenced estate-wide
    // (lib/editions.ts EDITION_BUNDLE_SLUGS names the bare slugs
    // as the 2021 bundle set) and the /membership bundle exhibit
    // reads the bare systems-bundle row; with the rows absent the
    // 2021 bundle editions could not sell and that exhibit
    // rendered empty. Same prices, same components, 2021 keying.
    slug: "guides-bundle",
    name: "Guides Bundle — Inspector I + II Study Guides",
    kind: "bundle",
    editionYear: 2021,
    price: 95,
    list: 118,
    blurb: "Both Inspector study guides, one price.",
    includes: ["Fire Inspector I Study Guide + Flashcards", "Fire Inspector II Study Guide + Flashcards"],
  },
  {
    slug: "systems-bundle",
    name: "Systems Bundle — Inspector I + II Exam Systems",
    kind: "bundle",
    editionYear: 2021,
    price: 119,
    list: 198,
    blurb: "Both Inspector Exam Systems, one price.",
    includes: ["Fire Inspector I Exam System", "Fire Inspector II Exam System"],
  },
  {
    slug: "career-track",
    name: "Full Career Track — Inspector I + II, Guides + Systems",
    kind: "bundle",
    editionYear: 2021,
    price: 187,
    list: 316,
    blurb: "The whole Inspector path — both rungs, guides and systems.",
    includes: [
      "Fire Inspector I Guide + Exam System",
      "Fire Inspector II Guide + Exam System",
    ],
    deliveryNote:
      "Climbing the whole inspector ladder one step at a time? The Full Career Track covers both inspector desks today for $187 — one purchase instead of four.",
  },
  {
    slug: "guides-bundle-2024",
    name: "Guides Bundle — Inspector I + II Study Guides (2024 code year)",
    kind: "bundle",
    editionYear: 2024,
    price: 95,
    list: 118,
    blurb: "Both Inspector study guides, one price — the 2024 code year editions.",
    includes: ["Fire Inspector I Study Guide + Flashcards (2024 code year)", "Fire Inspector II Study Guide + Flashcards (2024 code year)"],
  },
  {
    slug: "systems-bundle-2024",
    name: "Systems Bundle — Inspector I + II Exam Systems (2024 code year)",
    kind: "bundle",
    editionYear: 2024,
    price: 119,
    list: 198,
    blurb: "Both Inspector Exam Systems, one price — the 2024 code year editions.",
    includes: ["Fire Inspector I Exam System (2024 code year)", "Fire Inspector II Exam System (2024 code year)"],
  },
  {
    slug: "career-track-2024",
    name: "Full Career Track — Inspector I + II, Guides + Systems (2024 code year)",
    kind: "bundle",
    editionYear: 2024,
    price: 187,
    list: 316,
    blurb: "The whole Inspector path — both rungs, guides and systems — the 2024 code year editions.",
    includes: [
      "Fire Inspector I Guide + Exam System (2024 code year)",
      "Fire Inspector II Guide + Exam System (2024 code year)",
    ],
  },
  {
    // THE FIELD GUIDES (Eric's pricing ruling, Dec 7, 2026 —
    // "$59 per guide, FI editions together, $95 the full set"):
    // the carried working references, priced apart from the study
    // packets. The FI guide is ONE product with both editions
    // (2021 + 2024) inside it, as its shelving stands. The set is
    // its own product — NOT the study Guides Bundle above, whose
    // slug and entitlements are the study guides'; the ruling
    // adopts that bundle's price FORM ($95), not its identity.
    slug: "fi-field-guide",
    name: "Fire Inspector Field Operations Guide",
    kind: "packet",
    // Composition F (Dec 13, 2026): the field-guide singles fold
    // into the Full Set — the Set is the only field-guide door;
    // the singles' rows stand for the Set's conferral + owners.
    gated: "bundle-fold",
    price: 59,
    blurb: "The carried working reference for inspectors — both editions, 2021 and 2024, in one guide.",
    includes: ["2021 edition (2021 IFC / IBC)", "2024 edition (2024 IFC / IBC)", "12 tabs of tables, checklists, and cited rules"],
  },
  {
    slug: "emt-field-guide",
    name: "EMT Aid Car Field Reference",
    kind: "packet",
    gated: "bundle-fold",
    price: 59,
    blurb: "The pocket field reference for the aid car — assessment, rhythms, medications, and quick calculations.",
    includes: ["10 tabs of tables, checklists, and cited rules", "Built on the National EMS Education Standards and AHA 2025 guidelines"],
  },
  {
    slug: "do-field-guide",
    name: "Fire Apparatus Driver/Operator Field Guide",
    kind: "packet",
    gated: "bundle-fold",
    price: 59,
    blurb: "The apparatus operator's field guide — pumps, hydraulics, water supply, and the fireground.",
    includes: ["12 tabs of tables, checklists, and cited rules", "Built on NFPA 1010 (2024)"],
    deliveryNote:
      "The Driver/Operator guide shelves with one named class standing open on its face — the PADO-custody holds, 22 items that verify only at the IFSTA PADO Handbook full text. They close at that full-text close, and no entry seats on them until it lands.",
  },
  {
    slug: "field-guides-set",
    name: "Field Guide Full Set — Fire Inspector + EMT + Driver/Operator",
    kind: "bundle",
    price: 95,
    list: 177,
    blurb: "All three field guides, one price.",
    includes: [
      "Fire Inspector Field Operations Guide (2021 + 2024 editions)",
      "EMT Aid Car Field Reference",
      "Fire Apparatus Driver/Operator Field Guide",
    ],
    deliveryNote:
      "The set carries all three guides. The Driver/Operator guide shelves with its named PADO-custody holds standing open until their full-text close; the set holds your founding price on all three.",
  },
  {
    // THE PACKAGES (Eric's bundle-first structure ruling, seat,
    // Nov 9, 2026, 17:22 PST; build order 17:24 PST — "Build the
    // packages"): the shelf's packages lead, singles behind them
    // as the upgrade path. FF-I and EMT packages first stood at the
    // Career Track prices of record for their tracks ($197; cascade
    // #2, Oct 16, 2026 — Track $197 on the FF-I/EMT tracks, $187
    // elsewhere). REPRICED by Eric, Nov 21, 2026: both packages are
    // $168 — the packages no longer ride the track price.
    // CORRECTION (Nov 22, 2026, Stores Sweep F-3, seat ruling): no
    // FF-I or EMT Career Track product ever existed in this
    // catalog — the only Career Track product is the Inspector
    // track at $187. The "$197 FF-I/EMT Track" form was a phantom
    // and is struck from every seat that printed it; do not
    // re-derive it from the cascade note above. A package confers its track's Study Guide +
    // Exam System pair; its access wiring rides the bundles'
    // clauses (lib/entitlements.ts canAccessSystem · lib/library.ts
    // COVERS · lib/tutor/usage.ts BUNDLE_CERTS).
    slug: "ff1-package",
    name: "Firefighter I Package — Study Guide + Exam System",
    kind: "bundle",
    cert: "ff1",
    price: 168,
    blurb:
      "The Firefighter I track as one package: the Study Guide + Flashcards, the full Exam System, and the Gauge, one purchase instead of three.",
    includes: [
      "Firefighter I Study Guide + Flashcards",
      "Firefighter I Exam System",
      "The Gauge — the timed readiness run",
    ],
  },
  {
    slug: "emt-package",
    name: "EMT Package — Study Guide + Exam System",
    kind: "bundle",
    cert: "emt",
    price: 168,
    blurb:
      "The NREMT EMT track as one package: the Study Guide + Flashcards, the full Exam System, and the Gauge, one purchase instead of three.",
    includes: [
      "NREMT EMT Study Guide + Flashcards",
      "NREMT EMT Exam System",
      "The Gauge — the timed readiness run",
    ],
  },
  {
    // The ICC package (Eric's structure ruling, Nov 9, 2026):
    // Fire Inspector I + II as ONE box. Its price is Eric's tap,
    // LANDED Nov 9, 2026, 17:26 PST — $249 (seat Entry 7135) —
    // filled as PLI's directed conform on the Packages build (the
    // tap crossed the build in flight; the row first stood GATED
    // at 0, correctly for its hour). With the fill the row stands
    // UNGATED: it renders as a priced card in the Packages section
    // and joins /store/bundles automatically, like every live
    // bundle. A Lemon Squeezy variant for the slug is a Launch
    // Sitting act, as for every new priced slug of the build.
    // Its contents are the inspector pair's guides + systems —
    // the Career Track's conferral, under the package's own name;
    // the Career Track rows stand untouched beside it. Conferral
    // wiring rides the inspector bundles' clauses under this slug
    // as well (lib/entitlements.ts · lib/library.ts ·
    // lib/tutor/usage.ts).
    slug: "icc-package",
    name: "ICC Package — Fire Inspector I + II, Guides + Systems",
    kind: "bundle",
    price: 249,
    // Composition E (Dec 13, 2026 — PLI's note on pin 7b22a8a9):
    // the parts total seats so the bundle's composition statement
    // prints with its saving like every bundle under Eric's
    // standard — FI-I Guide $59 + System $99 + FI-II Guide $59 +
    // System $99 = $316 against the $249 price (save $67).
    list: 316,
    blurb:
      "Both ICC Fire Inspector desks as one package: the Inspector I and Inspector II Study Guides and Exam Systems, one purchase instead of four.",
    includes: [
      "Fire Inspector I Study Guide + Flashcards",
      "Fire Inspector I Exam System",
      "Fire Inspector II Study Guide + Flashcards",
      "Fire Inspector II Exam System",
    ],
  },
  {
    // The FULL HazMat package (Eric's structure ruling, Nov 9,
    // 2026): one family door. Its price is Eric's tap, LANDED
    // Nov 9, 2026, 17:26 PST — $249 (seat Entry 7135) — on the
    // seat's own terms for the fill: Awareness + Operations now,
    // and the door prints Technician as INCLUDED when it seats.
    // The row therefore STANDS GATED still, on the Technician
    // condition alone (PLI's directed conform: the condition
    // stands untouched): the package sells whole or not at all,
    // and it is whole only when the Technician packet seats —
    // until then the $249 lives in this row and on the /pricing
    // door, and the row renders nowhere else: no card, checkout,
    // gift, or library surface can reach it. The family desks
    // keep their no-products posture (the Awareness/Operations
    // header rulings) until their packets seat; the HazMat
    // Academy runs three separate levels (Awareness · Operations
    // · Technician) ahead of them.
    slug: "hazmat-package",
    // Eric's HazMat ruling (Dec 12, 2026) + his off-sale ruling
    // (Dec 13, 2026), conformed in Composition F: the package is
    // Awareness + Operations ONLY — Technician is out — at $168,
    // stated as IN BUILD with no selling form anywhere: the
    // packets behind it do not exist yet, and its sale seat opens
    // when the Awareness + Operations packets land. The Nov 9,
    // 2026 form above ($249 · Technician included when it seats)
    // is superseded whole. The row stays gated "price-slot" (it
    // renders only as the /pricing door) until the packets exist.
    name: "HazMat Package — Awareness + Operations",
    kind: "bundle",
    price: 168,
    gated: "price-slot",
    blurb:
      "The HazMat family as one package — Awareness + Operations, in build. The package stands at $168 and opens for sale when both packets exist; a $49 Firefighter I add-on stands beside it when it opens.",
    includes: [
      "HazMat Awareness packet — in build",
      "HazMat Operations packet — in build",
    ],
  },
  {
    // The Driver/Operator pair (Eric's ruling, Nov 9, 2026 —
    // Guide $59 · System $99; seating plan of record:
    // files/Driver-Operator SKU Seating Plan (App) - 2026-11-09.md,
    // boundaries confirmed at the seat the same day: NO ladder
    // rungs; giftability inherited whole under L-C2 Side B). D/O
    // is a DESK, not a cert — the entries key to the desk
    // identifier the estate already uses. They seat here at the
    // bundle-first pricing touch (Eric's build order, Nov 9,
    // 2026, 17:24 PST names D/O in the shelf's add-on row): the
    // catalog rows stand so the desk's buy paths resolve at the
    // launch gate; the desk page itself stays product-free until
    // its own touch. No rungs are authored — the catalog must not
    // imply rungs exist for this desk.
    slug: "driver-operator-guide",
    name: "Driver/Operator — Study Guide",
    kind: "packet",
    desk: "driver-operator",
    // Composition F (Dec 13, 2026): D/O's packets fold into its
    // plans — the desk sells its Study/Certified plans (which lead
    // it already); the packet rows stand for conferral + owners.
    gated: "bundle-fold",
    price: 59,
    blurb:
      "The Driver/Operator study guide, organized by the desk's domains, with the flashcard deck for daily reps.",
    includes: [
      "Domain-by-domain study guide (in your library + in-app)",
      "Flashcard deck for spaced reps",
    ],
  },
  {
    slug: "driver-operator-system",
    name: "Driver/Operator — Exam System",
    kind: "packet",
    desk: "driver-operator",
    gated: "bundle-fold",
    price: 99,
    blurb:
      "The complete practice engine for Driver/Operator: the full question bank, own-pace practice, and per-domain scoring that shows you exactly where you're weak.",
    includes: [
      "Full bank with explanations + citations",
      "Own-pace practice — work through at your own pace",
      "Per-domain score breakdowns",
      "Unlimited retakes — questions reshuffle every run",
    ],
  },
  {
    slug: "all-access",
    name: "All-Access Pass — all 12 packets",
    kind: "bundle",
    price: 499,
    // Pathway Simplification (Nov 4, 2026 — Money's facts call,
    // adopted whole): a composition print states the CONFERRED sum
    // of the day, never a hybrid. Twelve packets confer since the
    // CFI flip (Nov 9, 2026): the ten at $810 (five Guides at $59,
    // five Systems at the per-track shelf — $109 on FF-I and EMT,
    // $99 elsewhere) plus the CFI pair at its flip prices
    // ($79 + $119). The conferred sum is $1,008.
    // Item 6 + the fee ruling (Nov 4, 2026): the intro line stands
    // inside the pass at a straight price equal to its outside fee
    // — $29 PER TRACK, WHOLE LINE, counted once per conferred
    // TRACK, never per packet: six tracks confer (the CFI track
    // joined at the flip), 6 × $29 = $174, so the pass's straight
    // sum is $1,008 + $174 = $1,182. (Cure, Nov 4, 2026 — Money's
    // verification: the build's first strike counted the fee once
    // per conferred PACKET, overstating the sum; the multiplier is
    // tracks.) The /pricing composition print computes the same
    // figures from the catalog at print time; the build smoke binds
    // the two equal so this stored sum can never silently diverge
    // from the printed one.
    list: 1182,
    // CFI flip record (Nov 9, 2026): while the fence stood (Review
    // 002 Decision 1, Oct 26, 2026), All-Access conferred TEN
    // packets — the CFI pair stood held out of its coverage
    // (lib/library.ts + lib/entitlements.ts + lib/tutor/usage.ts).
    // At the flip the pair joined every holder automatically,
    // because coverage is computed live, never snapshotted at
    // purchase; the product's name ("all 12 packets") is now
    // simply its identity, and the copy below states the pair
    // plainly.
    blurb: "Every packet on the shelf, one pass — the top step on every ladder.",
    includes: ["6 Study Guides + 6 Exam Systems at the full shelf", "Firefighter I & II, NREMT EMT, Fire Inspector I & II — guides and exam systems confer at purchase", "NFPA CFI Guide + Exam System", "The intro line on every conferring track — the Learn step's teaching classes, free inside the pass at no separate charge", "All-Access is every packet on the shelf at one shelf price — one purchase.", "The training modules are not packets, and they are not included in All-Access."],
  },
  {
    // The Jump Bag (ruled Oct 17, 2026): FI-II Guide + System + the
    // concierge layer at /kit/fi2. Bundle-class.
    slug: "fi2-exam-room-kit",
    name: "ICC Fire Inspector II — Exam Room Kit",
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
    name: "Firefighter I — Exam Room Kit",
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
    list: 272,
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
      "The PLUS games — Lookup Racer in the Desk app — plus the puzzle and QOTD archives, all on the same PLUS account",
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
      "The PLUS games — Lookup Racer in the Desk app",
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
      "The PLUS games — Lookup Racer in the Desk app",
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
    blurb: "The Training Division, for one officer's own account — the department training officer's practice home, with PLUS itself inside it. One payment of $199 for a full year — no auto-renewal. It contains no exam packets; packets live on the ladder — and the Exam Systems' rent form rides inside it, as term access for the membership's term.",
    includes: [
      "PLUS itself, for the whole membership term — the PLUS games and the timed runs",
      "The Training Division practice home — Find Training, Table Talk, Crew Training, Officer Development, Field Mode, Plan & Run, and Records",
    ],
  },
  {
    // READING SMOKE — the first priced TRAINING MODULE (Eric's
    // ruling, Oct 31, 2026, 16:06 PDT, adopting Money's priced
    // recommendation whole — files/Pricing Check - Reading Smoke
    // Commercial Number - Money Recommendation - 2026-10-31.md):
    // $179 standalone · included in the Training Division
    // membership · the department facilitated form rides the ruled
    // Facilitated Cohort at $495/cohort (max 10) — that form was a
    // /pricing Departments constant, Desk-issued on the pilot path
    // like the Diagnostic's cohorts; it was NOT a catalog row and
    // carried no checkout. DELETED from the buyer pages whole on
    // Eric's ruling, Dec 12, 2026 — nothing replaces it; do not
    // re-seat the card or the line.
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
    // THE BUREAU PLAN (Eric's semantics ruling, Nov 26, 2026, via
    // the seat: "seats issued by the Desk on purchase"). $119 per
    // seat per year — the figure of record (one-pager · gate page ·
    // /departments card). The purchase path HOLDS FOR DESK
    // ISSUANCE: the checkout reserves the seat and the Desk issues
    // it through the bureau org machinery on the buyer's roster —
    // no automatic grant, no auto org creation (the webhook's
    // bureau arm, lib/store.server.ts recordBureauHold, records
    // the paid order under held_bureau_issuance and grants
    // NOTHING). A seat's year runs from its activation at
    // issuance, never from the purchase — termDays 365 expresses
    // the issued term's length, applied by the Desk at issuance.
    // Its own kind ("bureau") beside "crew": a crew pack's seats
    // are Exam System titles assigned from a roster; a bureau seat
    // is a department seat in the bureau machinery, issued per
    // seat at the per-seat price (quantity at checkout = seats).
    // The products-table kind CHECK widening for "bureau" is
    // migration 0082. Presentation of record: the Bureau Plan card
    // on /departments (its copy already carries the issuance form
    // whole) and the one-pager.
    slug: "bureau-plan",
    name: "Bureau Plan",
    kind: "bureau",
    price: 119,
    termDays: 365,
    blurb: "The department's annual seat plan — $119 per seat per year. Buying reserves the seat; the Desk issues it on your roster, and the seat's year runs from its activation at issuance.",
    includes: [
      "One Bureau Plan seat for a full year from its activation at issuance",
      "Desk issuance on your roster — one named person per seat, in that person's own account",
      "The seat activates when the Desk issues it; an unissued seat is a reserved seat, never an active one",
    ],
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
      "1 Automated Deep Resume Review token — a separate token for one deep review; it never buys a loop",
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
  const items = PRODUCTS.filter((p) => p.cert === cert && !p.gated);
  // Bundle-first (Eric's structure ruling, Nov 9, 2026): a cert's
  // PACKAGE leads its desk's wall — the package door first, the
  // singles behind it as the upgrade path, their order untouched.
  const pkg = items.findIndex((p) => p.slug.endsWith("-package"));
  if (pkg > 0) {
    const [head] = items.splice(pkg, 1);
    items.unshift(head);
  }
  return items;
}

export function money(n: number): string {
  return n % 1 === 0 ? `$${n}` : `$${n.toFixed(2)}`;
}
