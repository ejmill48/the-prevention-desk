# Grand Consensus Audit — RE-RUN — L2 (Visual/Design) + L12 (Accessibility)

**Bake judged:** `c48c94f` — `~/workspace/tmp-build/views/` (149 HTML files: 148 hosted static pages = 3 tiers × 46 + app × 10, plus the internal tier picker) + webapp judged on source per the re-run method (`webapp/app/globals.css`, `webapp/app/layout.tsx`, `webapp/components/QuizEngine.tsx`, profession/cert routes) — **this bake contains no `webapp-mirror/` artifact at all**, so run 1's stale-mirror defect (L2-01/L12-01) has no object to attach to; every point run 1 found missing in the mirror was re-verified present in webapp source (full dark block, X6 footer line verbatim, `SkipLink` + `<main id="main-content">`, grouped labeled certbar navs, Profession/Success/Corner routes). Baked static stylesheets are byte-identical to sources (site md5 `3da7e49689` ×3 tiers = `files/site/styles.css`; app `fb7b62cea7` = `files/app/styles.css`).
**Auditor:** RR-L2 / RR-L12 lane · **Date:** 2026-10-18 · **Mode:** READ-ONLY — no product files edited.
**Instruments:** own WCAG 2.x relative-luminance contrast engine (media-aware rule sweep + hand-computed token/positional pairs); hover/affordance selector census; HTML structure census over all 149 files; link-graph BFS per tier for tap distances; full-text censuses (Corner, Success, HazMat); `qa.py --baked` re-run by this lane; code-trace of `QuizEngine.tsx` (TEI branches, weakest-domain block), `layout.tsx`, qotd-pool.js/app.js live-region injection.
**Rendering limit (both lanes):** no Chromium/pixel verification was available to this lane; visual verdicts rest on computed values from the shipped CSS/HTML. Where a ratio depends on glyph position over a gradient, the worst-case composite and the geometrically attainable positions are both reported.

---

## Prior-fix re-verifications (each by this lane's own instruments — none taken on trust)

1. **`--flame-text` contrast (run-1 L2-02) — ✅ CLOSED.** Token is now `#C1411E` in all three stylesheets (site `styles.css:131`, app `styles.css:116`, webapp `globals.css:9`). My engine reproduces the old defect exactly (`#C7431F` on paper `#F7F4EE` = **4.49998:1**) and computes the new token at **4.732:1 on paper, 5.20:1 on white** — ≥ AA. Live use `.tutor-tag` (app `tutor.html`, webapp `TutorExplain.tsx`) sits on paper → passes. White on the button-gradient end (`--flame-text`) = 5.20:1. `.triadline` (the other flame-text rule) appears in **0** baked HTML pages — dead rule, no live exposure.
2. **Hero-glow alpha .38 → .20 (run-1 L2-03) — ✅ CLOSED for the named elements.** `rgba(227,155,45,.20)` confirmed in all three sheets (site :133, app :118, webapp ~:304). Worst-case composite (glow centre over brightest linear stop `#B3271E`): lede `#FFE9D6` **4.62:1** (was 3.86), h1 accent `#FFC46B` **3.45:1** as large text (was 2.88, needed 3.0), white 5.43:1. At geometrically attainable positions everything passes with margin (glow centre projects onto the ~52% stop `#571307`: lede 8.40, accent 6.27, cta-note 7.49, hero-card stat span 6.09). Residual theoretical-corner values for small hero texts are recorded as observation RR-L2-02, not a defect.
3. **App base `.tabs` rule / chip wrap at zoom — ✅ CLOSED.** App `styles.css:144`: `.tabs{display:flex;gap:10px;flex-wrap:wrap;padding:10px 6vw 0}` — identical wrap behaviour to site :106; small-width rule shrinks tab padding (site :491–492 class of rule present).
4. **Weakest-domain `.vh` note (run-1 L12-03) — ✅ CLOSED.** `QuizEngine.tsx` (~:455–461): the weakest-domain row now keeps its label + domain name in the accessible tree, hides only the score (`aria-hidden="true"` + `blur(4px)`), and adds `<span className="vh">(score hidden until you save the report)</span>`; `.vh` is a correct visually-hidden class (`globals.css:191`). Full-row form remains `aria-hidden` + blurred. Discipline exact in both forms.
5. **TEI order-branch `aria-live` (run-1 L12-02) — ✅ CLOSED as prescribed.** Order branch `.quiz-meta` now carries `aria-live="polite"` (`QuizEngine.tsx` ~:680), matching the run-1 remediation spec; ↑/↓ buttons keep full `aria-label="Move "…" up/down"`, disabled at the ends. Checkbox branch live count verified dynamic: `"{n} of {m} selected · Select all that apply…"` in an `aria-live="polite"` `.quiz-meta` (:615). Residual nuance as observation RR-L12-01.
6. **Picker gradient text (run-1 L2-04) — ✅ CLOSED.** The baked picker (`views/index.html`) was rewritten: h1 span is solid `#8C1D15` (9.12-class on paper); the heat gradient survives only as an 8px `body::before` strip with no text on it; `background-clip:text` count = **0** in the picker and in all three stylesheets.
7. **`.certbar .cb-tab` dark figure (Loop C) — ✅ re-verified:** `#B7BCC2` on page `#1B1E22` = **8.75:1**, matching the recorded figure exactly.

---

## L2 — Visual / Design

### Contrast census (computed, media-aware)

- Sweep totals: **741 rule pairings** (light: site 146 · app 140 · webapp 186; dark: site 79 · app 71 · webapp 91) plus 60+ hand-computed token/positional pairs.
- **Dark mode: zero sub-4.5 pairings on all three stylesheets.** Min dark body text: dim `#B7BCC2` on card `#23262B` = **7.94:1**; dark link tint `#FF9E85` = 8.35 page / 7.58 card; triadline dark `#FF8A66` passes on dark surfaces (dead rule regardless).
- **Light minima (real body text): slate `#5A6570` on paper = 5.42:1**; ink on paper 13.88; ember links on paper 5.93; white on button gradient 6.51 → 5.20 (both ends ≥ AA).
- **Heat-gradient law — kept.** `--heat` is used only as the 6px `header::after` strip and progress fill (site 2 uses, app 1, webapp 1) — no text on it anywhere; text-bearing buttons use the truncated ember → flame-text gradient. White on the full heat stops would fail at flame (3.68) / amber (2.34) — and no text is ever set there.
- **Per-track accents on paper:** FI-II 5.93 · CFI 4.71 · FF-II 6.34 · EMT 4.57 · HazAw 5.90 · HazOp 4.62 · DO 5.35 — all ≥ AA where used as text; FI-I `#E4572E` (3.36) and FF-I amber (2.13) verified by selector census as **border-top / inset box-shadow accents only, never `color:`**.
- **Positional families adjudicated against their real (dark) backgrounds — all pass:** footer links paper-on-ink 13.88, footer `.tag` amber-on-ink 6.52, webapp footer fine print `#AAB3BB` on ink 7.16; bottom-nav `#CFC9BB`/`#CFD4D9` on ink 9.23 / 10.21; appbar/nav `#FFE9D6`/`#EFEAE0` on ink 12.97 / 12.71; skip-link white on ember-d 9.12; `.strip` link `#FFD9A0` on brightest strip stop 4.86; avatar/step numerals white on ember 6.51.
- **Tokens in sync:** palette, `--flame-text:#C1411E`, track accents and typography (Archivo display / Inter body) identical across all three stylesheets; dark track tints diverge only where the dark scheme lightens them, as designed.

### Affordance law — PASS
Hover census (site 27 · app 21 · webapp 27 `:hover` rules): every lift (`translateY` / elevated shadow) sits on an allowed interactive selector — `a.card:hover, .card.linkcard:hover, label.card:hover` (the exact trio), `.btn/.gbtn`, `.optbtn`, `.fc-pick`, `.hero .gbtn`; certbar hovers only thicken the inset underline on real links. **No bare `.card:hover` lift exists anywhere.** Ember/flame hover colour appears only on links, buttons and button-like controls.

### Retention surfaces — PASS
Today's Mission, Desk Marks, The Readout and Due cards share one class system (`.mission-*`, `.marks-strip`/`.mark`, `.readout-ring`, `.domain-track/-fill`) with identical values in all three stylesheets, one chip/mark vocabulary, one voice. Note (not a defect): the streak surfaces as the `streak7` Desk Mark on static surfaces while the webapp additionally carries `.streakline` (`globals.css:522`, dark variant :1152); no static page or script references `.streakline`, so nothing renders unstyled.

### Dark mode / mobile / print
- **Dark mode holds:** dark sweep zero-fail (above); inline-style census of baked HTML found no non-adapting light text colours (dominant inline hexes are decorative border tones; the single `#FFC46B` inline span is the app demo hero tagline — see RR-L2-02).
- **Mobile — PASS (code census):** no fixed inline width ≥ 360px anywhere (only `max-width` caps); fluid units + 560/640/700/861px breakpoints; game grids reflow to one column; data tables scroll internally; certbar stacks with 44px targets. Not render-verified (instrument limit).
- **Print — designed:** chrome hidden, brand masthead re-displayed, heroes/strips flatten to bordered black-on-white, cards avoid break-splits; `@page` brand footer present (site/app/webapp). The margin-box footer remains Firefox-only — carried as RR-L2-04.

### IA addendum (a)–(f) — measured on the baked tree
- **(a) Tap distances — PASS, budget beaten.** From home (each static tier): Profession hub **1**, Success home **1** (budget ≤2); every Success page ≤ **2** (budget ≤3). From **any** page: Corner **≤1** (all 148 hosted static pages + all 10 app pages carry the X6 footer link; webapp via `layout.tsx` footer); Help Now **≤2** from every page (direct link on all app pages and in webapp footer; ≤2 via Corner elsewhere; BFS: 0 violations in any tier).
- **(b) No dead ends — PASS.** Every Success page links back to `success.html` **and** `profession.html`; every Corner page to `wellbeing.html` **and** `profession.html`; hub links resolve (dangling-link census 0). `advice.html` remains the single re-homed pointer page.
- **(c) One home per topic — PASS with carried item RR-L2-01.**
- **(d) Corner quiet register — PASS, zero hits.** `wellbeing.html` / `mh-resources.html` / `help-now.html` ×3 tiers: **0 prices, 0 buy/join/PLUS offers in content, 0 urgency or gamification terms, 0 `.btn`/`.cta` elements**. (The one automated "plus" hit on the plus tier is the `document.body.classList.add('tier-plus')` chrome script present on every plus-tier page — not Corner content; adjudicated, not a hit.)
- **(e) Success register distinct — PASS.** All 6 Success pages ×3 tiers: `CODE CHECK` chips **0**, bank/sample styling classes **0**, prices **0**. Guide/worksheet register throughout.
- **(f) X6 footer line — PASS on every hosted surface.** Exact string `First responder mental health resources — Mental Health Corner →`: **148/148** hosted static pages, **10/10** app pages, verbatim in webapp `layout.tsx` (with `Help Now →` as the second tap). Sole exception: the internal tier picker — RR-L2-03.

### HazMat honesty axis (joint with L13) — PASS
Both HazMat desk pages ×3 tiers (+ webapp source routes): "in development" state unmistakable on-page; **$ hits 0, buy links 0, bank counts 0**; the only "sample" token is the global nav's "Free Sample Pack" link (not a HazMat sample). Products pages state it in words: *"HazMat has its own tab: Awareness and Operations desks are in development, honestly labeled, no prices until the material passes review."* Webapp desk source carries the same ruling in its header (no prices, no buy buttons, no sample/practice CTAs, no bank counts). **Zero prices/buy paths/samples/bank counts for HazMat anywhere in the bake.**

### L2 findings (all S4 — observations / carried items; no S1–S3)

- **RR-L2-01 — S4 (carried adjudication item, run-1 L2-05, unchanged) — Corner one-home overlap persists:** `mh-resources.html` and `help-now.html` still share the four crisis headings (*Safe Call Now · Crisis Text Line · Veterans Crisis Line · SAMHSA National Helpline*) stated in full on both. Run 1 referred this to the Coordinator as defensible-by-design (directory vs one-tap crisis page; short name/number blocks in the spirit of the ≤3-line pointer rule). **Flagged for the Coordinator: if no adjudication ruling is on record, treat this as the lane's single open item; the lane does not silently pass it a second time.**
- **RR-L2-02 — S4 (observation) — Hero small-text theoretical corner:** at the mathematically worst composite (peak glow superimposed on the gradient's 100% stop — two points in different corners of the box, not co-attainable), `.cta-note` = 4.12, hero link `#FFD9A0` = 4.05, hero-card stat span = 3.61; the app demo tagline span (`#FFC46B`, inline) belongs to the same family. At every position these elements actually occupy, all compute ≥ AA (see prior-fix §2). Recorded so the residual is explicit, not hidden.
- **RR-L2-03 — S4 (carried exception) — Internal tier picker** (`views/index.html`, `_PREVIEW_ONLY_DO_NOT_HOST`): still no X6 line, no `<main>`, no skip link. Its run-1 gradient-text defect is fixed (prior-fix §6). Exception scope is now structural only, on a page that is never hosted.
- **RR-L2-04 — S4 (carried, run-1 L2-06) — Print `@page` margin-box brand footer renders only in Firefox;** Chromium/Safari ignore margin boxes — a platform limit the stylesheet's own comments disclose. All other print design applies on every engine.

### L2 verdict

**PASS** — every chartered question answered on computed evidence: contrast law kept on all three stylesheets in sync (zero unresolved sub-AA pairings), affordance law kept, Retention reads as one system, dark mode holds, print designed, mobile holds at code level, IA budget beaten on every measure, HazMat honesty clean. Four S4 observations/carried items stand on the record; RR-L2-01 is contingent on the Coordinator's adjudication being on file.

`L2 Visual/Design — verdict: PASS — auditor: RR-L2 lane — date: 2026-10-18 — contrast census: 741 media-aware rule pairings + 60+ token/positional pairs computed on 3 stylesheets, light+dark; min body-text 5.42:1 light / 7.94:1 dark; --flame-text #C1411E = 4.73:1 on paper (prior defect 4.49998:1 reproduced and closed); hero glow .20 worst-composite lede 4.62 / accent-large 3.45; .cb-tab dark re-verified 8.75:1; hover census 75 rules, zero non-interactive lifts; X6 148/148 static + 10/10 app + webapp layout; HazMat zero-price/buy/sample/count census clean`

---

## L12 — Accessibility

### Guard re-run (by this lane)
`python3 qa.py --baked` → **`BAKED A11Y GUARD PASSED` — baked pages checked: 148 · aria-live regions: 144 (floor 132).** Census matches my own count (144 `aria-live` occurrences across the baked HTML; JS-injected regions — static QOTD feedback + streak `role="status"` in `qotd-pool.js`, app `app.js` — are additional and correctly wired).

### Structure census (own script, all 149 baked HTML files)
148/148 hosted static pages pass **each** of: skip link to `#main-content` as first focusable · exactly one `<main id="main-content">` · exactly one `<h1>` · `aria-label` on every `<nav>`. Sole exception: the internal tier picker (see RR-L2-03). Webapp source: `SkipLink` rendered in `layout.tsx`, `<main id="main-content">`, one `<h1>` per spot-checked route (home, products, HazMat desk, Profession hub), navs labeled (`Main`, `Firefighter`, `Fire Inspector`, `EMT`, `HazMat`, `Certifications`).

### Manual checklist — item by item
1. **Skip link / main / one h1 / labeled navs — PASS** (census above).
2. **Focus order, money paths — PASS (DOM-order trace).** Zero positive `tabindex` in the bake (3× `-1` legitimate targets, 4× `0` order-neutral). Skip link is the first focusable on `buy.html` (~44 focusables), `games.html` (~56), `index.html` (~102), app home (~52); order then follows visual order through chrome, content, footer; checkout controls are native links/buttons; no sticky bar sits in the tab path out of order.
3. **One full game, keyboard path — PASS (code-trace, `QuizEngine.tsx`).** Answers are native `<button>` / `<label>`+checkbox in DOM order; feedback lands in `aria-live="polite"` (`.qotd-feedback`); timer is `aria-live="off"` with the timer bar `aria-hidden` (no per-second announcements); review state is text + colour (✓/✗ and the correct answer named). Static games likewise use native controls (`games.html`: 15 `<button>`, 0 div-onclick).
4. **`:focus-visible` — PASS.** 9 `:focus-visible` rules per stylesheet on all three surfaces (global rule, `.optbtn`, `.fc-pick`, `.certbar a`, `.tabs .tab`, …); webapp adds `:focus-within` on `.tei-check` / `.byob-item`; dark game surfaces restate the outline in `#FFC46B`.
5. **TEI controls announce — PASS (prior-fix §5).** Checkboxes: live selected-count announced. Order rows: ↑/↓ buttons fully labeled, end-disabled, `:focus-visible` styled, and the order branch's status line now carries `aria-live="polite"`. See RR-L12-01 for the one nuance.
6. **200% zoom reflow — CODE-LEVEL PASS, NOT RENDER-VERIFIED.** Fluid units (rem/clamp/vw) throughout; breakpoints 560/640/700/861px; the only fixed heights are the decorative 6px heat strip and 8px timer bar (both `aria-hidden`); game grids collapse to one column; tables scroll internally; the app `.tabs` chip-wrap fix (prior-fix §3) removes the known zoom pinch point. No rendered zoom check was possible for this lane; this item is signed on CSS evidence only and named as such.
7. **Blurred/locked scores `aria-hidden` discipline — PASS.** Unsaved per-domain scores are `aria-hidden="true"` **and** `filter: blur(4px)` in both forms (whole-row and weakest-domain span form); the prior label-without-value defect is fixed by the `.vh` explainer (prior-fix §4). Locked-tier teaser dimming (`opacity/grayscale` + `pointer-events:none`) remains a labelled visual state, not hidden text.

### L12 findings

- **RR-L12-01 — S4 (observation) — TEI order live region carries static text.** The order branch's `aria-live="polite"` line holds the fixed instruction string; it does not change when a row moves, so a screen-reader user's confirmation of a move comes from the fully labeled ↑/↓ buttons, their end-disabled states, and the re-ordered DOM (focus stays on the moved row's button) — not from a spoken readout of the new sequence. The run-1 remediation was applied exactly as prescribed; a dynamic sequence readout ("Now: A, C, B, D") would be stronger and is recommended to the backlog. Not counted as blocking.

### Honest limit — the open human-only remainder
**The human NVDA/VoiceOver screen-reader walk was NOT performed by this audit and remains owed.** Nothing above substitutes for it: the guard, censuses and code-traces establish structure, order, labelling and live-region wiring as built; they do not establish that a blind user can complete a purchase or a game with a real screen reader. This remainder is named here, per the charter, as an open human-only item for the record — it is not absorbed into the verdict, and the lane's signature covers only what is listed above.

### L12 verdict

**PASS** — on everything this lane actually checked: guard re-run green at 144 ≥ floor 132, structure census 148/148, focus order and keyboard paths traced clean, TEI announcements verified in both branches, blurred-score discipline exact, zoom signed at code level and labelled as such. The NVDA/VoiceOver human walk remains owed and is named, not discharged.

`L12 Accessibility — verdict: PASS — auditor: RR-L12 lane — date: 2026-10-18 — guard + manual checklist: guard re-run PASS (148 pages, aria-live 144 vs floor 132); structure census 148/148 static (skip link, main id, one h1, labeled navs) + webapp source verified; manual checklist 7 items recorded (6 pass, 1 code-level only — 200% zoom); TEI checkbox live-count + order-branch aria-live="polite" verified in QuizEngine source; weakest-domain .vh fix verified; human NVDA/VoiceOver walk NOT performed, remains owed`

---

*Both lanes audited artifacts built by other lanes, on the baked tree, read-only. Carried S4 items (RR-L2-01/03/04, RR-L12-01) are on the record for the Coordinator; RR-L2-01's PASS is contingent on its adjudication being on file.*
