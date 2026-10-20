# Teaser Registry — CERTQ / TRACKQ (36 questions)

**Registered:** Oct 17, 2026 (Foundation L0 fix loop, F-06; ticket LAYER0-4).
**Set:** the six-per-cert teaser questions on the site cert pages (`cert_questions.py` → CERTQ) and their app twin (TRACKQ in `files/app/data.js`, PD-KEYED block — the same questions; the registry script asserts the stem sets are identical per cert and they are).

## State — read this before citing the set anywhere

**REVIEWED — SME accuracy pass completed Oct 18, 2026, under Eric's delegation.** Registration (Oct 17) gave the set IDs, citation fields, and a review state; the pass itself happened on Oct 18, 2026: **Eric Miller delegated the questions packets ("do your recommendation for the questions")**, and the SME review recorded in `teaser_review.json` checked all 36 teasers (stem, keyed answer, rationale) against their governing sources. **Result: 36 pass · 0 corrected · 0 held from display.** Every teaser may now be presented as reviewed. **Eric's item-level reversal stays open** — nothing is deployed, and the pass is reversible pre-launch. The set is still not part of any bank, is not counted in any bank size, and is in neither the QOTD pool nor the tutor corpus.

## The registry artifact

- Generator/census: `teaser_registry.py` (build tooling, tmp-build + `hidden_files/build-tooling/`).
- Output: `teaser_registry.json` — 36 entries (`teaser-<cert>-01…06`), each with stem, options, answerIndex, note, citation, `reviewStatus`, plus the review fields (disposition, reviewedBy, reviewDate) merged from the review overlay.
- Review overlay: `teaser_review.json` — the pass record (authority, method, per-item disposition + final citation). An item with no overlay entry would register as `held-unreviewed`; at this pass all 36 are covered.
- Citations: **19/36 populated** — the 12 extracted from the teasers' own notes (affirmed) plus 7 completed at this pass where the governing source gives one (teaser-fi2-02 ICC Exam Catalog · fi2-03 NFPA 13 · fi2-04 2021 IFC §907 · fi2-05 NFPA 13 · fi2-06 2021 IFC Ch. 32 · fi1-04 2021 IFC §901.7 · emt-06 NREMT CAT rules). The other 17 are doctrine/practice items; their citations stay null by the house convention — their sources (IFSTA Essentials doctrine; AHA/NREMT guidance) are recorded in the overlay's method note, never dressed as code cites. None was invented.
- Re-run `teaser_registry.py` after any edit to `cert_questions.py` or the TRACKQ block; it fails loudly if CERTQ and TRACKQ ever diverge.

## Gate

The set's accuracy pass was Eric's reserved L1 gate; he delegated it on Oct 18, 2026 and the pass above discharges it, subject to his standing item-level reversal. Foundation L0 certifies the facts this record states: the set exists, it is inventoried, it is owned, and its state is truthfully labelled everywhere the registry is read. Full execution record: `hidden_files/Recommendations Execution - Results - 2026-10-18.md`.
