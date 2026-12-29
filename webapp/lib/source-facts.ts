/**
 * THE SOURCED-FACTS FEED — Runs #35 + #36 + #41 (Oct 26, 2026).
 *
 * ONE data module behind three surfaces, so they cannot drift:
 *   · #35 the edition checker (/edition-checker)
 *   · #36 llms.txt (/llms.txt — generated from this module, never
 *     hand-written, so its facts are this module's facts)
 *   · #41 "Exam dumps vs. the Desk" (/dump-vs-desk)
 *
 * DISCIPLINE (the ruling's terms): every claim here was verified in
 * the build from a PRIMARY source — the exam bodies' own surfaces
 * (ICC / NFPA / NREMT), a competitor's own page, or the Desk's own
 * published copy and adopted policy records — and carries its source
 * and dates on its face. A claim that could not be verified from a
 * primary source does NOT enter this feed; dropped claims are named
 * in the build record, not silently absorbed. Doubtful-status facts
 * stay OFF.
 *
 * MAINTENANCE PATH: the Edition Currency Audit's Update Register
 * (files/Edition Currency Audit - Update Register - 2026-10-25.md,
 * items U-1…U-6) is where an edition move is recorded; when a
 * register item moves an edition, THIS module is the file that gets
 * edited, the claim's verifiedDate is re-stamped from the fresh
 * primary read, and scripts/source-facts-harness.mjs re-proves the
 * three surfaces still draw only from here.
 *
 * No prices live in this module: N-05 binds #36's contents, and the
 * checker and comparison surfaces are free proof surfaces that carry
 * no price at all.
 */

export interface SourceClaim {
  id: string;
  /** The factual sentence, exactly as a surface may print it. */
  claim: string;
  /** What the claim is about (an exam, a product, the Desk, a rule). */
  subject: string;
  sourceName: string;
  sourceUrl: string;
  /** The source document's own date, or "n.d." for a live page. */
  sourceDate: string;
  /** The date this build read the primary source first-hand. */
  verifiedDate: string;
}

const V = "2026-10-26";

export const FEED_CLAIMS: SourceClaim[] = [
  /* ------------------------------------------------------------ *
   * GOVERNING EDITIONS — what each exam keys to, from the        *
   * exam bodies' own surfaces.                                   *
   * ------------------------------------------------------------ */
  {
    id: "gov-exam66",
    claim:
      "ICC Exam 66 (Fire Inspector I) at the 2021 code year keys to the 2021 code cycle: its approved references are the 2021 International Fire Code (IFC), the 2021 International Building Code (IBC), and IFSTA Fire Inspection and Code Enforcement, 9th edition.",
    subject: "ICC Fire Inspector I — Exam 66",
    sourceName:
      "ICC Building Safety Journal — “Ask Me Anything: Your Questions About ICC Certifications and More, Answered” (Autumn Saylor, Vice President of ICC Credentialing)",
    sourceUrl:
      "https://www.iccsafe.org/building-safety-journal/bsj-dives/ask-me-anything-your-questions-about-icc-certifications-and-more-answered/",
    sourceDate: "n.d. (live page)",
    verifiedDate: V,
  },
  /* F-1 cure (Oct 26, 2026 — Audit Record §2; Update Register U-7):
   * Exam 66 runs TWO code years concurrently. The three rows below
   * carry the 2024 cycle, the candidate-selection mechanism, and
   * the jurisdiction line, each from its own primary source. No row
   * states which code year any candidate needs — no source read
   * authorizes a state- or AHJ-specific adoption claim. */
  {
    id: "gov-exam66-2024",
    claim:
      "ICC Exam 66 (Fire Inspector I) at the 2024 code year keys to the 2024 code cycle: ICC's own study guide for the 2024 exam describes practice items in the likeness of the 2024 66 Certification Exam and lists as its necessary publications the 2024 International Fire Code (IFC), the 2024 International Building Code (IBC), and IFSTA Fire Inspection and Code Enforcement, 9th edition.",
    subject: "ICC Fire Inspector I — Exam 66, 2024 code year",
    sourceName:
      "ICC Store — “2024 Fire Inspector I - 66 Study Guide (Online Self-Paced)” (Item #19500ONL38724)",
    sourceUrl:
      "https://shop.iccsafe.org/2024-fire-inspector-i-66-study-guide-online-self-paced.html",
    sourceDate: "2024 (edition of record)",
    verifiedDate: V,
  },
  {
    id: "gov-exam66-cycles",
    claim:
      "ICC runs Exam 66's code years concurrently: the Exam Catalog holds one listing for the exam, and the candidate selects the Code Year — ICC's Support Portal states that time and number of questions do not change, and the references reflect the code year the candidate chooses.",
    subject: "ICC Fire Inspector I — Exam 66, code-year selection",
    sourceName: "ICC Support Portal — “Using the Exam Catalog”",
    sourceUrl:
      "https://support.iccsafe.org/ht_kb/assessment-center/using-the-exam-catalog/",
    sourceDate: "n.d. (live page)",
    verifiedDate: V,
  },
  {
    id: "gov-exam66-jurisdiction",
    claim:
      "Which code year a candidate needs is a jurisdiction question: ICC's credentialing leadership advises candidates to check with their local jurisdiction to understand the specific certification requirements for their area, as these can vary.",
    subject: "ICC Fire Inspector I — Exam 66, which code year",
    sourceName:
      "ICC Building Safety Journal — “Ask Me Anything: Your Questions About ICC Certifications and More, Answered” (Autumn Saylor, Vice President of ICC Credentialing)",
    sourceUrl:
      "https://www.iccsafe.org/building-safety-journal/bsj-dives/ask-me-anything-your-questions-about-icc-certifications-and-more-answered/",
    sourceDate: "n.d. (live page)",
    verifiedDate: V,
  },
  {
    id: "gov-exam67",
    claim:
      "ICC Exam 67 (Fire Inspector II) at the 2021 code year keys to the 2021 code cycle: ICC's own study guide for the exam lists the 2021 International Building Code (IBC), the 2021 International Fire Code (IFC), and IFSTA Fire Inspection and Code Enforcement, 9th edition as its necessary publications.",
    subject: "ICC Fire Inspector II — Exam 67",
    sourceName: "ICC Store — “2021 Fire Inspector II - 67 Study Guide (Online Self-Paced)”",
    sourceUrl:
      "https://shop.iccsafe.org/training/2021-fire-inspector-ii-67-study-guide-online-self-paced.html",
    sourceDate: "2021 (edition of record)",
    verifiedDate: V,
  },
  /* ET-1 closing cure (Oct 26, 2026 — ET-1 Closing Catalog Read
   * Addendum; Update Register U-7 watch discharged): Exam 67 also
   * runs TWO code years concurrently — the live-browser closing
   * read of the Exam Catalog's single "Fire Inspector II - 67"
   * listing found the Code Year dropdown offering 2021 and 2024,
   * and read the 2024 reference set from the listing itself. The
   * three rows below carry the 2024 cycle, the candidate-selection
   * mechanism, and the jurisdiction line, in the Audit §2 cure
   * shape. No row states which code year any candidate needs — no
   * source read authorizes a state- or AHJ-specific adoption
   * claim. */
  {
    id: "gov-exam67-2024",
    claim:
      "ICC Exam 67 (Fire Inspector II) at the 2024 code year keys to the 2024 code cycle: the Exam Catalog listing for the exam, read at Code Year 2024, lists as its references the 2024 International Fire Code (IFC), the 2024 International Building Code (IBC), and IFSTA Fire Inspection and Code Enforcement, 9th edition.",
    subject: "ICC Fire Inspector II — Exam 67, 2024 code year",
    sourceName: "ICC — Exam Catalog, “Fire Inspector II - 67” listing (Code Year 2024)",
    sourceUrl: "https://www.iccsafe.org/certification-exam-catalog/",
    sourceDate: "2024 (edition of record)",
    verifiedDate: V,
  },
  {
    id: "gov-exam67-cycles",
    claim:
      "ICC runs Exam 67's code years concurrently: the Exam Catalog holds one listing for the exam, and the candidate selects the Code Year — ICC's Support Portal states that time and number of questions do not change, and the references reflect the code year the candidate chooses.",
    subject: "ICC Fire Inspector II — Exam 67, code-year selection",
    sourceName: "ICC Support Portal — “Using the Exam Catalog”",
    sourceUrl:
      "https://support.iccsafe.org/ht_kb/assessment-center/using-the-exam-catalog/",
    sourceDate: "n.d. (live page)",
    verifiedDate: V,
  },
  {
    id: "gov-exam67-jurisdiction",
    claim:
      "Which code year a candidate needs is a jurisdiction question: ICC's credentialing leadership advises candidates to check with their local jurisdiction to understand the specific certification requirements for their area, as these can vary.",
    subject: "ICC Fire Inspector II — Exam 67, which code year",
    sourceName:
      "ICC Building Safety Journal — “Ask Me Anything: Your Questions About ICC Certifications and More, Answered” (Autumn Saylor, Vice President of ICC Credentialing)",
    sourceUrl:
      "https://www.iccsafe.org/building-safety-journal/bsj-dives/ask-me-anything-your-questions-about-icc-certifications-and-more-answered/",
    sourceDate: "n.d. (live page)",
    verifiedDate: V,
  },
  {
    id: "gov-cfi",
    claim:
      "The NFPA Certified Fire Inspector (CFI) is based on the 2024 edition of NFPA 1030. Its open-book exam references are NFPA 1 (2024), NFPA 13 (2022), NFPA 25 (2023), NFPA 72 (2022), NFPA 101 (2024), and the IFSTA Fire Inspection and Code Enforcement Manual, 9th edition; the exam is 72 questions in 3 hours, with a 17-activity practicum (4 administration, 2 legal, 8 field inspection, 3 plans review). The printed codes and the printed FICE manual are the allowed exam-room references under the governing Overview; FICE is a preparation source and an allowed in-room reference; items key to the five codes.",
    subject: "NFPA Certified Fire Inspector (CFI)",
    sourceName: "NFPA — CFI Program Overview 2025",
    sourceUrl:
      "https://www.nfpa.org/-/media/Project/Storefront/Catalog/Files/Certification/CFI/CFI-Program-Overview-2025.pdf",
    sourceDate: "2025",
    verifiedDate: V,
  },
  {
    id: "gov-1031",
    claim:
      "NFPA 1031's current edition, 2014, is its last published edition as a stand-alone standard: NFPA has combined NFPA 1031 into the consolidated standard NFPA 1030.",
    subject: "NFPA 1031 (legacy fire inspector standard)",
    sourceName: "NFPA — NFPA 1031 Standard Development page",
    sourceUrl: "https://www.nfpa.org/en/codes-and-standards/nfpa-1031-standard-development/1031",
    sourceDate: "n.d. (live page)",
    verifiedDate: V,
  },
  {
    id: "gov-1010",
    claim:
      "NFPA 1010's current edition is 2024. It consolidates NFPA 1001, NFPA 1002, NFPA 1003, and NFPA 1005, and carries the Firefighter I and Firefighter II job performance requirements.",
    subject: "Firefighter I / Firefighter II",
    sourceName: "NFPA — NFPA 1010 Standard Development page",
    sourceUrl: "https://www.nfpa.org/en/codes-and-standards/nfpa-1010-standard-development/1010",
    sourceDate: "n.d. (live page)",
    verifiedDate: V,
  },
  {
    id: "gov-emt",
    claim:
      "NREMT's current EMT examination is the updated examination that launched on April 7, 2025. Its test plan is based on the 2023 BLS Practice Analysis, runs 70–120 items, and weights five domains: Primary Assessment 39–43%, Scene Size-Up and Safety 15–19%, Patient Treatment and Transport 20–24%, Operations 10–14%, and Secondary Assessment 5–9%.",
    subject: "NREMT EMT",
    sourceName: "NREMT — “EMR and EMT Certification Examinations”",
    sourceUrl: "https://nremt.org/Pages/Examinations/EMR-and-EMT-Certification-Examinations",
    sourceDate: "n.d. (live page; the launch date is stated on the page)",
    verifiedDate: V,
  },
  {
    id: "gov-470",
    claim:
      "NFPA 470's current edition is 2022. It consolidates NFPA 472, NFPA 473, and NFPA 1072, and carries the hazardous materials responder competencies at the Awareness and Operations levels.",
    subject: "Hazardous Materials — Awareness / Operations",
    sourceName: "NFPA — NFPA 470 Standard Development page",
    sourceUrl: "https://www.nfpa.org/en/codes-and-standards/nfpa-470-standard-development/470",
    sourceDate: "n.d. (live page)",
    verifiedDate: V,
  },

  /* ------------------------------------------------------------ *
   * A CYCLE BEHIND — named products keyed to older editions,     *
   * read from each seller's own page. Facts only: what the       *
   * seller's page says the course is based on. No adjectives.    *
   * ------------------------------------------------------------ */
  {
    id: "behind-wc3-fi1",
    claim:
      "West Coast Code Consultants' (WC³) Academy Fire Inspector I course is based on the 2015 International Fire Code (IFC) and the 2015 International Building Code (IBC).",
    subject: "WC³ Academy — Fire Inspector I course",
    sourceName: "WC³ Academy — course catalog (West Coast Code Consultants)",
    sourceUrl: "https://www.pathlms.com/wc3-academy/courses?per_page=30",
    sourceDate: "n.d. (live catalog)",
    verifiedDate: V,
  },
  {
    id: "behind-wc3-fi2",
    claim:
      "West Coast Code Consultants' (WC³) Academy Fire Inspector II course is based on the 2015 International Fire Code (IFC) and the 2015 International Building Code (IBC).",
    subject: "WC³ Academy — Fire Inspector II course",
    sourceName: "WC³ Academy — course catalog (West Coast Code Consultants)",
    sourceUrl: "https://www.pathlms.com/wc3-academy/courses?per_page=30",
    sourceDate: "n.d. (live catalog)",
    verifiedDate: V,
  },
  {
    id: "behind-vfa-cfi1",
    claim:
      "Virtual Fire Academy's Certified Fire Inspector I (CFI-1) course is based on NFPA 1031, and its recommended code set is the 2018 NFPA 1, 2016 NFPA 13, 2017 NFPA 25, 2016 NFPA 72, and 2018 NFPA 101.",
    subject: "Virtual Fire Academy — CFI-1 course",
    sourceName: "Virtual Fire Academy — Certified Fire Inspector I (CFI-1) course page",
    sourceUrl: "https://learn.virtualfireacademy.com/courses/CFI-1",
    sourceDate: "n.d. (live page)",
    verifiedDate: V,
  },

  /* ------------------------------------------------------------ *
   * THE DESK'S OWN FACTS — evidenced by the estate itself: its   *
   * published copy and its adopted policy of record.             *
   * ------------------------------------------------------------ */
  {
    id: "desk-original",
    claim:
      "All Prevention Desk practice questions are original. No Desk product is a dump or a set of recycled questions.",
    subject: "The Prevention Desk — originality",
    sourceName: "The Prevention Desk — Legal page, About statement",
    sourceUrl: "/legal#about",
    sourceDate: "n.d. (live page)",
    verifiedDate: V,
  },
  {
    id: "desk-cited",
    claim:
      "Every Prevention Desk question carries a source citation where a code section or standard governs — the code section, the standard, or the clinical guideline it was written from. Questions on inspection practice and terminology, where no code section governs, carry no citation rather than one the Desk could not stand behind.",
    subject: "The Prevention Desk — citation discipline",
    sourceName: "The Prevention Desk — Legal page, About statement",
    sourceUrl: "/legal#about",
    sourceDate: "n.d. (live page)",
    verifiedDate: V,
  },
  {
    id: "desk-keying-icc",
    claim:
      "The Prevention Desk's Fire Inspector I and Fire Inspector II prep keys to the 2021 IFC/IBC — the editions Exams 66 and 67 test on at the 2021 code year.",
    subject: "The Prevention Desk — ICC desk keying",
    sourceName: "The Prevention Desk — Fire Inspector I and II desks (exam facts of record)",
    sourceUrl: "/cert/fi1",
    sourceDate: "n.d. (live pages)",
    verifiedDate: V,
  },
  {
    id: "desk-keying-cfi",
    claim:
      "The Prevention Desk's Certified Fire Inspector desk is named for the current CFI credential under NFPA 1030 (2024), and the prep on it is labeled CFI-I — the legacy program's name. The CFI bank is pre-re-base, keyed to the prior NFPA 1031 basis, and is not sold until the NFPA 1030 (2024) re-base flip (Review 002 Decision 1, Oct 26, 2026).",
    subject: "The Prevention Desk — CFI desk keying",
    sourceName: "The Prevention Desk — Certified Fire Inspector desk (copy of record)",
    sourceUrl: "/cert/cfi",
    sourceDate: "n.d. (live page)",
    verifiedDate: V,
  },
  {
    id: "desk-keying-ff",
    claim:
      "The Prevention Desk's Firefighter I and Firefighter II prep is keyed to the NFPA 1010 (2024) job performance requirements.",
    subject: "The Prevention Desk — Firefighter desk keying",
    sourceName: "The Prevention Desk — Firefighter I and II desks (exam facts of record)",
    sourceUrl: "/cert/ff1",
    sourceDate: "n.d. (live pages)",
    verifiedDate: V,
  },
  {
    id: "desk-keying-emt",
    claim:
      "The Prevention Desk's EMT prep is built on the same five domains as NREMT's current test plan: Scene Size-Up and Safety, Primary Assessment, Secondary Assessment, Patient Treatment and Transport, and Operations.",
    subject: "The Prevention Desk — EMT desk keying",
    sourceName: "The Prevention Desk — EMT desk (domains of record)",
    sourceUrl: "/cert/emt",
    sourceDate: "n.d. (live page)",
    verifiedDate: V,
  },
  {
    id: "desk-keying-hazmat",
    claim:
      "The Prevention Desk's HazMat desks key to NFPA 470 (2022) — Awareness and Operations — with the DOT Emergency Response Guidebook as the responder's reference tool.",
    subject: "The Prevention Desk — HazMat desk keying",
    sourceName: "The Prevention Desk — HazMat Awareness desk (facts of record)",
    sourceUrl: "/cert/hazmat-awareness",
    sourceDate: "n.d. (live page)",
    verifiedDate: V,
  },
  {
    id: "desk-corrections",
    claim:
      "Anyone can challenge any Prevention Desk item, free, with no limit. The Desk acknowledges a challenge within 2 business days and decides within 10 business days; if a first check shows the item's citation does not clearly support the keyed answer, the item is pulled from scoring while the review finishes; and corrections are posted to a public corrections log — date, item, track, and what changed.",
    subject: "The Prevention Desk — corrections process",
    sourceName: "The Prevention Desk — Corrections Policy, adopted October 24, 2026",
    sourceUrl: "/legal#corrections",
    sourceDate: "2026-10-24",
    verifiedDate: V,
  },
  {
    id: "desk-affiliation",
    claim:
      "The Prevention Desk is an independent study-material business. It is not affiliated with, endorsed by, or sponsored by the International Code Council (ICC), the National Fire Protection Association (NFPA), or the National Registry of Emergency Medical Technicians (NREMT).",
    subject: "The Prevention Desk — affiliation",
    sourceName: "The Prevention Desk — Legal page, Affiliation statement",
    sourceUrl: "/legal#affiliation",
    sourceDate: "n.d. (live page)",
    verifiedDate: V,
  },

  /* ------------------------------------------------------------ *
   * THE EXAM BODIES' OWN RULES — what makes reproduced exam      *
   * content what it is, in the bodies' own documents.            *
   * ------------------------------------------------------------ */
  {
    id: "rule-nremt",
    claim:
      "NREMT states that all of its cognitive examination materials are copyrighted. Candidates are not permitted to disclose or discuss information about the exam questions or answers with anyone, including instructors — including posting or discussing questions on the internet — and reconstructing exam items from memory is prohibited. NREMT reserves the right to terminate a certification and invalidate examination results for violations.",
    subject: "NREMT — examination security",
    sourceName: "NREMT — Examination Administration Policies (Cognitive Exam Policies)",
    sourceUrl: "https://www.nremt.org/Policies/Examination-Policies/Cognitive-Exam-Policies",
    sourceDate: "n.d. (live page)",
    verifiedDate: V,
  },
  {
    id: "rule-icc",
    claim:
      "ICC's exam-challenge process is built so candidates never need to record a question: ICC's credentialing team states that a candidate is not expected to remember the full question, take notes, or provide exact wording — staff can see which questions were presented and identify the item from a few key words — a process ICC says maintains the security and integrity of the exam environment.",
    subject: "ICC — examination security",
    sourceName:
      "ICC Building Safety Journal — “Ask Me Anything” (Autumn Saylor, Vice President of ICC Credentialing)",
    sourceUrl:
      "https://www.iccsafe.org/building-safety-journal/bsj-dives/ask-me-anything-your-questions-about-icc-certifications-and-more-answered/",
    sourceDate: "n.d. (live page)",
    verifiedDate: V,
  },
];

export function claimById(id: string): SourceClaim {
  const c = FEED_CLAIMS.find((x) => x.id === id);
  if (!c) throw new Error(`source-facts: unknown claim id ${id}`);
  return c;
}

/* ------------------------------------------------------------ *
 * #35 — THE EDITION CHECKER'S EXAM TABLE.                      *
 * Framing lines in the UI are the surface's own words; every   *
 * factual sentence it prints is a feed claim, referenced here  *
 * by id so the harness can prove nothing else crept in.        *
 * ------------------------------------------------------------ */
export interface CheckerExam {
  id: string;
  label: string;
  /** Desk this exam belongs to (the door the checker sits on). */
  deskHref: string;
  governing: string[];
  behind: { claimId: string; product: string }[];
  desk: string[];
}

export const CHECKER_EXAMS: CheckerExam[] = [
  {
    id: "fi1",
    label: "Fire Inspector I — ICC Exam 66",
    deskHref: "/cert/fi1",
    governing: ["gov-exam66", "gov-exam66-2024", "gov-exam66-cycles", "gov-exam66-jurisdiction"],
    behind: [{ claimId: "behind-wc3-fi1", product: "WC³ Academy — Fire Inspector I" }],
    desk: ["desk-keying-icc"],
  },
  {
    id: "fi2",
    label: "Fire Inspector II — ICC Exam 67",
    deskHref: "/cert/fi2",
    governing: ["gov-exam67", "gov-exam67-2024", "gov-exam67-cycles", "gov-exam67-jurisdiction"],
    behind: [{ claimId: "behind-wc3-fi2", product: "WC³ Academy — Fire Inspector II" }],
    desk: ["desk-keying-icc"],
  },
  {
    id: "cfi",
    label: "Certified Fire Inspector — NFPA CFI",
    deskHref: "/cert/cfi",
    governing: ["gov-cfi", "gov-1031"],
    behind: [{ claimId: "behind-vfa-cfi1", product: "Virtual Fire Academy — CFI-1" }],
    desk: ["desk-keying-cfi"],
  },
  {
    id: "ff1",
    label: "Firefighter I",
    deskHref: "/cert/ff1",
    governing: ["gov-1010"],
    behind: [],
    desk: ["desk-keying-ff"],
  },
  {
    id: "ff2",
    label: "Firefighter II",
    deskHref: "/cert/ff2",
    governing: ["gov-1010"],
    behind: [],
    desk: ["desk-keying-ff"],
  },
  {
    id: "emt",
    label: "EMT — NREMT",
    deskHref: "/cert/emt",
    governing: ["gov-emt"],
    behind: [],
    desk: ["desk-keying-emt"],
  },
  {
    id: "hazmat",
    label: "Hazardous Materials — Awareness / Operations",
    deskHref: "/cert/hazmat-awareness",
    governing: ["gov-470"],
    behind: [],
    desk: ["desk-keying-hazmat"],
  },
];

/* ------------------------------------------------------------ *
 * #41 — THE COMPARISON PAGE'S CLAIM SET, in page order.        *
 * ------------------------------------------------------------ */
export const COMPARISON_CLAIM_IDS: string[] = [
  "rule-nremt",
  "rule-icc",
  "desk-cited",
  "desk-keying-icc",
  "desk-keying-cfi",
  "desk-keying-ff",
  "desk-keying-emt",
  "desk-keying-hazmat",
  "desk-original",
  "desk-corrections",
];

/* ------------------------------------------------------------ *
 * #36 — llms.txt, GENERATED from this feed.                    *
 * The factual lines below are feed claims printed verbatim;    *
 * the rest is framing (what the site is, where its pages are). *
 * N-05: no prices anywhere in this file — llms.txt is not one  *
 * of the four public price surfaces, so it carries none.       *
 * ------------------------------------------------------------ */
const LLMS_CLAIM_IDS: string[] = [
  "gov-exam66",
  "gov-exam66-2024",
  "gov-exam66-cycles",
  "gov-exam66-jurisdiction",
  "gov-exam67",
  "gov-exam67-2024",
  "gov-exam67-cycles",
  "gov-exam67-jurisdiction",
  "gov-cfi",
  "gov-1031",
  "gov-1010",
  "gov-emt",
  "gov-470",
  "desk-cited",
  "desk-corrections",
  "desk-affiliation",
];

export function buildLlmsTxt(): string {
  const lines: string[] = [
    "# The Prevention Desk",
    "",
    "> Exam preparation for fire-service certifications, built from the code up: original questions with source citations, keyed to the editions the exams use. The Prevention Desk is an independent study-material business at thepreventiondesk.com.",
    "",
    "## What the exams key to — verified from the exam bodies' own surfaces, October 26, 2026",
    "",
  ];
  for (const id of LLMS_CLAIM_IDS.slice(0, 13)) {
    const c = claimById(id);
    lines.push(`- ${c.claim} (Source: ${c.sourceName}, ${c.sourceUrl})`);
  }
  lines.push(
    "",
    "## How this Desk's material is made and corrected",
    "",
  );
  for (const id of LLMS_CLAIM_IDS.slice(13)) {
    const c = claimById(id);
    lines.push(`- ${c.claim} (Source: ${c.sourceName}, ${c.sourceUrl})`);
  }
  lines.push(
    "",
    "## Key pages",
    "",
    "- Home: https://thepreventiondesk.com/",
    "- Products: https://thepreventiondesk.com/products",
    "- Edition checker — is this edition current?: https://thepreventiondesk.com/edition-checker",
    "- Exam dumps vs. the Desk — checkable facts: https://thepreventiondesk.com/dump-vs-desk",
    "- Legal — privacy, terms, refunds, corrections: https://thepreventiondesk.com/legal",
    "- Fire Inspector I desk: https://thepreventiondesk.com/cert/fi1",
    "- Fire Inspector II desk: https://thepreventiondesk.com/cert/fi2",
    "- Certified Fire Inspector desk: https://thepreventiondesk.com/cert/cfi",
    "- Firefighter I desk: https://thepreventiondesk.com/cert/ff1",
    "- Firefighter II desk: https://thepreventiondesk.com/cert/ff2",
    "- EMT desk: https://thepreventiondesk.com/cert/emt",
    "- HazMat Awareness desk: https://thepreventiondesk.com/cert/hazmat-awareness",
    "- HazMat Operations desk: https://thepreventiondesk.com/cert/hazmat-operations",
    "",
  );
  return lines.join("\n");
}
