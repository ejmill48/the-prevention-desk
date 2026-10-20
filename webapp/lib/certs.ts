import type { CertSlug } from "./types";

export interface CertInfo {
  slug: CertSlug;
  /** Short label for bars and cards, e.g. "Fire Inspector II". */
  short: string;
  /** Full credential name. */
  name: string;
  /** Point-of-sale product naming overrides, when the products on a desk
   *  must be labeled differently from the desk itself — the CFI desk is
   *  the NFPA Certified Fire Inspector (NFPA 1030) desk, while the prep
   *  sold on it today is CFI-I pipeline/retester prep and is named CFI-I. */
  productName?: string;
  productShort?: string;
  /** QOTD desk label override (the cfi desk labels its daily question
   *  by the bank it actually serves: "NFPA CFI-I · NFPA 1031" — the
   *  legacy pipeline bank, not the current 1030 program). */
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
  /** Live bank size: ff1 150, emt 150, the other four desks 50.
   *  Copy that prints a bank size reads this — never hardcode a count. */
  bankSize: number;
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
  pathHref?: string;
  pathLabel?: string;
}

export const CERT_ORDER: CertSlug[] = ["ff1", "emt", "ff2", "fi1", "fi2", "cfi"];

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
      "2021 IFC / IBC + IFSTA Fire Inspection and Code Enforcement (9th ed.)",
    ],
    blurb:
      "The senior ICC inspector exam, on the 2021 IFC/IBC. Exam 67 is where working inspectors separate themselves — plan review basics, hazardous materials, and the 2021 IFC/IBC provisions that show up on real inspections. Prerequisite: Fire Inspector I.",
    bankSize: 50,
    domains: [
      "General Provisions for Fire Safety",
      "Occupancies",
      "Regulated Materials and Processes",
      "General Inspection Administration",
    ],
    sampleNote: "15 free questions drawn from the 50-question Inspector II bank, weighted to the Exam 67 blueprint.",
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
      "2021 blueprint: ICC's published Exam 66 blueprint weights the four areas 18% General Inspection Administration · 48% General Provisions for Fire Safety · 17% Occupancies · 17% Regulated Materials and Processes. This bank is allocated to match — 9 / 24 / 9 / 8 of 50, the nearest whole-question split.",
    blurb:
      "The first rung — and the required prerequisite for Inspector II. General provisions, occupancies, fire protection systems, and the inspection fundamentals every prevention career is built on.",
    bankSize: 50,
    domains: [
      "General Inspection Administration",
      "General Provisions for Fire Safety",
      "Occupancies",
      "Regulated Materials and Processes",
    ],
    sampleNote: "15 free questions drawn from the 50-question Inspector I bank, weighted to the Exam 66 blueprint.",
  pathNote:
    "The first rung of the prevention ladder — no inspector certification needed before it, and it is the required prerequisite for Fire Inspector II.",
  },
  cfi: {
    slug: "cfi",
    short: "Certified Fire Inspector",
    name: "NFPA Certified Fire Inspector",
    // The desk is the current CFI (NFPA 1030) desk; the prep sold on it
    // today is CFI-I pipeline/retester prep (NFPA closed CFI-I to new
    // applications June 30, 2026) and is labeled CFI-I at the point of sale.
    productName: "NFPA CFI-I",
    productShort: "CFI-I",
    qotdLabel: "NFPA CFI-I · NFPA 1031",
    org: "NFPA",
    accentVar: "var(--c-cfi)",
    accent: "#2563EB",
    examFacts: [
      "NFPA CFI · NFPA 1030 (2024)",
      "72 questions",
      "3 hours · Open book",
      "Proctored at Prometric",
      "Blueprint: Admin 24% · Legal 5% · Field Inspection 55% · Plans Review 16%",
      "17-activity practicum (4 admin · 2 legal · 8 field inspection · 3 plans review)",
      "Exam fee $499",
      "NFPA 1 (2024) · 13 (2022) · 25 (2023) · 72 (2022) · 101 (2024) + IFSTA 9th ed.",
    ],
    blurb:
      "The NFPA track — the current Certified Fire Inspector credential (NFPA 1030), with labeled CFI-I prep for the pipeline finishing the closed program.",
    bankSize: 50,
    domains: [
      "Administration",
      "Fire Protection Systems & Equipment",
      "Storage, Handling & Use of Hazardous Substances and Materials",
      "Occupancy Requirements",
    ],
    sampleNote: "15 free questions drawn from the 50-question CFI-I bank across administration, systems, hazmat, and occupancy.",
  pathNote:
    "NFPA's inspector credential — the Certified Fire Inspector (CFI) under NFPA 1030, the program that replaced the CFI-I/CFI-II ladder. Most candidates come to it with inspection experience already logged — it builds on the ICC inspector foundation rather than replacing it. New to NFPA certification? Join the Desk List for the CFI (1030) prep launch. Already accepted into CFI-I? Your prep is below, labeled CFI-I.",
  },
  ff1: {
    slug: "ff1",
    short: "Firefighter I",
    name: "Firefighter I",
    org: "IFSAC / Pro Board",
    accentVar: "var(--c-ff1)",
    accent: "#E39B2D",
    examFacts: [
      "Basis: NFPA 1010 (2024) Chapter 6 JPRs — Washington certifies to NFPA 1001 (2019)",
      "Written + skills evaluation through your AHJ / academy",
      "The academy core: safety, PPE & SCBA, ladders, hose, fire behavior",
    ],
    metaDescription:
      "Firefighter I exam prep: 150 original questions on the NFPA 1010 Chapter 6 JPRs — fire behavior, ladders, hose, SCBA, search — with explanations and citations.",
    blurb:
      "The academy core, drilled like a class. Firefighter I is the foundation credential of the fire service — these questions work the NFPA 1010 Chapter 6 job performance requirements until they're reflexes. Washington certifies Firefighter I to NFPA 1001 (2019) — its skills packet is a 1001 packet; NFPA 1010 is the successor standard where those requirements now live, and the two layers are never blurred here.",
    bankSize: 150,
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
    sampleNote: "15 free questions drawn from the 150-question Firefighter I bank across the Chapter 6 JPR areas.",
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
      "Basis: NFPA 1010 (2024) Chapter 7 JPRs — Washington certifies to NFPA 1001 (2019)",
      "Written + skills evaluation through your AHJ / academy",
      "The step up: foam, extrication, pre-incident surveys, incident leadership",
    ],
    metaDescription:
      "Firefighter II exam prep: 50 original questions building on Firefighter I — fuel fires, extrication, pre-incident planning, crew leadership — fully cited.",
    blurb:
      "The step up to senior firefighter. NFPA 1010 Chapter 7 expects you to lead, size up, and solve — foam operations, vehicle extrication, pre-incident planning, and protecting the fire scene. Washington certifies Firefighter II to NFPA 1001 (2019) — its skills packet is a 1001 packet; NFPA 1010 is the successor standard where those requirements now live.",
    bankSize: 50,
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
    sampleNote: "15 free questions drawn from the 50-question Firefighter II bank across the Chapter 7 JPR areas.",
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
      "Stops when the engine is 95% sure of your level",
      "Scenario-led: scene size-up, primary assessment, treatment & transport, operations",
    ],
    metaDescription:
      "NREMT EMT exam prep: 150 original scenario-led questions built the way the adaptive exam thinks — assess, decide, act — with full explanations and citations.",
    blurb:
      "The largest exam in the catalog — and the gateway credential for most fire service careers. Scenario-led questions at EMT scope, built the way the adaptive exam thinks: assess, decide, act. Twenty of the 150 questions are the newer item types the real exam now uses — multi-select and ordering — graded all-or-nothing, the way the real exam grades them.",
    bankSize: 150,
    domains: [
      "Primary Assessment",
      "Patient Treatment & Transport",
      "Operations",
      "Secondary Assessment",
      "Scene Size-Up & Safety",
    ],
    sampleNote: "15 free scenario questions drawn from the 150-question EMT bank, written the way the adaptive exam thinks: assess, decide, act.",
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
