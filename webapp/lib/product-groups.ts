import { PRODUCTS } from "@/lib/products";
import type { CertSlug, Product } from "@/lib/types";

/* THE TWELVE PRODUCT GROUPS (Eric's direction, Nov 2, 2026 —
   "Products should have doors. Merchandise. One door for each
   store. Digital products. Digital products have the doors laid
   out like they are underneath. Digital products takes you to
   the groups listed below." · final form 07:40 PST): behind the
   Digital Products door (/store) stand exactly TWELVE group
   doors, labeled as Eric named them, and inside each door that
   group's products stand laid out on /store/<group>. This module
   is the mapping of record: the groups page, the group pages,
   and every re-pointed inbound link (the Next-Rep Rail's "See
   it →" doors) read the assignment from here, so a product's
   group is stated exactly once in the estate.

   THE ASSIGNMENT (single-home — a product renders in exactly
   one group; the old /products double-render of the Exam Room
   Kits and the EMT Voucher Bundle, once on their desk's section
   and once on the bundles shelf, is the clutter this direction
   removes):
   · a cert's products (guide · system · owner-ladder upgrade ·
     the Gauge pair · that cert's own bundles) stand in the
     cert's group — FF1 · FF2 · EMT · FIRE INSPECTOR 1 ·
     FIRE INSPECTOR 2 · CFI;
   · ALL ACCESS carries the All-Access Pass and, under its own
     named section on the group page, Prevention Desk PLUS (the
     Desk's two account-wide offers; Eric's twelve name no PLUS
     door, and a thirteenth door is not the direction);
   · BUNDLES carries the bundles that span desks (Guides Bundle ·
     Systems Bundle · Career Track · Get Hired Run Pack);
   · DEPARTMENT carries the crew packs and the Sprint Challenge,
     and — under its own named "Career tools" section — the
     Background Packet Builder, the one sellable career tool
     (the twelve name no career door; the builder's whole subject
     is the department background process it prepares a packet
     for, and it is never relabeled);
   · the two training modules (Reading Smoke · Read the Door)
     stand in FF1 under their own named section — their access
     of record keys free opening to Firefighter I Exam System
     owners (lib/lab-lookup), and the family ruling stands them
     BESIDE All-Access, never inside it;
   · HAZMAT AWARENESS · OPS (HazMat Operations) · TECHNICIAN
     carry NO sellable products today (the catalog holds no
     HazMat product; the desks' material is practicals and lab
     content) — their doors stand with the honest state, per the
     Presence Law, and are named as empty in the build census.
   The Training Division membership is deliberately NOT in any
   group: it renders on no products surface by construction (its
   storefront placement is a launch-sitting act) and its ruled
   presentation home, /pricing, stands untouched. Gated products
   (the shirt bundles · the pilot-path set) render nowhere today
   and join no group.

   FAMILY DOORS (Lockdown Change 1, Nov 3, 2026 — Branch 6's
   grouping, re-homed onto this layer): the twelve GROUPS stand
   unchanged — same slugs, same routes, same assignments. The
   /store INDEX folds two families into single doors: FIREFIGHTER
   over FF1 · FF2 and HAZMAT over AWARENESS · OPS · TECHNICIAN —
   nine doors on the index, the member groups' pages untouched
   beneath, their sections standing on /store itself
   (PRODUCT_FAMILIES · storeDoors below). Inside each family, the
   certs keep their own doors. */

export type GroupSlug =
  | "ff1"
  | "ff2"
  | "emt"
  | "hazmat-awareness"
  | "ops"
  | "technician"
  | "fi1"
  | "fi2"
  | "cfi"
  | "all-access"
  | "bundles"
  | "department";

export type GroupKind =
  | "cert"
  | "hazmat-empty"
  | "technician"
  | "all-access"
  | "bundles"
  | "department";

export interface ProductGroup {
  slug: GroupSlug;
  /** The door's label, exactly as Eric named the twelve. */
  label: string;
  /** The group's full name, printed on its door and its page. */
  fullName: string;
  /** The door's one-line explanation of what stands behind it. */
  line: string;
  kind: GroupKind;
  /** The certification a cert group belongs to. */
  cert?: CertSlug;
  /** The desk face an empty HazMat group doors onward to. */
  deskHref?: string;
}

export const PRODUCT_GROUPS: ProductGroup[] = [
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

/** A family door (Lockdown Change 1): two or more groups under
 *  one door on the /store index. The family's section stands on
 *  /store itself, laying out the member groups' own doors; the
 *  member routes do not change. */
export interface ProductFamily {
  slug: "firefighter" | "hazmat" | "fire-inspector";
  /** The family door's label on /store. */
  label: string;
  /** The door's one-line explanation (Branch 6's index-card copy). */
  line: string;
  /** The family section's lede on /store (Branch 6's family
   *  lede; the FIREFIGHTER tail is re-homed — on /store the
   *  packets stand behind the member doors, not in sections
   *  below). */
  sectionLede: string;
  /** Member groups, in door order inside the family. */
  members: GroupSlug[];
  /** A ruled line the family door prints (the FF-I prerequisite
   *  line — the FIREFIGHTER family door ONLY, never the shared
   *  cert template, which would print it on every cert). */
  doorNote?: string;
  /** Ladder rungs (HAZMAT): the family section's rung cards, in
   *  ladder order, carrying the ruled prerequisite lines. */
  rungs?: FamilyRung[];
  /** Full-name interior cards (FIRE INSPECTOR — Eric's direct
   *  ruling, Nov 6, 2026): the family's member cards print the
   *  desk's FULL name as the card's name, under the governing
   *  body's eyebrow — the family-interior pattern as charged.
   *  (The FIREFIGHTER family's interior keeps the shared
   *  GroupDoorCard form; the three-credential law puts the
   *  inspector desks' full names on their cards.) */
  fullNameCards?: boolean;
  /** A ruled line at the family section's foot (the Ch 9 line). */
  footNote?: string;
}

export interface FamilyRung {
  /** The member group this rung doors to. */
  slug: GroupSlug;
  /** The rung's status chip (Branch 6's card form). */
  status: string;
  /** The card's printed line — the ruled prerequisite line where
   *  one applies; Awareness carries no prerequisite line. */
  line: string;
  /** Coming-rung copy: present on a rung with nothing sold behind
   *  it — its card renders unlinked, honestly labeled. */
  comingRung?: string;
}

export const PRODUCT_FAMILIES: ProductFamily[] = [
  {
    slug: "firefighter",
    label: "FIREFIGHTER",
    line: "Firefighter I · Firefighter II, adjacent inside the family.",
    sectionLede:
      "Firefighter I and Firefighter II, adjacent inside one family door. Their packets stand behind their own doors.",
    members: ["ff1", "ff2"],
    doorNote:
      "Firefighter I: Requires HazMat Awareness and Operations — see your certifying body for whether certification or completed training satisfies it.",
  },
  {
    slug: "hazmat",
    label: "HAZMAT",
    line: "Awareness → Operations → Technician, in ladder order, adjacent inside the family.",
    sectionLede:
      "Awareness → Operations → Technician, in ladder order, adjacent inside one family door.",
    members: ["hazmat-awareness", "ops", "technician"],
    rungs: [
      { slug: "hazmat-awareness", status: "Rung 1", line: "NFPA 470 Chapter 5." },
      { slug: "ops", status: "Rung 2", line: "Requires HazMat Awareness." },
      {
        slug: "technician",
        status: "In development",
        line: "Requires HazMat Awareness and Operations.",
        comingRung:
          "Named coming rung, in development.",
      },
    ],
    footNote:
      "NFPA 470 Chapter 9 mission-specifics are an Operations branch, not Technician prerequisites.",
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
    sectionLede:
      "ICC Fire Inspector I, ICC Fire Inspector II, and NFPA Certified Fire Inspector, adjacent inside one family door. Their packets stand behind their own doors.",
    members: ["fi1", "fi2", "cfi"],
    fullNameCards: true,
  },
];

export function familyBySlug(slug: string): ProductFamily | undefined {
  return PRODUCT_FAMILIES.find((f) => f.slug === slug);
}

/** One door on the /store index: a group door, or a family door
 *  folding its member groups. */
export type StoreDoor =
  | { type: "group"; group: ProductGroup }
  | { type: "family"; family: ProductFamily };

/** The /store index's doors, in order: the twelve groups with the
 *  two families folded — FIREFIGHTER stands where FF1 stood (FF2
 *  folds into it), HAZMAT where Awareness stood (OPS · Technician
 *  fold into it; FIRE INSPECTOR stands where FI1 stood (FI2 ·
 *  CFI fold into it — Eric's ruling, Nov 6, 2026). Seven doors;
 *  every member route unchanged. */
export function storeDoors(): StoreDoor[] {
  const doors: StoreDoor[] = [];
  const folded = new Set<GroupSlug>();
  for (const g of PRODUCT_GROUPS) {
    if (folded.has(g.slug)) continue;
    const fam = PRODUCT_FAMILIES.find((f) => f.members[0] === g.slug);
    if (fam) {
      doors.push({ type: "family", family: fam });
      fam.members.forEach((m) => folded.add(m));
    } else {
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
export const GROUP_SLUG_ALIASES: Partial<Record<string, GroupSlug>> = {
  awareness: "hazmat-awareness",
};

export function groupBySlug(slug: string): ProductGroup | undefined {
  const direct = PRODUCT_GROUPS.find((g) => g.slug === slug);
  if (direct) return direct;
  const target = GROUP_SLUG_ALIASES[slug];
  return target ? PRODUCT_GROUPS.find((g) => g.slug === target) : undefined;
}

export function isGroupSlug(slug: string): slug is GroupSlug {
  return PRODUCT_GROUPS.some((g) => g.slug === slug);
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
export function productsForTrackSection(cert: CertSlug): Product[] {
  return PRODUCTS.filter(
    (p) => !p.gated && (p.cert === cert || p.attachTo?.includes(cert)),
  );
}

/** The products laid out as a group's main shelf — the same set,
 *  in the same order, that the group's cards carried on the old
 *  /products index (cert sections in catalog order; the bundles
 *  shelf in catalog order; the crew shelf crew-then-sprint). */
/** Bundle-first order for the bundles shelf (Eric's structure
 *  ruling, Nov 9, 2026): the Track box first, then the Systems
 *  Bundle, then the Guides Bundle — each in its code-year pair —
 *  ahead of every other bundle on the shelf. */
const BUNDLE_SHELF_ORDER: readonly string[] = [
  "career-track",
  "career-track-2024",
  "systems-bundle",
  "systems-bundle-2024",
  "guides-bundle",
  "guides-bundle-2024",
];

export function productsForGroup(group: ProductGroup): Product[] {
  switch (group.kind) {
    case "cert":
      return productsForTrackSection(group.cert!);
    case "all-access":
      return PRODUCTS.filter((p) => p.slug === "all-access");
    case "bundles":
      // The bundles that span desks. Cert-carrying bundles stand
      // in their cert's group; the All-Access Pass (a bundle-kind
      // product with no cert) stands in its own group.
      return PRODUCTS.filter(
        (p) =>
          p.kind === "bundle" && !p.gated && !p.cert && p.slug !== "all-access",
      ).sort((a, b) => {
        const ia = BUNDLE_SHELF_ORDER.indexOf(a.slug);
        const ib = BUNDLE_SHELF_ORDER.indexOf(b.slug);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
    case "department":
      return PRODUCTS.filter(
        (p) => (p.kind === "crew" || p.kind === "sprint") && !p.gated,
      );
    case "hazmat-empty":
    case "technician":
      return [];
  }
}

/** A group's named sub-shelves — families that stand inside a
 *  group under their own section head, never relabeled as the
 *  group's own products. */
export function groupSections(
  group: ProductGroup,
): { id: string; title: string; lede?: string; products: Product[] }[] {
  if (group.slug === "ff1") {
    return [
      {
        id: "modules",
        title: "Training modules",
        lede: "Interactive trainers — their own family beside the packets, not part of All-Access. They stand on this desk because their doors open free to Firefighter I Exam System owners.",
        products: PRODUCTS.filter((p) => p.kind === "module" && !p.gated),
      },
    ];
  }
  if (group.slug === "all-access") {
    return [
      {
        id: "plus",
        title: "Prevention Desk PLUS",
        products: PRODUCTS.filter((p) => p.kind === "plus_term"),
      },
    ];
  }
  if (group.slug === "department") {
    return [
      {
        id: "career-tools",
        title: "Career tools",
        lede: "Tools for the hiring process itself — not exam prep.",
        products: PRODUCTS.filter((p) => p.kind === "tool" && !p.gated),
      },
    ];
  }
  return [];
}

/** The group a product's canonical card stands in — the reverse
 *  of the assignment above, for inbound doors that target a
 *  product (the Next-Rep Rail's "See it →"). Returns null for a
 *  product with no group (gated products, the TD membership). */
export function groupForProduct(product: Product): ProductGroup | null {
  if (product.gated) return null;
  if (product.kind === "module") return groupBySlug("ff1")!;
  if (product.kind === "plus_term" || product.slug === "all-access")
    return groupBySlug("all-access")!;
  if (product.kind === "crew" || product.kind === "sprint")
    return groupBySlug("department")!;
  if (product.kind === "tool") return groupBySlug("department")!;
  if (product.cert) {
    const g = PRODUCT_GROUPS.find((x) => x.cert === product.cert);
    return g ?? null;
  }
  if (product.kind === "bundle") return groupBySlug("bundles")!;
  return null;
}

/** The canonical store path of a product's card:
 *  /store/<group>#<anchor> — or null when the product stands in
 *  no group. The anchor is the id the product's card carries on
 *  its group page: the slug for every DoorCard; the Sprint
 *  Challenge's card carries its waitlist id, exactly as it did
 *  on the old index. */
export function storeHrefForProduct(product: Product): string | null {
  const group = groupForProduct(product);
  if (!group) return null;
  const anchor = product.kind === "sprint" ? "sprint-waitlist" : product.slug;
  return `/store/${group.slug}#${anchor}`;
}
