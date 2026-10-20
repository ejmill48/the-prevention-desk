# Practicals PR-2 + PR-3 — Results — 2026-10-18

*Next Cycle rank 9 (Practicals authoring opens). Baseline HEAD 25b3185. Governing design: `files/Practicals - Process Dossiers and Section Design - 2026-10-17.md` (§2a template · §2b evaluation help · §2e placement · §2f pipeline + safety gate).*

## PR-2 — Template + batch pipeline: BUILT

- **Template record:** `files/practicals/Desk Skill Sheet Template and Batch Pipeline - 2026-10-18.md` — the §2a eight-part template as authoring rules (JPR citation only, never reproduced text; edition note mandatory wherever two editions are in play, both printed unblurred; evaluator cues per step; traps before the rubric; the two-consecutive-clean-reps clear rule and the F-1 Skills Check framing as renderer constants; official-packet pointer mandatory), the five-stage batch pipeline operationalized (SME draft → shape cross-check → **Eric's accuracy pass, ~10-sheet batches, no exceptions** → build → Keeper revision watch), the batch manifest format, and the 9-item proofing checklist.
- **Ship forms (all three surfaces, one structure):**
  - Schema: `files/practicals/template/skill-sheet.schema.json` (validated as parseable JSON Schema; mirrors the webapp type field-for-field).
  - Static + app: `files/practicals/template/skill-sheet.template.html` — design-system classes, tokenized, section-for-section identical to the component.
  - Webapp: `webapp/lib/skillsheet.ts` (SkillSheet types + CLEAR_RULE/FRAMING constants) + `webapp/components/SkillSheetCard.tsx` (server component; **not routed** — sheets land per desk at PR-1 when a first batch passes).
- **Gate in the renderer, not in discipline:** both renderers emit the DRAFT banner unconditionally for any record whose status is not `passed`.

## PR-3 — HazMat Awareness batch: DRAFTED, in Eric's pass queue (pipeline stage 3)

Drafts in `files/practicals/drafts/`, each banner-marked DRAFT, none on any surface (census: zero hits for batch content across all baked views):
- `hma-1` — HMA 1 Recognition, Identification, and Notification (NFPA 470 §5.2.1 · §5.4.1): 9 steps with evaluator cues, 6 critical-fail traps.
- `hma-2` — HMA 2 Initiate Protective Actions (NFPA 470 §5.3.1): 8 steps, 6 traps.
- `erg-drill-l1` — ERG Lookup Drill L1: 3 rounds (number/name → guide · placard only · Table 1 read), timed targets, two-clean-rounds practice standard, Desk Check language only. Verified at authoring: chlorine UN1017 small-spill Table 1 row (isolate 200 ft; protect 0.2 mi day / 0.9 mi night) + the ≤55 gal/208 L small-spill definition, read from NOAA CAMEO's ERG 2024 presentation (Oct 18, 2026).
- Manifest: `PR-3 Batch Manifest - HazMat Awareness - DRAFT.md` (stage log + 7-flag register).
- **Eric's pass packet:** `files/practicals/Eric Accuracy Pass Packet - PR-3 HazMat Awareness - 2026-10-18.md` — per-item summaries, JPR bases, and flags F-1…F-7 (headline: F-1 UN1005 Table 1 figures deliberately unprinted pending a verified ERG 2024 read — flags, not guesses; F-6 ERG edition call; F-7 evacuate-vs-shelter phrasing is Desk teaching judgment for Eric's SME ruling).

**Claims discipline:** the batch creates no product, price, or readiness claim; the HazMat Awareness desk stays zero-price and in-development until HAZ-W + these sheets pass.

## Proofs

- Pipeline `build_all.py`: **BUILD OK** (all suites green, baked a11y 154 pages, F1/F3 guards passed).
- Webapp: `npm run build` green · `tsc --noEmit` clean · eslint clean on both new files.
- Schema: parses as valid JSON.
- Leak census: zero occurrences of PR-3 draft content in any baked view; no route imports SkillSheetCard.
- Backlog: PR-2 → `built`; PR-3 → `drafted — in Eric's pass queue`.

## Out of scope / next

PR-1 (hub + Test Day pages) lands with the first cleared batch, per the rank-9 decision. Authoring continues down the §2f order only as batches clear (PR-4 EMT core next in sequence, behind Eric's PR-3 pass in practice — drafting ahead is permitted by the rank-9 decision, but no batch lands out of pass order).
