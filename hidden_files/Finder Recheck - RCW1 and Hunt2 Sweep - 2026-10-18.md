# Finder Recheck — RC-W1 + Hunt #2 Fix Sweep — 2026-10-18

*Spot-recheck closing the PR-1 Panel-After-Build cycle: the combined RC-W1 + Hunt #2 fix sweep (`9c0ffaa`), verified FROM THE ARTIFACTS at HEAD `9c0ffaa` — never from the fixer's record. Sources of authority: `Finder Recheck - PR-1 Fixes and Wording - 2026-10-18.md` (defect RC-W1) and `Proactive Issues Hunt 2 - Uniqueness Claims - 2026-10-18.md` (findings H2-1…H2-6). Method: my own grep families over sources, all three baked tier views, the app bake, and the webapp `.next` output · a first-hand qa.py census mutation test (control + mutant + md5-proven restore) · per-occurrence enumeration of every surviving "CODE CHECK" byte with context reads · price-multiset diffs against HEAD `6e12cc7` · my own re-runs of the tierfix audit, the PR-1 rig, and the PR-1 fixes driver. Only write in the goal tree: this file.*

## Verdict at a glance

| Item | Verdict |
|---|---|
| (1) RC-W1 — parallel phrasing on Test Day; family census 0; qa.py census real | **CONFIRMED** |
| (2) H2-1 — footer "source citations"; FI-II blurb exception; products meta twin | **CONFIRMED** |
| (3) H2-2 — SOURCE CHECK on EMT items; surviving bytes enumerated | **CONFIRMED with one defect — RC-W2 (S4)**: two title-case chips survive in the app demo |
| (3b) The sweep's four one-step-past judgment calls | **All four JUSTIFIED** (ruled individually below) |
| (4) H2-3 / H2-4 / H2-5 / H2-6 — old strings 0; badge scoped; prices untouched | **CONFIRMED** |
| (5) Regression — tierfix · PR-1 rig · B1 both ways | **CONFIRMED** (38/38 · 29/29 · played; fixes driver 22/23 — the one failure is the pre-adjudicated F7 app leg, re-verified by construction) |

**Closing statement — read precisely.** The PR-1 Panel-After-Build cycle's sole outstanding condition was RC-W1; it has landed and is confirmed below, so **the PR-1 Panel-After-Build cycle is CLOSED.** The Hunt #2 findings are confirmed closed **except H2-2, which stands one two-line micro-fix short**: defect RC-W2 (S4) below. The combined closure sentence therefore does not issue for Hunt #2 — it closes fully when RC-W2's two chips are renamed and spot-censused, exactly as PR-1 stood one fix short before this sweep.

---

## (1) RC-W1 — CONFIRMED

**The parallel phrasing renders everywhere the retired sentence lived:**
- `files/site/hazmat-awareness-test-day.html:34` — "…written to the current standard, **NFPA 470 (2022), Chapter 5**, whose three Awareness JPRs parallel the packet's — the same duties, in the same order."
- `webapp/app/cert/hazmat-awareness/test-day/page.tsx:87` — the same sentence (JSX-escaped apostrophe).
- Baked views: ×1 in **each** tier (visitor / member / plus) of `hazmat-awareness-test-day.html`; present in the webapp `.next` server output for the Test Day route (page HTML + RSC segments + SSR chunk).

**Family census = 0 — my own grep family, broader than the gate's:** pattern `one[- ]to[- ]one | one[- ]for[- ]one | 1[- ]to[- ]1`, case-insensitive, over `files/site` + `files/app` + `webapp/app|components|lib` sources, **all** baked views, and the webapp `.next` — **zero hits anywhere**, including the `*-pack.html` DRAFT masters (the gate's exempt class carries no instance either). The only "one-to-one" strings left in the workspace are inside the two enforcement gates themselves (`gen_practicals.py:441` ship-gate check, `qa.py:437–463` census) — enforcement code, not shipped claims.

**The qa.py census genuinely scans shipped surfaces — mutation-tested by my own hand:**
- The census (`qa.py:437–465`) compiles `maps? one-to-one` (case-insensitive) and scans site `*.html`/`*.js` + app `*.html`/`*.js` + webapp `app/`/`components/`/`lib/` TS/TSX, exempting only `*-pack.html`.
- *Control* (fixed tree): `python3 qa.py` → **exit 0, "ALL CHECKS PASSED"** (58 pages).
- *Mutant* (the retired fragment reinserted into `files/site/hazmat-awareness-test-day.html`, replacing the parallel phrasing at its original location): qa.py → **exit 1, exactly one problem** — `hazmat-awareness-test-day.html: carries the retired "map one-to-one" claim (RC-W1)`.
- *Restore:* `git checkout` — md5 `5cfce5e617fce6ad650906e8a3c611da` before and after, git-clean. (The md5 also matches the fixer's recorded value.)

## (2) H2-1 — CONFIRMED

- **Footer:** "Original practice questions with **source citations**" renders in the baked static views (emt.html ×1 in each of visitor/member/plus — the hunt's named EMT trust surface) and the baked app (`index.html`, `demo.html`).
- **Census:** "code citations" survives in exactly **one** byte-string across all sources and bakes: the app diagnostic data blurb (`files/app/data.js:5` = baked `views/app/data.js:5`).
- **The exception read in context — correctly scoped, stands verbatim:** the blurb belongs to record `id:"sample-fi2"`, **"Fire Inspector II Sample Pack"**, and its own sentence scopes it: "15 original practice questions **for ICC Exam 67 (2021 IFC/IBC)** with a full answer key and code citations." An ICC inspector product whose citations literally are code sections — clean under the same recorded condition that cleared the social bio and the inspector ad. Not a defect.
- **Products meta twin:** `webapp/app/products/page.tsx:18` — "Original questions, **source citations**, honest pricing." ✓ The sweep's additional catch (sample-pack og:description) also verified: "with answer keys and **source citations**" in source + all three baked tiers.

## (3) H2-2 — CONFIRMED, with one defect (RC-W2)

**The fix renders:** baked member `emt.html` carries SOURCE CHECK ×7 strings; baked `missdeck.js` SOURCE CHECK ×5; the webapp's rendered chips read SOURCE CHECK in source (`MissDeck.tsx:145` · `RunAutopsy.tsx:111` · `SampleAutopsy.tsx:75`) and in the `.next` EMT/FF-I page output; homepage heading and prose agree with the trust strip.

**Every remaining "CODE CHECK" byte in baked output, enumerated by my own census (member tier shown; visitor/plus identical) and classified:**

| Class | Instances | Verdict |
|---|---|---|
| Calculators' rendered chips carrying literal code cites | site `calculators.html` ×3/tier ("CODE CHECK · 2021 IFC Table 1004.5…" family) · app `app.js` ×3 (same literal cites) · webapp `Calculators.tsx` ×3 (in `.next` static chunk) | **Named exception — stands** (the chip's own text cites IFC/NFPA) |
| `games.html` chips ×3/tier | every instance renders only behind the `(/§\|IFC\|IBC\|NFPA/.test(q.n))` regex gate — guideline-cited items never wear it | **Named exception — stands** |
| Non-rendered comments | `missdeck.js` ×4/tier · `games.html`/`members.html`/`timed-test.html` ×1 each/tier · app `demo.html` ×3 · app `tutor.js` ×1 · `styles.css` ×1 (site tiers + app) · webapp `.next` source-map-embedded source comments ×2 (taxonomy comment; tutor-route comment) | **Named class — renders nothing** |
| Pack-master chip (`build_pack.py`) | no `*-pack.html` exists in any baked view; source-only DRAFT furniture | **Out of shipped scope** |

**⚠️ DEFECT RC-W2 (S4) — two rendered title-case "Code check" chips survive in `files/app/demo.html`:**
- `:219`, in `simReviewHTML()` — the **Exam Sim end-of-run review**: every question in the run renders `<span class='citechip'>Code check</span>` + its citation note.
- `:224`, in `missBox()` — the **miss autopsy box** (RD-5 first-miss renderer): every miss renders the same chip.

Both render on cited items of **any cert** in the app demo — including EMT items whose citations are AHA/clinical-guideline lines — which is the precise defect class H2-2 named. The sweep's title-case pass renamed five sibling chips in this same file (timed feedback `:207`, mini-exam, racer, spot, flashcards — all verified present as "Source check"), and its diff is label-only throughout; these two end-of-run renderers were missed. No other title-case instance exists anywhere (sources, bakes, `.next`, static twins all censused). **Severity S4** — H2-2's own severity: a wrong descriptor on a rendered chip; no key, fact, or price turns on it. **Fix:** rename the two chips to "Source check" (the fixer's hand should also glance at `simReviewHTML`'s header prose, "key and code," in the same function), rebake, and spot-census title-case = 0. *Note:* the design comments above these functions still say "CODE CHECK rationale" — non-rendered, same adjudicated comment class as the rest; not part of the defect.

### (3b) The four one-step-past judgment calls — ruled individually

1. **`files/site/missdeck.js` (site miss-deck engine) — JUSTIFIED.** The hunt's defect statement is about the chip rendering wherever an item carries any citation; its census demonstrably undercounted surfaces (it missed this engine as it missed the footer's full reach). The static miss-deck renders the identical chip on cited misses of every cert — the same defect, the same label, the same fix (the file's sweep diff is label-only, verified: every changed line is chip/citation text).
2. **Title-case app chips (`app.js` QOTD ×1 · `demo.html` ×5) — JUSTIFIED.** The hunt's census was case-sensitive; the title-case label is the same rendered defect in a case variant. RC-W2 above proves the category was real and rendered — the sweep's error was stopping two renderers early, not reaching for the category.
3. **`webapp/lib/missdeck.ts` definition sentence — JUSTIFIED.** Verified rendered, not internal: the `def:` string at `lib/missdeck.ts:55` ("…The **SOURCE CHECK** below is the fix either way.") is imported by `components/MissDeck.tsx` (`from "@/lib/missdeck"`) and prints as the "unclassified" definition — the data source of prose the hunt itself ordered renamed in `MissDeck.tsx:108`. Leaving it would have printed the retired label under the renamed chip. (The `CODE CHECK` at `lib/missdeck.ts:23` is a comment — the named non-rendered class.)
4. **Preview figures (`site/index.html` · `site/products.html` · `app/index.html`) — JUSTIFIED.** The figures depict the cert-sample experience; after the rename, an un-updated figure would print a chip the product no longer renders — a misdescription on the two highest-trust pages, under the hunt's own standard (H2-5: don't print what isn't true; H2-2's homepage-heading fix was ordered for the same page-must-agree-with-product reason). Verified updated: SOURCE CHECK ×4 (site index) · ×4 (products) · ×3 (app index).

None of the four is scope creep: each is the hunt's stated reason ("the chip renders on cited items regardless of cert; the label is the defect") applied to a surface its census undercounted, and each is reversible in isolation as the fixer offered.

## (4) H2-3 / H2-4 / H2-5 / H2-6 — CONFIRMED

- **H2-3:** `files/social/Social Launch Pack.md` — the scoped replacement ("keyed to the standard behind your exam — the code sections for inspectors, the test plan and current guidelines for EMT…") present ×1; the old "keyed to the code sections your exam actually tests" = **0**. Pack stays parked.
- **H2-4:** "fastest reps in the business" = **0** in sources, all baked views, and `.next`; "The fastest reps **at the Desk**" renders in baked `flashcards.html`.
- **H2-5:** "most people open first" = **0** in sources, bakes, and `.next`; "the two doors we lead with" renders in baked `index.html`, `webapp/app/page.tsx`, and the `.next` homepage segments.
- **H2-6:** the badge reads "**Best value for the full inspector ladder**" on both surfaces (`files/site/products.html` · `webapp/app/page.tsx`), in baked `products.html`, and in the `.next` homepage segments; the old unscoped ">Best value<" = 0. **Prices provably untouched:** the sorted dollar-amount multiset of each catalog surface (`products.html` · `buy.html` · webapp `page.tsx` · `lib/products.ts` · `products/page.tsx`) is **identical between `6e12cc7` and `9c0ffaa`**, and commit-wide, the dollar amounts on the sweep diff's removed lines md5-match those on its added lines exactly — every dollar that left a line returned on another; zero net price change.

## (5) Regression spot — CONFIRMED

- **tierfix audit, my re-run:** `webapp/scripts/tierfix-audit.mjs` — **38 passed, 0 failed** (standing count exact).
- **PR-1 rig, my re-run:** `rig/pr1_proofs.mjs` — **29 passed, 0 failed** (standing count exact; includes the app-vault decryption and leak-census legs).
- **B1 played both ways, my run of the fixes driver:** "B1: Guide 127 grades **CLEAN**" · "B1: Guide 128 grades **BREAK** and the feedback teaches 127" — both PASS.
- **Fixes driver overall: 22 passed, 1 failed** — the one failure is `F7 rendered: app Practicals shows the parity signpost`, and it is **not a sweep regression**: the driver loads the baked app `demo.html` in a locked jsdom session, and the app sheet's data is the encrypted vault envelope, so the sheet cannot render without an unlock — the identical limitation the previous recheck adjudicated at `6e12cc7` ("confirmed by construction"). Re-verified by construction at this HEAD: baked `app/practicals.js` is **byte-identical** (cmp) to the member-bake engine that renders the signpost in the driver; the signpost string is in that engine ×1; both mounts (`mount-sheet-hma-1`, `mount-sheet-hma-2`) exist in baked `demo.html`; the sweep touched no engine, data, or vault file; and the PR-1 rig decrypted the app vault this run (PRACP HMA-2 status passed). The F7 app leg stands confirmed by construction, with the same stated caveat: no lane has produced an in-app *rendered* proof of the signpost, and this report does not pretend otherwise.
- Tree state at close: HEAD `9c0ffaa`; the one file I mutated (Test Day) was restored byte-identical (md5-verified, git-clean); this recheck changed nothing else in the tree.

---

## Closing statement

RC-W1 — **confirmed**: the retired "map one-to-one" sentence is gone from both Test Day sources and every bake, the approved parallel phrasing renders in its place, and the widened qa.py census provably fails the build if the claim returns. **The PR-1 Panel-After-Build cycle is CLOSED.**

H2-1, H2-3, H2-4, H2-5, H2-6 — **confirmed closed**. H2-2 — confirmed in substance, with **one residual S4 defect (RC-W2)**: two title-case "Code check" chips in the app demo's Exam Sim review and miss autopsy (`files/app/demo.html:219, 224`). The Hunt #2 findings therefore close **with the single named exception of RC-W2**, which needs one two-line rename + rebake + spot census — no further findings.
