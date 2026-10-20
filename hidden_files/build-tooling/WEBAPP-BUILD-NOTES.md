
## 2026-10-17 — Turbopack cache corruption (Webapp Lead)
- Symptom: webapp build fails on font-module resolution after repeated `.next` wipes.
- Fix: purge `node_modules/.cache` alongside `.next`, then rebuild. This is a cache purge, not a code change.
- F2 webapp parity verified same day in source (app/page.tsx): EMT sample card = "re-mapped to the current NREMT test plan's domains"; EMT Guide card = "Scenario-led teaching in the current test plan's domains…". Old claim family ("written to / built on the current NREMT test plan") = 0 in webapp source.

## 2026-10-17 — packdata source of truth (Foundation fix loop F-15)
`~/workspace/tmp-build/packdata/<slug>.json` is a GENERATED sidecar written by
`build_pack.py` — it is not a hand-maintained artifact and must never be edited
directly. The sample-pack masters are the markdown files in
`goals/side-business-red-tag-prep-exam-products/files/sample-pack/*.md`;
`build_pack.py` draws the 15-question samples from them. Downstream consumers
(`gen_diagdata.py` for the app diagdata, `gen_flashcards.py` for the flashcard
decks) read the sidecars, so the sample packs, the app diagnostics, and the
flashcard decks are one canonical 15-question sample per cert by construction.
(Corrects the earlier description of packdata as "hand-built JSON packs.")
