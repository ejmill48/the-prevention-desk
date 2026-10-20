# Finder Recheck — PR-1 Fixes and Wording — 2026-10-18

*Closing recheck for the PR-1 Panel-After-Build cycle: the panel fix pass (`32442a1`) and the Eric-approved wording micro-pass (`6e12cc7`), verified FROM THE ARTIFACTS at HEAD `6e12cc7` — never from the fixers' records. This recheck did not build any of it. Method: parsed-JSON diffs against HEAD `833d548`'s shipped data · greps on source, all three baked tier views, and the app bake · an independent jsdom driver (`~/workspace/tmp-build/rig/recheck_pr1_fixes.mjs`, 23 assertions) · a sandboxed ship-gate mutation test · own re-runs of the PR-1 rig and the tierfix audit. Only write in the goal tree: this file.*

## Verdict at a glance

| Item | Verdict |
|---|---|
| F1 — locknote why + PLUS door (static/app) | **CONFIRMED** |
| F2 — Drill clock bites; Learn untimed; Timed unchanged | **CONFIRMED** (played) |
| F3 — ERG-is-free clause at every drill introduction | **CONFIRMED** |
| F5 — B2 distractor parity; key/note byte-identical; wrong cores kept | **CONFIRMED** |
| F6 — desk lede leads with live, "in development" scoped | **CONFIRMED** |
| F7 — parity signpost, both sheet forms | **CONFIRMED** (app: by construction — see note) |
| F8 — option order shuffles; key grades from every seat | **CONFIRMED** (played, own deals) |
| Wording 1 — release-based small-spill text (HMA 2 + C1) | **CONFIRMED** |
| Wording 2 — "parallel the packet's" edition notes | **CONFIRMED** in the notes (all surfaces + masters) |
| Wording 2 — "map one-to-one" census = 0 in shipped content | **DEFECT — RC-W1 (S3)**: the retired claim survives on the Test Day pages |
| Wording 2 — inverted ship gate blocks the retired claim | **CONFIRMED** (own mutation test) |
| Wording 3 — RETEST one word; natural language untouched | **CONFIRMED** |
| Regression — PR-1 rig · tierfix · B1 both ways | **CONFIRMED** (29/29 · 38/38 · played) |

**Cycle statement: the PR-1 Panel-After-Build cycle is closed on every item except one — defect RC-W1 (S3) below. It closes fully when that one-sentence fix lands in two source files and is spot-verified.** Everything else — all eight panel findings as fixed, both Eric-approved wording corrections as applied to their target surfaces, the inverted gate, and the regression battery — is confirmed from the artifacts.

---

## (1) F1 — the HMA 2 locknote tells the why on static + app — CONFIRMED

- **Static** (`files/site/hazmat-practicals.html`, and the member/plus/visitor bakes): the PLUS locknote carries "The second station's full sheet rides with PLUS, this desk's fullest tier — HazMat has no packet of its own." with the door `<a href="products.html">See PLUS</a>` — present in source and in the baked member view identically.
- **App** (`files/app/demo.html` + app bake, demo.html line 106): the same sentence in the HMA 2 locknote with `<a href="pricing.html">See PLUS</a>` — the app's own PLUS surface, matching its pricing convention.
- **Webapp unchanged-correct:** the source sentence is present in `webapp/app/cert/hazmat-awareness/practicals/page.tsx`, and the locknote lines do **not** appear in the `833d548..32442a1` diff for that file — the fix pass ported FROM it without altering it. Probe (c)'s split is closed: every surface now tells the why and offers the door.

## (2) F2 — the Drill clock bites — CONFIRMED, played with my own driver

On the baked member `hazmat-erg-drill.html` (jsdom, controllable `Date.now`):

- Drill blurb now states the consequence ("…scores as a break").
- Drill mode, Round A card 1 left unanswered: at +31 s the card resolves — feedback reads **Break**, names itself **"Out of time,"** and teaches with the card's own note (Guide 128 by number). Advancing a further 45 s changes nothing — **no double expiry**; the resolved card stays resolved.
- The next card, answered 5 s in, grades **Clean** — no phantom expiry carried over.
- **Learn mode:** no clock element renders; after **10 fake minutes** the card is still unanswered (feedback empty); answering then grades Clean normally.
- **Timed mode (regression):** unlocked only after a clean Drill round (played 6/6 in-session); at the 180 s budget + 1 s the round ends with "Time." and the scored summary — behavior unchanged.
- The webapp port carries the identical mechanic: `ErgDrill.tsx` source and the current compiled build (`.next` BUILD_ID newer than the fix commit) both contain the "Out of time — …card clock is real" feedback in the SSR and static chunks.

## (3) F3 — the ERG-is-free clause — CONFIRMED at every named surface

- Drill door, static: "Bring your own ERG **— free from PHMSA as an app or PDF**: every answer is read out of the book in your hands." — source + all three baked views (visitor/member/plus ×1 each).
- Webapp drill door: the identical lede in both renders of `erg-drill/page.tsx` (locked :44, member :65).
- Practicals drill card: "The book is free: **PHMSA publishes the ERG as a free app and PDF**" — static source + baked member view; webapp `practicals/page.tsx:77–78` (line-wrapped in JSX, same sentence).
- App: Practicals intro in `demo.html` (source + bake): "The ERG the drill reads from is free from PHMSA, as an app or PDF."
- The drill's ERG 2024 keying note (`basis`: "Keys key to ERG 2024, the current edition") stands intact in the shipped drill data beside the new clause — the free fact did not displace the edition note.

## (4) F5 — B2 parity, byte-identity, and the wrong-core read — CONFIRMED

Parsed-JSON diff of the shipped drill data, HEAD `833d548` vs HEAD `6e12cc7` (site `practicals-data.js`):

- Prompt **identical** · key index **0 = 0** · **keyed option text byte-identical** · **teaching note byte-identical**.
- Option lengths: old **[173, 90, 57, 67]** → new **[173, 182, 183, 181]** — parity band 10 chars; the key is no longer the longest (it is now, marginally, the shortest — no length tell survives in either direction). The same lengthened text is present in the app data and the webapp TS data (single-generator sync; control-run byte-identity in §6 corroborates).
- **My own read of the three lengthened distractors** (the task's arguably-right test):
  - **D1** (class-as-identification): still prescribes *naming the material from the placard class* and working the class guide "as the identification." The added tail argues for that error; it does not soften it. A class cannot name a material, and the card's scored reasoning says exactly that. Wrong core intact.
  - **D2** (advance-to-read): still prescribes *moving closer on foot* to read the number panel; the added tail rationalizes the walk ("beats waiting on optics you may not have") — the rationalization is the trap's realism, not a correction. Doctrine (HMA 1: distance first; "if you had to get close to read it, you were the exposure") still condemns it. Wrong core intact.
  - **D3** (driver-fetches-papers) — the closest of the three to the line, read hardest: it still prescribes *having the driver bring the shipping papers out* — a fetch trip back to the vehicle — dressed in two true-sounding benefits ("the papers name the material outright… he can tell you his load"). The sheet's legitimate path is different in kind: papers a driver **offers at a safe remove** (HMA 1, Step 4), not papers fetched on request. The prescribed action is unchanged and remains the error. Wrong core intact — **not arguably-right**. Flagged here as the one Eric should look at first if he exercises the veto, because its persuasion clauses are the most attractive of the three.
- **No distractor became arguably-right → no S2.** B1 is untouched by the pass (options + key identical across the same diff).

## (5) F6 / F7 / F8 — CONFIRMED

- **F6:** `hazmat-awareness.html` — meta + OG now read "Practicals and the ERG drill are live; the study guide and practice bank are in development" (×2); strip chip "Practicals live · bank in development"; the card is retitled "How the Desk helps" and opens **"Live now: the Skill Sheets for both stations, the ERG Lookup Drill, and the Test Day walkthrough — built and accuracy-passed, free to members. In development: the recognition-first study guide and practice bank…"**; the bank section heading reads "The written bank is in development" and its card "study guide & practice bank — in development." Unscoped remnants: "This desk is in development" = **0**, "Desk prep in development" = **0**. Baked visitor/member/plus views carry the same (chip + heading + "Live now" verified per tier).
- **F7:** my rig **rendered** the signpost in the baked member view (HMA 1 mount) and plus view (HMA 2 mount): "Same sheet, two forms: here it is the interactive Skills Check…". Webapp: the mirrored line is in `SkillSheetCard.tsx` and present in the compiled `.next` static chunk. **App — confirmed by construction, with the caveat stated plainly:** the app bake's `practicals.js` is **byte-identical** to the member-bake engine that renders the signpost (cmp-verified), the mount points exist in `demo.html`, and the baked app data is the encrypted PRACM/PRACP envelope (zero plaintext — the tier discipline itself), so a jsdom session without a vault unlock cannot render the app sheet; the fixer's app check was likewise source-level. The signpost ships in the app's engine and fires wherever the sheet renders for an entitled member — but no lane has yet produced an *in-app rendered* screenshot of it, and this report does not pretend otherwise.
- **F8:** my own deals on the baked member drill (Learn, Round A, fresh page per deal): within the **first 10 deals**, option order varied (≥5 distinct orders) and the key (Guide 128) appeared at **≥3 distinct positions**, grading Clean from each; across 16 deals the key graded **Clean 16/16** with ≥6 distinct orders. Grading is by value, position-independent in play, not just in code.

## (6) Wording — release text, parallel notes, the gate, RETEST

**Release-based small-spill text — CONFIRMED.** The approved parenthetical — "(small spill: a release of 55 gallons / 208 liters or less — generally a single small package, a small cylinder, or a small leak from a large package; large spill: a release of more than that)" — is present in HMA 2 Step 2 in `files/site/practicals-data.js`, `files/app/data.js`, and `webapp/lib/practicals-data.ts`, and in the HMA-2 draft master. The retired shorthand "(small: 55 gallons" counts **0** in all three data files. Drill card C1's prompt reads "Small spill — **a release of 55 gal / 208 L or less**" in all three data files, and the ERG drill draft's C1 heading carries "small spill (a release of ≤55 gal / 208 L)". C1's key/figures are unchanged (the regression rig plays Round C clean; the gate's C1/C2 figure checks passed in the control run below).

**"Parallel the packet's" edition notes — CONFIRMED.** "whose three Awareness JPRs parallel the packet's — the same duties, in the same order (recognition and identification · protective actions · notification)" occurs **2× (HMA 1 + HMA 2)** in each of the three data files (occurrence counts, not line counts — the site file is a single line) and once in each HMA draft master's edition note.

**Inverted ship gate — CONFIRMED by my own mutation test** (sandboxed copies in /tmp; the real tree never executed):
- *Control* (unmodified generator, outputs redirected to a sandbox mirror): exit 0, "ship gates passed," and all three emitted files **byte-identical** to the shipped files — the generator and the tree are in sync.
- *Mutant* (HMA 1's note reverted to "whose JPRs map one-to-one onto the packet's"): exit 1 — `SHIP GATE FAILED — hma-1: edition note carries the retired "map one-to-one" identity claim` — and **nothing emitted** (no site/webapp files created; the seeded app file untouched).
- The real tree verified untouched afterward: md5s of the three data files unchanged, HEAD still `6e12cc7`. Gate scope, stated precisely: it guards the two **edition notes** — which is exactly where RC-W1 escaped it (below).

**RETEST — CONFIRMED.** Both form-column passages carry one-word RETEST on both surfaces: static `hazmat-awareness-test-day.html` ("FIRST TEST and RETEST columns" · "carries a RETEST column beside the FIRST TEST column") and webapp `test-day/page.tsx` (:35, :72 — the first passage is JSX line-wrapped). All three baked Test Day views: RETEST passages present, **RE-TEST = 0**. Natural language untouched: `files/app/departments.html` still reads "the re-test wait" (that file is not even in the `833d548..6e12cc7` diff), and the Test Day pages' own lowercase prose ("Whether a same-day retest is offered…") stands.

### ⚠️ DEFECT RC-W1 (S3) — the retired "map one-to-one" claim still ships on the Test Day pages

**What:** the exact retired sentence survives in the Test Day page's "Two editions, printed unblurred" prose:

- `files/site/hazmat-awareness-test-day.html:34` — "…written to the current standard, **NFPA 470 (2022), Chapter 5**, whose JPRs map one-to-one onto the packet's."
- `webapp/app/cert/hazmat-awareness/test-day/page.tsx:87` — the same sentence.
- It renders in **all three baked Test Day views (visitor/member/plus), ×1 each** — i.e., on the public surface.

**Why it survived:** the accuracy research enumerated the claim's surfaces as the two *edition notes* (generator → data files → draft masters), and the micro-pass corrected exactly those; the Test Day page repeats the claim in its own summary prose — a third instance outside that list, in hand-maintained pages the generator's gate does not scan (the gate checks the sheets' `editionNote` fields only). The micro-pass's own census claim ("one-to-one counts 0") was scoped to the data files and draft masters and is true there; it does not hold for shipped content as a whole.

**Severity S3:** the sentence is the precise overstatement Eric approved replacing — the parallel is real and verified, but "map one-to-one" asserts an identity the research showed the texts don't support — printed on a public page whose entire pitch is precision about the two editions. No key, figure, student action, or purchase turns on it, which keeps it out of S2; that it is the *flagged and approved-corrected* wording, still live, keeps it out of S4.

**Fix (one sentence, two files):** replace "whose JPRs map one-to-one onto the packet's" in both Test Day sources with the approved parallel phrasing (shortened to fit the prose if needed, e.g. "whose three Awareness JPRs parallel the packet's — the same duties, in the same order"), rebuild, and spot-verify census = 0 across shipped surfaces. A gate extension (scanning the Test Day prose for the retired string) is the manager's call; the note-scope gate alone demonstrably does not cover this page.

## (7) Regression spot checks — CONFIRMED

- **PR-1 rig, my re-run:** `pr1_proofs.mjs` — **29 passed, 0 failed** (standing count exact): tier rendering, vault envelopes, leak census 0, zero-$ HazMat surfaces, B1 inside.
- **tierfix audit, my re-run:** `webapp/scripts/tierfix-audit.mjs` — **38 passed, 0 failed** (standing count exact).
- **B1 played both ways in my own rig** (Drill, Round B): **Guide 127 → Clean · Guide 128 → Break**, the break feedback teaching the 127 placard route.
- Tree state at close: HEAD `6e12cc7`; the three practicals data files' md5s identical before and after every proof run — this recheck changed nothing in the tree.

---

## Closing statement

F1, F2, F3, F5, F6, F7, F8 — **confirmed**. Wording items 1 and 3 — **confirmed**. Wording item 2 — confirmed at every surface it targeted, with **one S3 defect (RC-W1)**: the retired "map one-to-one" sentence still ships on the Test Day pages (static + webapp + all bakes). The inverted ship gate provably blocks the claim where it scans; the Test Day prose sits outside its scan.

**The PR-1 Panel-After-Build cycle therefore stands one one-sentence micro-fix short of closed.** On that fix landing (two source files + rebuild + census spot-check), the cycle is CLOSED with no further findings. This recheck's played-proof driver is preserved at `~/workspace/tmp-build/rig/recheck_pr1_fixes.mjs` for the spot-verification run.
