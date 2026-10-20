# FORENSIC SWEEP — LANE 2: COLOR (measured)

- **Scope/date:** The Prevention Desk, audit at committed HEAD `95a486dfa7a76e5827cda38b29d42f52c744aa54`, Mon Oct 19, 2026. Audit only — no fixes, no commits, no deploys, no builds. All scripts in `/tmp/lane2/` (`audit.py`, `audit2.py`, outputs `pairs.json` 1,777 pairs, `census.json`, `matrix.json`).
- **Dirty-tree note:** the 3 customer CSS files are **clean vs HEAD** (no diff). Dirty files at audit time were unrelated `.md` files; untracked working-tree items (brand PNGs, `webapp/proxy.ts` gate, `webapp/lib/gate.ts`) were audited only where also present at HEAD. All line numbers below are HEAD line numbers of the named file.
- **Surfaces parsed:**
  - webapp — `webapp/app/globals.css` (1,524 lines, **486 rules**, 40 tokens)
  - static site — `files/site/styles.css` (643 lines, **511 rules**, 38 tokens)
  - PWA app — `files/app/styles.css` (587 lines, **482 rules**, 38 tokens)
  - plus: inline `<style>` blocks (2 found, palette-clean), `style="…"` attributes and TSX/JS color props across all tracked HTML/TSX/JS at HEAD, inline SVG fills/strokes, manifests, and the served live CSS (below).
- **Live verification:** `https://the-prevention-desk.vercel.app` served chunk `/_next/static/immutable/chunks/0mxj3ydex0smt.css` (49,226 bytes, 483 rules after minification) was fetched and parsed. Its `:root` tokens are **identical** to HEAD `globals.css` (ember `#b3271e`, ink `#20262d`, slate `#4e5a66`, paper `#e8ecf0`, amber `#e39b2d`, all `--c-*` track tokens, `--heat` stops `#8c1d15/#b3271e/#c7471f/#9c6206`), `color-scheme:light` present, `prefers-color-scheme` count **0**, `#F7F4EE` count **0**. Live = HEAD for every number in this lane.
- **Method (measured, not eyeballed):** a parser resolved `var()` token chains per surface, extracted every `color` / `background` / `border` / `outline` declaration, and computed WCAG 2.x relative-luminance contrast ratios for (a) same-rule pairs, (b) color-only rules against white surface, paper ground, and inferred dark contexts, (c) border/outline colors against adjacent grounds, (d) background-only rules against white and ink child text. Raw output: **1,777 computed pairs** (webapp 589, site 605, app 583), of which 591 are text pairs and 642 are UI-border pairs; the 544 background-only hypothetical pairs were used only to identify container grounds and are **not** counted as findings (a white card container is not "white-on-white text"). Every raw sub-bar text pair was then **context-corrected by hand** against the actual parent ground in the CSS/HTML (header, hero, certbar, footer, strip, byob-bar, funband, bottomnav…). That correction killed most raw alarms (e.g. `.wordmark` white is on the ink header, 15.26:1) and confirmed the ones below. A second script computed ~85 corrected-context pairs and the 18-token × 10-ground matrix (§5).
- **AA bars used:** 4.5:1 normal text · 3:1 large text (≥24px, or ≥18.66px at ≥700 weight) · 3:1 meaningful UI boundaries / focus indicators. Disabled (inactive) controls are WCAG-exempt and are flagged as such, not scored as failures.

---

## 1. SEVERITY COUNTS

| Severity | Count |
|---|---|
| **S1** — primary content invisible/illegible | **0** |
| **S2** — body text or primary controls sub-AA | **4** |
| **S3** — large-text/UI/decorative sub-AA, palette strays, latent failing rules | **11** |
| **S4** — nit | **7** |

**No S1.** After context correction there is no live white-on-white / invisible primary content anywhere in the estate. Every raw 1.00:1 candidate resolved to a real inherited ground (ink header, ink skip-link base, white card, print block).

---

## 2. S2 FINDINGS (complete list, with numbers)

### S2-1 — Site certbar "current page" link: `#F0765B` on `#FDF3E0` = **2.56:1** (bar 4.5) — all static cert pages
- `files/site/styles.css:582` — `nav a[aria-current="page"]{color:var(--linklt) /* #F0765B */}`
- `files/site/styles.css:584` — `.certbar a[aria-current="page"]{background:#FDF3E0; …}` (sets background, no color)
- `files/site/styles.css:120` — `.certbar a{color:var(--ember)}` loses: specificity `nav a[aria-current]` (0,1,2) beats `.certbar a` (0,1,1).
- The certbar **is** a `<nav class="certbar">` (verified in `files/site/ff1.html`, `files/site/index.html` at HEAD) and the current cert link carries `aria-current="page"` (e.g. `<a aria-current="page" href="ff1.html">Firefighter 1</a>`). So on every cert page, the current-cert link — normal-size text (0.92rem, 600) — renders light-salmon on the amber-tint chip at **2.56:1**.
- Same rule in the header primary nav is fine (`#F0765B` on ink `#20262D` = **5.41:1**, PASS) — one rule, two grounds, one failure. The webapp does this correctly (its chip sets `color:var(--ember)` explicitly, `webapp/app/globals.css:243-249`: ember on `#FDF3E0` = **5.91:1**, PASS). The app has no aria-current rule at all (see S3-9).
- **Proposed cure (not implemented):** give `.certbar a[aria-current="page"]` its own `color:var(--ember)` (5.91:1) in site CSS, as the webapp already does.

### S2-2 — App tutor label: `#C1411E` on `#E8ECF0` = **4.38:1** (bar 4.5)
- `files/app/styles.css:405` — `.tutor-tag{font-weight:700;color:var(--flame-text) /* #C1411E */}`
- Used live in `files/app/tutor.html` (`<p class="tutor-tag">▶ Recording — a sample exchange…`) inside a plain `<section>` on the paper body ground. 16px/700 is **not** large text, so the bar is 4.5; measured **4.3756:1**.
- The webapp already fixed this exact pair (`webapp/app/globals.css:1277`, comment "Sweep #2 L1-06") by switching its `.tutor-tag` to `--ember` (5.48:1 on paper, PASS). The app fork was not carried along.
- **Proposed cure:** app `.tutor-tag` → `var(--ember)`, mirroring the webapp fix.

### S2-3 — Focus-visible ring is sub-3:1 on every dark ground: `#8C1D15` on `#20262D` = **1.67:1**; on `#B3271E` = **1.40:1**; on strip stop `#571307` = **1.53:1** (bar 3.0 for focus indicators)
- Ring declaration (all surfaces): webapp `globals.css:166` (2px) superseded by `:1171` (3px), plus specific lists `:1181-1182`; site `styles.css:241` and `:274`; app `styles.css:189` and `:220`. All use `outline:… solid var(--ember-d) /* #8C1D15 */`.
- On light grounds the ring is excellent: on white **9.12:1**, on paper **7.68:1** (PASS). But the offset ring sits on the *surrounding* ground, and the estate's main chrome is dark: the ink site-header (mainnav, certbar, tabs, nav-cta in webapp; header nav in site/app), ink footer links, hero buttons, cta-band buttons, funband `.gbtn`, ink bottomnav (site/app), the ink byob-bar's button, and the ember appbar (app, ring on ember = 1.40:1). On all of those the keyboard focus indicator measures **1.40–1.67:1**, i.e. effectively invisible against its ground.
- Coverage note: focus-visible *presence* is otherwise estate-wide and clean — a global `:focus-visible` rule exists in all 3 stylesheets, and there are **zero** `outline:none/0` declarations in customer CSS. This is a color failure, not a presence failure.
- **Proposed cure:** a light on-dark focus color (e.g. `#FFD9A0`, 11.39:1 on ink; or white, 15.26:1) for focusables inside dark containers.

### S2-4 — Locked-content teaser text at opacity .45: effective `#9CA2AA` on `#E8ECF0` = **2.17:1** (bar 4.5) — site + app
- `files/site/styles.css:104` and `files/app/styles.css:92` — `body.tier-visitor [data-lock=…] .live, body.tier-member [data-lock="plus"] .live{opacity:.45;filter:grayscale(.35);pointer-events:none}`
- Body text `#3E4854` blended at .45 over the paper ground computes to an effective **2.17:1**. Caveat recorded: this is *deliberately* degraded, non-interactive teaser content behind a lock note, and the lock note itself is fully legible (ink on `#FDF3E0`). It is counted S2 because real content text is rendered on the page at 2.17:1; if the coordinator judges intentional-lock previews out of AA scope, this drops to S3 — the measured number does not change.
- **Proposed cure:** raise locked-preview opacity to ≥.75 (≈4.6:1 effective) or replace the fade with a truncated excerpt + lock note at full contrast.

---

## 3. S3 FINDINGS

### S3-1 — Component/input boundaries below 3:1 estate-wide (UI, bar 3.0)
- `--line #C9D2DB` on white = **1.53:1**; on paper `#E8ECF0` = **1.29:1**; on `#FDF3E0` = **1.39:1**. This is the border of nearly every card, input, chip, optbtn, and field in all 3 stylesheets (102 resolved occurrences). Text inside these components is fully legible; the finding is component *identification* (WCAG 1.4.11) resting on a 1.3–1.5:1 edge plus a white↔paper ground shift of only 1.19:1.
- Form inputs specifically: webapp `globals.css:885-893` and `:1118-1122` (1.5px `#C9D2DB` on white = 1.53:1).
- Amber borders: `#E39B2D` on white = **2.34:1**, on paper = **1.97:1** — used as the *only* boundary of `.locknote`, `.joinband`, `.citechip`, `.tutor-qotd`, `.installcard` (dashed), `qotd` frame. The chips' tint ground itself is nearly indistinguishable from the page ground (`#FDF3E0` vs `#E8ECF0` = **1.08:1**), so the amber edge is what identifies them, at 1.97:1.
- **Proposed cure:** darken the line token for interactive/input boundaries (a `#8A97A5`-class slate edge ≈3.0:1 on white) or add a ground step to tinted chips.

### S3-2 — Cream-era greige line colors survive in inline styles (palette + UI)
Warm line colors that exist **nowhere** in the 3 token stylesheets, only in `style="…"` attributes / inline SVG / JS strings:
`#E7E0D2` on white = **1.31:1** (`files/site/posters.html` ×38 table rules; `webapp/components/ErgDrill.tsx`, `SampleAutopsy.tsx`, `webapp/app/practicals/page.tsx` ×1 each) ·
`#D8D2C4` on white = **1.51:1** (`files/app/library.html` ×8 — including a text-input border, `files/app/profile.html` ×6, `files/site/profile.html` ×6, `files/app/pricing.html` ×2, `files/site/glossary.html` ×1) ·
`#D8D0BF` on white = **1.53:1** (`files/site/contact.html` ×3 — form input borders, `files/site/products.html` ×10 SVG strokes, `files/site/timed-test.html` ×1) ·
`#E3DED2` on white = **1.34:1** (`files/app/demo.html` ×3, `files/site/products.html` ×7, `webapp/components/EditionTab.tsx` ×1, profile pages ×1 each) ·
`#E9E2D2` (`files/site/products.html` ×2).
Where these are form-input borders (app library/profile, site contact) they are meaningful boundaries at ~1.5:1; elsewhere they are decorative rules that also break the Signal line discipline (`--line` is `#C9D2DB`).
- **Proposed cure:** one pass replacing inline greiges with `var(--line)`.

### S3-3 — Unlisted success-green family in main CSS (palette stray; contrast passes)
`#2F6B2F` (text: `.fb-right`, `.pass-line.pass`, `.plusprice`, `.owned-line`, `.form-ok`, `.badge.paid` background) / `#4C9A4C` (borders) / `#E3F2E1` (tints) — 24 + 11 + 11 resolved occurrences across all 3 surfaces. None of these is in the Signal palette, and none equals the HazMat Operations track green `#4C7A34`. Measured text pairs all pass (`#2F6B2F` on white 6.43, on paper 5.42, on its tint 5.53) — this is a discipline finding, not a legibility one: the estate runs a third, unruled green logic for "correct/pass/paid."
- **Proposed cure:** rule the success family in as named tokens, or remap to HazOp `#4C7A34` family.

### S3-4 — A *different* third green in inline/demo code: `#2E7D32` + `#E8F5E9`
`files/app/demo.html` ×7 (text `color:#2E7D32` for "Correct:" feedback and pass-threshold bar fills), `files/site/index.html`/`files/app/index.html`/`files/site/timed-test.html` ×2 each, `webapp/app/page.tsx` ×2 (SVG illustration stroke/check) with tint `#E8F5E9` (vs the CSS success tint `#E3F2E1`). `#2E7D32` on white = **5.13:1** (PASS where used, inside white game cards); on paper it would be **4.32:1** (fail) — it is one re-parenting away from an S2. Three greens for one meaning (see S3-3) is the finding.
- **Proposed cure:** converge demo/JS feedback strings on the same success token as the CSS.

### S3-5 — Dead cream `#F7F4EE` used as an illustration *ground* in `files/site/products.html`
Inline SVG product illustrations: rects `fill="#F7F4EE"` ×9 with strokes `#D8D0BF` ×10 / `#E3DED2` ×5 and fills `#E9E2D2` ×2. Text on the cream is `#22262A` = **13.88:1** (fully legible) — the finding is palette law: cream is dead *as a ground*, and this is a customer-facing ground, not brand artwork (see §6 for the verified legitimate survivors). The same page also carries the estate's only inline `<style>` block ( palette-clean colors).
- **Proposed cure:** re-ground the illustrations on `#FFFFFF`/`#E8ECF0` with `#C9D2DB` strokes.

### S3-6 — Cross-surface tint divergence for identical states (palette discipline)
Same components, different tints by surface: `.prac-opt.right` = `#EFF5EA` and `.prac-opt.wrong` = `#FBEEEA` (site `styles.css:571-572`, app equivalents) vs webapp's `#E3F2E1` / `#FBE3E0`; `.optbtn.picked` = `#DDE3E9` (site/app) vs `#FDF0EC` (webapp `globals.css`, `.optbtn.picked`). All carry body/ink text at ≥7.6:1 (legible); the same state does not look the same across surfaces, and two of the tints exist on only one side of the estate.
- **Proposed cure:** pick one tint per state and apply estate-wide.

### S3-7 — Disabled-button label contrast: site/app `.55` opacity vs webapp's corrected `.65`
WCAG-exempt (inactive controls) — recorded because the estate set its own readability standard and only one surface meets it. Effective white label on the heat gradient blended over paper: site/app `opacity:.55` (`files/site/styles.css:271`, `files/app/styles.css:217`) ≈ **3.04:1**; webapp `.gbtn:disabled{opacity:.65}` (`globals.css:443-449`, comment cites the old .45 measuring ≈2.5:1) ≈ **3.09:1** (flame-text stop) to **4.38:1** (ember-d stop); webapp `.btn:disabled{opacity:.7}` (`globals.css:1180`). Site/app disabled buttons are visibly weaker than webapp's and below the rationale in webapp's own comment.
- **Proposed cure:** align site/app disabled opacity to .65–.7.

### S3-8 — Faded *readable* state text in Lab/profile (opacity states)
- `.labchip.placed{opacity:.45; text-decoration:line-through}` (all surfaces; webapp `globals.css:1413`, site `:518`, app `:470`): placed-chip label text effective ≈ **2.26:1** on white. The line-through is a redundant cue, but the label remains information (which item was placed where) at 2.26:1.
- `.mark:not(.earned){opacity:.62}` (site `styles.css:441`, app `:378`, webapp `.mark:not(.earned)` `globals.css:1349`): unearned achievement marks *with text labels* at ≈ **3.10:1** effective on paper. (The unearned shield's SVG stroke `#B9B0A0` on paper = 1.81:1 is the same deliberate-mute pattern in artwork — `webapp/components/DeskMarks.tsx`, `files/app/app.js`, `files/site/retention.js`.)
- **Proposed cure:** mute unearned/placed states with a passing slate (`#4E5A66` = 5.94:1 on paper) + the existing line-through/grayscale, not opacity alone.

### S3-9 — App shell: no `aria-current` color treatment at all
`files/app/styles.css` contains **0** `aria-current` rules (webapp and site both style the current tab/certbar entry). In the app, the current cert/nav entry gets no color or ground distinction from its siblings (its certbar links are ember on paper, 5.48:1 — legible, just unmarked). State-by-color is absent, not wrong.
- **Proposed cure:** port the webapp chip treatment (ember on `#FDF3E0`, 5.91:1).

### S3-10 — No `::placeholder` rule anywhere; 20+ placeholders ride the UA default
`::placeholder` count = **0** in all 3 stylesheets and in the live chunk. Placeholder attributes are used on sign-in/sign-up/reset/profile/search/tutor inputs (e.g. `webapp/app/login/page.tsx:66,78`, `signup/page.tsx:188-224`, `components/LibraryClient.tsx:126`, `AskTheDesk.tsx:236`). Their color is whatever each browser's UA sheet chooses (≈`#757575` on white ≈ **4.61:1** in current Chrome — borderline pass, uncontrolled, and not measurable from the estate's own CSS, which is the finding).
- **Proposed cure:** declare `::placeholder{color:#5A6570}` (5.95:1 on white) estate-wide.

### S3-11 — Meaningful non-text indicators under 3:1
- Timer bar: amber fill `#E39B2D` against its track `#DCE2E9` = **1.79:1** (all surfaces; the bar's *length* and the numeric timer text carry the information redundantly, which is why this is S3 not S2).
- Current-dot / accent dots: `.spdots span.cur{background:var(--amber)}` on paper = **1.97:1** vs adjacent unfilled dots `#C9D2DB` = 1.29:1 vs paper — current-step position is also carried by order/labels.
- `.cert-dot` (11px track-color dots, webapp signup) — FF-I dot is amber `#E39B2D` on white = **2.34:1**; the dot is decorative next to a text label.
- **Proposed cure:** darken the timer fill to the `#9C6206` heat stop (5.04:1 vs white; vs track ≈3.4:1) or add a track edge.

### S3-12 — Latent failing rule: site `.triadline` (dead at HEAD, fails if used)
`files/site/styles.css:238` — `.triadline{color:var(--flame-text); font-size:1.05rem; font-weight:800}` = `#C1411E` on paper **4.38:1** (bar 4.5; 16.8px/800 is not large text). No element in site HTML at HEAD uses the class (verified by grep across `files/site`) — it is a loaded rule waiting for its first use, and its app sibling (S2-2) shows the pattern does get used.
- **Proposed cure:** delete it or change it to `--ember` (5.48:1) before reuse.

---

## 4. S4 NITS

1. **Token drift vs the ruled palette (documentation, not legibility):** the law's slate `#5A6570` is **not** the `--slate` token anywhere — all 3 surfaces tokenize `--slate:#4E5A66` (better: 5.94:1 on paper vs law slate's 5.42:1-on-cream / 5.95:1-on-white class). `#5A6570` survives only in print `@page` (`webapp/app/globals.css` print block, `@bottom-left{color:#5a6570}` = 5.95:1 on white, PASS) and as SVG strokes in `webapp/components/GateCircuit.tsx` / `files/app/lab.js`. Likewise law ink `#22262A` vs token `--ink:#20262D` — `#22262A` is used for the hero gradient mid-stop, print, and SVG text (13.88:1 on cream, 15+ class on white). Both drifts pass; the written palette and the token files disagree.
2. **A wrong contrast number recorded in code:** `webapp/app/globals.css:1275-1276` comment claims ember on paper is "≈8.2:1" — measured **5.48:1** (the fix it documents still passes; the evidence number is wrong). (For the record, this lane also could not reproduce a prior audit's "flame-text on paper = 4.49998:1": measured **4.3756:1**.) By contrast the `--heat` comment at `globals.css:20-22` verifies exactly: white on stops = 9.12 / 6.51 / 4.83 / 5.04. ✓
3. **`::selection{background:var(--amber); color:var(--ink)}`** (all surfaces) = **6.53:1**, PASS — but it does put ink text on an amber ground during selection, against the letter of "amber never a text ground." Transient selection state; judged acceptable, recorded for the coordinator.
4. **`:visited`** — 0 rules estate-wide. Visited links are indistinguishable from unvisited (both ember). Not an AA failure; recorded because the task asked.
5. **Scrollbar thumb** `#A7B0BA` on paper = **1.85:1** (webapp `globals.css:1161-1164` area) — non-essential UI chrome.
6. **Hero-card boundary** `border:1px solid rgba(255,255,255,.22)` over the hero gradient = **2.06:1** vs the hero ground (`globals.css` `.hero-card`) — decorative; the card also shifts its ground (white .08 blend), so it reads. Nit only.
7. **Non-customer cream:** `files/Preview Packet - 2026-10-19.html` and its Part 1 / Part 2 siblings (goal-root internal preview documents, **not** in any customer surface) still declare `--paper:#F7F4EE` as their page ground. Out of surface scope; flagged so the coordinator can decide whether internal packets count.

---

## 5. COMPLETE PAIR TABLE (corrected-context, measured)

Bar: 4.5 normal text · 3.0 large (L) / UI. "—" in size = inherited/16px default.

### 5a. Token-on-token matrix (webapp tokens; site/app tokens identical except no `--heat-text` name — same gradient values)

| fg \ ground | paper #E8ECF0 | white #FFFFFF | ink #20262D | ember #B3271E | amber #E39B2D | #FDF3E0 | #FBE3E0 | #FDF0EC | #E3F2E1 | #EEF1F4 |
|---|---|---|---|---|---|---|---|---|---|---|
| --ink #20262D | 12.85 | 15.26 | 1.00 | 2.34 | 6.53 | 13.86 | 12.47 | 13.69 | 13.12 | 13.46 |
| --body #3E4854 | 7.83 | 9.29 | 1.64 | 1.43 | 3.98 | 8.44 | 7.60 | 8.34 | 7.99 | 8.20 |
| --slate #4E5A66 | 5.94 | 7.05 | 2.16 | 1.08 | 3.02 | 6.40 | 5.76 | 6.33 | 6.06 | 6.22 |
| --ember #B3271E | 5.48 | 6.51 | 2.34 | 1.00 | 2.79 | 5.91 | 5.32 | 5.84 | 5.60 | 5.74 |
| --ember-d #8C1D15 | 7.68 | 9.12 | 1.67 | 1.40 | 3.91 | 8.29 | 7.46 | 8.19 | 7.84 | 8.05 |
| --flame / --c-fi1 #E4572E | 3.10 ✗ | 3.68 ✗ | 4.14 | 1.77 | 1.58 | 3.35 ✗ | 3.01 ✗ | 3.31 ✗ | 3.17 ✗ | 3.25 ✗ |
| --flame-text #C1411E | 4.38 ✗ | 5.19 | 2.94 | 1.25 | 2.22 | 4.72 | 4.25 ✗ | 4.66 | 4.47 ✗ | 4.58 |
| --linklt #F0765B | 2.37 ✗ | 2.82 ✗ | 5.41 | 2.31 | 1.21 | 2.56 ✗ | 2.30 ✗ | 2.53 ✗ | 2.42 ✗ | 2.49 ✗ |
| --amber / --c-ff1 #E39B2D | 1.97 ✗ | 2.34 ✗ | 6.53 | 2.79 | 1.00 | 2.12 ✗ | 1.91 ✗ | 2.10 ✗ | 2.01 ✗ | 2.06 ✗ |
| --c-cfi #2563EB | 4.35 ✗ | 5.17 | 2.95 | 1.26 | 2.21 | 4.69 | 4.22 ✗ | 4.64 | 4.44 ✗ | 4.56 |
| --c-ff2 #3E5C7A | 5.86 | 6.96 | 2.19 | 1.07 | 2.98 | 6.32 | 5.69 | 6.25 | 5.98 | 6.14 |
| --c-emt #0E7C7B | 4.22 ✗ | 5.01 | 3.04 | 1.30 | 2.15 | 4.55 | 4.10 ✗ | 4.50 | 4.31 ✗ | 4.42 ✗ |
| --c-hazaw #6C4AB0 | 5.45 | 6.47 | 2.36 | 1.01 | 2.77 | 5.88 | 5.29 | 5.81 | 5.57 | 5.71 |
| --c-hazop #4C7A34 | 4.27 ✗ | 5.07 | 3.01 | 1.28 | 2.17 | 4.61 | 4.15 ✗ | 4.55 | 4.36 ✗ | 4.47 ✗ |
| --c-do #8C5A00 | 4.94 | 5.87 | 2.60 | 1.11 | 2.51 | 5.33 | 4.80 | 5.27 | 5.05 | 5.18 |

✗ = below 4.5 if used as normal text on that ground. **Key structural fact:** the track accents are *not* text-safe on the paper ground (FI-I 3.10, FF-I 1.97, CFI 4.35, EMT 4.22, HazOp 4.27) — and in the main CSS they are in fact **never used as text on paper** (borders, underlines, dots, border-top/left only; verified rule by rule). The matrix is the guardrail that keeps it that way; the two places text *did* borrow a non-text-safe hue on a light ground are S2-1 (linklt) and S2-2/S3-12 (flame-text).

### 5b. Gradients — every stop sampled, white text

| Gradient | Stops (white on stop) | Verdict |
|---|---|---|
| `--heat` (header bar, decorative; also `.strip` in webapp form) | #8C1D15 **9.12** · #B3271E **6.51** · #C7471F **4.83** · #9C6206 **5.04** | PASS all stops (≥4.5) |
| `--heat-text` (webapp `.btn`, `.gbtn`, `.badge.plus`, `.step .num`, domain-fill) | #8C1D15 **9.12** · #C1411E **5.19** | PASS |
| site/app button gradient `linear-gradient(ember → flame-text)` (`.btn`, `.gbtn`, `.cta`, `.tabs .tab.app`) | #B3271E **6.51** · #C1411E **5.19** | PASS |
| `.strip` site/app `linear-gradient(#571307, #8C1D15 55%, #B3271E)`, white + `#FFD9A0` bold | white: 14+ / 9.12 / **6.51** · #FFD9A0 on worst stop #B3271E = **4.86** | PASS |
| `.cta-band` webapp `linear-gradient(120deg, #571307, #8C1D15, #B3271E)`, p = #FFE9D6 | #FFE9D6 on worst stop = **5.54** | PASS |
| `.hero` `linear-gradient(150deg, #262B31, #22262A 55%, #181B1F)` + radial amber tint .14 | white h1: **14.26 / 15.26-class / 17.28**; accent #F0765B (large h1 text): **5.40** on #22262A, **3.95** on the tint-blended patch (bar 3.0 large, PASS); lede #C9CDD4 **9.55**; cta-note #B9BEC6 **8.16** | PASS |
| `.avatar` `linear-gradient(ember-d → ember)`, white initials | **9.12 / 6.51** | PASS |
| `.qotd` `linear-gradient(white → paper)` with ink/body text | ≥7.83 | PASS |

### 5c. Corrected-context pairs (the pairs that actually occur)

| Pair (fg on bg) | Ratio | Bar | Verdict | Where |
|---|---|---|---|---|
| #FFFFFF on ink #20262D (wordmark, tabs, skip-link) | 15.26 | 4.5 | PASS | all headers |
| #B9BEC6 on ink (wordmark small 11.2px, nav-user, hero cta-note class) | 8.17 | 4.5 | PASS | headers |
| #E9EDF1 on ink (nav a, webapp certbar a) | 12.97 | 4.5 | PASS | headers |
| #F0765B on ink (nav/certbar hover, nav aria-current in header) | 5.41 | 4.5 | PASS | headers |
| #A7B4C2 on ink (webapp certbar label/cb-tab, 11.5–12.2px) | 7.23 | 4.5 | PASS | webapp certbar |
| #B3271E on #FDF3E0 (webapp certbar current chip) | 5.91 | 4.5 | PASS | webapp |
| **#F0765B on #FDF3E0 (site certbar current chip)** | **2.56** | 4.5 | **FAIL → S2-1** | site styles.css:582+584 |
| #4E5A66 on paper (site/app certbar labels) | 5.94 | 4.5 | PASS | site/app certbar |
| #B3271E on paper (site/app certbar links, body links) | 5.48 | 4.5 | PASS | site/app |
| #3E4854 on paper (body) | 7.83 | 4.5 | PASS | all |
| #4E5A66 on white (card p, cite, quiz-meta, rev-why) | 7.05 | 4.5 | PASS | all |
| #8C1D15 on white/paper (prices, score-big, timer, qotd-label) | 9.12 / 7.68 | 4.5 | PASS | all |
| #2F6B2F on white / paper / #E3F2E1 (pass, fb-right, form-ok, openbadge) | 6.43 / 5.42 / 5.53 | 4.5 | PASS (palette → S3-3) | all |
| #8C1D15 on #FBE3E0 (form-error text) | 7.46 | 4.5 | PASS | all |
| #3E4854 on #E3F2E1 / #FBE3E0 / #FDF0EC (optbtn right/wrong/picked) | 7.99 / 7.60 / 8.34 | 4.5 | PASS | all |
| #FFFFFF on #3E5C7A / #0E7C7B / #6C4AB0 / #B3271E (trackbtn b 16.3px + span 11.8px) | 6.96 / **5.01** / 6.47 / 6.51 | 4.5 | PASS (worst: EMT span) | home, all surfaces |
| #FFFFFF on #4E5A66 (badge 11.5px) / on #2F6B2F (badge.paid) | 7.05 / 6.43 | 4.5 | PASS | all / webapp |
| #FFD9A0 on ink (byob figures, dev-ribbon, strip b on ink stops) | 11.39 | 4.5 | PASS | webapp/site |
| #FFD9A0 on #B3271E (strip b, worst stop) | 4.86 | 4.5 | PASS | all |
| #FFE9D6 on #B3271E (cta-band p, app appbar a) | 5.54 | 4.5 | PASS | webapp/app |
| #E39B2D on ink (footer .tag, apppromo b) | 6.53 | 4.5 | PASS | all (amber as *text on dark*, never a ground) |
| #AAB3BB on ink (webapp footer .fine, footer cb-tab 11.5px) | 7.17 | 4.5 | PASS | webapp footer |
| #C9CDD4 on ink (funband p, app bottomnav a) | 9.56 | 4.5 | PASS | all |
| #CFD4D9 on ink (site pd-bottomnav a 11.5px) | 10.22 | 4.5 | PASS | site |
| #FFFFFF on ember-blend #492629 (pd-bottomnav a.on: rgba(179,39,30,.28) over ink) | 13.19 | 4.5 | PASS | site |
| #FFFFFF on white-blend #3F444A / hover #565A5F (funband .gbtn over ink) | 9.83 / 6.95 | 4.5 | PASS | site/app |
| #C9CDD4 on hero-card blend #34373B (.hero-card p) | 7.50 | 4.5 | PASS | webapp |
| #B9BEC6 on hero-card blend (stat span 12.8px) | 6.40 | 4.5 | PASS | webapp |
| #FFC46B on hero-card blend (stat b, 24px large) | 7.61 | 3.0 L | PASS | webapp |
| **#C1411E on paper (app .tutor-tag, live)** | **4.38** | 4.5 | **FAIL → S2-2** | app styles.css:405 |
| **#C1411E on paper (site .triadline, unused at HEAD)** | **4.38** | 4.5 | **FAIL latent → S3-12** | site styles.css:238 |
| #C1411E on white (same classes if on a card) | 5.19 | 4.5 | PASS | — |
| #20262D on #E39B2D (::selection) | 6.53 | 4.5 | PASS (→ S4-3) | all |
| **#8C1D15 focus ring on ink / ember / #571307** | **1.67 / 1.40 / 1.53** | 3.0 UI | **FAIL → S2-3** | all dark chrome |
| #8C1D15 focus ring on white / paper | 9.12 / 7.68 | 3.0 UI | PASS | light grounds |
| **#3E4854 @ .45 opacity on paper (locked .live)** | **2.17 eff.** | 4.5 | **FAIL → S2-4** | site:104, app:92 |
| **#C9D2DB border on white / paper** | **1.53 / 1.29** | 3.0 UI | **FAIL → S3-1** | all |
| **#E39B2D border on white / paper** | **2.34 / 1.97** | 3.0 UI | **FAIL → S3-1** | all |
| #E4572E border on white (.optbtn:hover flame edge) | 3.68 | 3.0 UI | PASS | all |
| #4C9A4C border on white (right-answer edge) | 3.48 | 3.0 UI | PASS | all |
| **greiges #E7E0D2/#D8D2C4/#D8D0BF/#E3DED2 on white (inline)** | **1.31–1.53** | 3.0 UI | **FAIL → S3-2** | inline styles |
| #FFFFFF label on disabled heat button @ .65 (webapp) / @ .55 (site/app), eff. | 3.09–4.38 / ≈3.04 | exempt | note → S3-7 | all |
| **#E39B2D timer fill vs track #DCE2E9** | **1.79** | 3.0 UI | **FAIL → S3-11** | all |
| #2E7D32 text on white (demo feedback) | 5.13 | 4.5 | PASS (palette → S3-4) | app demo, indexes |
| #22262A on #F7F4EE (products.html SVG illustration text) | 13.88 | 4.5 | PASS (palette → S3-5) | site products |
| #5A6570 on white (@page print footer) | 5.95 | 4.5 | PASS (drift → S4-1) | webapp print |

Print blocks (all surfaces): black `#000` on white `#fff` = 21:1, borders `#999`/`#BBB` — PASS; the print rules that raw-flagged as "black on ink" are inside `@media print` with `background:#fff !important` in the same block and do not occur on screen.

### 5d. Interactive states coverage
- `:hover` — declared for nav, buttons, cards, certbar, optbtn, tabs, trackbtn-adjacent links on all surfaces; every hover color pair is in §5c (hover linklt on ink 5.41 PASS; on light grounds linklt is **not** used for hover text — site/app `header .brand:hover .wordmark` inherits the ink header, 5.41 PASS).
- `:focus` / `:focus-visible` — presence estate-wide ✓; color failure on dark grounds = S2-3. Input `:focus` (webapp) adds `border-color:var(--ember-d)` + 2px outline on light grounds, PASS.
- `:active` — transform/shadow only, no color change. PASS (no pair).
- `:disabled` — S3-7 (opacity) + `.optbtn:disabled` (cursor only, colors unchanged, PASS), `.prac-opt:disabled{opacity:.85}` ≈ still ≥6:1 effective, PASS, `.labmode:disabled{opacity:.55}` — label on white/ember states: `.labmode.on` disabled would be white on ember @ .55 ≈ 3.0 eff. — same exempt class as S3-7, noted here for completeness.
- `:visited` — none declared (S4-4).
- `::placeholder` — none declared (S3-10).
- Text over images/gradients (f): **no `background-image:url(…)` exists in any customer CSS or inline style at HEAD** — the only layered backgrounds are the hero/strip/cta gradients, all sampled stop-by-stop in §5b. The og-image/logo artwork carries no HTML text. PASS by construction.

---

## 6. PALETTE CENSUS + CREAM / DARK-SCHEME VERIFICATION

**Distinct colors in the 3 main stylesheets (resolved, normalized): 55.**
Judged: Signal core (`#E8ECF0` ground, `#20262D` ink, `#B3271E` ember, `#E39B2D` amber) ✓ · ink-family shades (`#22262A`, `#262B31`, `#181B1F`, `#2E343B`, `#571307`, `#101316` shadows) ✓ family · slate family (`#4E5A66` token — see S4-1, `#3E4854` body, `#C9D2DB` line, `#DCE2E9`/`#D8DEE5`/`#DDE3E9`/`#E4E9EF` cool grays, light-on-dark grays `#EEF1F4`/`#E9EDF1`/`#C9CDD4`/`#B9BEC6`/`#A7B4C2`/`#AAB3BB`/`#CFD4D9`/`#A7B0BA`) ✓ family/tints · ember family (`#8C1D15`, `#C7471F`, `#9C6206` heat stops, `#F0765B` linklt, `#FFD9A0`/`#FFE9D6`/`#FFC46B` light tints for dark grounds) ✓ family · track accents — **all 8 exact** (`#B3271E` FI-II, `#E4572E` FI-I, `#2563EB` CFI, `#E39B2D` FF-I, `#3E5C7A` FF-II, `#0E7C7B` EMT, `#6C4AB0` HazAw, `#4C7A34` HazOp) ✓ plus ruled-in `#8C5A00` DO bronze and its dark-text sibling `#C1411E` flame-text ✓ · survivors/tints (`#FDF3E0` amber tint, `#FDF0EC`, `#FBE3E0`, `#FCE8C8`, `#F3D9D2`) ✓ judged · **strays:** success greens `#2F6B2F`/`#4C9A4C`/`#E3F2E1` (→ S3-3), `#EFF5EA`/`#FBEEEA` divergent tints (→ S3-6), print-only `#999999`/`#BBBBBB`/`#000000` (print, judged ✓), `#5A6570` (→ S4-1). **No rogue hues:** no blue except CFI `#2563EB`, no purple except HazAw, no teal except EMT.
Outside the stylesheets, the stray set grows (inline/SVG/JS): `#2E7D32`/`#E8F5E9` (→ S3-4), greiges `#E7E0D2`/`#D8D2C4`/`#D8D0BF`/`#E3DED2`/`#E9E2D2`/`#EFE9DC`/`#B9B0A0` (→ S3-2/S3-5/S3-8), `#7A5B16` (webapp homepage SVG illustration label on `#FDF3E0` = 5.72 PASS, one-off dark-amber, judged illustration-only).

**Cream `#F7F4EE` — DEAD as a ground: VERIFIED in CSS.** Count = **0** in all 3 stylesheets and **0** in the live served chunk. Every remaining occurrence in customer code was inspected:
- Logo/brand SVG flame-and-book fills — site (56 HTML files), app (12 HTML files), `webapp/components/Logo.tsx` (×3), `DeskMarks.tsx` (×2), `webapp/proxy.ts` gate page (×3, all inside the logo SVG string; the gate page's own CSS is Signal-clean: ground `#E8ECF0`, ink/body text, ember button), `files/site/retention.js`, `files/app/app.js` (earned-shield flame fill). **Judged: legitimate brand-artwork survivor** ✓ (never a ground, never behind text).
- `files/site/products.html` illustration rects — **not** brand artwork → S3-5.
- Manifests re-struck: `background_color:"#E8ECF0"`, `theme_color:"#B3271E"` in both `files/app/manifest.webmanifest` and `files/site/manifest.webmanifest` ✓. Theme-color metas = `#B3271E` ✓.

**Dark-scheme removal: VERIFIED.** `prefers-color-scheme` occurrences in customer CSS = **0** (all 3 stylesheets + live chunk); the only mentions are the "REMOVED Oct 19, 2026" comments. `color-scheme: light` is pinned in all 3 (`:root`) and in the live chunk. No `dark:` variant classes in webapp. ✓

---

## 7. CLEAN AREAS (with method)

- **Body/heading/link system:** body `#3E4854` on paper 7.83, headings ink 12.85, slate secondary 5.94–7.05, links ember 5.48–6.51 — every routine text pair on every surface passes with margin. Method: token matrix (§5a) + same-rule pairs.
- **Buttons (enabled):** white on `--heat` / `--heat-text` / site-app button gradient — every stop ≥4.83 (§5b). `.btn.light` ember-d on white 9.12. `.btn.alt`/`.gbtn.alt` white on ink 15.26.
- **Header chrome (webapp):** the V-01 certbar-on-ink fix verifies exactly as its comment claims (12.97 / 7.23 / 5.41). Header pairs all pass (§5c).
- **Games/quiz states (enabled, CSS classes):** right/wrong/picked grounds with inherited text 7.60–8.34; feedback text greens/reds 5.42–7.46; runmap cells slate on white 7.05, done-state ink on `#D8DEE5` ≈10+; prac-opt states pass.
- **Track buttons:** all four grouped grounds pass at both text sizes, worst 5.01 (EMT).
- **Forms (enabled text):** labels ink, inputs ink on white, error/ok boxes 7.46 / 5.53. (Boundaries and placeholders are the exceptions — S3-1, S3-10.)
- **Corner / wellbeing surfaces:** zero stray colors — webapp wellbeing TSX contains no color literals at all; site/app wellbeing HTML uses only ember, slate inline, and the logo SVG. All pairs inherit the passing body system.
- **Print:** black on white 21:1 throughout; PASS.
- **Coverage totals:** 3 CSS files / 1,479 rules parsed (486 + 511 + 482) + 483-rule live chunk cross-checked · 1,777 pairs computed by script · ~85 corrected-context pairs hand-verified · 180-cell token matrix · 55-color census · inline-style/SVG/JS color census across 264 tracked HTML/TSX/JS files · 0 files with `prefers-color-scheme` · 0 `outline:none` · 0 `background-image:url()`.

---

## 8. TWO-FIND DISCIPLINE (addendum, Eric Oct 19 ~1:59 PM)

Per surface × section: **(a) THE TOP THING** — the single best color/contrast element; **(b) THE WHY-IS-THIS-HERE ITEM** — a color/token that earns nothing or confuses. "None" is stated explicitly where honest.

### Webapp
- **Home** — (a) TOP: the four track buttons: grouped grounds, white text passing at *both* sizes including the 11.8px span, worst EMT teal 5.01:1 — the palette law and AA agreeing in the first viewport. (b) WHY: `#FFC46B` hero-stat gold — a one-off, untokenized tint that appears exactly once in the estate; it passes (7.61:1) but no other element may ever reuse it consistently.
- **Cert pages** — (a) TOP: the certbar-on-ink light set (`#E9EDF1` 12.97 / `#A7B4C2` 7.23 / hover 5.41 / current chip 5.91) — measured, commented, and correct. (b) WHY: `--c-do #8C5A00` "bronze" — a ninth accent outside the ruled 8-track list that only ever paints borders; either rule it in or fold Driver/Operator into the FF-II slate family.
- **Products** — (a) TOP: the BYOB sticky bar — `#FFD9A0` figures on ink at 11.39:1 with tabular numerals; money figures are the most legible text on the page. (b) WHY: `.badge.paid` solid `#2F6B2F` — the unlisted success green (see S3-3) sitting in the middle of the priced catalog.
- **Games UI** — (a) TOP: answer feedback — tint grounds + inherited body text (7.60–8.34:1) *plus* weight and ✓/✗ glyphs; color never carries the verdict alone. (b) WHY: the amber timerbar fill (1.79:1 against its own track, S3-11) — the one game element whose color earns almost nothing; the numeric timer beside it does the real work.
- **Corner** — (a) TOP: restraint — Corner/wellbeing pages introduce zero new colors; the calm body system (7.83:1) is the color story, which fits a no-selling space. (b) WHY: **none — explicitly none found.** No unearned or confusing color/token in the Corner surfaces.
- **App shell (webapp chrome)** — (a) TOP: the 6px `--heat` gradient bar under the header — pure decoration that happens to also be AA-clean at every stop (≥4.83 for white), so it can never become a text-ground trap. (b) WHY: the `--ember-d` focus ring *as used on the ink header* (S2-3) — a token that earns its place on light grounds and silently stops earning it in the estate's main chrome.

### Static site (files/site)
- **Home** — (a) TOP: the strip — white and `#FFD9A0` bold on a 3-stop ember gradient whose *worst* stop still passes (6.51 / 4.86). (b) WHY: the `.triadline` rule (S3-12) — a flame-text class no page uses, shipping a 4.38:1 failure-in-waiting in the homepage's own stylesheet.
- **Cert pages** — (a) TOP: the certbar's light-ground set (ember links 5.48, slate labels 5.94 on paper) — correct *for its ground*, unlike its webapp twin which needed the light-on-ink set. (b) WHY: the certbar current-page chip (S2-1) — its text color is borrowed from a header rule written for a dark ground; it is the one element on the page whose color confuses its own state.
- **Products** — (a) TOP: `.price` in ember-d on white (9.12:1) — prices out-legible everything around them. (b) WHY: the inline-SVG illustration palette (S3-5) — a shadow palette of cream and greige (`#F7F4EE`/`#E9E2D2`/`#D8D0BF`/`#E3DED2`) that duplicates what Signal tints already do, on the one page that sells.
- **Games UI** — (a) TOP: word-search found state — `#2F6B2F` text on `#E3F2E1` (5.53:1) *plus* the found cell's ground change; two cues, both passing. (b) WHY: `.ws td.sel` background `#FCE8C8` — a fourth amber tint used by exactly one state in one game, when the survivor tint `#FDF3E0` already exists.
- **Corner** — (a) TOP: same restraint as webapp — wellbeing/help-now HTML adds no colors beyond ember/slate/logo. (b) WHY: **none — explicitly none found.**
- **App shell (site chrome + bottomnav)** — (a) TOP: `.pd-bottomnav a.on` — white on an ember-over-ink blend that computes to 13.19:1; a rare rgba wash that darkens *into* compliance, with the off state at 10.22:1. (b) WHY: `--linklt #F0765B` as a token — a light-salmon whose only safe home is on ink (5.41); on every light ground it is 2.37–2.82, and S2-1 is what happens when it escapes. The token earns little and risks much.

### PWA app (files/app)
- **Home** — (a) TOP: track buttons, identical to the other surfaces (worst 5.01) — cross-surface consistency done right. (b) WHY: `.appbar a` color `#FFE9D6` — an untokenized one-off tint (5.54:1 on ember, passes) that exists in the app bar and nowhere else in the app.
- **Cert pages** — (a) TOP: certbar track underlines — accents used as pure 3px underlines, never as text, which is exactly the discipline §5a's matrix demands. (b) WHY: the *absence* at S3-9 — no aria-current color treatment at all; the current cert earns no distinction, so the one color that should be there isn't.
- **Products (pricing)** — (a) TOP: `.tierline` — ink text on the `#FDF3E0` survivor tint (≈13.9:1 class) with an amber edge; the paid/free state line is unmissable. (b) WHY: pricing/profile inline input borders in `#D8D2C4` (S3-2) — a cream-era line color on the pages where users type payment-adjacent data.
- **Games UI** — (a) TOP: the shared `.optbtn` right/wrong system (7.60–7.99:1) — the app fork kept the passing core. (b) WHY: demo.html's `#2E7D32` feedback green (S3-4) — a third green making its first impression in the recorded demo, the first game-like surface a visitor sees.
- **Corner** — (a) TOP: help-now/wellbeing restraint, as on the other surfaces. (b) WHY: **none — explicitly none found.**
- **App shell** — (a) TOP: the bottomnav — `#C9CDD4` on ink (9.56:1), active state shown by white text *and* an amber top border *and* weight; three cues, all measured. (b) WHY: `.tutor-tag`'s flame-text (S2-2) — the shell's tutor surface kept the one text color the webapp had already measured, documented, and replaced.

---

## 9. IDEAS (not findings)

*Backlog format. These are improvement ideas, NOT findings; nothing here is a defect claim.*

- IDEA: Add an `--ondark-focus` token (`#FFD9A0`) and scope `:focus-visible` inside header/footer/hero/cta containers to it — Owner: Design
- IDEA: Tokenize the success family (`--ok`, `--ok-text`, `--ok-tint`) and migrate `#2F6B2F`/`#4C9A4C`/`#2E7D32` onto it in one pass — Owner: Design
- IDEA: Codemod inline `style="…"` greige line colors (`#E7E0D2` family) to `var(--line)` across HTML/TSX — Owner: Platform & Ops
- IDEA: Declare `::placeholder{color:#5A6570}` (5.95:1 on white) once per stylesheet — Owner: Design
- IDEA: Promote the light-on-dark text set (`#E9EDF1`, `#A7B4C2`, `#FFD9A0`, `#FFE9D6`) to named `--ondark*` tokens so header/certbar/footer stop using literals — Owner: Design
- IDEA: Turn this lane's parser + corrected-context pair list into a pre-deploy contrast regression check with the §5c table as fixtures — Owner: QA
- IDEA: Collapse per-surface state tints (prac/opt right/wrong/picked) to two shared semantic tint tokens — Owner: Design
- IDEA: Give the timer bar a two-tone treatment (heat-stop fill `#9C6206`) so progress reads at phone glare — Owner: Design
- IDEA: Publish a one-page "text-safe / ground-safe / never-text" token chart (from §5a) in the design system doc for future bank/game builders — Owner: Material Review
- IDEA: Tokenize `#FFC46B` as `--ondark-stat` or replace hero stats with `#FFD9A0` to retire the single-use tint — Owner: Design
- IDEA: Add a cream-grep (`#F7F4EE` outside SVG artwork) to the launch gate checklist — Owner: QA
- IDEA: Align the print `@page` footer color with the `--slate` token for a single slate story — Owner: Platform & Ops

---

*End of Lane 2 evidence. Raw machine output retained at `/tmp/lane2/` (audit.py, audit2.py, pairs.json — 1,777 pairs, census.json — 55 colors, matrix.json, live.css as served Oct 19, 2026).*
