# Wording Micro-Pass — Results — 2026-10-18

*Eric-approved wording corrections (widget tap, Oct 18, 2026), applied at HEAD `32442a1`. Authority: `PR-1 Accuracy Smells Research - 2026-10-18.md` (verdicts CORRECT-TO on items 1 + 3; item 2's RETEST spelling note is manager's Desk copy). Nobody verifies their own work: this pass's outputs were verified against the source strings, the baked views, and the played rig — not the editor's summary.*

## Item 1 — Small-spill "release" text (ERG 2024, pp. 287–288)

**HMA 2, Step 2** — replaced `(small: 55 gallons / 208 liters or less; large: more)` with the approved text:

> `(small spill: a release of 55 gallons / 208 liters or less — generally a single small package, a small cylinder, or a small leak from a large package; large spill: a release of more than that)`

**Drill card C1 prompt** — scene-setting shorthand rephrased to release language, key/figures unchanged:

> `Chlorine (UN1017) — highlighted entry. Small spill — a release of 55 gal / 208 L or less. Read ERG 2024 Table 1.`

**Surface evidence** (post-regeneration, grep on the artifacts): the release parenthetical appears in `files/site/practicals-data.js` · `files/app/data.js` (PRACP) · `webapp/lib/practicals-data.ts:114` region, and the retired shorthand `(small: 55 gallons` counts **0** on all three. Draft masters updated: HMA-2 draft (Step 2 line) and — for consistency with the shipped prompt — the ERG Lookup Drill L1 draft's C1 heading (`small spill (a release of ≤55 gal / 208 L)`).

## Item 2 — "Map one-to-one" → the parallel claim (both edition notes)

Replaced `whose JPRs map one-to-one onto the packet's` with, in both notes:

> `whose three Awareness JPRs parallel the packet's — the same duties, in the same order (recognition and identification · protective actions · notification)`

**Surface evidence:** the full replacement sentence occurs **2× (HMA 1 + HMA 2)** in each of `files/site/practicals-data.js`, `files/app/data.js`, `webapp/lib/practicals-data.ts`; `one-to-one` counts **0** on all three and in both draft masters. The concatenated generator strings were evaluated in Python and matched the approved replacement byte-for-byte (no double spaces).

**Ship gate — changed and mutation-proven.** The generator's Gate 5 no longer requires the retired claim; it now (a) **fails if `one-to-one` appears in either note**, and (b) requires `three Awareness JPRs parallel the packet's`. Mutation proof: a scratch copy of the corrected generator with the HMA 1 note reverted to the retired claim was executed — output: `SHIP GATE FAILED — hma-1: edition note carries the retired "map one-to-one" identity claim`, exit 1, **nothing emitted** (md5 of all three emitted files verified unchanged across the mutant run; scratch copy deleted).

## Item 3 — RETEST spelling (manager's copy; WA form 3000-420-066 prints RETEST, one word)

Changed **only where the text names the form's columns** — 4 instances:
- `files/site/hazmat-awareness-test-day.html` — "printed on the sheet in FIRST TEST and **RETEST** columns" · "carries a **RETEST** column beside the FIRST TEST column"
- `webapp/app/cert/hazmat-awareness/test-day/page.tsx` — the same two passages

**Calls left unchanged, with reasons:** `files/app/departments.html` — "the re-test wait" is ordinary prose about the cost of retaking an exam, not a reference to the form's column; natural language stands. Lowercase "retest" prose on the Test Day pages themselves ("Whether a same-day retest is offered…") likewise stands. Whole-tree census after the change: `RE-TEST` remains only in records/research documents that quote the old text.

## Proofs

- **Pipeline BUILD OK** — 166 baked pages, baked a11y guard passed (148 aria-live regions, floor 132), F3 vault 708 canaries clean; baked member/plus/visitor Test Day pages all carry "FIRST TEST and RETEST columns" with `RE-TEST` count 0.
- **Webapp build green** (all routes) · **lint clean**.
- **Battery at standing counts:** tei **106/106** · tutor **74/74** (clean first run) · voucher **22/22** · deletion **39/39** · runstate **62/62** · tierfix **38/38** · profile-library **76/76** · rank10 **60/60** · retention / missdeck / trustfix **ALL GREEN** · app tests 129/129 (inside the pipeline).
- **PR-1 regression rig 29/29** — including the **played B1 check on the regenerated build: 127 → CLEAN · 128 → BREAK** (break feedback teaches 127; app vault PRACM keys Guide 127). Round C plays clean with the rephrased C1 prompt — the generator changes did not disturb the drill. PR-1 fix rig **49/49**.

## Housekeeping

- `gen_practicals.py` re-synced to `hidden_files/build-tooling/` (cmp-identical).
- The tutor `manifest.json` timestamp churn produced by the audit runs was restored — no content change (623 chunks / 550 questions, as before).
- Pre-existing uncommitted work by other lanes (Desk Team.md, desk logs, qotd-archive regeneration, Trust Fix Loop record, untracked brand/Bureau files) left exactly as found and is **not** in this commit.
