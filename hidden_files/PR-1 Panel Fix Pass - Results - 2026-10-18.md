# PR-1 Panel Fix Pass — Results — 2026-10-18

*Dispositions from `Panel-After-Build Gate - PR-1 - 2026-10-18.md` (F1–F8), executed on HEAD `833d548`. F4 HELD untouched (new instructional text — Eric's accuracy-pass gate). The panel's four accuracy smells were NOT touched (researched separately). No key, fact, or rationale changed anywhere in this pass — the only passed-content text altered is B2's three distractor wordings (F5, diffed verbatim below for Eric's veto) and the Drill mode blurb's new consequence sentence (F2 copy half, judgment call J-1).*

## Per-item results

### F1 (S3) — the static + app HMA 2 locknotes now explain the arrangement — DONE
- **Static** (`files/site/hazmat-practicals.html`): the PLUS locknote gains the webapp's sentence, ported near-verbatim, plus a door:
  > "…lives here, with the full self-scored Skills Check. **The second station's full sheet rides with PLUS, this desk's fullest tier — HazMat has no packet of its own. [See PLUS](products.html)**"
- **App** (`files/app/demo.html`): the same sentence appended to its HMA 2 locknote, door to `pricing.html` ("See PLUS" — the app's PLUS/pricing surface, matching demo.html's own "See pricing, bundles & PLUS" convention).
- The webapp locknote (the source) is unchanged. Probe (c)'s split is closed: every surface now tells the *why* and offers the door.

### F2 (S3) — Drill mode's per-card clock bites — DONE (mechanic + copy)
- **Engine** (`files/site/practicals.js` + `files/app/practicals.js`, byte-identical): `tickClock()`'s Drill branch now resolves the card at zero via a new `expireCard()` — the card scores as a **break** with feedback "Out of time — in Drill mode the card clock is real: an unanswered card at zero scores as a break." followed by the card's own teaching note (the taught reason). A `cardResolved` flag (set in `answerCard`, reset per card in `renderCard`) stops the clock at resolution and makes double-expiry impossible. Panel preference (5–1, make it bite) adopted over the Skeptic's ladder dissent.
- **Webapp** (`webapp/components/ErgDrill.tsx`): the same mechanic via a `resolvedRef` — the interval effect expires an unanswered Drill card at zero with the identical feedback text; the clock display freezes at resolution, mirroring the JS engine.
- **Learn mode** is untouched mechanically (no timer is ever started) and its blurb already says "Untimed."
- Timed mode behavior is unchanged (round clock ends the round) — regression-proven below.

### F3 (S4) — "Bring your own ERG" now says the ERG is free — DONE
One clause/sentence per surface, the free fact only (PHMSA app + PDF); no edition claim added; the drill's ERG 2024 keying note (`basis`) is intact beside it.
- Drill's door, static: "Bring your own ERG **— free from PHMSA as an app or PDF**: every answer is read out of the book in your hands." (webapp lede, both the locked and member renders, identical.)
- Practicals drill card (static + webapp): "…from your own book. **The book is free: PHMSA publishes the ERG as a free app and PDF.**"
- App Practicals intro: "**The ERG the drill reads from is free from PHMSA, as an app or PDF.**" (judgment call J-3: the app has no separate drill-door page; its Practicals section intro is the door.)

### F5 (S4) — Round B reasoning card (B2) distractor length parity — DONE
Keyed option, key (0), every fact, and the teaching note are **byte-unchanged** (proof-asserted against the shipped data). The three distractors were lengthened from 90/57/67 chars to 182/183/181 against the key's 173 — the key is no longer the longest option, and each distractor keeps its original wrong core. **Verbatim diffs, for Eric's veto:**

| # | Was | Now |
|---|---|---|
| D1 | "Name the material from the placard class and work that class's guide as the identification" (90) | "Name the material from the placard class and work that class's guide as the identification — the class is the one thing you can read from here, so let the placard table be the answer" (182) |
| D2 | "Move closer until the number is readable, then look it up" (57) | "Move closer in stages until the number panel is readable, then look it up — the number is the identification, and a short walk up the shoulder beats waiting on optics you may not have" (183) |
| D3 | "Have the driver bring the shipping papers out to you at the vehicle" (67) | "Have the driver bring the shipping papers out to you at your position — the papers name the material outright, which beats any placard read at distance, and he can tell you his load" (181) |

D1 is the panel's suggested conservative-but-wrong point (class guide worked as a full identification); D2 stays wrong on advancing to read; D3 stays wrong on sending the driver to fetch papers through the scene.

### F6 (S4) — desk lede leads with what's live; "in development" scoped to the written bank — DONE
`files/site/hazmat-awareness.html`:
- Meta + OG description: "…Desk prep in development." → "…**Practicals and the ERG drill are live; the study guide and practice bank are in development.**"
- Strip chip: "Desk prep in development" → "**Practicals live · bank in development**".
- "How the Desk will help" card → "**How the Desk helps**": "**Live now: the Skill Sheets for both stations, the ERG Lookup Drill, and the Test Day walkthrough — built and accuracy-passed, free to members. In development: the recognition-first study guide and practice bank**, built on the NFPA 470 Chapter 5 competencies and heavy ERG reps… we will tell you the day **the bank** opens."
- Section heading "🚧 This desk is in development" → "**🚧 The written bank is in development**"; card H3 → "Hazmat Awareness **study guide & practice bank** — in development" (the badge card's body already scoped itself; its two "the day this desk opens" phrases now read "the day the guide and bank open"). The qa HazMat guards still hold ('IN DEVELOPMENT' badge + 'in development' present, zero $, no buy path — pipeline-verified).

### F7 (S4) — parity signpost on every sheet surface — DONE
One line per surface, naming the other form:
- Static + app (engine constant `PD_SHEET_PARITY` in practicals.js, printed under the framing line on both sheets): "Same sheet, two forms: here it is the interactive Skills Check — score each step on screen as you run the rep. On the Desk web app, the same sheet is a print-and-mark rubric you score on paper. Same steps, same traps, either way."
- Webapp (`SkillSheetCard.tsx`, directly under the Self-score list): "Same sheet, two forms: here it is a print-and-mark rubric. On the Desk website and in the app, the same sheet is the interactive Skills Check — you score each step on screen as you run the rep. Same steps, same traps, either way."
Neither rendering changed; only the silence between them is gone.

### F8 (S4) — option order shuffles per deal/re-deal — DONE
- Engine + webapp port: guide/reasoning options, every figures field's options, and the follow-up options render in a Fisher-Yates shuffled order on **every** card deal (first pass and re-deal alike — the manager's instruction, one step past the panel's "re-deal at minimum"). Buttons carry the **original** option index (`data-i` / picked value), so grading compares value-to-key and is position-independent by construction. The self-dealt card's checklist is NOT shuffled (it is a procedure, not an option set).
- Webapp orders are `useMemo`-ized on the card's identity (round/queue/pos), so clock-tick and pick re-renders never reshuffle a card mid-answer.

### F4 — HELD, untouched
No solo/tabletop text was drafted or added anywhere. The sheets' setup sections are byte-identical to PR-1. The finding waits on Eric's accuracy pass for the new wording, per the panel's own disposition.

## Judgment calls (flagged for the manager)
- **J-1 (F2 copy half):** the Drill mode blurb in `gen_practicals.py` gains one sentence — "A card that runs out of time scores as a break." — so the mode's promise states the mechanic the panel found missing. It is UI copy about the mechanic, not a key/fact/rationale; flagged here because the blurb is passed-batch content.
- **J-2 (F8 scope):** shuffling applies to every deal including the first pass (the task instruction's "per deal/re-deal"), not only re-deals (the panel's minimum). First-pass order is no longer authored anywhere; no card note discusses options by position (verified: all notes discuss options by content), so nothing reads stale.
- **J-3 (F3 app placement):** the app carries no drill-door page or drill card; the free-ERG sentence rides the app Practicals section intro instead. Same fact, same one-clause weight.
- **J-4 (F6 heading):** the "How the Desk will help" card H3 became "How the Desk helps" — the future tense was itself part of the unscoped claim once part of the desk went live.

## Proofs
- **Pipeline:** `build_all.py` **BUILD OK** — all generators (incl. gen_practicals ship gates), qa.py, **app tests 129/129**, bake (166 pages), baked a11y guard, ZIPs. Tooling copy of gen_practicals.py re-synced to `hidden_files/build-tooling/` (cmp-verified).
- **PR-1 regression proofs:** `rig/pr1_proofs.mjs` **29/29** (B1 still grades 127 clean / 128 break; tier rendering, vault envelopes, leak census all hold under the shuffle — the rig clicks options by text).
- **Fix-pass played proofs:** `rig/pr1_fix_proofs.mjs` **49/49**, incl.:
  - F1/F3/F7 rendered in the baked member/plus views + app bake (locknote why + door, free-ERG lines, parity signpost on both sheets);
  - F5 asserted against the shipped data blob (key + note byte-equal to PR-1; parity band ≤ 30 chars; key no longer longest);
  - F2 played with a fake clock (jsdom `Date.now` offset): Drill card left unanswered past 30s → BREAK + "Out of time" + the card's teaching note; the next card answered in time grades CLEAN (no phantom expiry); Learn card sat 10 fake minutes → still unanswered, then grades normally; Timed mode (unlock earned in-session) still ends the round at budget expiry;
  - F8 across 24 fresh deals: the key graded CLEAN from every seat it landed in (≥3 distinct positions, ≥6 distinct orders), a wrong option graded BREAK from its shuffled seat, and figures-field options shuffled across 12 deals (≥2 seats for the field key).
- **Webapp:** `npm run build` green (76/76 routes; one TS narrowing fix + one lint-dep fix during the pass, both in ErgDrill.tsx) · `npm run lint` clean. Compiled-output greps confirm the new strings in the served chunks ("free from PHMSA as an app or PDF", "print-and-mark rubric", "PHMSA publishes the", "Out of time").
- **Battery at standing counts:** tei **106** · tutor **74** (clean first pass) · voucher **22** · deletion **39** · runstate **62** · tierfix **38** · profile-library **76** · rank10 **60** · retention ALL GREEN · missdeck ALL GREEN · trustfix ALL GREEN.

## Files changed
`~/workspace/tmp-build/gen_practicals.py` (+ synced copy in `hidden_files/build-tooling/`) · generated data: `files/site/practicals-data.js`, `files/app/data.js`, `webapp/lib/practicals-data.ts` · engine: `files/site/practicals.js`, `files/app/practicals.js` (identical) · pages: `files/site/hazmat-practicals.html`, `files/site/hazmat-erg-drill.html`, `files/site/hazmat-awareness.html`, `files/app/demo.html` · webapp: `components/ErgDrill.tsx`, `components/SkillSheetCard.tsx`, `app/cert/hazmat-awareness/erg-drill/page.tsx`, `app/cert/hazmat-awareness/practicals/page.tsx` · proofs: `~/workspace/tmp-build/rig/pr1_fix_proofs.mjs` (new). Pre-existing uncommitted work by other lanes left exactly as found and excluded from this pass's commit.
