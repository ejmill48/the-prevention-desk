import { CERTS } from "./certs";
import type { CertSlug, Product } from "./types";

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
 *    guide for $39 (fi2-guide-upgrade).
 */

const CERT_LIST: CertSlug[] = ["ff1", "emt", "ff2", "fi1", "fi2", "cfi"];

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
  return [
    {
      slug: `${cert}-guide`,
      name: `${pName} — Study Guide + Flashcards`,
      kind: "packet",
      cert,
      price: 59,
      plusPrice: 53.1,
      blurb:
        `The full study guide for ${pShort}, organized by exam domain, with the flashcard deck for daily reps.` +
        editionNote,
      includes: [
        "Domain-by-domain study guide (in your library + in-app)",
        "Flashcard deck for spaced reps",
        "Code-citation index for every topic",
        "Free updates for the life of the edition",
      ],
      ...(cert === "fi1"
        ? {
            deliveryNote:
              "Climbing the whole inspector ladder one packet at a time? $236 all-in staged, or $187 today on the Track — committing saves $49.",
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
      blurb:
        `The complete practice engine for ${pShort}: the full ${info.bankSize}-question bank, timed modes, and per-domain scoring that shows you exactly where you're weak.` +
        (cert === "emt"
          ? " Twenty of the 150 questions are the newer item types the real exam now uses — multi-select and ordering — graded all-or-nothing, the way the real exam grades them."
          : "") +
        editionNote,
      includes: [
        "Full bank with explanations + citations",
        "Timed practice at real exam pace",
        "Per-domain score breakdowns",
        "Desk Check readiness verdict on every run — per-domain scores and your weakest domain, named",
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
        editionNote,
      includes: ["Everything in the Exam System", "Unlocks automatically on your account"],
    },
  ];
}

export const PRODUCTS: Product[] = [
  ...CERT_LIST.flatMap(certProducts),
  {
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
    price: 82,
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
    blurb: "Both ICC inspector Exam Systems: 100 questions of timed, scored practice across the two exams.",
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
    blurb: "Every desk, both shelves: all six certifications' Study Guides and Exam Systems — 12 packets.",
    includes: ["6 Study Guides + 6 Exam Systems", "Firefighter I & II, NREMT EMT, Fire Inspector I & II, and NFPA CFI-I — guides and exam systems", "All 12 packets on the shelf at purchase — 6 Study Guides + 6 Exam Systems", "All-Access is already the deepest deal on the Desk — PLUS packet pricing doesn't stack on it"],
  },
  {
    // The Exam Room Kit (ruled Oct 17, 2026): FI-II Guide + System + the
    // concierge layer at /kit/fi2. Bundle-class — NO plusPrice, so PLUS 10%
    // packet pricing structurally cannot stack on it.
    slug: "fi2-exam-room-kit",
    name: "ICC Fire Inspector II — Exam Room Kit",
    kind: "bundle",
    cert: "fi2",
    price: 169,
    blurb:
      "One desk, deep: the FI-II Study Guide + Exam System, plus the concierge layer — the exact-edition materials list with purchase links, a Tab & Find plan for the books, a step-by-step scheduling walkthrough, and an exam-day checklist built from ICC's published test-site rules. Chasing both inspector desks instead? The Career Track ($187) covers the FI-I + FI-II packets — the Kit is deeper, the Track is wider. Exam booked? Kit. Still climbing? Track.",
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
    // The FF-I Exam Room Kit (ruled Oct 17, 2026 — the C10 mirror of the
    // FI-II Kit): FF-I Guide + System + the concierge layer at /kit/ff1.
    // Bundle-class — NO plusPrice, so PLUS 10% packet pricing structurally
    // cannot stack on it.
    slug: "ff1-exam-room-kit",
    name: "Firefighter I — Exam Room Kit",
    kind: "bundle",
    cert: "ff1",
    price: 169,
    blurb:
      "One desk, deep: the FF-I Study Guide + Exam System, plus the concierge layer — the exact-edition materials list (IFSTA Essentials of Fire Fighting, 8th edition), the 'Find your testing authority' walkthrough (there is no national Firefighter I ticket — the Kit shows you who actually tests you), the JPR study map that pairs every NFPA 1010 Chapter 6 area with the Essentials topics and this bank's drills, and a written + skills-day checklist. Reaching for the whole shelf instead? All-Access ($499) covers every desk — the Kit is deeper on this one; the Pass is wider.",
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
    blurb:
      "The EMT Study Guide + Flashcards and the Exam System, plus a genuine NREMT EMT exam voucher — the $104 exam fee, prepaid. Your voucher code is prepared for your order after you buy — it lands in your library and your Day 0 email as soon as it's ready, and NREMT voucher value never expires, so it waits until you are ready to schedule.",
    includes: [
      "NREMT EMT Study Guide + Flashcards",
      "NREMT EMT Exam System",
      "A genuine NREMT EMT exam voucher ($104) — code prepared for your order, delivered to your library + Day 0 email",
      "Redemption steps: apply at nremt.org → Authorization to Test → enter the code when you pay",
    ],
    deliveryNote:
      "How the voucher reaches you: when your order completes, one voucher code is prepared for your order and placed in your account library — permanently, because NREMT treats codes like cash and cannot replace a lost one, so the library copy is your backup — and sent in your Day 0 delivery email with the redemption steps. Preparing the code can take a little time after checkout; your library card shows its state while you wait.",
    refundNote:
      "Voucher terms — read before you pay: if the packet was never accessed AND your voucher code was never revealed, the standard policy above applies in full. Once the code is revealed, the $104 voucher portion is non-refundable: NREMT sells vouchers as final, non-refundable purchases, so there is no refund for us to pass on — and the code never expires, so it stays yours for any future attempt. The remaining $125 of this bundle still follows the standard policy: a full refund within 14 days if the packet was never accessed.",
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
      "50-question Exam Sim — Fire Inspector II, at real Exam 67 pace (Desk Check scaled-75 readout)",
      "The full game suite + puzzle and QOTD archives",
      "Desk Check readiness verdict on every run — per-domain scores and your weakest domain, named",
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
      "50-question Exam Sim — Fire Inspector II, at real Exam 67 pace",
      "Desk Check readiness verdict on every run — per-domain scores and your weakest domain, named",
      "10% off Guides, Exam Systems, and the Career Track while you're a member",
    ],
  },
  {
    slug: "plus-1yr",
    name: "Prevention Desk PLUS — 1 year",
    kind: "plus_term",
    price: 89,
    termDays: 365,
    blurb: "A full year of PLUS — the lowest monthly cost of the three terms. One payment of $89, locked for the whole term — no monthly plan, no auto-renewal.",
    includes: [
      "Everything in PLUS",
      "50-question Exam Sim — Fire Inspector II, at real Exam 67 pace",
      "Desk Check readiness verdict on every run — per-domain scores and your weakest domain, named",
      "10% off Guides, Exam Systems, and the Career Track while you're a member",
    ],
  },
  {
    slug: "crew-5",
    name: "Exam System Crew Pack — 5 seats",
    kind: "crew",
    price: 345,
    list: 495,
    blurb: "Five Exam System seats for a crew, a class, or a prevention bureau. Seats are assigned by the pack owner.",
    includes: ["5 Exam System seats (any titles)", "Owner dashboard for seat assignment"],
  },
  {
    slug: "crew-10",
    name: "Exam System Crew Pack — 10 seats",
    kind: "crew",
    price: 589,
    list: 990,
    blurb: "Ten Exam System seats — the department option. Train the whole bureau on one purchase.",
    includes: ["10 Exam System seats (any titles)", "Owner dashboard for seat assignment"],
  },
  {
    slug: "sprint",
    name: "Sprint Challenge — Quarterly Cohort Seat",
    kind: "sprint",
    price: 149,
    blurb:
      "Eight weeks, one cohort, one exam date. Weekly assignments and timed checkpoints, paced with your cohort. Career Track owners add a seat for $49. First cohort forms at 10 seats — join the waitlist.",
    includes: ["8-week guided study plan", "Weekly timed checkpoints", "Finisher review"],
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
    price: 39,
    blurb:
      "The real personal-history packet is where candidacies quietly end — on inconsistency, not history. This is a private organizer that walks you through the whole packet section by section, checks it for completeness and for dates and facts that don't reconcile, and teaches the method as it goes: disclosure beats discovery. It prepares the packet; it is not a background investigation, not legal advice, and no department outcome is promised or implied.",
    includes: [
      "Section-by-section builder for the whole packet: identity, residences, employment, education, certifications, references, disclosures",
      "Completeness + consistency checks — against your own answers, and (at your request) cross-checked against your own resume and practice application",
      "The disclosure-beats-discovery method, with worked honest-disclosure examples",
      "Document-gathering checklist — documents are never uploaded; the Desk never receives copies",
      "Your assembled packet worksheet, printable, in your private record",
    ],
    deliveryNote:
      "A private organizer inside your own account. Your answers are stored only in your private career record, never shared, never scored, and never shown to any department or to the Get Hired game. We never ask for Social Security numbers, license numbers, or account numbers — those belong on the department's own form.",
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
