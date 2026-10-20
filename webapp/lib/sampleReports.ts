import type { CertSlug } from "./types";

/**
 * Published sample Desk Check reports (Proof Plan, Build B).
 *
 * Each entry is the output of ONE recorded run of the live free sample,
 * recorded question-by-question in
 * hidden_files/Sample Report Run Record - <CERT> - <date>.md.
 *
 * REGENERABILITY RULE: replaying the recorded answers through the current
 * diagnostic must reproduce this data exactly. If the diagnostic or the
 * report template changes, regenerate from the record in the same build —
 * or take the artifact down until it is. Never hand-edit these numbers.
 *
 * EMT history: this entry was held until Oct 17, 2026, when the regenerated
 * bank carrying the current NREMT test-plan domain labels was imported
 * (before that, the bank carried a single placeholder domain bucket and no
 * honest per-domain EMT report could exist). Both entries were regenerated
 * again later on Oct 17, 2026, after Assembly A + Wave 1 (EMT, n=90) and
 * FF-I Wave 1 (n=100) re-drew the samples, and again on Oct 18, 2026,
 * after the Wave 2 Integration (both banks n=150) re-drew them once more —
 * see the run records of those dates. Never re-skin one cert's report as
 * another's.
 */
export interface SampleReportData {
  cert: CertSlug;
  /** Run date as printed on the artifact (date only — no timestamps). */
  runDate: string;
  score: number;
  total: number;
  /** The verdict sentence exactly as the live end screen renders this state. */
  verdictSentence: string;
  domains: { domain: string; correct: number; total: number }[];
  strongest: string;
  weakest: string;
}

export const SAMPLE_REPORTS: Partial<Record<CertSlug, SampleReportData>> = {
  emt: {
    cert: "emt",
    runDate: "Oct 18, 2026",
    score: 10,
    total: 15,
    verdictSentence: "Close. The breakdown below is your study map.",
    domains: [
      { domain: "Primary Assessment", correct: 6, total: 6 },
      { domain: "Patient Treatment & Transport", correct: 2, total: 3 },
      { domain: "Operations", correct: 1, total: 2 },
      { domain: "Secondary Assessment", correct: 1, total: 1 },
      { domain: "Scene Size-Up & Safety", correct: 0, total: 3 },
    ],
    strongest: "Primary Assessment",
    weakest: "Scene Size-Up & Safety",
  },
  ff1: {
    cert: "ff1",
    runDate: "Oct 18, 2026",
    score: 10,
    total: 15,
    verdictSentence: "Close. The breakdown below is your study map.",
    domains: [
      { domain: "Area 1 — Fire Department Organization & Communication", correct: 1, total: 1 },
      { domain: "Area 2 — Fire Behavior", correct: 2, total: 2 },
      { domain: "Area 3 — Building Construction", correct: 0, total: 1 },
      { domain: "Area 4 — PPE & SCBA", correct: 1, total: 1 },
      { domain: "Area 5 — Ladders", correct: 0, total: 1 },
      { domain: "Area 6 — Hose, Water Supply & Fire Streams", correct: 1, total: 2 },
      { domain: "Area 7 — Ventilation", correct: 1, total: 1 },
      { domain: "Area 8 — Search & Rescue", correct: 1, total: 1 },
      { domain: "Area 9 — Fire Suppression, Overhaul & Salvage", correct: 0, total: 1 },
      { domain: "Area 10 — Forcible Entry Basics", correct: 1, total: 1 },
      { domain: "Area 11 — Ropes & Knots", correct: 1, total: 1 },
      { domain: "Area 12 — Hazardous Materials Awareness Interface", correct: 0, total: 1 },
      { domain: "Area 13 — Fire & Life-Safety Basics", correct: 1, total: 1 },
    ],
    strongest: "Area 1 — Fire Department Organization & Communication",
    weakest: "Area 3 — Building Construction",
  },
};
