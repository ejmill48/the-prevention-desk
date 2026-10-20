# Lane 1 — Visual / Responsive Fresh-Eyes Audit — 2026-10-19

**Scope:** LIVE preview `https://the-prevention-desk.vercel.app` (webapp + baked `/app/` shell), every major route, phone widths 360/390/430 + desktop 1280, light AND dark device modes. Source estate cross-checked at HEAD `e059354` (`webapp/`, `files/site/` 55 pages, `files/app/`). AUDIT ONLY — nothing was fixed.
**Palette under test:** Direction C "Signal Colors" — ground `#E8ECF0`, ink bookends, track fills FF `#3E5C7A` / EMT `#0E7C7B` / HAZMAT `#6C4AB0` / FIRE INSPECTOR `#B3271E`; cream `#F7F4EE` must be zero in customer CSS.

## Method & limits (stated plainly)

- This VM has no live-browser engine that can reach the public internet directly (Chromium egress is blocked; the prior lanes established the same). Method used: **curl fetched the live alias's exact served bytes** (54 route HTML files + the served CSS chunk `3vceuorv2p9a_.css` + all `_next` JS/font assets + the `/app/` static files) on Oct 19, 2026 ~12:26–12:33 PM PDT, served them from a localhost mirror, and rendered them in **headless Chromium (chrome-headless-shell) via CDP** with device emulation at 360×800, 390×844, 430×932, 1280×900 and `Emulation.setEmulatedMedia` forcing `prefers-color-scheme` dark and light. **141 route/width/scheme measurements** in total; per-page DOM measurement of document scroll width, computed foreground/effective-background contrast for every visible text element, element overflow, tap-target sizes, fixed/sticky geometry, plus full-viewport screenshots that were visually inspected.
- Fidelity checks: live `/app/styles.css` is **byte-identical** to source `files/app/styles.css` (SHA-256 match, same check the Visual Fix recheck ran); the served webapp CSS chunk contains the current source rules (certbar/trackbar/mask rules matched line-for-line against `webapp/app/globals.css` at HEAD).
- Limits: (1) external network is unreachable from the sandbox browser, so Supabase-backed states render in their logged-out/gate form and the app shell's Google Fonts fell back to a system font (webapp fonts are self-hosted and loaded normally) — app-shell type fit may differ by ~1px on a real phone; (2) interactive states after login, checkout sheets, and tutor runs were not rendered; (3) one transient mirror chunk-load failure on `/lab/scba` (dark run) produced the app's error boundary once — treated as mirror noise, **not** counted as a finding; (4) Eric's Android phone render remains the final truth for anything pixel-critical.

## Counts

| Severity | Count |
|---|---|
| S1 — blocks use / money / trust | **1** |
| S2 — major | **3** |
| S3 — minor | **4** |
| S4 — cosmetic | **2** |
| **Total findings** | **10** |

---

## S1

### V-01 — The CERTIFICATIONS bar is invisible on every webapp page (ink-on-ink), all widths, both schemes
- **Routes:** every webapp route that carries the chrome — measured on 46+ routes at 390 (light + dark), the 360/430 subsets, `/start-here`, `/lab/*`, and desktop 1280. Only the Corner (quiet-body) routes are exempt by design.
- **Evidence (computed style, live-served CSS):** `ChromeNav.tsx` renders `<nav class="certbar">` **inside** `.site-header` (the ink bookend, `background: var(--ink)` `#20262D`). The certbar has `background: transparent`, and the only link rule is `.certbar a { color: var(--ink) }` — paper-era colors that were never re-pointed when the bar moved into the ink header. No `.site-header .certbar a` override exists anywhere in the served CSS chunk (full-chunk grep). Measured computed color of the first cert link ("Firefighter 1"): `rgb(32,38,45)` on effective background `rgb(32,38,45)` = **1.00:1** — for all nine links (FF1, FF2, Driver/Operator, CFI, FI-I, FI-II, EMT, HazMat Awareness, HazMat Operations) on every measured page.
- **Evidence (visual):** screenshots `shots/home-390.png`, `shots/cert-emt-390.png`, `shots/products-390.png`, `shots/home-1280.png`. On phone the bar shows only the ghost slate group label "FIREFIGHTER" and two floating colored underline accents; **no cert name is readable**. On desktop the bar wraps to three rows of floating colored underlines with slate group labels (FIREFIGHTER / FIRE INSPECTOR / EMT / HAZMAT) and zero readable links — the primary "pick your credential" navigation reads as decoration.
- **Sub-component (same root):** the only text that does paint — `CERTIFICATIONS:` label and the `.cb-tab` group labels — is slate `#4E5A66` on ink = **2.16:1** at 12.2px/11.5px bold uppercase: ghost text, ~half the AA floor.
- **Partial exception:** the current page's link gets the `aria-current` chip (`background:#FDF3E0`, ember text, 8.29:1 for ember-d on that tint) and is visible — but on phone widths that chip sits off-scroll to the right in the one-row scroller, so a cert page's own bar still shows nothing readable in the first viewport (see `cert-emt-390.png`: the EMT chip is not visible; only underlines are).
- **Not affected:** the static site and the app shell place the certbar **outside** the header on the paper ground (static `.certbar a{color:var(--ember)}` on `#E8ECF0` = 5.48:1; verified in source and in the `/app/` render) — this defect is webapp-only.
- **Why S1:** the certbar is the Desk's primary cross-sell / desk-switching navigation ("Nothing Buried — flagships get a named door"). On the live preview — the surface Eric was given to tap through — it is functionally absent for sighted users in both OS schemes at every width, while screen readers still find the links (a sighted/AT divergence that also hides the defect from text-only checks, which is presumably how it survived two prior visual passes that measured the bar's scrollability and containment but not its contrast).

## S2

### V-02 — Sticky chrome permanently covers ~35% of the phone viewport on webapp pages (31% on desktop)
- **Routes:** all webapp routes with standard chrome.
- **Evidence (measured geometry):** `.site-header` is `position:sticky; top:0` and measures **197px tall at 360/390/430** (wordmark + tabs row + certbar row + heat rule) and **280px tall at 1280** (certbar wraps to 3 rows — see V-01 screenshot). It does not shrink on scroll: after `scrollTo(0,900)` it still occupies the top 197px (`shots/home-390-scrolled.png`). The home/sticky CTA bar `.stickycta` is fixed at **96px** tall at the bottom on phone pages. Combined permanent occlusion at 390×844: **293px of 844 = 35%** of the viewport is chrome at all times; desktop: 280/900 = 31%.
- **Note:** `/products` additionally carries a 127px sticky BYOB bar in-flow (composition with the header while scrolling was not scroll-tested — flagged, not scored). The Corner routes prove a compact chrome exists in the same codebase: quiet header = **78px**, no sticky CTA.
- **Why S2:** not a breakage, but on the owner's phone class the reading window is ~550px; content perpetually slides under a 197px header whose largest row (the certbar) currently displays nothing readable (V-01) — the occlusion buys no visible navigation.

### V-03 — App shell (`/app/`) bottom navigation: the 6th tab (Profile) is clipped off-screen at 360 and 390
- **Route:** `/app/` (and every app-shell page sharing `.bottomnav`).
- **Evidence (measured):** at 390 the Profile link's rect is `left:363, right:402` — **12px of the tab, including part of its icon and label, sits outside the viewport**; the same overflow (2 elements) measures at 360 and is visible in `shots/app-390.png` ("Profi…" cut at the right edge). The element is **not** inside a horizontal scroller (excluded-scroller check ran) — it is simply unreachable in full. At 430 the nav fits (0 overflow measured), so the break is ≤~402px — exactly Eric's phone class.
- **Mechanism (source):** `files/app/styles.css` `.bottomnav{display:flex}` with `a{flex:1}` but no `min-width:0` / wrap / overflow handling — flex items refuse to shrink below min-content, and six labels incl. "Departments" exceed 390px of min-content.
- **Why S2:** Profile is a primary app destination (account, library door); on the two most common Android widths its tab is half off-screen and its tap area is partially outside the visible screen.

### V-04 — Primary CTA gradient guarantees sub-AA text over its light half (estate-wide money button)
- **Routes:** every webapp page carrying `.btn` / sticky CTA ("Try the free sample", "Join free", Buy buttons) and the app equivalents.
- **Evidence (computed):** `.btn` background is the `--heat` gradient `linear-gradient(100deg, #8C1D15, #B3271E 45%, #E4572E 80%, #E39B2D)`. White 16px/700 button text (below the WCAG large-text threshold, so 4.5:1 applies) contrasts by stop: `#8C1D15` ≈ 9.1:1 ✓ · `#B3271E` 6.51:1 ✓ · **`#E4572E` 3.68:1 ✗** · **`#E39B2D` 2.34:1 ✗**. On the full-width sticky bar the buttons are ~170px wide and the wrapped second line ("sample") sits over the flame segment — visible in `shots/home-390.png` / `home-390-scrolled.png`, where the right-hand words are white on bright orange.
- **Why S2 (not S1):** the text remains legible in captures (bold Archivo on saturated orange), and glyphs over the ember half pass comfortably; but the design mathematically places part of the primary conversion button's label below AA on every page, and any longer label pushed further right degrades toward 2.34:1.

## S3

### V-05 — Webapp track button "FIREFIGHTER" wraps mid-word at all three phone widths; app shell fits it — surfaces disagree
- **Routes:** webapp home (`/`), 360/390/430, both schemes.
- **Evidence (visual):** `shots/home-390.png` shows "FIREFIGHTE / R"; `shots/home-430.png` shows "FIREFIGHTE / R" again at 430 (font `clamp(0.6rem, 2.8vw, 0.92rem)` = 10.08/10.92/12.04px). "FIRE INSPECTOR" wraps cleanly at its word boundary. DOM containment tests pass (`scrollWidth == clientWidth`) because a wrapped label trivially "fits" — **this contradicts the Preview Visual Fix recheck's "FIREFIGHTER fits on one line" statement**; that proof method cannot detect a wrap. The `/app/` home renders FIREFIGHTER on one line at 390 (`shots/app-390.png`), so the two customer surfaces visibly differ on the same element.
- Track labels at phone widths are also 10.1–12.0px text (see V-08).

### V-06 — Warm cream-family remnants survive in webapp game/practice CSS; estates disagree on the same components
- **Routes:** webapp `/practice/*`, `/lab/*`, `/qotd` game surfaces (`.game`, `.timer`, `.runmap-cell`).
- **Evidence (source, HEAD):** `webapp/app/globals.css` still carries `.game { border: 2px solid #efe3cb }` (L681), `.runmap-cell.done { background: #efe3cb }` (L756), `.timer { border: 2px solid #d8cfba }` (~L745) — warm cream-family values the Signal Colors build record lists as retired to the C line family. The site/app stylesheets' equivalents use `#C9D2DB`; the webapp did not get the same swap. Also palette-adjacent: header text `#F4F2EC` (all three stylesheets incl. the served chunk — warm off-white, contrast 13.63:1 on ink, so purity only) and app `.bottomnav a { color:#cfc9bb }` (warm gray, 9.24:1 on ink).
- **Why S3:** no contrast or usability impact (ink on `#EFE3CB` = 12.00:1); it is a Direction-C consistency defect visible side-by-side when a user moves between the webapp practice surfaces and the app/static equivalents.

### V-07 — Standalone tap targets below 44px are an estate-wide pattern (17–22px text-link CTAs)
- **Routes:** all measured routes; 20–50 sub-44px interactive elements per page (counts include in-sentence links, which WCAG target-size rules exempt — the finding is the **standalone** ones).
- **Evidence (measured examples, 390):** home card/door CTAs "Start at the EMT desk →" 20px tall, "Open the Training Lab →" 19px; `/products` shelf links "Firefighter 1" 20px, "Review the due misses →" 20px; `/app/` "Answer today's →" 17px, "Play the full demo →" 17px, "Download the app" button **38px**; Corner routes: the **988 / 838255 crisis chips measure 39px** tall (`/profession/wellbeing`, `/profession/wellbeing/help-now`) — the most consequential sub-44 targets on the estate, 5px short of the Desk's own `--tap:44px` standard.
- **Clean within the finding:** chrome targets meet the standard — tabs and certbar links measure exactly 44px tall at ≤640, sticky CTA buttons and track buttons pass.

### V-08 — Wordmark tagline renders at 9.6px on every page
- **Routes:** all webapp routes (header `<small>` "FIND IT FAST. KNOW WHY. WALK IN READY." at **9.6px**, letterspaced) and `/app/` (9.92px). Measured in the tiny-text census of every page (the only sub-11px text that appears estate-wide besides the track labels in V-05).
- **Why S3:** it is the brand promise line, set below any reasonable mobile readability floor; it reads as texture, not text, in every screenshot.

## S4

### V-09 — `/buy` serves the 404 page
- Curl of `https://the-prevention-desk.vercel.app/buy` returns the "Page not found" page (title *"Page not found — The Prevention Desk"*, 23,268 B). The buy surface lives at `/products` (+ `/kit/*`). No on-site link to `/buy` was observed in the measured chrome; flagged so any printed/external pointer to `/buy` is known to land on the 404 (which itself renders correctly, H1 12.85:1).

### V-10 — `/profile` renders no H1 in its logged-out/gate state
- In the measured (unauthenticated) render, `/profile` has no `h1` element at any width/scheme (heading-structure gap in that state; title falls back to the generic site title). The authenticated render could not be exercised from the mirror (no Supabase reachability) — unverified either way for the signed-in state.

---

## Clean-zero statements (verified, not assumed)

- **Cream `#F7F4EE` in customer CSS — ZERO.** 0 occurrences in `webapp/app/globals.css`, `files/site/styles.css`, `files/app/styles.css`, the **live served CSS chunk**, and the **live `/app/styles.css`**. Every occurrence of `#F7F4EE` in live-served HTML is an SVG `fill=` inside the logo/desk-mark artwork (the allowed survivor), verified by context grep on all 54 fetched pages. The deliberate `#FDF3E0` amber tint survives only where ruled (aria-current chip, tutor/callout tints).
- **Dark-scheme hijack — ZERO.** `prefers-color-scheme` count is 0 in the served chunk and `/app/styles.css`; `:root{color-scheme:light}` is present in the served CSS. Dark-emulation and light-emulation measurements are **identical on every route** (same contrast-fail counts, same geometry, same body ground `rgb(232,236,240)`); the Oct 19 D-1/D-2 defect class (near-black ground, invisible headings) does not reproduce. Headings on paper measure **12.85:1** (`#20262D` on `#E8ECF0`), on white 15.26:1.
- **Page-level horizontal scroll — ZERO.** `documentElement.scrollWidth == innerWidth` on all 141 measurements (desktop shows 1270/1280 = the standard scrollbar gutter). The only element-level viewport overflow found anywhere is V-03 (app bottomnav, fixed-position, does not widen the document).
- **Broken images / icons — ZERO.** Live HTML contains no `<img>` elements at all (all marks are inline SVG; iconography is emoji) — `naturalWidth` failures: 0 across all measurements; no missing-icon placeholders in any inspected screenshot.
- **Direction C palette on the ground and tracks — CLEAN.** Body background computes to `#E8ECF0` on every route/width/scheme; the four track buttons render in the exact ruled fills with white labels at 6.96 (FF) / 5.01 (EMT) / 6.47 (HAZMAT) / 6.51 (INSP) :1 — all AA-pass; hero H1 and lede verified visually and by token math (white / `#C9CDD4` on ink, 15.26 / 9.56:1). My sampler's raw "1.19:1" hero readings were a known artifact of gradient backgrounds and were **not** reported as findings — pixel inspection shows white-on-ink rendering correctly.
- **Core body-text contrast (outside V-01/V-04) — CLEAN.** Body `#3E4854` 7.83:1 on ground / 9.29:1 on white; muted `#4E5A66` 5.94 / 7.05:1; links ember-d 7.68 / 9.12:1; header nav `#E9EDF1` on ink 12.97:1. **Corner routes (`/profession/wellbeing`, `/help-now`, `/resources`): 0 contrast failures** — the only routes with a fully clean contrast sheet, helped by the 78px quiet header.
- **Chrome tap targets — CLEAN** (see V-07 note): tabs, certbar links (44px), track buttons, and sticky CTA buttons all meet the 44px standard in render.

## Coverage

Routes measured (54): `/`, all 9 `/cert/*` desks + hazmat sub-pages (erg-drill, practicals, test-day), all `/practice/*` + 2 `/system` runs, `/products`, `/kit/ff1`, `/kit/fi2`, `/profession` + 6 success sub-pages + 3 wellbeing/Corner routes, `/officers`, `/departments`, `/start-here`, `/calculators`, `/practicals`, `/lab` + `/lab/ladder`, `/lab/scba`, `/lab/radio1`, `/library`, `/profile`, `/login`, `/signup`, `/forgot-password`, `/qotd`, `/one-pager`, `/seat-assignment`, `/app/`, `/buy` (404 — V-09).
Widths/schemes: 390 light + 390 dark for all; 360 dark + 430 light for the 10-route key subset; 1280 light for 12 routes + 1280 dark for 3. Static-site estate (55 pages, not served on this preview) was audited at CSS/DOM level for palette, dark blocks, and certbar placement — no separate visual findings beyond V-06's cross-estate note.

## Evidence files

- `shots/measurements.json` — full 141-measurement DOM dataset (contrast failures, tap sizes, overflow, fixed geometry per route/width/scheme).
- `shots/home-390.png`, `home-430.png`, `home-1280.png`, `home-390-scrolled.png`, `cert-emt-390.png`, `products-390.png`, `app-390.png` — inspected captures (dark-scheme captures were byte-identical to light in every case and were not duplicated into evidence).

*Lane 1 — audit only; no files outside this report folder were modified.*
