# RC-W1 + Hunt #2 Fix Sweep — Results — 2026-10-18

*Combined wording fix sweep at HEAD `6e12cc7` → (this commit). Sources of authority: `Finder Recheck - PR-1 Fixes and Wording - 2026-10-18.md` (defect RC-W1) and `Proactive Issues Hunt 2 - Uniqueness Claims - 2026-10-18.md` (findings H2-1…H2-6, exact replacements as printed there). Every replacement below is the hunt's / recheck's approved text, applied verbatim. Keys, facts, and prices untouched beyond the H2-6 badge text.*

## (1) RC-W1 (S3) — the retired "map one-to-one" sentence on the Test Day pages — FIXED + GATE WIDENED

- `files/site/hazmat-awareness-test-day.html` and `webapp/app/cert/hazmat-awareness/test-day/page.tsx`: "whose JPRs map one-to-one onto the packet's" → **"whose three Awareness JPRs parallel the packet's — the same duties, in the same order"** (the approved parallel phrasing, matching the sheets' corrected edition notes).
- **Gate widened — into `qa.py`, and why:** gen_practicals' ship gate can only scan the generator's own data fields (the sheets' `editionNote`s); RC-W1 escaped it precisely because the Test Day prose is hand-maintained, outside every generator's outputs. The widened guard therefore lives at the QA layer — the pipeline's cross-surface census layer, beside the VERIFY-flag census it already runs — as a new section, **"retired-claim census: 'map one-to-one' (RC-W1)"**: it scans every shipped surface (site `*.html`/`*.js` + app `*.html`/`*.js` + webapp `app/`/`components/`/`lib/` sources) for `maps? one-to-one` (case-insensitive) and fails the build on any hit. Exempt only the `*-pack.html` DRAFT masters (never shipped; F1-excluded at bake).
- **Mutation proof:** control run of the edited qa.py on the fixed tree = **ALL CHECKS PASSED** (exit 0). Mutant (the retired sentence reinserted into the static Test Day page): qa.py **exit 1, exactly one problem** — `hazmat-awareness-test-day.html: carries the retired "map one-to-one" claim (RC-W1)`. File restored byte-identical afterward (md5 `5cfce5e6…` before and after; census back to 0).
- **Census after the fix:** "map(s) one-to-one" = **0** in all sources, all three baked tier views, the baked app, and the webapp `.next` output. The parallel phrase renders ×1 on the Test Day page in each baked tier and in the webapp build.

## (2) H2-1 (S3) — "code citations" → "source citations"

- Swapped at all four generator constants named by the hunt (`gen_certs.py` FOOTER · `buy_gen.py` FOOTER · `build_pack.py` footer · `gen_qotd.py` footer) and in every hand-maintained source carrying the footer string — **65 files total (55 static + 10 app), exactly the hunt's census**. Webapp twin: `webapp/app/products/page.tsx` meta → "Original questions, **source citations**, honest pricing."
- **Additional instance found and fixed (same descriptor, same defect):** the sample-pack directory page's og:description (`files/site/sample-pack.html`) — "with answer keys and **code citations**" → "source citations" (the page describes all six packs, EMT included).
- **Census:** "code citations" = **0** in all sources, all baked views, and the webapp `.next` output — with **one adjudicated exception left standing by design**: the app diagnostic data blurb for the FI-II packet (`views/app/data.js`, from the diagdata sidecars) reads "…for ICC Exam 67 (2021 IFC/IBC) with a full answer key and code citations" — scoped in its own sentence to an ICC inspector product whose citations literally are code sections; clean under the same recorded condition that cleared the social bio and the inspector ad. Not touched.

## (3) H2-2 — "CODE CHECK" chip → "SOURCE CHECK" on cited items

Renamed wherever the chip renders on any cited item (the defect class: guideline-cited EMT items wearing a "code" label):

- **Generators:** `gen_certs.py` (both cert-engine chips), `autopsy_sample.py`, `qotd_pool.py` (both QOTD chips), `gen_flashcards.py` (miss-deck prose on the flashcards page).
- **Static/app sources:** `files/site/missdeck.js` (2 chips + 3 prose) — *the site miss-deck engine, an instance the hunt's census did not enumerate; same defect class, fixed under this item*; `files/site/index.html` + `files/site/products.html` (pathways prose "the same CODE CHECK system" + the preview figures' chip text/aria/captions — the figures depict the cert-sample experience whose chip is renamed; a stale depiction would itself misdescribe the product); `files/app/app.js` (2 chips + 3 prose), `files/app/demo.html` (diagnostic chip + 2 prose), `files/app/vault.js`, `files/app/tutor.js` (QOTD tag + chip), `files/app/tutor.html`, `files/app/qotd-pool.js`, `files/app/index.html` (preview figure set).
- **Title-case instances of the same label:** "Code check" chips in the app engines (`files/app/app.js` QOTD ×1 · `files/app/demo.html` timed/mini-exam/racer/spot/flashcards ×5) → "Source check".
- **Webapp:** `components/MissDeck.tsx` (chip + prose), `components/RunAutopsy.tsx` (chip + prose), `components/SampleAutopsy.tsx` (chip), `lib/missdeck.ts` (the rendered "unclassified" definition sentence — the webapp mirror of the app.js/missdeck.js line), and the homepage heading `app/page.tsx` **"CODE CHECK on every answer" → "A source citation on every answer"** (now agreeing with the same page's trust strip).
- **LEFT, per the hunt's adjudication (named exceptions):** the calculators' chips, which carry literal code cites — `files/site/calculators.html` ×3, `files/app/app.js` calculator blocks ×3, `webapp/components/Calculators.tsx` ×3 (all read "CODE CHECK · IFC/NFPA …"); the `games.html` chips ×3, which render only behind a §/IFC/IBC/NFPA regex gate (guideline-cited items never wear the chip there — hunt verdict: clean instance); the build_pack.py pack-master chip (contaminated DRAFT furniture, never shipped, outside the hunt's scope). Non-rendered code comments that mention the old chip name (missdeck.js ×4 · demo.html ×3 · tutor.js ×1 · members/timed-test/games page comments · qa.py's historical VERIFY-guard note) were left as comments; they render nothing.
- **Baked census after the fix:** every remaining "CODE CHECK" byte in the baked views sits in one of the named exception classes above; rendered chips on EMT items read SOURCE CHECK (member-bake `emt.html` SOURCE CHECK ×3; baked `missdeck.js` SOURCE CHECK ×5).

## (4) H2-3 — parked Facebook About (social files only; stays parked)

`files/social/Social Launch Pack.md`: "…original practice questions **keyed to the standard behind your exam — the code sections for inspectors, the test plan and current guidelines for EMT** — with explanations that teach you **why**, not just the answer." (the hunt's scoped replacement, verbatim). No account created; the pack remains parked.

## (5) H2-4 — flashcards lede

`gen_flashcards.py` → regenerated `flashcards.html`: "**The fastest reps in the business**" → "**The fastest reps at the Desk**." Baked census: old string 0; new string present.

## (6) H2-5 — homepage usage claim

Both surfaces (the hunt named the static page; the webapp homepage carries the identical sentence and is fixed as its twin): "These are the **desks most people open first**" → "These are the **two doors we lead with**" (`files/site/index.html` · `webapp/app/page.tsx`). Baked + `.next` census: old claim 0 on both.

## (7) H2-6 — "Best value" badge scoped (manager's ruling: SCOPE)

Full Career Track badge → "**Best value for the full inspector ladder**" on `files/site/products.html` and `webapp/app/page.tsx` (the only two surfaces where it prints). Badge text only — no price, list, or savings figure changed anywhere in the catalog.

## Proofs

- **Pipeline:** `build_all.py` **BUILD OK** (run twice — once per bake round) — qa **ALL CHECKS PASSED** (including the new RC-W1 census), app tests **129/129**, gen_practicals ship gates passed, F1/F3 guards green.
- **Webapp:** `npm run build` green (×2 after the missdeck.ts catch) + `npm run lint` clean.
- **Battery at standing counts:** tei **106** · tutor **74** (clean first pass) · voucher **22** · deletion **39** · runstate **62** · tierfix **38** · profile-library **76** · rank10 **60** · retention / missdeck / trustfix **ALL GREEN**.
- **PR-1 rig re-run:** `pr1_proofs.mjs` — **29 passed, 0 failed** (B1 both ways inside).
- **Censuses:** per item above — every retired/old string = 0 in baked output, with the adjudicated exceptions named in place (calculators' literal-code chips · games.html regex-gated chips · the FI-II-scoped data blurb · non-rendered comments · the pack-master chip).
- **Tooling:** the 8 edited build files (`gen_certs.py`, `buy_gen.py`, `build_pack.py`, `gen_qotd.py`, `qotd_pool.py`, `autopsy_sample.py`, `gen_flashcards.py`, `qa.py`) re-synced to `hidden_files/build-tooling/`, cmp-verified identical.

## Notes / judgment calls

- `files/site/qotd-archive.html` was pre-existing uncommitted work when this pass began (a lane's Oct 18 archive card). The pipeline regenerated it from the fixed `qotd_pool.py` — the lane's card is reproduced intact and its archive chips now read SOURCE CHECK in the baked views — and, per this tree's standing convention, the file is **left uncommitted, exactly as found**, for its owning lane. (Its app twin, `files/app/qotd-archive.html`, carried only this pass's footer line and is committed.)
- H2-2's reach into `missdeck.js`, the app title-case chips, `lib/missdeck.ts`, and the preview figures goes one step past the hunt's enumerated list, in each case for the hunt's own stated reason (the chip renders on cited items regardless of cert; the label is the defect). Each is flagged here individually so the finder recheck can reverse any of them in isolation.
- Pre-existing uncommitted work by other lanes (Desk Team.md, Email Welcome Sequence.md, desk logs, evolution backlog, Trust Fix Loop record, untracked brand files) was left exactly as found and is not in this commit.

---

## Addendum — RC-W2 micro-fix (Oct 18, 2026, evening)

**Finding (from `hidden_files/Finder Recheck - RCW1 and Hunt2 Sweep - 2026-10-18.md`):** two rendered title-case "Code check" citechips survived in `files/app/demo.html` — the sweep renamed five sibling chips in the same file but missed the two end-of-run renderers.

**Fix (2 lines, `files/app/demo.html` only):**
- `:219` in `simReviewHTML()` (Exam Sim end-of-run review): `Code check` → `Source check`
- `:224` in `missBox()` (miss autopsy): `Code check` → `Source check`
- Casing matches the file's already-renamed siblings exactly (title-case "Source check," e.g. `:207/:288/:326/:338/:613`). Baked app `demo.html` now renders "Source check" at `:219` and `:224` (verified in `tmp-build/views/app/demo.html`).

**Proofs:** pipeline `build_all.py` **BUILD OK** (run twice post-fix) · app tests **129/129** (standing count) · baked a11y guard passed (166 pages).

**Full case-variant census** — pattern `code[ -]?check`, case-insensitive, across all baked outputs and sources. Every surviving byte is the uppercase form and belongs to a named exception class; **no other case variant ("Code check," "code check," "code-check," "codecheck") survives anywhere in sources or bakes (title-case census = 0 in baked views, 0 in goal sources)**.

Exception classes: **A** = calculators' literal-code chips (the citation that follows IS a code: IFC/NFPA) · **B** = games.html regex-gated chips (render only when the note matches `/§|IFC|IBC|NFPA/`) · **C** = non-rendered comment text (JS/CSS/HTML comments, JSDoc, source-map-embedded source text, test-source text; never ships as UI) · **D** = pack-master chips in the contaminated DRAFT masters (F1-excluded from every bake; emitted by `tmp-build/build_pack.py:296`).

*Baked outputs (`~/workspace/tmp-build/views/`) — 50 hits:*
- Each site tier (visitor/member/plus, identical ×3 tiers): calculators.html ×3 **A** · games.html ×3 **B** + ×1 **C** · missdeck.js ×4 **C** · members.html ×1 **C** · timed-test.html ×1 **C** · styles.css ×1 **C** → per tier **A3 B3 C8**; tiers total **A9 B9 C24**.
- App bake: app.js ×3 **A** (calculator chips with literal cites) · demo.html ×3 **C** (comments at :211/:225/:250 — rendered chips now "Source check") · tutor.js ×1 **C** · styles.css ×1 **C** → **A3 C5**.
- **Baked total: A12 · B9 · C29 · rendered violations 0.**

*Sources (goal tree + tooling) — 152 hits:*
- `files/site` (non-master): styles.css ×1 C · missdeck.js ×4 C · games.html ×3 B + ×1 C · members.html ×1 C · timed-test.html ×1 C · calculators.html ×3 A → **A3 B3 C9**.
- `files/site/*-pack.html` DRAFT masters: fi1 ×15 · fi2 ×15 · cfi ×15 · ff1 ×15 · ff2 ×15 · emt ×44 = **×119 D** (never baked).
- `files/app`: app.js ×3 A · tutor.js ×1 C · styles.css ×1 C · demo.html ×3 C (comments only, post-fix) · tests/run-tests.mjs ×2 C (1 comment + 1 test-label string; tests excluded from the bake) → **A3 C7**.
- `webapp` sources: components/Calculators.tsx ×3 A · app/globals.css ×1 C · app/api/qotd/today/route.ts ×1 C · lib/missdeck.ts ×1 C → **A3 C3**.
- `~/workspace/tmp-build` generators: build_pack.py ×1 **D-emitter** · qa.py ×1 C → **2**.

*Webapp build output (`webapp/.next`) — 37 hits / 15 files, all accounted:*
- Production chunks: the three Calculators chips compiled in `server/chunks/ssr/components_Calculators_tsx….js` (×3) + `static/chunks/1d_azogd15oem.js` (×3) → **A**.
- `.map` files embed original source text: Calculators.tsx source (A text) + missdeck.ts / globals.css / route.ts comments (C text).
- `.next/dev` source maps embed the **pre-rename** MissDeck source line `{m.citation && <span className="citechip">CODE CHECK</span>}` (×2) — a stale dev-server cache snapshot. Current source renders SOURCE CHECK (`components/MissDeck.tsx:145`, `RunAutopsy.tsx:111`, `SampleAutopsy.tsx:75`), and **no production chunk carries the old chip** — dev-cache text only, non-rendered, superseded. No action taken (cache regenerates; production output clean).

**Commit:** this addendum + `files/app/demo.html` only, message names RC-W2. Pre-existing uncommitted lane work left exactly as found (incl. `files/site/qotd-archive.html`, regenerated by the pipeline with its lane's card intact, uncommitted per convention).
