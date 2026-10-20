# Experience Board — Design Critic Report — 2026-10-17

**Lens:** visual appeal — "visually appealing, catches your attention to stay on."
**Surfaces audited:** baked static views (`~/workspace/tmp-build/views/` visitor/member/plus/app), source stylesheets (`files/site/styles.css`, `files/app/styles.css`), webapp (`webapp/app/globals.css` + landing/cert markup).
**Method:** full read of all three stylesheets; structural read of home, products, cert (FI-II), games, buy, app home/demo/pricing, webapp landing; WCAG contrast computed numerically for every disputed pair. No headless browser was available in this environment, so geometry claims are derived from the cascade (specificity/order traced by hand), not screenshots — the Coordinator's re-bake + a visual pass should confirm the two layout repairs (heat strip, centered column) on screen.

---

## Scorecard — 10 / 15

| Lens slice | Score | One-line verdict |
|---|---|---|
| Hero impact | **2 / 3** | The gradient hero has real energy, but the static home buries it under four chrome bands and shows no product imagery anywhere. |
| Hierarchy & rhythm | **2 / 3** | The section-bar system is consistent, but interior pages (products! cert pages!) opened with 1.7rem titles and a left-hugging column. |
| Color & type discipline | **2 / 3** | A tight palette and a real per-track accent system — undermined by a missing link-color system (UA blue) and a signature heat bar that never rendered. |
| Mobile composition | **2 / 3** | Targets and stacking are guarded; the pre-hero chrome stack and the app's double brand bar eat the first screen. |
| Consistency & polish | **2 / 3** | Three sheets share one token language, dark mode and print are genuinely designed — with drift at the seams (button variants, inline color styles, OG URL form). |

Post-fix expectation ≈ **12/15**. The remaining points are structural, not CSS: product imagery, the chrome-band architecture, and the 24px game-grid floor belong to asset/IA/conversion lanes (see Hand-offs).

---

## Findings & fixes

### D1 — The signature heat bar under the header never rendered (static site + app) — FIXED
`header` is `display:flex`, so `header::after` (the 6px heat gradient) became a flex item with empty content — 0px wide, invisible. What actually showed was the plain 3px ember `border-bottom`. The webapp proves the intent: its `.site-header` is a block wrapper, so its identical `::after` paints full-width.
**Fix (both static sheets):** `header::after{position:absolute;left:0;right:0;bottom:0}` — the strip now seats directly on the ember border as a two-part signature rule (6px heat over 3px ember). Header is sticky (positioned) in both sheets, print blocks already hide the pseudo-element.

### D2 — Body links rendered browser-blue; no link-color system in light mode — FIXED
Neither static sheet set a global link color outside components. Body-copy links rendered UA default blue, and in the ink footer that blue sits at **1.62:1**. Worse, link-card headings (`<a class="card linkcard">` door cards on the home page) inherited the UA link color because `.card h3` sets no color — the app twin had been patched inline (`color:inherit`) while the site never got the rule.
**Fix (both static sheets):** `a{color:var(--ember-d)}` (8.31:1 on paper) · `a.card,.card.linkcard,label.card{color:inherit}` · `footer a{color:var(--paper)}` (webapp parity) · links inside the dark hero/strip bands take `#FFD9A0` (10.45:1 on the hero's mid-stop), button-classed anchors excluded. Dark-mode tint `#FF9E85` restated inside the same block so Round 3 dark values survive the later cascade position.

### D3 — Hero text rendered invisible on three pages (contrast 1.1–2.4:1) — FIXED
Inline `color:var(--slate)` paragraphs were pasted into **dark** hero bands — a copy-paste of the light-section lede pattern:
- `games.html` hero paragraph: slate on the gradient = **2.35:1** at the dark stop, **1.09:1** at the ember stop.
- App `demo.html` hero closing paragraph: same failure.
- App home hero mission line (`.missionline`, ember-d): **1.53:1 / 1.40:1** — effectively invisible.
- App `demo.html` hero triad span in `--flame-text`: **1.32:1** at the ember stop.
**Fixes:** inline slate removed from `files/site/games.html` and `files/app/demo.html` hero paragraphs (the `.hero p` cascade, #FFE9D6 at 11.91:1, now governs); the demo triad span now uses the hero accent `#FFC46B` (8.9:1); `.hero .missionline{color:#FFD9C2}` added to the app sheet.
**Root cause worth a Keeper check:** presentational inline styles (`style="max-width:680px;color:var(--slate)"`) are scattered across source pages and silently override the design system — every one of these defects came from that pattern, none from the stylesheets.

### D4 — Interior page titles at section-head size; the money page opens flat — FIXED (size), NOTED (band)
`section h1` was locked to 1.7rem — identical to `h2` — so Products ("Products & prices"), every cert page, FAQ, and the rest opened with a heading no stronger than their own section heads, on bare paper, no band. Pocket Prep's and Limmer's money pages all lead with a composed value block; ours led with a paragraph-sized title.
**Fix (both static sheets):** `section h1` → `clamp(1.9rem,3.6vw,2.45rem)`, weight 800, line-height 1.12; `.hero h1` weight aligned to the webapp's 800 (Archivo 800 is loaded; static display type was rendering 700).
**Not done:** giving products/cert pages an actual hero band is section restructuring — conversion lane's call, recommended.

### D5 — Content column hugged the left edge on desktop — FIXED
Static `section` and `.hero` cap at 1100px with no auto margins: past ~1100px viewport the whole page piles left with a growing dead paper field on the right, while the webapp centers its 1180px column. The static hero box also ran wider than the section text measure (30px padding vs 6vw), so hero and body text edges visibly disagreed.
**Fix:** `section` and `.hero` get `margin-left/right:auto` in both static sheets; the webapp `.hero` (which kept 6vw margins against its centered sections) gets `max-width:1180px;margin-left/right:auto` in `globals.css`. Zero effect at phone widths on any surface.

### D6 — Two button languages in the hero — FIXED
The energy pass gave `.btn`/`.gbtn` the heat-gradient treatment but left `.cta` flat ember with a 6px radius. On the home hero the pair sat side by side — primary flat, secondary gradient — same size, competing treatments, no hierarchy. The webapp solved this with a light/alt pairing in a CTA row.
**Fix (both static sheets):** `.cta` joins the gradient language at the shared 10px radius (its larger padding keeps it the hero-size variant); `.hero .gbtn` becomes a ghost button (translucent white, 1px light border, no shadow) so inside heroes the primary stands alone.

### D7 — Accent system misused on the products page shelf cards — FIXED
The four organizational "Shelf 1–4" cards on `files/site/products.html` all carried `acc-fi2`, dressing generic orientation cards in Fire Inspector II's identity (red left edge + status underline + badge ring). Accent dilution at the exact page where the accent system should be teaching the catalog.
**Fix:** `acc-fi2` removed from the four shelf cards (source markup, presentational). The 11 remaining `acc-fi2` cards are the actual FI-II products. App pricing's shelf cards were already un-accented — the surfaces now agree.

### D8 — Mobile first screen is ~40% chrome before the hero — TIGHTENED (CSS), architecture handed off
Every static page stacks apppromo bar → sticky header → 4-pill tabs row → certbar before `<main>`; on a phone the tabs and certbar wrap and the H1 lands far down the first screen. The app shell stacks its own pair (ember appbar + full header).
**Fix (CSS):** at ≤640px — header padding 18px→12px, mark 52→44px, apppromo/appbar padding and type tightened, tabs/certbar padding tightened (site sheet). **Not done:** removing or merging a band is information architecture, not CSS — handed to the Coordinator/conversion lane with a recommendation to fold the tabs row into the header on mobile.

### D9 — Webapp hero alignment — FIXED (see D5). Otherwise the webapp is the strongest surface
Two-column hero grid with a glass stat card, differentiated CTA pair, complete sitewide dark mode, designed print. It is the composition model the static home should grow toward (static hero has no right-hand visual element at all).

---

## Category comparison — what Pocket Prep and Limmer do visually that we don't

1. **They show the product.** Pocket Prep's hero is the app itself — phone/device mockups with real question UI. Limmer leads with product and author imagery. We have **zero `<img>` elements on the entire static site and app**; the only imagery is the SVG shield and emoji. A visitor cannot see what the thing looks like before buying it. (Asset work — proposed, not a CSS fix.)
2. **Social proof as a visual element.** Star rows, review counts, and store badges are part of their first screens' visual furniture. Ours is (rightly) honest-start — but visually that means the trust slot is empty space where competitors put stars. The Desk Check / sample-report artifacts are our provable equivalents; they deserve the same visual prominence (conversion lane).
3. **Store badges.** Pocket Prep/Limmer wear App Store / Google Play badges — instant "this is a real app" signal. We are PWA-only today; the app page explains install in prose where a badge row would do it in one glance. (Becomes available with the Play listing already in the launch plan.)
4. **Calmer chrome.** Competitor marketing pages run one slim header. We run four bands (D8). The per-cert certbar is genuinely useful — but it is also four rows of furniture before the first headline on mobile.

Where we already match or beat them: dark mode (full, contrast-verified, both static surfaces + webapp — Pocket Prep's marketing site has none), designed print (masthead + @page footer), per-track color identity system (neither competitor color-codes its catalog this systematically), tabular-number discipline, and an OG card that is genuinely excellent (1200×630, heat rule, shield, tagline — a strength; keep).

---

## Hand-offs / proposed (not applied — outside the design lane)

1. **og:image is a relative URL** (`content="og-image.png"`) in the static meta. Several share scrapers require absolute URLs; link previews may render with no image despite the excellent card. One-line generator/meta fix — Coordinator/Code lane.
2. **Product imagery program:** real app/practice screenshots — webapp hero-card slot and cert-page sample areas first. Asset production + conversion approval.
3. **Chrome architecture (mobile):** fold tabs into header or drop the apppromo band after launch week. IA decision — Coordinator.
4. **App shell:** merge the ember appbar into the header row (one brand bar). IA/markup — Coordinator.
5. **Hero bands for products + cert pages** (D4 note). Conversion lane.
6. **Inline-style debt:** the `style="max-width:680px;color:var(--slate)"` lede pattern repeats across source pages and caused D3. Recommend the Keeper sweep replace them with a `.lede`-class convention page by page.

## Deliberately left alone

- **Locked-content dimming** (45% opacity + grayscale on member/PLUS `.live` regions): consistent, labeled with lock notes, and reads as an intentional teaser system. Changing the metaphor is a product call, not polish.
- **Crossword/word-search 24px cell floor** (≤560px): below the 44px comfort target the rest of the system holds, but it's an engine-geometry constraint already floored at the WCAG 2.2 minimum — flagged in earlier rounds; not CSS-fixable without board redesign.
- **Sticky phone CTA + bottomnav stack** (.homecta sits above the bottom nav): known P6 friction, conversion lane owns the call.
- **Webapp `.strip` full-bleed and the dev ribbon:** intentional band/utility elements, not defects.
- **Print @page margin boxes** (footer/page numbers render in Firefox only): documented platform limit; the print masthead carries identity in Chromium/Safari. Print blocks otherwise verified coherent across all three sheets (chrome hidden, black-on-white, break-inside avoided, masthead restored).
- **Emoji as card iconography** (🚒 🚑 🔍 🏆): it's the current visual vernacular and renders consistently; a custom icon set is an asset decision for Eric, not a critic's unilateral swap.
- **The FI-II $320 cost strip's presence on the home page:** Eric's open keep-or-kill item, not a design call.

## Files changed (all uncommitted; Coordinator re-bakes)

- `files/site/styles.css` — appended "DESIGN CRITIC — Experience Board pass" block (D1, D2, D4, D5, D6, D8).
- `files/app/styles.css` — same block tailored (D1–D6, D8) + `.hero .missionline` repair (D3).
- `webapp/app/globals.css` — appended hero column alignment (D5/D9).
- `files/site/products.html` — `acc-fi2` removed from the four shelf cards (D7).
- `files/site/games.html` — inline slate removed from the hero paragraph (D3).
- `files/app/demo.html` — hero triad span recolored to the hero accent; inline slate removed from the hero paragraph (D3).

**Validation:** all three stylesheets brace-balanced and parse-clean after edits; specificity traced for every override (dark-mode restatements included so no Round 3 value regresses); no copy, price, or content changed; no section moved.

---

## RE-SCORE — 2026-10-17 (fresh critic, post-fix-round bake, commit 6004446)

**Method:** re-walked the FRESH baked views (`~/workspace/tmp-build/views/visitor` + `…/app`) — the Design Critic block is present in both baked stylesheets, and every D-finding was re-tested against the bake (markup + cascade), not the fixers' summaries. Contrast recomputed numerically (WCAG luminance) for every pair the original disputed. Same environment limit as the original: no headless browser, so geometry is cascade-proven in the shipped CSS — the same evidence class the original used to prove the heat bar broken, now run in the opposite direction. One visual pass is still owed.

### Scorecard — 12 / 15 (was 10/15; matches the original post-fix expectation)

| Lens slice | Was | Now | Delta verdict |
|---|---|---|---|
| Hero impact | 2/3 | **2/3** | Hero-internal defects all closed (heat strip, invisible text, button pair) — the ceiling is unchanged: zero product imagery, no right-hand hero visual, four chrome bands still precede it. |
| Hierarchy & rhythm | 2/3 | **3/3** | Both named defects verified fixed in the bake: interior titles at `clamp(1.9rem,3.6vw,2.45rem)` Archivo 800, content column centered (webapp parity). |
| Color & type discipline | 2/3 | **3/3** | Link system complete and numerically verified in the bake; signature heat bar renders (cascade-proven, both sheets); dark-mode tints hold. |
| Mobile composition | 2/3 | **2/3** | CSS tightening verified in the bake (header 12px, mark 44px, tabs/certbar tightened) — but the band architecture is untouched, exactly as the original scored it. |
| Consistency & polish | 2/3 | **2/3** | Buttons unified, shelf accents corrected, og:image fixed — held at 2 by the surviving inline-style debt pattern and the app shell seam (below). |

### Finding-by-finding verification (baked views)

- **D1 heat bar — RENDERS.** Both baked sheets carry the base rule (`content:'';height:6px;background:var(--heat)`) plus the fix (`position:absolute;left:0;right:0;bottom:0`), and the header is `position:sticky` in both — a positioned ancestor, so the strip seats full-width on the ember border instead of collapsing as a flex item. The only `display:none` on it is inside `@media print`, by design.
- **D2 link system — PRESENT, numbers re-proven.** Body link ember-d on paper = **8.31:1** (matches the original's claim exactly). Footer links: was UA blue at 1.62:1, now paper on ink = **13.88:1**. Hero-band links `#FFD9A0` = 10.45:1 mid-gradient, 4.86:1 at the ember endpoint — AA at every stop. Dark-mode link tint `#FF9E85` = 8.35:1 / 7.58:1 (page/surface) — no Round 3 regression. Card-link `color:inherit` present in both sheets.
- **D3 hero text — FIXED in the bake, all three pages.** games.html hero paragraph: inline color gone (only `max-width` remains) → `.hero p` `#FFE9D6` governs: 13.46 / 11.91 / 5.54:1 across the gradient stops. App demo: triad span is `#FFC46B` in the markup, closing paragraph carries no inline color. App home mission line: inline style is now only alignment/margin, and it sits inside the hero → `.hero .missionline{color:#FFD9C2}` governs: was 1.40–1.53:1, now 10.63:1 mid-gradient, 4.95:1 at the ember endpoint, 5.27:1 against the amber-glow composite — AA at every position the text can occupy. The remaining `color:var(--slate)` inline ledes (3 on games, ~10 on demo) are all in light sections or JS card templates on paper = 5.42:1, legal — the *pattern* survives (see residuals), the *defect* does not.
- **D4 titles — FIXED.** Baked products page opens `<h1>Products & prices — buy exactly the packet for your exam</h1>` under the clamp/800 rule. (Products/cert pages still open on bare paper without a hero band — that was the original's NOTED item for the conversion lane, still open, not a regression.)
- **D5 column — FIXED.** `section`/`.hero{margin-left/right:auto}` in both baked sheets; the pre-existing `margin:26px 0` shorthand on one `.hero` variant is correctly overridden for the horizontal longhands by the later rule.
- **D6 buttons — FIXED.** `.cta` carries the gradient (`ember → flame-text`; white text 6.51→4.94:1 across it) at the shared 10px radius; `.hero .gbtn` is the ghost treatment. Bake-verified on the home hero: `.cta` "Get the free sample pack" + `.gbtn` "See products & prices" — primary stands alone now.
- **D7 shelf accents — FIXED.** Baked products page: `acc-fi2` count = **11** (the real FI-II products, matching the original's expected residue); all four Shelf cards render as plain `class="card"` with no accent class.
- **D8 mobile chrome — TIGHTENED, architecture unchanged.** The ≤640px block is in both baked sheets. But the baked home still stacks apppromo → header → tabs → certbar (4 bands, counted in the markup), and the app still stacks appbar + header. First screen is shorter than it was; it is not yet a one-bar page.
- **Bonus closure beyond the original expectation:** hand-off #1 is done — baked og:image is now absolute (`https://thepreventiondesk.com/og-image.png`) on visitor and app pages.

### Residual blockers to 15/15 (honest — the structural cap is real)

1. **Imagery (caps Hero impact).** Measured again on the fresh bake: **0 `<img>` elements** across all visitor pages and all app pages. Pocket Prep and Limmer still show the product; we still show only the shield SVG and emoji. No CSS pass closes this — it needs the screenshot/imagery program (webapp hero-card slot first). −1 on Hero impact until assets exist.
2. **Chrome architecture (caps Mobile composition).** Four bands before `<main>` on the site; a double brand bar (appbar + header) in the app shell. The CSS tightening bought height, not structure. Merging bands is the IA decision the original handed off; it has not been taken. −1 on Mobile composition until it is.
3. **Inline-style debt (caps Consistency & polish).** The presentational `style="max-width:680px;color:var(--slate)"` lede pattern that *caused* D3 is still scattered through the baked pages. Every current instance is legal (light sections, 5.42:1), so this is not a defect — it is the standing risk that the next pasted lede lands in a dark band and silently ships invisible text. The `.lede`-class Keeper sweep remains the actual cure. −1 on Consistency & polish until the pattern is gone.
4. **Micro-residual (watch item, not scored):** the hero accent `#FFC46B` computes 4.14:1 at the gradient's ember endpoint pixel. The accent text (H1 span, demo triad) sits top/mid-hero where the measured ratio is 8.90:1, so this is a position-adjusted pass — but if hero text is ever repositioned toward the gradient's end, nudge the accent to the `#FFD9A0` family. Also unchanged from the original's deliberate-leave list: products/cert hero bands (conversion lane), 24px game-grid floor (engine geometry), sticky-CTA/bottomnav stack (P6/conversion).

**Judgment on the residue:** the original called the post-fix ceiling ≈12/15 "structural, not CSS" — the fresh bake confirms that call precisely. Every fixable-by-CSS/markup finding is closed and verified; the three points still on the table are an asset program, an IA decision, and a code-convention sweep. 12/15 is the honest score, and it is a *ceiling* until at least the imagery and chrome items move — re-scoring this slice higher without those would be grade inflation.

### Open micro-item — app.html "For investors & partners" section: KEEP (with two conditions)

This instance is **not** the app-home leak the other boards flagged. On the app home (inside the product, consumer surface) a pre-revenue investor section is a confidence leak — that kill stands. The section on the **site's app.html** is a different animal: it is the *final* section of a utility/download page, sits *below* the install CTA and the pricing-clarity paragraph, pitches nothing, and makes one claim — that an investor pitch exists "with pre-revenue status stated up front and every projection labeled as modeled" — which is the honest-start posture, not a startup smell. It is also the **only path from the public site to pitch.html**; killing it orphans the partner page the crew/department motion needs. **Recommendation: KEEP**, with two conditions for the next Keeper touch: (1) retitle toward the real audience — "For departments & partners" — since "investors" is the one word that reads fragile and the actual partner traffic is bureaus and training officers; (2) it never migrates above the install CTA, onto a money page, or into the app home. Not a design blocker; does not cap any row above.

**Re-score bottom line: 12/15** (Hero 2 · Hierarchy 3 · Color & type 3 · Mobile 2 · Consistency 2). Path to 15 runs through assets + IA, not another CSS pass.

---

## DELTA RE-CHECK — 2026-10-17 (fresh eyes, Final Polish bake, commit 16b3589)

**Scope:** only what the Final Polish changed (hidden_files/Fix Round - Final Polish - 2026-10-17.md), judged on the FINAL baked views (`~/workspace/tmp-build/views/`), not the fixer summary. Everything else stands as the re-score left it.

### Revised scorecard — 13 / 15 (was 12/15)

| Lens slice | Was | Now | Delta verdict |
|---|---|---|---|
| Hero impact | 2/3 | **3/3** | The point the re-score withheld for imagery is earned: a visitor now SEES the product — a real question rendered as it plays — in the second section of the home page and on products. |
| Hierarchy & rhythm | 3/3 | **3/3** | Unchanged. The new strip slots into the existing section rhythm without disturbing it. |
| Color & type discipline | 3/3 | **3/3** | Unchanged. The scenes are drawn entirely in the token system (see below); no new color or type language introduced. |
| Mobile composition | 2/3 | **2/3** | Unchanged. Four chrome bands still stack before `<main>` (counted again in the final bake); the strip is content, not chrome, and neither helps nor hurts the count. |
| Consistency & polish | 2/3 | **2/3** | Held. The retitle condition is met (below), but the capping pattern — presentational inline styles — did not shrink this round; it grew slightly (see below). |

### 1. Product-preview imagery — SUBSTANCE: PASS (the <img> census is the wrong ruler, and the fix report says so honestly)

The `<img>` census still reads **0** on home, products, and app home — measured again. Judged on substance instead: three inline-SVG scenes, all verified in the bake (visitor/member/plus + app), all built from REAL content:

- **Scene (i), practice question** (home strip + products): the actual FF-I sample Q1 with all four real options, the correct one marked in the sample engine's own correct colors, and the canonical CODE CHECK pill (amber-bordered #FDF3E0, ink text — computed **13.83:1**, matching the brand playbook's canonical chip figure exactly).
- **Scene (ii), Desk Check card** (products): the real published sample numbers — 10 of 15, verdict line, Area 1 bar 2/2 full, Area 6 bar 0/2 empty with ember outline, SAMPLE REPORT pill. Archivo 800 display numeral, tabular discipline intact.
- **Scene (iii), Tab & Find + flashcard** (products): the real Lookup Racer item (§503), a real FI-II flashcard with its citation pill (2021 IFC §503.2.1), Know it / Still-learning marks.

**Honesty of the form:** the products section intro discloses "Stylized previews of the real thing"; every figure is captioned "**Preview** — …"; each is `role="img"` with a full aria-label and the SVG itself `aria-hidden`. This is the right answer to the screenshot problem for a pre-launch product — it shows the thing without pretending to be a photograph of it.

**Brand / contrast / affordance law — compliant.** Flat token fills only (Paper, Ink, Slate, Amber, Ember); amber appears as accent bars, borders, and pills — never as a text ground; per-artifact accents are correct (FF-I amber on the question scene, house ember on the Desk Check brand card). Computed pairs in the scenes: ink on paper **13.88:1**, ink on the option-paper and correct-green grounds **13.1–13.9:1**, slate eyebrows on white **5.95:1**, paper on ember (§503 tab) and ember on paper (§503 arrow) **5.93:1** — AA throughout. Affordance law holds: the figures are `.card` but not anchors/linkcards/labels, so they do not lift on hover; the option rows and §-tabs inside the scenes are depictions inside a non-interactive figure, not fake controls — nothing in a scene invites a click it can't answer.

**Placement:** home scene (i) sits in the new strip, which the baked H2 order confirms is the **second section** of the page (hero → QOTD → strip); the products scenes sit directly after "Shop by track," before the shelf. The product is visible within the first scroll on both money surfaces. What the original hand-off asked for that is still outstanding: scenes in the **webapp hero-card slot** and on **cert-page sample areas** — the webapp hero keeps its glass stat card (already a visual element, per D9) and cert pages still carry no scene. That is the imagery program's next frontier, not a defect in what shipped, and it does not hold this row back: the re-score priced imagery as Hero's −1 "until assets exist." Assets exist, on the primary marketing surface, in substance. **Hero impact 2 → 3.**

**Watch items (not scored):** (a) the white "D" glyph on the green #4C9A4C marker circle computes **3.48:1** — a one-letter graphical marker deliberately matched to the live sample engine's own correct colors; acceptable as depiction, but if the sample engine's correct-state colors are ever re-audited, this goes on that list. (b) The scenes' fills are hard-coded light, so in dark mode they stay bright white cards inside a dark page. Read charitably it is the screenshot metaphor (real screenshots also ignore the theme) and the HTML captions remain themed — but imagery v2 should decide it deliberately rather than inherit it.

### 2. app.html retitle — CONDITION MET

Baked `app.html` final section now heads **"For departments & partners"** and still sits **below** the "Download it — 30 seconds" install section (heading positions verified in the bake) — both re-score conditions satisfied (retitle + no migration above the install CTA). Nit for the Keeper, not a score item: the body copy and button underneath still say "investor pitch" / "Read the investor pitch" — those strings name the actual pitch document, but harmonizing them ("partner brief" or similar) would finish the thought the retitle started.

### 3. Home strip integration — IN THE SYSTEM, NOT BOLTED ON

"The math, and the proof — up front" is built from stock parts: the standard section `<h2>`, the `.cards` grid, `.card` + `.status` chip, system type — and the preview figure is itself a `.card pvfig`, so it takes the same surface, radius, and rhythm as its neighbors (`.pvfig` is a three-rule class: figure margin reset, fluid SVG, themed caption — present in both baked sheets). It syndicates two existing artifacts (the $320 cost contrast and the real FF-I Desk Check sample card, linking to the full report) rather than inventing new furniture, and it lands in the page's established reading order without displacing QOTD. One seam, counted under Consistency below: the strip's SAMPLE REPORT chip is an inline-styled span rather than a class — the canonical pill, hand-copied.

### What still caps the slice — and whether it blocks launch

1. **Chrome architecture (caps Mobile at 2).** The band-merger IA decision still hasn't been taken: apppromo → header → tabs → certbar on the site, appbar + header in the app. **Judgment: Keeper-grade, NOT launch-blocking.** The ≤640px tightening already recovered the worst of the height; the certbar earns its row (six-track wayfinding on every page), and a rushed band merger days before launch risks breaking navigation to buy back screen percentage. Do it post-launch, with the visual pass this environment still owes.
2. **Inline-style debt (caps Consistency at 2).** The pattern that caused D3 survives — and this round added instances: the products previews intro carries the literal `style="max-width:680px;color:var(--slate)"` lede string, and both home strips inline-style their SAMPLE REPORT chips. Every current instance is legal (light sections, 5.42:1 family — verified), so **this is not a launch defect and does not block**; it is a standing process risk that the next dark-band paste ships invisible text. Keeper-grade with a tooling recommendation: the `.lede` sweep should land alongside a qa.py lint that fails any `color:var(--slate)` inline style inside a `.hero` — make the D3 defect class unshippable rather than merely swept.

**Delta bottom line: 13/15** (Hero 3 · Hierarchy 3 · Color & type 3 · Mobile 2 · Consistency 2). The polish round closed the imagery gap in substance — the last point on this slice's original competitor list ("they show the product") is answered on home and products. The remaining two points are the chrome merger and the inline-style sweep: both real, both Keeper-grade, neither a reason to hold the launch.
