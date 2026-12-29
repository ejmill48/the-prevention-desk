# Increment 10 — Receiving Seam (INTAKE)

Website Construction Increment 09 (Dec 20, 2026) built this seam so
Gemini's Increment 10 student-facing components have exactly one
documented way into the isolated website build — and so nothing
enters by drift.

## Staging location

`~/workspace/website-construction-2026-12-19/incoming/increment-10/`

This directory is at the tree root, OUTSIDE the servable `webapp/`.
Nothing placed here is served, imported, or rendered. Staging is
not integration.

## What is staged

- `tpd_engineering_increment_10r1_bundle.zip` — 22,054 B,
  SHA-256 `e51797230542caa6714c04a8ea98f5077eb747011b02de25837261994701924d`,
  copied byte-exact from Gemini custody
  (`~/workspace/gemini-session11-custody/`, Drive md5 verified at
  custody; internal `manifest_inc10r1.json` verified 12/12 there).
  Contents: `gate/ingestion_gate_v5.py` + tests,
  `reconciliation/reconcile_387_390.py` + tests,
  `adapters/career_passport_03_adapter.ts` + behavioral tests,
  `student_preview/` (index.html / app.js / styles.css /
  assembly_02_captions.vtt), `portable_media_inventory.json`,
  `docs/CUMULATIVE_MATRIX.md`.
- The ORIGINAL Increment 10 bundle (sender-reported 12,163 B,
  SHA-256 prefix `7efb2fbf…`) is **NOT in custody** — it was never
  present in the Drive bridge. Only the r1 revision is staged.

## The gate hookup (mandatory, in order)

1. **Independent verification first.** The bundle's own gate
   (`ingestion_gate_v5.py`) and every component stand under an
   independent-verification HOLD (the Gate v3 HOLD posture carries:
   builder-scope evidence does not install). No component integrates
   before an independent verdict clears it.
2. **This tree's ingestion gate second.** Any CONTENT package
   arriving for the website passes Slippy's own gate before any
   member is read into the tree:
   `node webapp/scripts/ingestion-gate.mjs <package.zip>`
   — exit 0 (ACCEPT, a pre-check only) is required; exit 1 REJECT is
   final for that package revision. The gate is content-based and
   fail-closed (manifest + member hashes, canonical identity /
   title / topic, scored-eligibility, held/quarantined content, ERG
   signatures, bank-quality checks). Engineering code (`.py`, `.ts`,
   `.js`, `.css`) is NOT content and is never ingested through it —
   code components travel the engineering review path (step 1), not
   this gate.
3. **Recorded verdict on this staged bundle (Dec 20, 2026):**
   `ingestion-gate.mjs` REJECTED the 10r1 bundle as a content
   package — no `MANIFEST.sha256` (it carries a JSON manifest) and
   8 executable members off the content allowlist. That is the seam
   working as designed: the bundle is an engineering delivery, and
   its components wait for step 1, not for a gate waiver.
4. **Integration is a separate, later act** — a new increment, on
   the isolated branch, with the component's independent verdict and
   (for content) a gate ACCEPT on file. Nothing in this seam
   auto-integrates.

## Fences that stand at this seam

CLOSURE_ACTIVE · RC1 HOLD · $0 additional spend · no production
deployment · scoredSimulationEligible: false · SME 0/152 ·
Talk to Dispatch DISABLED · originals preserved byte-exact.
