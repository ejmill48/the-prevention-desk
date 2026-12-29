import type { CertSlug } from "@/lib/types";
import Link from "next/link";

/**
 * The accuracy-proof block (Proof Plan, Build C): "Checked against the
 * current standard." Fixed lines, plus exactly ONE evidence line chosen
 * per surface from the spec's list. Every line names a checkable artifact
 * and traces to a dated internal file (Proof Plan evidence rules 1–5).
 *
 * EMT's evidence line is LIVE: its gate event is recorded — Eric approved
 * EMT Assembly A with the full Desk Packet on Oct 17, 2026 ("Do what you
 * recommend"; the bank was assembled to the current test plan, every
 * domain inside its published band — EMT Remap Report). AccuracyProof
 * carried the stale gate comment (and no line) until Hunt 3 (H3-05,
 * Oct 19, 2026); the static surface had rendered the line since Oct 17.
 *
 * "inspector2021" (Exam-Edition Tab build, Oct 19, 2026; finding N-1 of
 * the Exam 66 2024 Delta Audit): the FI-I card names the editions it was
 * verified against — the generic "current edition" sentence names
 * neither code year and reads as the newest, while Exam 66 now lists in
 * two. The Exam-66-specific pointer prints only on FI-I.
 *
 * "inspector2021fi2" + "cfi" (Full-Team Sweep SW-33/SW-34, Oct 19, 2026):
 * the sweep filed the same defect on the sibling desks — FI-II's card
 * also named neither edition over a 2021 bank, and the CFI page carried
 * the generic "current edition" line over the legacy CFI-I shelf. FI-II
 * now gets the 2021-scoped card (no edition tab, no Exam 66 pointer —
 * that fence stands), and CFI gets the scoped legacy-shelf card that
 * mirrors the static twin: NFPA 1031 (2014), the 2021 code set, IFSTA
 * FICE 8th edition. Per-desk scoped text, one edition language.
 *
 * "ff2" (Hunt 3, H3-04, Oct 19, 2026): FF-II's card named no edition on
 * either surface while two firefighter editions are live. The line names
 * the bank's actual basis — NFPA 1010 (2024), Chapter 7 — exactly what
 * its facts strip and bank header already state. (The card headline
 * stays generic: the edition-named headline variant is reserved for
 * two-edition forks like Exam 66's; FF-II has one basis, now printed.)
 */

const INSPECTOR_LINE =
  "The 2021 IFC renumbered its own enforcement sections. Material written to older editions still cites the dead numbers — this bank cites the current ones: stop work orders at §113.2, not the old §111.";

const FF1_LINE =
  "This bank is written to NFPA 1010 (2024).";

const FF2_LINE =
  "This bank is written to NFPA 1010 (2024), Chapter 7 — the Firefighter II job performance requirements.";

const EMT_LINE =
  "This bank is built on the NREMT test plan that launched April 7, 2025 — Scene Size-Up & Safety, Primary Assessment, Secondary Assessment, Patient Treatment & Transport, Operations — with every domain inside the exam's published weight bands.";

export type AccuracyEvidence = "inspector" | "inspector2021" | "inspector2021fi2" | "cfi" | "ff1" | "ff2" | "emt" | null;

export function evidenceForCert(cert: CertSlug): AccuracyEvidence {
  if (cert === "fi1") return "inspector2021";
  if (cert === "fi2") return "inspector2021fi2";
  if (cert === "cfi") return "cfi";
  if (cert === "ff1") return "ff1";
  if (cert === "ff2") return "ff2";
  if (cert === "emt") return "emt";
  return null;
}

export default function AccuracyProof({ evidence }: { evidence: AccuracyEvidence }) {
  const line =
    evidence === "inspector" || evidence === "inspector2021" || evidence === "inspector2021fi2"
      ? INSPECTOR_LINE
      : evidence === "ff1"
        ? FF1_LINE
        : evidence === "ff2"
          ? FF2_LINE
          : evidence === "emt"
            ? EMT_LINE
            : null;
  if (evidence === "inspector2021fi2") {
    return (
      <div className="card" style={{ marginBottom: 18 }}>
        <span className="status">Accuracy</span>
        <h3>Checked against the 2021 editions.</h3>
        <p>
          Every rationale in this bank carries its citation — the code section or standard
          behind the answer — and every citation was verified against the 2021 IFC and 2021
          IBC before this bank shipped.
        </p>
        {/* G-15 carry-over 11 (baked-desk retirement, Oct 30, 2026):
            the baked FI-II desk's timed-bank citation paragraph,
            carried — with its count conformed to the timed bank of
            record: 102 questions since the IBC pool landing
            (Oct 22, 2026; the 50 the baked bytes named is the Timed
            Run's served size, not the bank). */}
        <p style={{ marginTop: 8 }}>
          The desk&apos;s second bank — the 102 timed questions behind the Timed Run —
          carries its citations the same way wherever a code section or standard governs
          the answer. A handful of its questions test inspection practice and terminology,
          where no code section governs; those rationales carry no citation rather than
          one we couldn&apos;t stand behind.
        </p>
        {line && <p style={{ marginTop: 8 }}>{line}</p>}
      </div>
    );
  }
  if (evidence === "cfi") {
    return (
      <div className="card" style={{ marginBottom: 18 }}>
        <span className="status">Accuracy</span>
        <h3>Checked against the standard this exam tests.</h3>
        <p>
          Every rationale in this bank carries its citation — the code section or standard
          behind the answer — and every citation was verified against the standard this
          exam tests before this bank shipped: NFPA 1030 (2024), the exam&apos;s reference
          set (NFPA 1, 13, 25, 72, 101), and IFSTA&apos;s Fire Inspection and Code
          Enforcement, 9th edition. This bank is keyed to the current CFI — the
          re-base landed Nov 9, 2026.
        </p>
      </div>
    );
  }
  if (evidence === "inspector2021") {
    return (
      <div className="card" style={{ marginBottom: 18 }}>
        <span className="status">Accuracy</span>
        <h3>Checked against the 2021 editions.</h3>
        <p>
          Every rationale in this bank carries its citation wherever a code section governs
          — the code section or standard behind the answer — and every citation was verified
          against the 2021 IFC and 2021 IBC before this bank shipped. The handful that test
          practice and terminology carry none, rather than one we couldn&apos;t stand behind.
          Sitting the 2024 code-year Exam 66 instead? See{" "}
          <Link href="#edition-tab">which code year to book</Link> before you buy.
        </p>
        {line && <p style={{ marginTop: 8 }}>{line}</p>}
      </div>
    );
  }
  return (
    <div className="card" style={{ marginBottom: 18 }}>
      <span className="status">Accuracy</span>
      <h3>Checked against the current standard.</h3>
      <p>
        Every rationale in this bank carries its citation wherever a code section governs —
        the code section, the standard, or the clinical guideline behind the answer — and
        every citation was verified against the current edition before this bank shipped.
        The handful that test practice and terminology carry none, rather than one we
        couldn&apos;t stand behind.
      </p>
      {line && <p style={{ marginTop: 8 }}>{line}</p>}
    </div>
  );
}
