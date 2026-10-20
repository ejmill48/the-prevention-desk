# Lane 2 — Rendered Phone Pass — 2026-10-19

Standing NOT-RUN discharged: every number below is a **rendered** measurement
(`getBoundingClientRect` / computed style / `scrollWidth` via CDP), not CSS arithmetic.
Read-only against product files; no fixes made. EG items / CFI label / draft tips /
shirt words not touched (ERIC-GATE quarantine held).

## Method

- Mirrors built under `~/workspace/tmp-build/keep-going-mirror/` (not in the goal tree):
  - `static/` = byte copy of the fresh bake `~/workspace/tmp-build/views/visitor/`
  - `app/` = byte copy of `~/workspace/tmp-build/views/app/`
  - `webapp/` = the webapp build output: `.next/server/app/index.html` + `cadet.html`
    (prerendered HTML) with `.next/static` mapped to `./_next/static` and `public/`
    copied in. **One justified deviation from byte-mirror:** absolute asset refs
    `"/_next/…"` were rewritten to `"./_next/…"` in the two mirror HTML files only,
    because on `file://` an absolute path resolves to the filesystem root and the
    CSS/JS would never load. No content, markup structure, or styles were changed.
- Renderer: `chrome-headless-shell` (Chromium **152.0.7977.82**, `/home/hatch/assets/artifacts/headless-shell/chrome-headless-shell`)
  driven over CDP by a Node script (built-in WebSocket; scripts + raw JSON kept in the
  mirror dir and copied beside this report: `measurements.json`,
  `header-desktop-mode.json`, `probe3.json`, `probe4.json`).
  Device metrics override per viewport; screenshots via `Page.captureScreenshot`.
- **The webapp DID render in this environment** — full styled layout, fonts and
  hero/track geometry all present in the captures. Caveat: over `file://`, Next
  hydration/RSC fetches cannot complete, so measurements are of the prerendered
  server HTML as rendered (which is what a first paint shows). The app mirror's
  `vault.js` API calls fail on `file://` — console verbatim:
  `Fetch API cannot load file:///api/app/unlock. URL scheme "file" is not supported.`
  (and the same for `file:///api/qotd/today`). Layout is unaffected; dynamic vault
  content was not exercised.
- **Emulation artifact found and worked around (method note):** in mobile-emulation
  mode, headless-shell reports `window.innerWidth` ≈ +187px above the layout width
  for viewports >640px, while `documentElement.clientWidth`, `visualViewport.width`
  and `matchMedia` all track the requested width exactly. All ≤640px measurements
  are unaffected (`innerWidth` == layout width, verified). The 721px geometry was
  therefore re-measured in desktop mode (`mobile:false`, scrollbars hidden), which
  cross-validates exactly against mobile mode at 360/390/480 (e.g. static stack
  206.5 / 211.9 / 187.6 in both modes).

## 1. Homepage CTA fold (390×844 unless stated)

Method: `getBoundingClientRect()` of the hero's primary CTA (`a.cta` on static/app;
`.hero a.btn.light` on webapp) and of the CTA pair (primary + sibling secondary —
stacked vertically on webapp, side-by-side-wrapped on static).

| Surface | Primary CTA | Primary top–bottom (px) | CTA pair bottom (px) | Fold | Clears? |
|---|---|---|---|---|---|
| Static index | "Get the free sample pack" (`a.cta`) | 843.1–896.7 | **929.7** (secondary `.gbtn` 848.1–929.7) | 844 | **NO — misses by 85.7px**; the primary itself straddles the fold line (top 0.9px above it) |
| Static index @360×800 | same | 862.2–915.8 | **948.8** | 800 | **NO — misses by 148.8px**; primary entirely below the fold |
| App index | "Try the free demo" (`a.cta`) | 1183.4–1237.0 | **1237.0** (no sibling in the row) | 844 | **NO — misses by 393.0px** |
| Webapp home | "Start free — pick your certification" (`.btn.light`) | 546.4–596.0 | **659.6** (secondary `.btn.alt` 610.0–659.6) | 844 | **YES — clears by 184.4px** |
| Webapp home @360×800 | same | 542.8–618.0 | **681.6** | 800 | **YES — clears by 118.4px** |

**Agreement/disagreement with prior arithmetic:**
- Webapp prior estimate ≈695–734px for the CTA row bottom: **DISAGREES.** Rendered
  pair bottom is **659.6px** (35.4–74.4px higher than the estimate); the primary's
  own bottom is 596.0px (99–138px higher). The webapp CTA was never as low as the
  arithmetic said — it clears the fold comfortably.
- Mitigating rendered facts: on **static** home a fixed `.homecta` bar
  (719.4–782.0; links "Try a free sample" / "Join free" at 728.4–774.0) sits **inside**
  the fold, so a CTA is visible above the fold even though the hero row misses.
  On **app** home the appbar's "⬇ Download the app" button (104.9–148.9) is in-fold;
  the hero H1 is at 543.3–620.5.

## 2. Header geometry

Method: rects of `<header>`, `.tabs`, `.certbar` at rest (scrollY = 0). Static keeps
tabs/certbar as siblings **below** the sticky `<header>`; the webapp nests all three
**inside** one sticky `<header>`. "Stack" = top of first to bottom of last.

### Static (index.html, representative static page)

| Width | Header (sticky) | Tabs | Certbar | Full at-rest stack |
|---|---|---|---|---|
| 360 | 0–94.5 (94.5) | 94.5–150.5 (56) | 150.5–206.5 (56) | **206.5** |
| 390 | 0–99.9 (99.9) | 99.9–155.9 (56) | 155.9–211.9 (56) | **211.9** |
| 480 | 0–75.6 (75.6) | 75.6–131.6 (56) | 131.6–187.6 (56) | **187.6** |
| 721 | 0–187.2 (187.2) | 187.2–295.8 (108.6) | 295.8–581.8 (286.0) | **581.8** |

Only the `<header>` element is `position:sticky`; tabs/certbar computed `static`
(they are stacked at rest, they do not stick as one block). Header height varies
(94.5 / 99.9 / 75.6) because the brand wordmark wraps at ≤~430px.

### Webapp (home)

| Width | Header row | Tabs | Certbar | Sticky `<header>` total |
|---|---|---|---|---|
| 360 | 0–53.0 | 53.0–110.8 (57.8) | 110.8–166.8 (56) | **170.8** |
| 390 | 0–56.6 | 56.6–114.4 (57.8) | 114.4–170.4 (56) | **174.4** |
| 480 | 0–52.0 | 52.0–109.8 (57.8) | 109.8–165.8 (56) | **169.8** |
| 721 | 0–82.5 | 82.5–196.1 (113.6) | 196.1–386.3 (190.2) | **392.3** |

### Station chip — visible text + exact switch width

Method: computed `display` of `.st-short` / `.st-full` spans + `matchMedia('(min-width: 721px)')`,
swept at 640–760 (static) and 700–730 (webapp), cross-checked 719/720/721/722 in desktop mode.

| Widths | Visible text | Span widths |
|---|---|---|
| ≤720 (360/390/480/640/700/719/720) | **"Station"** (`.st-short` block, `.st-full` none) | 49px static / 53–54px webapp |
| ≥721 (721/722/725/730/740/760) | **"Back to the Station"** (`.st-full` block, `.st-short` none) | 134.8px static / 141px webapp |

**Switch width = exactly 721 on both surfaces** (720 → short, 721 → full;
`matchMedia('(min-width: 721px)')` false at 720, true at 721). **Build claim of 721 CONFIRMED.**

### Door glyph (`.career-door` in the static header row)

Method: rect + computed display of the door SVG inside `.cd-login` at 360/390/420/421/480/721 (desktop mode).

| Width | Door SVG | "Log in" text | Door width |
|---|---|---|---|
| 360 / 390 / 420 | `display:none` — **glyph yielded** | visible (42.3px) | 64.3px |
| 421 / 480 / 721 | `display:block` — **glyph present** | visible | 94.3px (421/480), 104.7px (721) |

**The glyph yields at ≤420; the exact switch is 420 → 421.** Text never yields.

### Horizontal overflow — zero-scroll record

Method: `document.documentElement.scrollWidth` vs layout width, plus a per-element
scan for boxes extending past the viewport outside intentional `overflow-x:auto`
scrollers (tabs/certbar inner scroll content excluded — both bars are designed
horizontal scrollers; their internal scrollWidths exceed their clientWidths by design).

- **Every page captured at 360 and 390 (and static/webapp at 480): scrollWidth ==
  viewport width, zero non-scroller offenders.** 15/15 phone captures clean.
- **EXCEPTION — static surface at widths 641–~906 (see Finding F1):** at 721,
  static index and cadet report scrollWidth **907** vs clientWidth 721; fi1 reports
  **792**. Offender identified: `<nav aria-label="Primary">` (footer primary nav),
  864px wide, right edge 907 at a 721 viewport — its "Contact" (734–792) and
  "Help & Contact" (849–907) links sit off-viewport. Band starts at 641
  (scrollWidth 902 at clientWidth 641; clean at 640). Quiet pages (wellbeing)
  are clean at 721 (721 == 721, no such nav). Webapp at 721 is clean (721 == 721).

## 3. Cadet hub — first viewport, 390×844

Screenshots: `static-cadet-390x844.png`, `webapp-cadet-390x844.png`
(+ `static-cadet-360x800.png`).

| Element | Static cadet | Webapp /cadet |
|---|---|---|
| Chrome stack bottom | 211.9 | 174.4 |
| Cite line "New to the fire service — start here" | 230–253 ✓ visible | 216–239 ✓ visible |
| **H1 "🎓 Cadet"** | **275–309 ✓ visible** | **239–287 ✓ visible** |
| Lede paragraph | 327–573 ✓ | 297–533 ✓ |
| **Probie line** (the "One word, honestly used… probie" paragraph) | 573–701 ✓ visible | 545–673 ✓ visible |
| Audience paragraph ("Cadet is written for adults…") | 701–803, cut off at fold/bottom nav | 683–785, cut off at fold |
| **Chooser (`.cards` section)** | starts **936.6 — NOT in first viewport** (92.6px below fold) | starts **904.3 — NOT in first viewport** (60.3px below fold) |
| **First doors** | first `.card.linkcard` at **1923.1** | first `.door` at **1853.9** |
| Other in-fold furniture | fixed homecta bar (728–774) + bottom nav (789–844) | none — no CTA button renders in the first viewport |

Verdict: H1 and the probie line make the first viewport on both surfaces; the
chooser and every door are below the fold on both (first chooser card "Academy
ahead" tops at 936.6 static / 904.3 webapp).

## 4. Corner pages — 390×844, Quiet Mode

Screenshots: `static-wellbeing-corner-390x844.png`, `app-wellbeing-390x844.png`,
`app-help-now-390x844.png` (+ `static-help-now-390x844.png`).

Method: header rect + header text/children + presence of `.station-chip` / main
`.tabs` / `.certbar`.

| Page | Header | Logo-only? | H1 top–bottom |
|---|---|---|---|
| Static wellbeing (Corner home) | 0–**69.0**, brand mark + wordmark only; no chip, no main tabs, no certbar | **YES** | 165.0–233.1 |
| App wellbeing | 0–**124.4**, mark (8–52, centered) + wordmark (66–113.4) only; no tabs/certbar/chip | **YES** | 164.4–232.5 |
| App help-now | 0–**124.4**, identical quiet header | **YES** | 164.4–198.4 |
| Static help-now | 0–**69.0**, identical quiet header | **YES** | 165.0–199.0 |

Quiet-Mode chrome renders as a logo-only header on all four. Two structural notes:
static Corner pages then show the Corner's **own** sub-nav (`.tabs`: Mental Health
Corner / Help Now / Resources) at 69–125 directly under the header (this is a
section nav, not the main site tabs; no certbar follows it). The app quiet header
is the stacked/centered variant — same logo-only content, 124.4px tall vs static's
69px side-by-side row (Finding F6).

## 5. Cert desk — pre-H1 stack (static fi1.html, 390×844)

Screenshot: `static-fi1-390x844.png` (+ `static-ff1-390x844.png`).
Method: rects of every stacked band above the H1 at scrollY = 0.

| Band | Top–bottom (px) | Height |
|---|---|---|
| `.apppromo` ("📱 NEW — THE PREVENTION DESK APP" + Download) | 0–103.6 | 103.6 |
| `<header>` (header row) | 103.6–203.6 | 99.9 |
| `.tabs` | 203.6–259.6 | 56 |
| `.certbar` | 259.6–315.6 | 56 |
| Gap (main/H1 margins) | 315.6–355.6 | 40.0 |
| **H1 "🔰 ICC Fire Inspector I"** | **355.6–389.6** | 34 |

**Rendered H1 top = 355.6px. The FE-8 claim of 320px to the H1 DISAGREES — the H1
sits 35.6px lower.** 320 looks like a rounding of the stack-to-certbar-bottom
(315.6), which omits the 40.0px gap to the H1 and rounds the apppromo-inclusive
stack. FF1 renders identically: H1 top **355.6px**. (Homepage index has no
`.apppromo`, which is why its stack differs.)

## Screenshot inventory (all in `captures/`, 390×844 or 360×800 as named)

`static-index-390x844.png`, `static-index-360x800.png`, `app-index-390x844.png`,
`app-index-360x800.png`, `webapp-index-390x844.png`, `webapp-index-360x800.png`,
`static-cadet-390x844.png`, `static-cadet-360x800.png`, `webapp-cadet-390x844.png`,
`static-wellbeing-corner-390x844.png`, `app-wellbeing-390x844.png`,
`app-help-now-390x844.png`, `static-help-now-390x844.png`, `static-fi1-390x844.png`,
`static-ff1-390x844.png` — 15 captures. Raw measurement JSON beside this report.

## Findings (graded)

- **F1 — S2 — Static horizontal overflow band, 641–~906px wide viewports.**
  `<nav aria-label="Primary">` (footer) is 864px wide and does not wrap/shrink:
  scrollWidth 907 vs clientWidth 721 on index + cadet (792 on fi1); "Contact" and
  "Help & Contact" links render off-viewport at 721. Breaks the zero-scroll record
  at exactly the tasked 721 width on the static surface. Phone widths (≤640) and
  the webapp at 721 are clean; quiet pages are clean.
- **F2 — S3 — Static + app hero CTA rows miss the fold.** Static pair bottom 929.7
  vs the 844 fold at 390 (primary straddles the line; at 360×800 the primary is
  fully below, pair bottom 948.8 vs 800). App hero CTA bottom 1237 vs 844.
  Both surfaces still present an in-fold CTA (static: fixed homecta bar 719–782;
  app: appbar Download button 105–149), so this is a hero-row miss, not a
  no-CTA-in-fold page. Webapp clears (659.6).
- **F3 — S3 — "FIRE INSPECTOR" track-button label is clipped on both surfaces at
  every phone width measured.** Label span scrollWidth vs clientWidth: static
  80/69 @360, 86/75 @390, 95/84 @430; webapp 85/69 @360, 93/75 @390, 101/84 @430 —
  the final "R" is cut (visible in captures as "FIRE INSPECTO"). The other three
  labels fit exactly (scrollWidth == clientWidth). On this bake, the earlier D-3
  "all labels contained" result does not hold for the longest label.
- **F4 — S3 — Chrome balloons at 721.** Static at-rest stack 581.8px (69% of an
  844px-tall viewport; certbar wraps to 286px, tabs to 108.6px) and webapp sticky
  header 392.3px (tabs 113.6, certbar 190.2) — at tablet width the navigation
  furniture consumes most/half the first screen before any content.
- **F5 — S4 — Claim drift: FE-8 "320px to the H1"** vs rendered 355.6px on fi1
  and ff1 (see §5 for the band-by-band account; 315.6 is the certbar bottom).
- **F6 — S4 — Quiet-header height differs by surface:** static 69px (side-by-side)
  vs app 124.4px (stacked/centered). Both are logo-only as designed; only the
  geometry differs.
- **F7 — S4 — App bottom nav crowding at 390 (screenshot observation, app
  index):** the "Departments" and "My Career" items run together at the right
  edge, with "My Career" partially clipped by the viewport edge. No page-level
  overflow (scrollWidth == 390); cosmetic truncation inside the nav bar.

## Rendered vs NOT-RUN

- Rendered and measured: static home (360/390/480/721), app home (360/390),
  webapp home (360/390/480/721), static cadet (360/390), webapp /cadet (390),
  static Corner home + static help-now (390), app wellbeing + app help-now (390),
  static fi1 + ff1 (390), chip sweep (14 widths static, 8 webapp), door-glyph
  sweep (6 widths), overflow band sweep (640/641/700/721).
- **NOT-RUN: none.** The webapp rendered from its prerendered build output as
  described in Method; no target had to be substituted with an estimate.
