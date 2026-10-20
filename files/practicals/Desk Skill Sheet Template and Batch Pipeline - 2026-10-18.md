# Desk Skill Sheet — Template and Batch Pipeline (PR-2)

*Built Oct 18, 2026 — Next Cycle rank 9, first half. Design source: `files/Practicals - Process Dossiers and Section Design - 2026-10-17.md` §2a (template), §2b (evaluation help), §2e (placement), §2f (pipeline + safety gate). Backlog: PR-2.*

## What PR-2 delivers

One reusable sheet format, in ship form on all three surfaces, plus the pipeline that produces and proofs batches of ~10 uniformly:

| Piece | Where | Role |
|---|---|---|
| Data schema (machine form) | `files/practicals/template/skill-sheet.schema.json` | What an author produces; authoring validation gate |
| Data schema (webapp form) | `webapp/lib/skillsheet.ts` | Same fields, typed; carries the framing constants |
| Webapp renderer | `webapp/components/SkillSheetCard.tsx` | Ship-form rendering; **not routed** until a desk's first batch passes (PR-1) |
| Static + app template | `files/practicals/template/skill-sheet.template.html` | Same sections/order/framing words as the component; site design-system classes (the app shell carries the same class names) |
| This document | here | The authoring spec + batch pipeline + proofing checklist |

**The publication gate travels with the renderers, not with author discipline:** both renderers emit the DRAFT banner unconditionally for any sheet whose `status` is not `passed`, and no route/page imports a sheet until its batch has cleared Eric's accuracy pass.

## The template — §2a's eight parts, as authoring rules

1. **Station name + desk + JPR reference** (`station`, `jprRef`). The JPR field is a **citation only** — a section number (e.g. "NFPA 470 §5.2.1 · §5.4.1"). Standard text is never reproduced, paraphrased line-by-line, or summarized so closely it substitutes for the standard.
2. **Edition note** (`editionNote`, optional field, mandatory when two editions are in play). Where a state packet keys to an earlier edition than the current standard (WA FF packets: NFPA 1001 (2019) against the NFPA 1010 (2024) framework; WA HazMat: NFPA 470 (2022) with an earlier packet keyed to NFPA 1072 (2017)), the sheet prints **both** editions, plainly, and never blurs them.
3. **Objective** (`objective`). One sentence: what a clean rep proves. Verb-first, observable ("Identify the material and make the notification…"), never a feeling ("understand the importance of…").
4. **Setup & conditions** (`setup`). The gear/scenario the candidate arranges — or visualizes, where gear isn't available, saying so honestly. Mirrors the official sheet's CONDITIONS line in our own words.
5. **Evaluator-style step sequence** (`steps[].text` + `steps[].cue`). The spine. Steps in performance order, plain language, each step independently checkable, each with an **evaluator cue**: what a clean rep of that step looks like to the person holding the clipboard. Step count target 6–10; a step that contains "and then" twice is two steps.
6. **⚠ Critical-fail traps** (`traps`). Printed **before** the self-score, per F-1. The safety stops and station-ending errors for this station, stated as traps to rehearse against — never as the official rule text.
7. **Self-scoring rubric** (renderer-generated from `steps`). Per-step ✓/✗, honest self-marking, break point noted before re-running. The clear rule is a renderer constant, identical everywhere: **a station clears — as a practice standard, never as an evaluation — only on two consecutive clean self-scored reps.**
8. **Drill prescription slot** (`drill`). The 10-minute drill attached to this station's most common break; `drillId` links a companion drill where one exists (PR-3 pairs both HMA sheets with the ERG Lookup Drill).
9. **Official-packet pointer** (`officialPointer`). **Mandatory on every sheet** — one line pointing at the jurisdiction's real grading instrument ("Your state publishes its actual grading sheets… read the real instrument before test day"), with the WA SFMO packet named by form number where the dossier records one. Plus two renderer-constant lines on every sheet: the Skills Check framing line (self-critique, never a verdict — F-1) and "Confirm this sheet against your program's current skill sheet before you rehearse against it."

**What a sheet may never contain** (schema-enforced by absence + proofing-enforced by checklist): a readiness verdict, a predicted pass/fail, an evaluation result, a certification claim, reproduced standard text, an invented threshold or distance (facts come from the dossier or a cited source, or they carry a VERIFY flag — never a guess), a price or product claim.

## The batch pipeline (§2f, operationalized)

Batches run at ~10 sheets (a desk's whole bank when smaller — PR-3 is 2 sheets + 1 drill). Every batch moves through the same five stages; a batch never skips a stage and never mixes stages across batches in one pass packet.

1. **SME draft.** Author writes records against the schema from the JPR + this template. Uncertainties are written as **flags in the draft** (`⌈FLAG F-n⌋` markers), never resolved by guessing. Drafts live in `files/practicals/drafts/`, each file banner-marked DRAFT, each record `status: "draft"`.
2. **Shape cross-check (internal, not Eric).** A second lane checks each draft against the **official packet's construction only** — station identity, JPR cite, step-count shape — never its text; plus the proofing checklist below. Findings return to the author; the batch manifest records the cross-check.
3. **Eric's accuracy pass.** The batch manifest + a pass packet (per-sheet summary, JPR basis, every flag with its disposition options) go into Eric's reserved pass queue. **No sheet ships without his pass — safety-adjacent law, no exceptions, no bulk approvals.** His verdicts: pass / pass-with-edits / hold. Edited sheets re-enter at stage 2 for the changed fields only.
4. **Build.** Passed records flip to `status: "passed"` and land: per-desk Practicals section on the cert pages (static + app via the HTML template; webapp via `SkillSheetCard`), the desk's Test Day page + hub row with them (PR-1). Tier placement per design §2e (members: Test Day + one sample station card per desk + ERG drill L1; owners: full set for their cert; PLUS: cross-cert library + tutor-scoped review).
5. **Keeper revision watch.** Each shipped sheet is registered with the Keeper: its governing standard + state packet are source-watched; a revision to either re-opens the sheet at stage 1 (flagged update, Eric re-pass on changed fields).

**Batch manifest format** (one per batch, lives with the drafts): batch id · desk · sheet/drill inventory with ids · stage log (dates, who) · flag register (every flag + disposition) · pass-packet link · ship log (surfaces landed, commit). PR-3's manifest is the worked example: `files/practicals/drafts/PR-3 Batch Manifest - HazMat Awareness - DRAFT.md`.

## Proofing checklist (stage 2, every sheet, every item)

- [ ] JPR cite matches the dossier's recorded cite for this station; edition note present wherever the dossier records two editions, both printed, unblurred.
- [ ] Objective is one sentence, observable, verb-first.
- [ ] Every step is checkable in isolation; order is performance order; no step smuggles in a second profession's scope (e.g. an Awareness sheet never advances on the problem).
- [ ] Every number on the sheet (distances, counts, times, form numbers) traces to the dossier or a cited public source — or carries a FLAG. No number from memory.
- [ ] Traps are station-ending errors or safety stops, not generic advice; traps print before the rubric.
- [ ] Official pointer names the real instrument (form number where recorded) and tells the candidate to read it.
- [ ] Framing constants untouched (clear rule, Skills Check line, confirm-against-your-program line).
- [ ] Claims sweep: no readiness verdict, no pass language, no price/product claim, no affiliation with the certifying entity.
- [ ] Originality read: the sheet teaches the same JPR in the Desk's own words and structure; nothing tracks an official sheet's wording step-for-step.

## Sequencing note

Authoring order is the design's §2f order (HazMat Awareness → EMT core → FF-I mandatory 7 → HazMat Operations → FF-I remainder → FF-II → CFI cards with the re-base). Surfaces ship per desk when that desk's first batch clears Eric's pass — PR-1 (hub + Test Day pages) lands with the first cleared batch, not before.
