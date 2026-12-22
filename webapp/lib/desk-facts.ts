import { hazmatBankFor, sampleFor } from "./questions";
import type { CertSlug } from "./types";

/**
 * DESK FACTS for the selling faces (SS-011 counts · SS-017
 * editions): the counts and the dated keying the product faces
 * must answer with — question (ii) "how many questions" and
 * question (iii) "which editions and standards" of QA's
 * six-question grade.
 *
 * THE SINGLE SOURCE IS THE DIVISION'S SELLING-FACE FACTS SHEET
 * (files/Research Innovation Growth Division - Selling-Face
 * Facts Sheet (SS-011 Counts, SS-017 Editions) - 2026-11-04.md),
 * charged by the seat as the one source for these figures.
 * Every figure below is LIFTED from that sheet with its state,
 * never derived — the sheet's state law: a count without its
 * state is not a fact of record, and where a count differs by
 * state, the face prints the state the sheet names. FF-I's
 * line was conformed on the seat's ruling (Nov 4, 2026):
 * LIVE names the live file. The sheet as conformed carries
 * FF-I at 158 LIVE, stated in composition — 149 base
 * (ff1-001…150 banked, ff1-143 held out by Eric's ruling)
 * + 9 growth (the Forcible Entry items ff1-fe-001…008 ·
 * fe-010, installed under Fire 5) — counted first-hand from
 * the live bank file (sha256 b8a1b0c1…). The faces print
 * 158 LIVE, and wherever the count prints in full the
 * composition statement rides with it.
 *
 * COUNT SUPERSEDED (Nov 15, 2026, QA Run 556 adjudication,
 * counted first-hand from the live bank file by QA and
 * re-counted by App): the bank now stands at **161 LIVE —
 * 152 base + 9 growth**: the base cohort is ff1-001…150
 * banked with ff1-143 still held out (149) PLUS the three
 * FIXED-15 route-B additions ff1-292 · ff1-293 · ff1-294
 * (152); the growth cohort is unchanged at 9. Bank file
 * sha256 e1b1b3ae…. Both printings below (the composition
 * line and the bank line) carry 161 in this composition;
 * the sheet-of-record conform is the Division's to file.
 *
 * COUNT SUPERSEDED AGAIN (Nov 26, 2026, the staged-pools
 * reconciliation of record, PLI's filing, verified first-hand
 * at QA and App): the bank now stands at **202 LIVE — 158
 * conformed + 44 growth** banked through the PLI-gated growth
 * programme. Bank file sha256 2116330d…. Both printings below
 * carry 202 in this composition (the bank line in its
 * "158 base + 44 growth" decomposition); the Nov 15 paragraph
 * above stands as history, superseded.
 *
 * NO ESTATE TOTAL PRINTS: the sheet carries none (the Coverage
 * Map's 746 BANKED spans a wider corpus — a different
 * referent), and a face needing a figure the sheet does not
 * carry prints none. Driver/Operator prints no count (its 50
 * stand as DRAFTS), CFPS has no bank of record, CFRI is
 * 0 / NOT BUILT — no face in this module's territory sells any
 * of them, and none states a figure for them.
 *
 * THE SERVED SAMPLE COUNTS are the one computed limb: they
 * resolve from the sample machinery itself (sampleFor in
 * lib/questions), whose hold set is the disclosure's truth
 * source (SS-013 / SS-018 / SS-019).
 */

const KEYING_BY_CERT: Record<CertSlug, string> = {
  // The sheet's FF line: IFSTA Essentials of Fire Fighting, 8th
  // edition → NFPA 1010 (2024) — Eric's settled basis (S-1001,
  // Nov 6, 2026): Washington certifies FF-I/II to NFPA 1010,
  // with the SFMO skill sheets for each level; a packet that
  // still prints the old 1001 numbering is a print lag, taught
  // honestly, never the basis.
  ff1: "IFSTA Essentials of Fire Fighting, 8th edition — keyed to NFPA 1010 (2024), Chapter 6; Washington’s certification basis, with the SFMO skill sheets for Firefighter I",
  ff2: "IFSTA Essentials of Fire Fighting, 8th edition — keyed to NFPA 1010 (2024), Chapter 7; Washington’s certification basis, with the SFMO skill sheets for Firefighter II",
  // The inspector banks' citations of record are the 2021 cycle
  // (all 281 ICC citations; zero 2024) — the banks' keying is
  // 2021 IFC + 2021 IBC, with IFSTA FICE 9e as support text.
  fi1: "2021 IFC + 2021 IBC · IFSTA Fire Inspection and Code Enforcement, 9th edition",
  fi2: "2021 IFC + 2021 IBC · IFSTA Fire Inspection and Code Enforcement, 9th edition",
  // The settled CFI reference set (Nov 1): NFPA 1030 (2024)
  // Chapter 7 as the JPR source; NFPA 25 (2023) stands exactly
  // as keyed (exam basis); FICE 9e is prep text.
  cfi: "NFPA 1030 (2024), Chapter 7 · NFPA 1 (2024) · NFPA 13 (2022) · NFPA 25 (2023) · NFPA 72 (2022) · NFPA 101 (2024) · IFSTA FICE, 9th edition, as prep text",
  // No textbook edition stands as the EMT bank's edition of
  // record: the NREMT is the exam frame, and AHA Guidelines are
  // the standard of record for clinical content.
  emt: "the NREMT cognitive exam · AHA Guidelines are the standard of record for clinical content",
};

export function keyingFor(cert: CertSlug): string {
  return KEYING_BY_CERT[cert];
}

/** The 2024-code-year keying for the inspector certs. ICC runs
 *  Exams 66 and 67 at two code years concurrently, and the 2024
 *  year keys to the 2024 cycle — 2024 IFC + 2024 IBC, with IFSTA
 *  FICE 9e standing at both years (lib/source-facts, gov-exam66-
 *  2024 / gov-exam67-2024). A product sold as a 2024-code-year
 *  edition (its editionYear) prints this line; the banks' 2021
 *  citation record above stands untouched — this line names the
 *  edition the product is built for, the same statement the
 *  product's own edition note makes. (Cleanup cure, Dec 12,
 *  2026: the four served 2024-code-year ICC cards repeated the
 *  2021 line verbatim.) */
const KEYING_2024_BY_CERT: Partial<Record<CertSlug, string>> = {
  fi1: "2024 IFC + 2024 IBC · IFSTA Fire Inspection and Code Enforcement, 9th edition",
  fi2: "2024 IFC + 2024 IBC · IFSTA Fire Inspection and Code Enforcement, 9th edition",
};

export function keyingForEdition(
  cert: CertSlug,
  editionYear?: number | null,
): string {
  if (editionYear === 2024) {
    return KEYING_2024_BY_CERT[cert] ?? KEYING_BY_CERT[cert];
  }
  return KEYING_BY_CERT[cert];
}

/**
 * The count clause for a desk face — the sheet's figure with
 * its state, as the clause that follows "the bank holds".
 * FI-I's blueprint allocation is the sheet's own (18 / 71 / 35
 * / 15 across the four areas); FI-II's timed bank is a separate
 * figure and prints separately, never folded into the 56.
 */
const BANK_LINE_BY_CERT: Record<CertSlug, string> = {
  fi1: "139 questions across the four blueprint areas (18 · 71 · 35 · 15)",
  fi2: "56 questions — and the timed practice bank holds 102 more, counted as its own bank",
  cfi: "390 questions",
  ff1: "202 questions live — 158 base + 44 growth",
  ff2: "99 questions",
  emt: "150 questions",
};

export function bankLineFor(cert: CertSlug): string {
  return BANK_LINE_BY_CERT[cert];
}

/**
 * The count clause for /pricing's Exam System cards — the same
 * figures of record in the pricing face's compressed form.
 * FF-I prints its LIVE state; FI-II's timed 102 prints as its
 * own separate figure (the sheet's rule).
 */
const BANK_SHORT_BY_CERT: Record<CertSlug, string> = {
  fi1: "139 questions in the bank",
  fi2: "56 questions in the bank, and 102 in the timed practice bank",
  cfi: "390 questions in the bank",
  ff1: "202 questions live in the bank",
  ff2: "99 questions in the bank",
  emt: "150 questions in the bank",
};

export function bankShortFor(cert: CertSlug): string {
  return BANK_SHORT_BY_CERT[cert];
}

/**
 * Questions the track's free sample actually serves — computed
 * from the sample machinery (FF-I 14 under the ff1-143 hold ·
 * FF-II 14 under the SS-019 Q12 hold · every other track 15).
 */
export function sampleServedFor(cert: CertSlug): number {
  return sampleFor(cert).length;
}

/**
 * The HazMat Awareness desk's serving corpus (66 — the
 * Awareness half of the HazMat family's 116 serving items).
 * Computed from the loaded cleared corpus, which IS the
 * serving corpus of record (lib/questions, the Q-4 load note);
 * the Division's catalog pin states the same figure, SERVING.
 */
export function hazmatAwarenessBankCount(): number {
  return hazmatBankFor("hazmat-awareness").length;
}
