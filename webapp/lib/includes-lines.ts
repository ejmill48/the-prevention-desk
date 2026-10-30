import type { CertSlug } from "./types";

/**
 * The one-sentence includes lines (Pricing Simplification Move 4,
 * adopted Oct 28, 2026: includes print on every price card — one
 * sentence per product, no price moves). Each sentence is a faithful
 * one-sentence compression of the product's catalog `includes` of
 * record in lib/products.ts — nothing is promised here that the
 * catalog's own includes do not carry. Two surfaces consume this one
 * source so they can never disagree: /pricing (the full restatement,
 * C-1 Form A) prints the line on every price card, and the checkout
 * control (components/BuyButton) restates it at the purchase moment.
 *
 * Coverage: every product that carries a price card on /pricing or a
 * purchase control anywhere — the packet shelf, the bundles, PLUS,
 * crew, Sprint, the tool, and the seven owner-ladder rungs (whose
 * lines print only inside their owner-gated cards, per Move 2).
 * The Training Division membership joined coverage Oct 29, 2026
 * (B-4 conform — completing the /pricing restatement under C-1
 * Form A, on Money's recommendation): /pricing carries its price
 * card, so this map carries its line; it still has no purchase
 * control, so no checkout restates it, and its gated card on the
 * Training Division face still states its composition in prose.
 * Not covered, by construction: the diagnostic / field-mode grant
 * entries (non-orderable, no price, no checkout). The Retake Reset
 * joined coverage under Pricing Simplification Move 5 (Oct 28,
 * 2026): /pricing carries its card, and this map carries its line.
 */
const GUIDE_LINE =
  "Includes the domain-by-domain study guide, the flashcard deck for spaced reps, a code-citation index for every topic, and free updates for the life of the edition.";
const SYSTEM_LINE =
  "Includes the full question bank with explanations and citations, timed practice at real exam pace, per-domain score breakdowns, the Tool Roll readiness verdict on every run, and unlimited retakes with reshuffled questions.";
const UPGRADE_LINE =
  "Includes everything in the Exam System, unlocked automatically on your account.";
const PLUS_LINE =
  "Includes the PLUS games, the 50-question Timed Run for Fire Inspector II at real Exam 67 pace, the full FI-II Exam Bank flashcard deck, and the Tool Roll readiness verdict on every run.";

const GAUGE_LINE =
  "Includes a timed 50-question diagnostic drawn from the live bank, an automated score report mapped to the exam's domains, and the track's study map — weakest domains first.";
const CERTS: CertSlug[] = ["ff1", "emt", "ff2", "fi1", "fi2", "cfi"];
const GAUGE_TRACKS: CertSlug[] = ["ff1", "ff2", "emt", "fi1", "fi2"];

export const INCLUDES_LINE: Record<string, string> = {
  // The generated packet shelf (lib/products.ts certProducts): the
  // Guide and System includes are uniform across the six desks, and
  // the rung line restates the rungs' own two includes.
  ...Object.fromEntries(
    CERTS.flatMap((cert) => [
      [`${cert}-guide`, GUIDE_LINE],
      [`${cert}-system`, SYSTEM_LINE],
      [`${cert}-system-upgrade`, UPGRADE_LINE],
    ]),
  ),
  "fi2-guide-upgrade":
    "Includes the full Inspector II Study Guide + Flashcards, unlocked automatically on your account.",
  // The Gauge (adopted Oct 29, 2026): the door's line prints on its
  // /pricing card and at its purchase control; the completion
  // rung's line is the rung line — it prints only inside its
  // owner-gated cards, per Move 2, like every ladder rung.
  ...Object.fromEntries(
    GAUGE_TRACKS.flatMap((cert) => [
      [`${cert}-gauge`, GAUGE_LINE],
      [`${cert}-gauge-upgrade`, UPGRADE_LINE],
    ]),
  ),
  "guides-bundle":
    "Includes the Fire Inspector I Study Guide + Flashcards and the Fire Inspector II Study Guide + Flashcards.",
  "systems-bundle":
    "Includes the Fire Inspector I Exam System and the Fire Inspector II Exam System.",
  "career-track":
    "Includes the Fire Inspector I Guide + Exam System and the Fire Inspector II Guide + Exam System, plus owner pricing on future prevention titles.",
  "all-access":
    "Includes 6 Study Guides + 6 Exam Systems at the full shelf — Firefighter I & II, NREMT EMT, and Fire Inspector I & II confer at purchase, and the NFPA CFI-I Guide + Exam System joins every holder automatically at the NFPA 1030 (2024) re-base flip.",
  "fi2-exam-room-kit":
    "Includes the Fire Inspector II Study Guide + Flashcards and Exam System, the exact-edition materials list, a Tab & Find plan for the books, a scheduling walkthrough, and an exam-day checklist.",
  "ff1-exam-room-kit":
    "Includes the Firefighter I Study Guide + Flashcards and Exam System, the exact-edition materials list, the find-your-testing-authority walkthrough, the JPR study map, and a written + skills-day checklist.",
  "emt-voucher-bundle":
    "Includes the NREMT EMT Study Guide + Flashcards and Exam System, plus a genuine NREMT EMT exam voucher ($104) delivered to your library and Day 0 email.",
  "emt-material-tee-bundle":
    "Includes the NREMT EMT Study Guide + Flashcards and Exam System, plus the EMT-1 EMT STUDENT tee as a single-use store code worth its full $29.99 shelf price — at the store checkout you pay only any size step and shipping.",
  "emt-material-crew-bundle":
    "Includes the NREMT EMT Study Guide + Flashcards and Exam System, plus the EMT-1 EMT STUDENT crewneck as a single-use store code worth its full $39.99 shelf price — at the store checkout you pay only any size step and shipping.",
  "emt-full-boat-bundle":
    "Includes the NREMT EMT Study Guide + Flashcards and Exam System, a genuine NREMT EMT exam voucher ($104), and the EMT-1 EMT STUDENT tee as a single-use store code worth its full $29.99 shelf price — at the store checkout you pay only any size step and shipping.",
  "gethired-run-pack":
    "Includes 4 Full Process loops of the Get Hired practice game — banked, never expiring — plus 1 AI Deep Resume Review token.",
  "plus-3mo": PLUS_LINE,
  "plus-6mo": PLUS_LINE,
  "plus-1yr": PLUS_LINE,
  // B-4 conform (Oct 29, 2026): a faithful compression of the
  // membership's catalog includes of record (lib/products.ts) —
  // PLUS itself for the term, and the practice home's seven rooms.
  // The catalog's 15% seat term does not ride this line: on
  // /pricing the 15% prints once, in TD_MEMBER_SEAT_LINE's ruled
  // verbatim form, under the Crew packs cards (Move 7) — never in
  // a second, paraphrased print. The founding-rate renewal rides
  // the page's First-Due Pricing block, which binds every public
  // price on the page.
  "training-division-membership":
    "Includes PLUS itself for the whole membership term and the Training Division practice home — Find Training, Table Talk, Crew Training, Officer Development, Field Mode, Plan & Run, and Records.",
  "crew-5":
    "Includes 5 Exam System seats (any titles), with team-run seat assignment from your roster — one named person per seat.",
  "crew-10":
    "Includes 10 Exam System seats (any titles), with team-run seat assignment from your roster — one named person per seat.",
  // Move 6 (Oct 28, 2026): the seat clause left this line. The
  // seat's terms-complete print is SPRINT_SEAT_LINE
  // (lib/sprint-seat), which prints beside this line on the
  // Sprint's /pricing card and on the Career Track's faces — the
  // figure gets exactly one terms-complete statement per face
  // instead of a summary here and the terms elsewhere.
  sprint:
    "Includes an 8-week guided study plan with weekly timed checkpoints and a self-serve finisher review — fully self-serve, no 1:1 review.",
  "background-packet-builder":
    "Includes the section-by-section builder for the whole packet, completeness and consistency checks, the disclosure-beats-discovery method with worked examples, a document-gathering checklist, and your assembled packet worksheet.",
  // Move 5 (Oct 28, 2026): a faithful compression of the Reset's
  // catalog includes of record (lib/products.ts) — the readout, the
  // diagnosis, the plan, the drills.
  "retake-reset":
    "Includes the readout of your entered result as distance from the standard and its retake clock, the diagnosis of where the marks went, a dated day-by-day retake plan, and targeted drills drawn from the packet through your Miss Deck.",
};

export function includesLineFor(slug: string): string | undefined {
  return INCLUDES_LINE[slug];
}
