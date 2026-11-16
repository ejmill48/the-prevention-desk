import type { CertSlug } from "./types";

export interface CertInfo {
  slug: CertSlug;
  /** Short label for bars and cards, e.g. "Fire Inspector II". */
  short: string;
  /** Full credential name. */
  name: string;
  /** Point-of-sale product naming overrides, when the products on a desk
   *  must be labeled differently from the desk itself — the CFI desk is
   *  the NFPA Certified Fire Inspector (NFPA 1030) desk, and its prep,
   *  keyed to NFPA 1030 (2024) since the flip (Nov 9, 2026), is named
   *  for the credential itself. */
  productName?: string;
  productShort?: string;
  /** QOTD desk label override (the cfi desk labels its daily question
   *  by the credential it serves: "NFPA CFI · NFPA 1030" — the current
   *  1030 program; it read "NFPA CFI-I · NFPA 1031" while the bank
   *  stood pre-re-base, until the flip, Nov 9, 2026). */
  qotdLabel?: string;
  org: "ICC" | "NFPA" | "NREMT" | "IFSAC / Pro Board";
  /** CSS variable holding the track accent color. */
  accentVar: string;
  accent: string;
  examFacts: string[];
  /** The exam's published blueprint weights, printed on the desk where
   *  verified (Fresh-Eyes #2 L4-S3-2: Exam 66's 18-48-17-17 split was
   *  honored by the bank but stated nowhere). */
  blueprintNote?: string;
  /** SERP-length description override (FE8-02) for desks whose blurb
   *  runs long; generateMetadata falls back to blurb when unset. */
  metaDescription?: string;
  blurb: string;
  /** The cert's blueprint domains, in bank order — the public area
   *  names every graded run already prints. Client-safe (names only,
   *  no bank content); scripts/rank10-audit.mjs proves this list equals
   *  domainsFor(cert) computed from the bank itself, so the countdown
   *  plan's rotation can never drift from the real blueprint. */
  domains: string[];
  sampleNote: string;
  /** Where this desk sits in the career sequence — the honest-start line a
   *  career-changer looks for before anything else (prerequisites, order). */
  pathNote: string;
  /** Optional note rendered at the head of this desk's products section. */
  productNote?: string;
  /** G-15 carry-over 2 (baked-desk retirement, Oct 30, 2026): this
   *  desk's free tip, carried verbatim from the baked desk and
   *  rendered on the desk face under the Desk's standing tip idiom,
   *  with the door to the free tips library. */
  tip?: string;
  /** G-15 carry-over 4 (baked-desk retirement, Oct 30, 2026): this
   *  desk's named game, carried from the baked desk. The desk face
   *  doors it to the Desk app, where the Desk's games live — the
   *  baked in-page playable form does not carry (census G-1). */
  game?: { name: string; emoji: string };
  pathHref?: string;
  pathLabel?: string;
}

export const CERT_ORDER: CertSlug[] = ["ff1", "emt", "ff2", "fi1", "fi2", "cfi"];

/**
 * THE CFI FLIP LANDED (Nov 9, 2026): the bank is re-based to NFPA
 * 1030 (2024) — 50 items keyed to the CFI (1030) blueprint,
 * SME-reviewed and independently verified — and the interim
 * pre-re-base label that printed beside it since Review 002
 * Decision 1 (LABEL NOW, Oct 26, 2026) is retired with the flip:
 * the constant and every print site came out in the flip's own
 * stroke (Sequencing Plan Step 5). The Desk's CFI naming of
 * record is the credential's own — "NFPA Certified Fire
 * Inspector" (the CFI entry's productName below; W-1, Eric's
 * ruling Nov 8, 2026).
 */

export const CERTS: Record<CertSlug, CertInfo> = {
  fi2: {
    slug: "fi2",
    short: "Fire Inspector II",
    name: "ICC Fire Inspector II",
    org: "ICC",
    accentVar: "var(--c-fi2)",
    accent: "#B3271E",
    examFacts: [
      "ICC Exam 67",
      "50 questions",
      "2 hours",
      "Open book",
      "Pass: scaled 75",
      "Exam fee $320",
      "2021 or 2024 IFC / IBC (candidate's choice) + IFSTA Fire Inspection and Code Enforcement (9th ed.)",
    ],
    blurb:
      "The senior ICC inspector exam, on your choice of the 2021 or 2024 IFC/IBC. Exam 67 is where working inspectors separate themselves — plan review basics, hazardous materials, and the IFC/IBC provisions that show up on real inspections. Prerequisite: Fire Inspector I.",
    domains: [
      "General Inspection Administration",
      "General Provisions for Fire Safety",
      "Occupancies",
      "Regulated Materials and Processes",
    ],
    blueprintNote:
      "Blueprint frame (ICC Exam 67): the four areas above are the blueprint's own — General Inspection Administration 20 · General Provisions for Fire Safety 36 · Occupancies 22 · Regulated Materials and Processes 22. The bank is allocated across the four areas.",
    sampleNote: "15 free questions drawn from the Inspector II bank.",
    tip: "Hot work ends, the fire watch doesn't — it stays 30 more minutes (2021 IFC §3504.2.1). And in the warehouse: storage 18 inches below sprinkler deflectors, every aisle, every time.",
    game: { name: "Exam 67 Sprint", emoji: "🏆" },
  pathNote:
    "Prerequisite: Fire Inspector I (Exam 66). This bank assumes that foundation — if you have not taken Exam 66 yet, the Inspector I desk is the on-ramp, and it comes first.",
  pathHref: "/cert/fi1",
  pathLabel: "Start at the Inspector I desk →",
  },
  fi1: {
    slug: "fi1",
    short: "Fire Inspector I",
    name: "ICC Fire Inspector I",
    org: "ICC",
    accentVar: "var(--c-fi1)",
    accent: "#E4572E",
    examFacts: [
      "ICC Exam 66",
      "60 questions",
      "2 hours",
      "Open book",
      "Exam fee $320",
      "2021 IFC / IBC + IFSTA Fire Inspection and Code Enforcement (9th ed.)",
    ],
    blueprintNote:
      "2021 blueprint: ICC's published Exam 66 blueprint weights the four areas 18% General Inspection Administration · 48% General Provisions for Fire Safety · 17% Occupancies · 17% Regulated Materials and Processes. This bank's own spread runs lighter on Administration and heavier on Occupancies: 13% Administration · 51% Provisions · 25% Occupancies · 11% Regulated Materials and Processes.",
    blurb:
      "The first rung — and the required prerequisite for Inspector II. General provisions, occupancies, fire protection systems, and the inspection fundamentals every prevention career is built on.",
    domains: [
      "General Inspection Administration",
      "General Provisions for Fire Safety",
      "Occupancies",
      "Regulated Materials and Processes",
    ],
    sampleNote: "15 free questions drawn from the Inspector I bank.",
    tip: "Two extinguisher duties, two clocks: the owner's documented monthly visual check, and certified annual maintenance. Current tags with five missing months of initials is still a violation (75 ft max travel for Class A).",
    game: { name: "Code Basics Sprint", emoji: "🔰" },
  pathNote:
    "The first rung of the prevention ladder — no inspector certification needed before it, and it is the required prerequisite for Fire Inspector II.",
  },
  cfi: {
    slug: "cfi",
    short: "Certified Fire Inspector",
    name: "NFPA Certified Fire Inspector",
    // The desk is the current CFI (NFPA 1030) desk, and the prep sold
    // on it is keyed to NFPA 1030 (2024) since the flip (Nov 9, 2026).
    // W-1 NAME CONFORM (Eric's ruling, Nov 8, 2026, on QA's CFI-I
    // enterable-presentation census): the product name carried the
    // estate's (legacy) tag while the bank stood pre-re-base, so
    // every card and listing the name headed read qualified in the
    // same glance; the tag retired at the re-base flip with the rest
    // of the LABEL-NOW family, and the product name below is now the
    // credential's own name, untagged.
    productName: "NFPA Certified Fire Inspector",
    productShort: "CFI",
    qotdLabel: "NFPA CFI · NFPA 1030",
    org: "NFPA",
    accentVar: "var(--c-cfi)",
    // CFI desk accent = the dedicated cover's gold (seat ruling,
    // Oct 26, 2026). CFI-scoped only: every other desk's accent
    // stands; the site token blue lives on outside this desk.
    accent: "#B7A848",
    examFacts: [
      "NFPA CFI · NFPA 1030 (2024)",
      "72 questions",
      "3 hours · Open book",
      "Proctored at Prometric",
      "Blueprint: Admin 24% · Legal 5% · Field Inspection 55% · Plans Review 16%",
      "17-activity practicum (4 admin · 2 legal · 8 field inspection · 3 plans review)",
      "NFPA program fee $499 — paid to NFPA",
      "NFPA 1 (2024) · 13 (2022) · 25 (2023) · 72 (2022) · 101 (2024) + IFSTA Fire Inspection and Code Enforcement (9th ed.)",
      "The printed NFPA codes are the only references allowed during the exam; the IFSTA manual is preparation-only",
    ],
    blurb:
      "The NFPA track — prep for the current Certified Fire Inspector credential, keyed to NFPA 1030 (2024).",
    blueprintNote:
      "Blueprint frame (NFPA 1030): Administration 24% · Legal 5% · Field Inspection 55% · Plans Review 16%. The bank's domains above are its study structure — Legal and Plans Review stand as exam areas the bank does not break out as domains of their own.",
    domains: [
      "Administration",
      "Fire Protection Systems & Equipment",
      "Storage, Handling & Use of Hazardous Substances and Materials",
      "Occupancy Requirements",
    ],
    sampleNote:
      "15 free questions drawn from the CFI bank across administration, systems, hazmat, and occupancy.",
    tip: "13 builds it, 25 maintains it. Design and installation questions live in NFPA 13; inspection, testing, and maintenance questions live in NFPA 25. Half of CFI prep is knowing which book the question is in.",
    game: { name: "Which Standard?", emoji: "📏" },
  pathNote:
    "NFPA's inspector credential — the Certified Fire Inspector (CFI) under NFPA 1030, the program that replaced the CFI-I/CFI-II ladder. Most candidates come to it with inspection experience already logged — it builds on the ICC inspector foundation rather than replacing it. The CFI prep below is keyed to NFPA 1030 (2024), the current credential's standard.",
  },
  ff1: {
    slug: "ff1",
    short: "Firefighter I",
    name: "Firefighter I",
    org: "IFSAC / Pro Board",
    accentVar: "var(--c-ff1)",
    accent: "#E39B2D",
    examFacts: [
      "Basis: NFPA 1010 (2024) Chapter 6 JPRs — Washington certifies to NFPA 1010 (2024)",
      "Written + skills evaluation through your AHJ / academy",
      "Closed book",
      "The academy core: safety, PPE & SCBA, ladders, hose, fire behavior",
    ],
    metaDescription:
      "Firefighter I exam prep: Original questions on the NFPA 1010 Chapter 6 JPRs — fire behavior, ladders, hose, SCBA, search — with explanations and citations.",
    blurb:
      "The academy core, drilled like a class. Firefighter I is the foundation credential of the fire service — these questions work the NFPA 1010 Chapter 6 job performance requirements until they're reflexes. Washington certifies Firefighter I to NFPA 1010 (2024) — its skills packet still prints the predecessor’s 1001 numbering; the requirements themselves live in NFPA 1010 now, and the two layers are never blurred here. Firefighter prep is built on the IFSTA Essentials teaching line, keyed to the NFPA job performance requirements.",
    domains: [
      "Area 1 — Fire Department Organization & Communication",
      "Area 2 — Fire Behavior",
      "Area 3 — Building Construction",
      "Area 4 — PPE & SCBA",
      "Area 5 — Ladders",
      "Area 6 — Hose, Water Supply & Fire Streams",
      "Area 7 — Ventilation",
      "Area 8 — Search & Rescue",
      "Area 9 — Fire Suppression, Overhaul & Salvage",
      "Area 10 — Forcible Entry Basics",
      "Area 11 — Ropes & Knots",
      "Area 12 — Hazardous Materials Awareness Interface",
      "Area 13 — Fire & Life-Safety Basics",
    ],
    sampleNote: "15 free questions drawn from the Firefighter I bank across the Chapter 6 JPR areas.",
    tip: "Set the ladder at 75 degrees: base out about a quarter of the working length — roughly 6 feet for a 24-foot ladder. Too flat slides, too steep tips.",
    game: { name: "Size-Up Challenge", emoji: "🚒" },
  pathNote:
    "The entry credential for structural firefighting — the first desk for recruits, academy cadets, and volunteers.",
  },
  ff2: {
    slug: "ff2",
    short: "Firefighter II",
    name: "Firefighter II",
    org: "IFSAC / Pro Board",
    accentVar: "var(--c-ff2)",
    accent: "#3E5C7A",
    examFacts: [
      "Basis: NFPA 1010 (2024) Chapter 7 JPRs — Washington certifies to NFPA 1010 (2024)",
      "Written + skills evaluation through your AHJ / academy",
      "Closed book",
      "The step up: foam, extrication, pre-incident surveys, incident leadership",
    ],
    metaDescription:
      "Firefighter II exam prep: Original questions on the NFPA 1010 Chapter 7 JPRs — incident management, foam operations, pre-incident surveys, fire cause — with explanations and citations.",
    blurb:
      "The step up to senior firefighter. NFPA 1010 Chapter 7 expects you to lead, size up, and solve — foam operations, vehicle extrication, pre-incident planning, and protecting the fire scene. Washington certifies Firefighter II to NFPA 1010 (2024) — its skills packet still prints the predecessor’s 1001 numbering; the requirements themselves live in NFPA 1010 now. Firefighter prep is built on the IFSTA Essentials teaching line, keyed to the NFPA job performance requirements.",
    domains: [
      "Area 1 — Incident Management & Acting Officer Basics",
      "Area 2 — Flammable Liquids & Gases Fire Control",
      "Area 3 — Foam Operations",
      "Area 4 — Vehicle Extrication & Technical Rescue Support",
      "Area 5 — Pre-incident Planning & Surveys",
      "Area 6 — Fire Cause & Origin Awareness",
      "Area 7 — Hose Testing & Maintenance Records",
      "Area 8 — Fire Safety Inspections & Public Education Support",
      "Area 9 — Water Supply & Hydraulics Basics",
      "Area 10 — Communications, Reports & Documentation",
    ],
    sampleNote: "15 free questions drawn from the Firefighter II bank across the Chapter 7 JPR areas.",
    tip: "Friction loss climbs with the square of the flow: double the GPM and you get roughly four times the loss in the same line. When the line feels dead, check the math before the nozzle.",
    game: { name: "The Senior Firefighter", emoji: "🧑‍🚒" },
  pathNote:
    "The step up from Firefighter I: this material builds on the FF-I job performance requirements, so that desk comes first if you have not finished it.",
  pathHref: "/cert/ff1",
  pathLabel: "See the Firefighter I desk →",
  },
  emt: {
    slug: "emt",
    short: "EMT",
    name: "NREMT EMT",
    org: "NREMT",
    accentVar: "var(--c-emt)",
    accent: "#0E7C7B",
    examFacts: [
      "NREMT cognitive exam",
      "Computer-adaptive: 70–120 items",
      "Closed book",
      "Stops when the engine is 95% sure of your level",
      "Scenario-led: scene size-up, primary assessment, treatment & transport, operations",
    ],
    metaDescription:
      "NREMT EMT exam prep: Original scenario-led questions built the way the adaptive exam thinks — assess, decide, act — with full explanations and citations.",
    blurb:
      "The largest exam in the catalog — and the gateway credential for most fire service careers. Scenario-led questions at EMT scope, built the way the adaptive exam thinks: assess, decide, act. The newer item types the real exam now uses — multi-select and ordering — are in the bank, graded all-or-nothing, the way the real exam grades them. In the field, always follow your local protocols — this page is exam prep, not medical direction.",
    domains: [
      "Primary Assessment",
      "Patient Treatment & Transport",
      "Operations",
      "Secondary Assessment",
      "Scene Size-Up & Safety",
    ],
    sampleNote: "15 free scenario questions drawn from the EMT bank, written the way the adaptive exam thinks: assess, decide, act.",
    tip: "Chest pain with a systolic under ~90–100? Hold the nitro, transport promptly, and consult medical control. Aspirin is the time-critical move; nitro with a low BP makes it worse.",
    game: { name: "Patient Call", emoji: "🚑" },
  productNote:
    "The subscription math: Pocket Prep premium runs $15.99 a month, every month. The EMT Guide is $59 once — it breaks even in about 3.7 months, and it's yours permanently. No monthly bill, ever.",
  pathNote:
    "The gateway credential for most fire service careers — and the field background most inspectors started with. Headed for prevention? The Inspector I desk is the usual next step after this one.",
  pathHref: "/cert/fi1",
  pathLabel: "See the Inspector I desk →",
  },
};

export function isCertSlug(value: string): value is CertSlug {
  return value in CERTS;
}

/** The name a desk's question bank is labeled with (QOTD + archive). */
export function bankLabel(slug: CertSlug): string {
  return CERTS[slug].qotdLabel ?? CERTS[slug].name;
}

/**
 * THE CFPS TRACK ENTRY (Pair 3, seated Nov 11, 2026 — P&D's
 * build paper; facts PLI's Verified Fact Annex of the same
 * day, settled first-hand from NFPA's primary pages — filing
 * `files/PLI Facts of Record - NFPA CFPS (Pair 3 Limb) -
 * SETTLED FROM THE PRIMARY SOURCES - 2026-11-11.md`). CFPS —
 * the NFPA Certified Fire Protection Specialist — is a fourth,
 * distinct NFPA credential, named as itself everywhere and
 * never blurred into CFI (the three-credential law, extended
 * by the build paper). It stands as a DESK entry beside the
 * six-cert registry, not in it: the registry is bank-shaped
 * (domains in bank order · a sample drawn from a bank · a
 * desk game) and CFPS has no bank of record (lib/desk-facts.ts),
 * so this entry carries NO domains, sample note, tip, or game
 * fields — the fields a fact set cannot fill do not exist on
 * its type, and no face can print them from here. It carries
 * ONLY the annex's verified facts, in the CFI entry's own
 * carriers (examFacts · blueprintNote) extended by the
 * annex's own remaining classes (eligibility · maintenance).
 * PRINT NOWHERE, from this entry or any face: a passing score
 * (NFPA publishes none in its Overview; secondary claims
 * conflict) · any retest dollar figure · any renewal dollar
 * figure (neither stands on NFPA's primary pages). The exam
 * stands OPEN BOOK — its own line on the lookup side of the
 * exam-format basis of record; its facts borrow nothing from
 * the CFI's (72 questions · 60 recert points) or the ICC
 * pair's.
 */
export interface CfpsTrackInfo {
  /** The desk key (the catalog rows' `desk` value) — not a CertSlug. */
  slug: "cfps";
  short: string;
  /** Full credential name. */
  name: string;
  /** Point-of-sale product naming (the catalog rows' name head). */
  productName: string;
  productShort: string;
  org: "NFPA";
  examFacts: string[];
  blueprintNote: string;
  eligibility: string;
  maintenance: string;
  blurb: string;
}

export const CFPS_TRACK: CfpsTrackInfo = {
  slug: "cfps",
  short: "CFPS",
  name: "NFPA Certified Fire Protection Specialist",
  productName: "NFPA Certified Fire Protection Specialist",
  productShort: "CFPS",
  org: "NFPA",
  examFacts: [
    "NFPA CFPS",
    "100 questions",
    "3 hours",
    "Open book",
    "Proctored computer-based test",
    "Sole reference: the printed Fire Protection Handbook, 21st edition (2023) — permanent tabs only, no digital reference",
    "NFPA program fee $499 — paid to NFPA",
  ],
  blueprintNote:
    "Blueprint frame (NFPA CFPS): the exam's eight areas weigh I 16% · II 9% · III 12% · IV 9% · V 9% · VI 14% · VII 22% · VIII 9%. The verified record carries the areas by their blueprint numbers.",
  eligibility:
    "Eligibility (NFPA): a degree plus 2 years of verifiable fire-loss experience · an associate or unrelated degree plus 4 years · a high school diploma plus 6 years.",
  maintenance:
    "Maintenance (NFPA): an annual renewal fee, and recertification every 3 years at 50 points.",
  blurb:
    "NFPA's Certified Fire Protection Specialist — the broad fire-protection credential: 100 questions in 3 hours, open book, worked from the printed Fire Protection Handbook.",
};
