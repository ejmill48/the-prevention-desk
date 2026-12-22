import { CERT_ORDER, CERTS } from "./certs";
import { activeEntitlements, canAccessSystem, ladderRung, ownsFf1SystemDirect, ownsProduct } from "./entitlements";
import { PRODUCTS, productBySlug } from "./products";
import { BANK_REVIEWS, type BankReview } from "./reviewed";
import type { CertSlug, Entitlement, Product } from "./types";

/**
 * VDOC-2 — the account library's catalog: every door a member's
 * library holds, as data. One list drives the /library page's search,
 * cert/topic filters, and favorites (favorites key off `key`).
 *
 * The catalog is presentation metadata only — titles, doors, access
 * shapes — assembled from the product catalog (lib/products.ts) and
 * the member shelves. It carries NO question content. Domain names
 * per cert are passed in by the server page (they derive from the
 * banks via lib/questions.ts, which never crosses to the client);
 * they ride along as search terms so a member can find a desk by
 * its blueprint topics.
 *
 * Access shapes:
 *  - "product": owned through an entitlement (directly, or via a
 *    bundle that covers it — the card says which).
 *  - "plus": open while PLUS is active.
 *  - "member": open to any signed-in member (the free/member shelf).
 */

export type LibraryItemType =
  | "Study packet"
  | "Bundle"
  | "PLUS"
  | "Crew pack"
  | "Cohort"
  | "Sample"
  | "Desk"
  | "Tool"
  | "Membership"
  | "Diagnostic"
  | "Training module"
  | "Archive";

export interface LibraryItem {
  /** Stable favorite key (migration 0009 member_favorites.item_key). */
  key: string;
  title: string;
  cert: CertSlug | null;
  type: LibraryItemType;
  access: "product" | "plus" | "member";
  /** Product slug when access is "product". */
  productSlug?: string;
  /** Doors for a member who has access (first = primary). */
  doors: { href: string; label: string }[];
  /** Where a member without access reads about it. */
  catalogHref: string;
  /** Search terms beyond the title (cert names, domains, topics). */
  terms: string[];
  /** VDOC-4: set only for bank-backed practice items whose bank has
   *  a sourced review event in lib/reviewed.ts. */
  bankReview?: BankReview;
}

/**
 * B1 (profile): every owned product gets the door its shape implies.
 * The library must OPEN what it lists. (Moved here from the profile
 * page so /profile and /library render the same doors from one map.)
 */
export function studyLinksFor(slug: string): { href: string; label: string }[] {
  const p = productBySlug(slug);
  const cert = p?.cert;
  const systemLink = (c: CertSlug) => ({
    href: `/practice/${c}/system`,
    label: `Open the ${CERTS[c].short} Exam System →`,
  });
  const deskLink = (c: CertSlug) => ({
    href: `/cert/${c}`,
    label: `Open the ${CERTS[c].short} desk — guide home →`,
  });
  if (cert && slug === `${cert}-guide`) return [deskLink(cert)];
  if (cert && (slug === `${cert}-system` || slug === `${cert}-system-upgrade`)) {
    return [systemLink(cert)];
  }
  // The Gauge (adopted Oct 29, 2026): the door's library home is
  // the run itself; the completion rung delivers the Exam System,
  // so its door is the system's, like the system-upgrade's.
  if (cert && slug === `${cert}-gauge`) {
    return [{ href: `/gauge/${cert}`, label: `Run the ${CERTS[cert].short} Gauge →` }];
  }
  if (cert && slug === `${cert}-gauge-upgrade`) {
    return [systemLink(cert)];
  }
  // THE FOLD (Nov 27, 2026): the per-cert plans' doors — Study
  // doors to its cert's desk (the guide's home); Certified adds
  // the Exam System's door; the upgrade row is transient (the
  // flip's Certified row is the standing conferral) and doors
  // to the desk while it stands.
  if (cert && slug === `study-${cert}`) {
    return [deskLink(cert)];
  }
  if (cert && slug === `certified-${cert}`) {
    return [deskLink(cert), systemLink(cert)];
  }
  if (cert && slug === `upgrade-${cert}`) {
    return [deskLink(cert)];
  }
  // The seventh plan line's doors (Nov 28, 2026): the D/O plans
  // door to the Driver/Operator desk; Certified adds the bank's
  // practice door, the desk's system face.
  if (slug === "study-do" || slug === "upgrade-do") {
    return [{ href: "/cert/driver-operator", label: "Open the Driver/Operator desk — guide home →" }];
  }
  if (slug === "certified-do") {
    return [
      { href: "/cert/driver-operator", label: "Open the Driver/Operator desk — guide home →" },
      { href: "/cert/driver-operator/practice", label: "Open the Driver/Operator practice — the full bank →" },
    ];
  }
  switch (slug) {
    case "membership":
      // The fold's Membership: its library door is its own face.
      return [{ href: "/membership", label: "Open your Membership →" }];
    case "fi2-guide-upgrade":
      return [deskLink("fi2")];
    case "fi2-exam-room-kit":
      return [{ href: "/kit/fi2", label: "Open your Exam Room Kit concierge layer →" }, systemLink("fi2")];
    case "ff1-package":
      return [{ href: "/kit/ff1", label: "Open your Exam Room Kit concierge layer →" }, systemLink("ff1")];
    case "emt-package":
      return [deskLink("emt"), systemLink("emt")];
    case "icc-package":
      return [deskLink("fi1"), systemLink("fi1"), deskLink("fi2"), systemLink("fi2")];
    case "ff1-exam-room-kit":
      return [{ href: "/kit/ff1", label: "Open your Exam Room Kit concierge layer →" }, systemLink("ff1")];
    case "emt-voucher-bundle":
    case "emt-material-tee-bundle":
    case "emt-material-crew-bundle":
    case "emt-full-boat-bundle":
      return [deskLink("emt"), systemLink("emt")];
    // The packages (Eric's structure ruling, Nov 9, 2026): a
    // package owner's study doors are its track's desk + system
    // doors; the ICC package carries both inspector desks.
    case "ff1-package":
      return [deskLink("ff1"), systemLink("ff1")];
    case "emt-package":
      return [deskLink("emt"), systemLink("emt")];
    case "icc-package":
      return [deskLink("fi1"), systemLink("fi1"), deskLink("fi2"), systemLink("fi2")];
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
        { href: "/officers", label: "Officers & Departments →" },
      ];
    case "sprint":
      return [deskLink("fi2")];
    case "background-packet-builder":
      return [{ href: "/profile/background-packet", label: "Open your Background Packet Builder →" }];
    case "reading-smoke":
      // The training module's own door (ruled Oct 31, 2026): the
      // owner's library entry doors to the trainer itself — the
      // Lab face is the module's home, as the Gauge's door is its
      // run.
      return [{ href: "/lab/reading-smoke", label: "Open the Reading Smoke trainer →" }];
    case "read-the-door":
      // The second training module's own door (ruled Oct 31, 2026,
      // 18:07 PDT): the owner's library entry doors to the trainer
      // itself — the Lab face is the module's home, on the Reading
      // Smoke precedent.
      return [{ href: "/lab/read-the-door", label: "Open the Read the Door trainer →" }];
    default:
      if (p?.kind === "td_membership") {
        // The membership's own door (Commerce Wiring Batch, Oct 28,
        // 2026): the membership lives in the Training Division tab —
        // its library links open the tab and the PLUS faces it
        // contains, never a product shelf.
        return [
          { href: "/bureau/training-officer", label: "Open the Training Division →" },
          { href: "/practice/fi2/sim", label: "Open the Timed Run →" },
          { href: "/qotd/archive", label: "Open the QOTD archive →" },
        ];
      }
      if (p?.kind === "plus_term") {
        return [
          { href: "/practice/fi2/sim", label: "Open the Timed Run →" },
          { href: "/qotd/archive", label: "Open the QOTD archive →" },
        ];
      }
      return [{ href: "/store", label: "See it in the catalog →" }];
  }
}

const KIND_TYPE: Record<string, LibraryItemType> = {
  packet: "Study packet",
  bundle: "Bundle",
  plus_term: "PLUS",
  crew: "Crew pack",
  sprint: "Cohort",
  tool: "Tool",
  td_membership: "Membership",
  gauge: "Diagnostic",
  module: "Training module",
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
export const ALL_ACCESS_PACKET_SLUGS: readonly string[] = [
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
  "cfi-guide",
  "cfi-system",
  // THE FLIP, LANDED (Nov 9, 2026): Review 002 Decision 1's held-out
  // pair restored — this restoration WAS the flip's coverage stroke
  // (Review 002 Decision 1 — NO CFI SALE BEFORE THE FLIP, Oct 26,
  // 2026, discharged at the flip). Coverage is computed live from
  // this list, so every All-Access holder gains the CFI pair now,
  // automatically, exactly as the catalog copy on the pass stated.
];

/** Bundle → the per-cert product slugs it covers, for the library's
 *  "yours via …" access label. Mirrors studyLinksFor's mapping. */
const COVERS: Record<string, string[]> = {
  // THE FOLD (Nov 27, 2026): the plans' packet coverage. A Study
  // plan covers its cert's Study Guide + Flashcards (the guide
  // product IS the pair); a Certified plan covers the same guide
  // plus the cert's Exam System (its system item ALSO resolves
  // through canAccessSystem's Certified clause — the cover here
  // names the via and suppresses the redundant offers).
  // Membership covers every track's guide — the all-track Guide
  // library the Sales Sheet names; its PLUS layer rides the
  // isPlus successor, not this map. The upgrade rows carry no
  // cover: the flip's Certified row is the conferral.
  "membership": ["fi1-guide", "fi2-guide", "cfi-guide", "ff1-guide", "ff2-guide", "emt-guide"],
  "study-fi1": ["fi1-guide"],
  "study-fi2": ["fi2-guide"],
  "study-cfi": ["cfi-guide"],
  "study-ff1": ["ff1-guide"],
  "study-ff2": ["ff2-guide"],
  "study-emt": ["emt-guide"],
  "certified-fi1": ["fi1-guide", "fi1-system"],
  "certified-fi2": ["fi2-guide", "fi2-system"],
  "certified-cfi": ["cfi-guide", "cfi-system"],
  "certified-ff1": ["ff1-guide", "ff1-system"],
  "certified-ff2": ["ff2-guide", "ff2-system"],
  "certified-emt": ["emt-guide", "emt-system"],
  // The seventh plan line (Nov 28, 2026): the Driver/Operator
  // desk's plans confer through the desk's own pair, in the
  // cert lines' shape — Study covers the Guide, Certified
  // covers the Guide + the Exam System.
  "study-do": ["driver-operator-guide"],
  "certified-do": ["driver-operator-guide", "driver-operator-system"],
  "guides-bundle": ["fi1-guide", "fi2-guide"],
  "systems-bundle": ["fi1-system", "fi2-system", "ff1-system"],
  "career-track": ["fi1-guide", "fi1-system", "fi2-guide", "fi2-system", "ff1-system"],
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
  // The packages (Nov 9, 2026): a package covers its track's
  // Guide + System pair — the ICC package the inspector pair's
  // four packets, the Career Track's own spread.
  // The packages carry their track's Gauge beside the pair (Eric's
  // pricing ruling, Dec 12, 2026; Composition E wires the grant —
  // the access seam is canAccessGauge's package clause).
  "ff1-package": ["ff1-guide", "ff1-system", "ff1-gauge"],
  "emt-package": ["emt-guide", "emt-system", "emt-gauge"],
  "icc-package": ["fi1-guide", "fi1-system", "fi2-guide", "fi2-system"],
  // The intro line joins All-Access's coverage beside the packet
  // snapshot (Pathway Simplification, Shape B-1, Nov 4, 2026): the
  // pass contains the line on every track, free inside, so a
  // holder's library reads the line as theirs via the pass — the
  // display honoring the seam (lib/intro-line.ts) exactly. The
  // packet snapshot above stays packets-only under its own pinned
  // rule (H4-05); the line's slugs join HERE, never there.
  // "intro-line-cfi" stood HELD OUT of this list until the flip,
  // on the packet pair's own pattern (priced-limb verification
  // cure — Money's condition, Nov 4, 2026): the CFI row stood
  // data-only pre-flip and fenced with its track's packets
  // (lib/products.ts isCfiSaleFenced), so the pass conferred five
  // tracks' lines. The flip (Nov 9, 2026) restored the slug in the
  // stroke below — coverage is computed live from this list, so
  // every All-Access holder holds the CFI line from the flip.
  "all-access": [
    ...ALL_ACCESS_PACKET_SLUGS,
    "intro-line-ff1",
    "intro-line-ff2",
    "intro-line-fi1",
    "intro-line-fi2",
    "intro-line-emt",
    "intro-line-cfi",
  ],
  // The Training Division membership includes the two priced training
  // modules (Reading Smoke + Read the Door commercial postures, ruled
  // Oct 31, 2026: each is "included in the Training Division
  // membership" on its own catalog face). Without this entry a TD
  // member's library card read "Not yet yours" on both modules while
  // the Lab door (labAllowed, via the membership's PLUS containment)
  // opened them — the display claimed less than the seam honors
  // (Stage 2 granted-session finding, Nov 1, 2026).
  // The intro line stands inside the membership on the same
  // precedent (Pathway Simplification Item 5, Nov 4, 2026): the
  // membership contains the line as it contains PLUS, so a TD
  // member's library reads every track's line as theirs via the
  // membership — PLUS itself confers NOTHING here (Item 5's other
  // half): no plus_term COVERS entry names an intro slug, by
  // construction. The CFI track's line stood held out of this list
  // pre-flip on the same stroke as the pass's list above (the row
  // fenced with its track's packets); it joined at the flip
  // (Nov 9, 2026).
  "training-division-membership": [
    "reading-smoke",
    "read-the-door",
    "intro-line-ff1",
    "intro-line-ff2",
    "intro-line-fi1",
    "intro-line-fi2",
    "intro-line-emt",
    "intro-line-cfi",
  ],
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
export function coveringSlug(slug: string, ownedSlugs: ReadonlySet<string>): string | null {
  if (ownedSlugs.has(slug)) return slug;
  for (const owned of ownedSlugs) {
    if (COVERS[owned]?.includes(slug)) return owned;
  }
  return null;
}

function isBankBacked(slug: string, cert: CertSlug | null): boolean {
  if (!cert) return false;
  return slug === `${cert}-system` || slug === `${cert}-system-upgrade`;
}

export function buildLibraryCatalog(
  domainsByCert: Partial<Record<CertSlug, string[]>> = {},
): LibraryItem[] {
  const items: LibraryItem[] = [];
  const certTerms = (c: CertSlug): string[] => [
    CERTS[c].short,
    CERTS[c].name,
    CERTS[c].org,
    ...(domainsByCert[c] ?? []),
  ];

  for (const p of PRODUCTS) {
    // Composition F (Dec 13, 2026): bundle-fold rows keep their
    // library items — the fold closes their SALE doors, never an
    // owner's door: bundle owners reach the Guide/System content
    // through these items (BUNDLE_CONTENTS confers the singles).
    // Every other gate still skips, as before.
    if (p.gated && p.gated !== "bundle-fold") continue;
    const cert = p.cert ?? null;
    const item: LibraryItem = {
      key: `product:${p.slug}`,
      title: p.name,
      cert,
      type: KIND_TYPE[p.kind] ?? "Study packet",
      access: p.kind === "plus_term" ? "plus" : "product",
      productSlug: p.slug,
      doors: studyLinksFor(p.slug),
      catalogHref: "/store",
      terms: [
        p.slug.replaceAll("-", " "),
        p.blurb,
        ...(cert ? certTerms(cert) : ["all certifications", "bundle"]),
        ...(p.includes ?? []),
      ],
    };
    if (cert && isBankBacked(p.slug, cert)) {
      const review = BANK_REVIEWS[cert];
      if (review) item.bankReview = review;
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
      catalogHref: "/store",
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

  // Starter decks, five desks (Eric's ruling + Division's charge +
  // CD's seating line, Nov 21, 2026): the five non-CERT_ORDER desks
  // take the same Library row form. The starter row seats for all
  // five; the full-deck row seats only where a Study Guide product
  // exists to name (Driver/Operator) — the HazMat family desks keep
  // their ruled no-products posture until their packets seat, and
  // Fire Officer I carries no guide product, so no full-deck row is
  // printed for them (named in the build record).
  const FIVE_DECKS: {
    slug: string;
    name: string;
    face: string;
    terms: string[];
    guideSlug?: string;
  }[] = [
    {
      slug: "driver-operator",
      name: "Driver/Operator",
      face: "/driver-operator",
      terms: ["driver operator", "driver/operator", "pump operator", "apparatus"],
      guideSlug: "driver-operator-guide",
    },
    {
      slug: "hazmat-awareness",
      name: "HazMat Awareness",
      face: "/hazmat-awareness",
      terms: ["hazmat awareness", "hazardous materials awareness"],
    },
    {
      slug: "hazmat-operations",
      name: "HazMat Operations",
      face: "/hazmat-operations",
      terms: ["hazmat operations", "hazardous materials operations"],
    },
    {
      slug: "hazmat-technician",
      name: "HazMat Technician",
      face: "/hazmat-technician",
      terms: ["hazmat technician", "hazardous materials technician"],
    },
    {
      slug: "fire-officer-1",
      name: "Fire Officer I",
      face: "/fire-officer-1",
      terms: ["fire officer i", "fire officer 1", "officer"],
    },
  ];
  for (const d of FIVE_DECKS) {
    items.push({
      key: `deck:${d.slug}`,
      title: `${d.name} flashcard deck — starter deck`,
      cert: null,
      type: "Tool",
      access: "member",
      doors: [{ href: "/app/demo.html", label: "Open your flashcard decks — in the Desk app →" }],
      catalogHref: "/store",
      terms: [...d.terms, "flashcards", "deck", "starter deck", "cards"],
    });
    if (d.guideSlug) {
      items.push({
        key: `deck-full:${d.slug}`,
        title: `${d.name} flashcard deck — 15-card deck (in the Study Guide)`,
        cert: null,
        type: "Tool",
        access: "product",
        productSlug: d.guideSlug,
        doors: [{ href: "/app/demo.html", label: "Open your flashcard decks — in the Desk app →" }],
        catalogHref: d.face,
        terms: [...d.terms, "flashcards", "deck", "full deck", "cards", "study guide"],
      });
    }
  }

  items.push(
    {
      key: "tool:calculators",
      title: "Code calculators",
      cert: null,
      type: "Tool",
      access: "member",
      doors: [{ href: "/calculators", label: "Open the calculators →" }],
      catalogHref: "/calculators",
      terms: ["calculator", "occupant load", "egress", "math", "code"],
    },
    {
      key: "tool:lab",
      title: "Interactive Training Lab",
      cert: null,
      type: "Tool",
      access: "member",
      doors: [{ href: "/lab", label: "Open the Lab →" }],
      catalogHref: "/lab",
      terms: ["lab", "training", "labeling", "gate circuit", "hands-on"],
    },
    {
      key: "tool:missdeck",
      title: "The Second Look — due-cards review: your misses, due back at the Desk",
      cert: null,
      type: "Tool",
      access: "member",
      doors: [{ href: "/profile", label: "Open your Second Look on your profile →" }],
      catalogHref: "/profile",
      terms: ["miss deck", "due", "review", "flashcards", "spaced"],
    },
    {
      key: "tool:qotd",
      title: "The Daily Size-Up",
      cert: null,
      type: "Tool",
      access: "member",
      doors: [{ href: "/qotd", label: "Today's question →" }],
      catalogHref: "/qotd",
      terms: ["daily question", "qotd", "streak"],
    },
    {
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
    },
    {
      key: "starter:lookup-drills",
      title: "Timed Code-Lookup Drills — Members Starter 10",
      cert: "fi2",
      type: "Tool",
      access: "member",
      doors: [{ href: "/library/starter-10", label: "Run the Starter 10 drills →" }],
      catalogHref: "/library/starter-10",
      terms: ["lookup", "drills", "timed", "starter 10", "kit", "find it fast", "code lookup"],
    },
    {
      key: "starter:tab-highlight",
      title: "Tab & Highlight Setup Guide — 2021 IFC / IBC",
      cert: "fi2",
      type: "Tool",
      access: "member",
      doors: [{ href: "/library/tab-highlight", label: "Set up your book →" }],
      catalogHref: "/library/tab-highlight",
      terms: ["tab", "highlight", "setup", "book", "ifc", "ibc", "kit"],
    },
    {
      key: "starter:exam-day-checklist",
      title: "Exam-Day Checklist",
      cert: null,
      type: "Tool",
      access: "member",
      doors: [{ href: "/library/exam-day-checklist", label: "Open the checklist →" }],
      catalogHref: "/library/exam-day-checklist",
      terms: ["exam day", "checklist", "test day", "starter"],
    },
    {
      key: "plus:sim",
      title: "Timed Run — Fire Inspector II, full timed run",
      cert: "fi2",
      type: "Archive",
      access: "plus",
      doors: [{ href: "/practice/fi2/sim", label: "Open the Timed Run →" }],
      catalogHref: "/store",
      terms: [...certTerms("fi2"), "exam sim", "timed", "simulation"],
      ...(BANK_REVIEWS.fi2 ? { bankReview: BANK_REVIEWS.fi2 } : {}),
    },
    {
      key: "plus:qotd-archive",
      title: "QOTD archive — every daily question so far",
      cert: null,
      type: "Archive",
      access: "plus",
      doors: [{ href: "/qotd/archive", label: "Open the QOTD archive →" }],
      catalogHref: "/store",
      terms: ["qotd", "archive", "daily question", "back catalog"],
    },
  );

  return items;
}

export const LIBRARY_KEYS: ReadonlySet<string> = new Set(
  buildLibraryCatalog().map((i) => i.key),
);

export interface LibraryFilter {
  query: string;
  cert: CertSlug | "all";
  type: LibraryItemType | "all";
  favoritesOnly: boolean;
}

export function filterLibrary(
  items: LibraryItem[],
  favorites: ReadonlySet<string>,
  filter: LibraryFilter,
): LibraryItem[] {
  const q = filter.query.trim().toLowerCase();
  return items.filter((item) => {
    if (filter.cert !== "all" && item.cert !== filter.cert) return false;
    if (filter.type !== "all" && item.type !== filter.type) return false;
    if (filter.favoritesOnly && !favorites.has(item.key)) return false;
    if (!q) return true;
    const hay = [item.title, item.type, ...item.terms].join(" ").toLowerCase();
    return q.split(/\s+/).every((word) => hay.includes(word));
  });
}

/** The product slugs that ARE a cert's Exam System door: the System
 *  itself, and the guide-owner upgrade whose whole content is that
 *  System (the serving predicate honors both — lib/entitlements.ts). */
function isSystemSlug(slug: string | undefined, cert: CertSlug): boolean {
  return slug === `${cert}-system` || slug === `${cert}-system-upgrade`;
}

/** Name what opened a System item when ownership-by-cover did not:
 *  PLUS (the paid practice layer), else the held product the serving
 *  predicate honors beyond COVERS — the system upgrade, or the
 *  cert's Jump Bag where COVERS names no entry for it. */
function systemAccessVia(list: readonly Entitlement[], cert: CertSlug, plus: boolean): string | null {
  if (plus) return "PLUS";
  for (const slug of [`${cert}-system-upgrade`, `${cert}-exam-room-kit`]) {
    if (ownsProduct([...list], slug)) return productBySlug(slug)?.name ?? slug;
  }
  return null;
}

/** The certs a product's COVERS entry consists of ENTIRELY — non-null
 *  only when the product is nothing but Exam System access (today:
 *  the Systems Bundle). Mixed products — guides + systems (Career
 *  Track, All-Access), the kits, the voucher bundle — return null:
 *  the practice layer holds none of their other layers, so their
 *  cards stay ownership-resolved. */
function systemOnlyCoverCerts(slug: string | undefined): CertSlug[] | null {
  if (!slug) return null;
  const covered = COVERS[slug];
  if (!covered || covered.length === 0) return null;
  const certs: CertSlug[] = [];
  for (const s of covered) {
    const cert = (Object.keys(CERTS) as CertSlug[]).find((c) => s === `${c}-system`);
    if (!cert) return null;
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
export function itemAccess(
  item: LibraryItem,
  ownedSlugs: ReadonlySet<string>,
  plus: boolean,
  entitlements: readonly Entitlement[] = [],
): { has: boolean; via: string | null } {
  if (item.access === "member") return { has: true, via: null };
  if (item.access === "plus") return { has: plus, via: plus ? "PLUS" : null };
  const cover = item.productSlug ? coveringSlug(item.productSlug, ownedSlugs) : null;
  if (cover) {
    return { has: true, via: cover === item.productSlug ? null : (productBySlug(cover)?.name ?? cover) };
  }
  // The priced training modules' remaining inclusion arms (their
  // catalog faces, ruled Oct 31, 2026): open to PLUS members and to
  // Firefighter I Exam System owners at no extra charge — the same
  // arms the Lab door honors in labAllowed, which COVERS cannot
  // express (PLUS is a state, not a slug; the system arm is a
  // predicate). TD members resolve one step earlier, through the
  // COVERS entry above, and read "via Training Division
  // Membership." (Stage 2 granted-session finding, Nov 1, 2026.)
  // The system arm reads the DIRECT basis (ownsFf1SystemDirect),
  // never canAccessSystem("ff1"): the modules stand beside
  // All-Access, never inside it (the Lab Door Fence, Nov 1, 2026),
  // and canAccessSystem's All-Access clause would attribute both
  // modules to a pass-only holder the doors fence — the display
  // claiming what the seam refuses (QA's Step 12 AA-only drive:
  // both cards read "Yours — via Firefighter I Exam System" on an
  // All-Access-only account while the cured doors refuse it).
  if (item.productSlug === "reading-smoke" || item.productSlug === "read-the-door") {
    if (plus) return { has: true, via: "PLUS" };
    if (ownsFf1SystemDirect([...entitlements])) {
      return { has: true, via: systemAccessVia(entitlements, "ff1", plus) ?? "Firefighter I Exam System" };
    }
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

/** The bundles the BUY GATE reads as covering the FF-I Exam System
 *  (Q-4 — Eric's ruling, Nov 1, 2026: suppress the ff1-system purchase
 *  offer for bundle holders). The access fact the ruling rests on
 *  still holds: canAccessSystem honors the Systems Bundle and the
 *  Career Track for ff1 (lib/entitlements.ts, at its two scoped
 *  bundle clauses, ff1 in scope since the fence-frame widening), so
 *  a bundle holder already holds the FF-I Exam System at the seam.
 *  The gate's own cover has since been absorbed into COVERS itself:
 *  both bundles' COVERS entries now include "ff1-system" (at COVERS
 *  above), so purchaseGate's generic coveringSlug arm suppresses the
 *  offer for a bundle holder — naming the bundle — before the Q-4
 *  arm below is ever reached. This pair therefore survives as an
 *  unreachable backstop, read through the same activity window as
 *  every arm here (the `owned` set): an expired bundle suppresses
 *  nothing. It confers nothing at any other seam: it only stops an
 *  offer. */
const FF1_SYSTEM_BUNDLE_COVERS: readonly string[] = ["systems-bundle", "career-track"];

/**
 * The buy surface's one decision (Hunt #4 H4-02 + H4-03) — what a BuyButton
 * may offer this account for this product:
 *
 *  - "owned": the account already has the product — directly, through a
 *    covering bundle/kit (COVERS above), through the Q-4 bundle cover
 *    for ff1-system (FF1_SYSTEM_BUNDLE_COVERS below), or, for a ladder
 *    rung, through anything that already delivers the rung's content.
 *    `via` names the covering product for the "Yours — via …" line
 *    (null = held directly).
 *    A second purchase is never offered: the Desk's own UI does not sell
 *    a member the same content twice.
 *  - "ladder-locked": the product is an owner-ladder rung and the account
 *    does not hold the prerequisite (directly or via a cover). No buy
 *    control renders — the surface names the prerequisite instead. The
 *    signed-out case lands here too: without an account there is nothing
 *    to prove ownership against, and the rung unlocks on the account that
 *    owns the guide.
 *  - "open": a normal purchase — lib/checkout's buyAction decides the
 *    account/checkout/note rendering from there.
 *
 * Kept pure beside COVERS so the audit proves the full matrix without a
 * browser; components/BuyButton.tsx only draws the verdict.
 */
export type PurchaseGate =
  | { state: "owned"; via: string | null }
  | { state: "ladder-locked"; prerequisiteSlug: string; prerequisiteName: string }
  | { state: "open" };

export function purchaseGate(
  list: Entitlement[],
  product: Product,
  now: Date = new Date(),
): PurchaseGate {
  const owned = new Set(activeEntitlements(list, now).map((e) => e.productSlug));
  if (owned.has(product.slug)) return { state: "owned", via: null };
  const cover = coveringSlug(product.slug, owned);
  if (cover) return { state: "owned", via: productBySlug(cover)?.name ?? cover };
  // Q-4 (FF1_SYSTEM_BUNDLE_COVERS above): a bundle holder already
  // holds ff1-system at the access seam — the offer is suppressed
  // exactly as for a COVERS-covered holder, and the line names the
  // bundle. No other product reads this arm.
  if (product.slug === "ff1-system") {
    const bundle = FF1_SYSTEM_BUNDLE_COVERS.find((slug) => owned.has(slug));
    if (bundle) return { state: "owned", via: productBySlug(bundle)?.name ?? bundle };
  }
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

export type { Entitlement };
