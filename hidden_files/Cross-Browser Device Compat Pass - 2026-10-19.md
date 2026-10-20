# Cross-Browser / Device Compat Pass — 2026-10-19

**VERDICT: NO SHIP-STOPPERS. S1 × 0 · S2 × 2 · S3 × 10.**
Read-only verification lane — nothing was fixed. S2s and S3s route to the post-preview fix pass.
HEAD audited: `dee3096` (includes 83c187e corpus-freshness gate · b7061a0 GOLD-8 · 573d78d Naming · dee3096 Station Voice + SV-1).

## Method — and what it cannot prove

Chromium on this VM refuses loopback, so **no live rendering of the local build was possible in any engine**. This pass used, instead: (1) a full CSS/JS feature census of the three shipping stylesheets (`files/site/styles.css` · `files/app/styles.css` · `webapp/app/globals.css`) and every raw script, (2) the baked views in `~/workspace/tmp-build/views/` (visitor/member/plus + app) and the webapp prerender output (`webapp/.next/server/app/`, 55 prerendered HTML routes), (3) a jsdom execution smoke — jsdom is a non-Blink DOM — over 9 representative baked pages, and (4) CSS-metric computation for layout heights (jsdom has no layout engine; every height below is computed from the stylesheet's own numbers and is labeled an estimate, ±~10%). Section 5 prints, plainly, everything this method **cannot** prove and the named net that catches each item. No residual is silently absorbed.

**jsdom smoke result: 9/9 pages executed with ZERO script errors** (site: index · fi1 · emt · products · qotd — app: index · demo · library · profile). H1s rendered, the injected bottom nav was present in the DOM on every sampled page (the homepage's first-pass "absent" reading was a harness timing artifact; a direct re-probe found `NAV.pd-bottomnav` as the body's last child with the `has-bottomnav` body class set). The raw static scripts are written in a conservative ES5/ES6 dialect — **zero optional chaining, zero nullish coalescing, zero regex lookbehind anywhere in the shipped JS** — so there is no parse-failure class of bug on any engine from the last decade.

---

## 1. Engine matrix

Support floors cited are the first stable version carrying the feature. "Fallback" = what a user on an older engine actually gets.

### Blink (Chrome / Edge / Android Chrome) — the reference engine; no findings
Everything in the estate is native to Blink at any 2021+ version. Flex/grid `gap`, `:has()` (105+), `aspect-ratio` (88+), `backdrop-filter`, `text-wrap: balance` (114+), `useSyncExternalStore` hydration — all fine. The two S2s below are platform/service-worker issues, not Blink rendering issues.

### WebKit (Safari / iOS — every iOS browser is WebKit)

| # | Risk | Evidence | Engines affected | User-visible consequence | Fallback |
|---|---|---|---|---|---|
| W-1 | Flex `gap` ignored | 29 flex rules in site CSS, 22 app, e.g. `nav{gap:26px}`, `.strip{gap:38px}` | Safari < 14.1 (iOS < 14.5) | Nav rows, strips, button rows butt edge-to-edge; all such rows wrap or are non-critical | MISSING (no margin substitutes) — cosmetic only. **S3** |
| W-2 | `:has()` unsupported | site/app `styles.css:146–151` (card accent borders); webapp `globals.css:1069,1296` (`.byob-item:has(input:checked)`) | Safari < 15.4 | Card accent top-border stays default; BYOB picker loses its selected-row highlight | Card accents: none needed (decoration). BYOB: **present by design** — the native checkbox stays visibly checked AND the `role=status` bar prints "Selected: N · Your total: …" (`components/ByobPicker.tsx:126`), so the highlight is the third, redundant signal. **S3** |
| W-3 | iOS focus auto-zoom on small inputs | `files/site/styles.css:70` + app twin: `.xw input{font-size:13px}` at ≤560px | All iOS Safari | Tapping a crossword/word-search cell zooms the page in; user pinches back out | None. Bounded to the two word games; every real form input on every surface is ≥16px (`form.capture input` 1rem; webapp `.field input` `font:inherit`; app/site profile inputs inherit 1rem). **S3** |
| W-4 | `aspect-ratio` unsupported → Lab stage collapses | `styles.css:593,596` + app + webapp `globals.css:1464,1467`: `.labstage{aspect-ratio:4/3}` with absolutely positioned children and `overflow:hidden` | Safari < 15, Chrome < 88, FF < 89 | The labeling-drill stage computes to 0 height — the Lab activity is invisible (hotspots included) | MISSING (no padding-ratio or min-height fallback). All 2021+ engines are fine; this is a pre-2021 tail risk only. **S3** |
| W-5 | `text-wrap: balance/pretty` | site `styles.css` designer-polish block (`h1,h2,h3{text-wrap:balance}`, `p,li{text-wrap:pretty}`) | Safari < 17.5 (balance) / < 18 (pretty), Chrome < 114, FF < 121 | Headings wrap the ordinary way | Inherent — progressive enhancement, no fallback needed. **S3 (note only)** |
| W-6 | `backdrop-filter` | webapp `globals.css:1002` — `.hero-card{backdrop-filter:blur(2px)}` over `rgba(255,255,255,.08)` | Safari < 15.4 unprefixed (older needs `-webkit-`), FF < 103 | Hero card renders as a flat translucent panel — fully readable | The flat panel IS the fallback. **S3 (note only)** |
| W-7 | Date inputs | `type="date"` in app/site `profile.html` (My Dates) and webapp `app/profile/page.tsx:308`, `app/signup/page.tsx:246` | Safari < 14.5 renders a plain field | Date entry is clunkier, still functional | Inherent graceful degradation. **Note only** |
| W-8 | Date *parsing* divergence | Static JS builds day keys from `Date.UTC` day-numbers and string splits (`files/app/app.js:119–126`, `files/site/qotd-pool.js:9–12`, `retention.js:46–50`) — no `new Date("…")` parsing on any hot path. One legacy migration path (`app.js:605`, H3 dayKey) falls back to `new Date(stored)` for non-ISO legacy values only | Any engine, legacy values only | An unparseable legacy value yields NaN day math for that one stored key | Modern writes are all ISO/UTC-stamped, so the path is cold. **S3 (note only)** |

**WebKit passes worth printing:** no `vh`/`dvh` units are used *anywhere* (only `5vw/6vw` horizontal padding) — the entire iOS URL-bar height-jump bug class is structurally absent. `env(safe-area-inset-bottom)` is honored in both bottom navs and the products bar. localStorage is try/catch-wrapped at every access (`files/app/app.js:30–31` etc.) — storage-denied contexts degrade to session-only, never a crash. WebCrypto is feature-detected and fails closed with a named error (`files/app/vault.js:70–74`). The vault requires a secure context; production HTTPS satisfies it.

### Gecko (Firefox)

| # | Risk | Evidence | Consequence | Fallback |
|---|---|---|---|---|
| G-1 | `:has()` — FF < 121 (Dec 2023) | Same lines as W-2 | Same as W-2: lost decoration; BYOB keeps checkbox + status-bar signals | As W-2. **S3** |
| G-2 | Scrollbar styling | `scrollbar-color`/`scrollbar-width` present (site `styles.css`, designer-polish block) alongside `::-webkit-scrollbar` | FF gets the standards-track styling; nothing degrades | Present. **Pass** |
| G-3 | Everything else | No `-moz-` dependencies, no appearance resets anywhere (form controls render natively per engine — nothing custom to break), sticky/flex/grid all ≥ FF 63–89 floors | — | — |

**Hydration / SSR divergence (webapp, all engines): PASS with one note.** The prerender discipline is explicit in the code: date-sensitive pages carry comments documenting that Cache Components rejects `new Date()` in render (`app/practice/[cert]/sim/page.tsx:30`, `system/page.tsx:30`), and every clock/localStorage-dependent component uses `useSyncExternalStore` with a server snapshot that renders empty/false so hydration matches (`components/QotdWidget.tsx`, `components/TodaysMission.tsx:51`, `components/GuardianWelcomeNote.tsx:44`). `typeof window` guards are uniform (`components/BuyButton.tsx:93`, `lib/missdeck.ts`, `lib/analytics.ts:44`). `crypto.randomUUID` is feature-checked with a fallback (`webapp/lib/store.ts:71–74`). `replaceAll` (Safari 13.1+/Chrome 85+) is the newest API used, in auth paths — inside the modern baseline.
- **Note (S3):** `GuardianWelcomeNote`'s server snapshot is the *pre-close* state by design. After Nov 1, 2026, a no-JS or pre-hydration first paint shows "is closing" until the client swaps it (it also self-swaps on a page left open across the threshold). Self-healing; the static-site twin carries both date states baked and does not have this behavior.

---

## 2. Viewport / layout proofs (CSS-static + bake structure; heights are CSS-metric estimates)

| Width | Result |
|---|---|
| **360px** | No horizontal-scroll source found: containers are `max-width` + `6vw/5vw` padding; wide tables sit in `.tablewrap{overflow-x:auto}`; the crossword/word-search grids switch to `display:block;overflow-x:auto` at ≤560px; `img,svg{max-width:100%}`. **One clipped-CTA defect — S2-2 below.** Pre-H1 chrome stack measured in §2.1. |
| **390px** | Same posture as 360 (content width 351px; same wrap rows). No additional findings. |
| **768px** | Main nav returns (hidden ≤640px by `styles.css:43`); chrome stack compresses to ≈300–340px; H1 on the first screen. No findings. |
| **Desktop** | Single-row chrome ≈250px; `max-width:1100px` content column. No findings. |
| **≤340px (edge)** | Webapp `.calc-grid{grid-template-columns:repeat(auto-fit,minmax(300px,1fr))}` (`globals.css:1082`) overflows by ~12px at a 320px viewport and ~52px at 280px (foldable-closed), because 300px min + 5vw×2 padding exceeds the width. 360/390 are clean (324/351 available ≥ 300). **S3** — one-line min reduction or a ≤340px media rule fixes it in the fix pass. |
| **Tap targets** | Primary actions meet the 44px standard by token: `--tap:44px` drives header nav, certbar links, and tabs (`styles.css:2,13,292`); app bottom-nav items ≈52px; site bottom-nav items ≈55px. Two secondary control classes sit below 44 in the webapp: `.chip{min-height:36px}` (`globals.css:301`) and `.runmap-cell{min-height:40px}` (`globals.css:729`) — both above the WCAG 2.2 AA 24px minimum, below the 44px house guideline. **S3** |

### 2.1 FE-8 measurement — static mobile chrome stack on cert pages (the verdict input)

Measured on the current bake (visitor `fi1.html`; identical on member/plus tiers and on emt/ff1 pages):

- **Words before the H1: exactly 100** (FE-8 recorded ≈110 — a ~9% reduction from the intervening copy work, including the tab rename to "The Daily Size-Up"). The stack is still **five bars**, in order:
  1. `.apppromo` app-download strip — ≈85px (75–95)
  2. `header` (sticky) — ≈71px (12px pads + 44px mark + 3px border; main nav is `display:none` ≤640px)
  3. `nav.tabs` quick links — ≈156px (5 pills wrap to 3 rows × 44px + gaps)
  4. `nav.certbar` — **≈260–340px, the dominant bar (~45–50% of the stack)**: 12 cert links + 4 group labels, every link at min-height 44px, wrapping to ~5–7 rows at 324px content width
  5. `.pd-bottomnav` (fixed, bottom) — ≈55px + `env(safe-area-inset-bottom)`; reserves its space via `body.has-bottomnav{padding-bottom:calc(62px + env(safe-area-inset-bottom))}`

- **Total in-flow stack before the H1 at 360px: ≈570–650px** — on a 640–740px-tall phone the H1 lands ~0.85–1.0 viewport-heights down; the hero content starts below the first screen. At 390×844 the H1 is just visible at the first screen's foot. At 768px the stack is ≈300–340px and the H1 is on-screen.
- **SV-1 effect: zero added height.** The new Home item is the fifth `flex:1` item in the same fixed bar (verified in the baked `bottomnav.js` item array and in the injected DOM); the bar's height is unchanged. SV-1 closed the *wayfinding* gap, not the *stack* — FE-8's substance (chrome volume before content on cert pages) is **unchanged in kind, modestly improved in words (110 → 100)**.
- **Verdict input for the fix pass (not a fix):** if the stack is to shrink, the certbar is the only bar with real mass to give — e.g., collapsing it to the four track tabs with the 12 cert links one tap deeper, or capping its mobile rows. The other four bars total ≈370px and include the sticky header and the fixed nav that Home Base requires. Severity carried as **S3** (FE-8's own grade) with this measurement attached.

### 2.2 S2-2 — products-page sticky buy bar vs. the bottom nav on notched iPhones

`.homecta` (products pages, all three tiers, ≤860px) is `position:fixed;bottom:60px;z-index:59` (`files/site/styles.css:688` and the inline `<style>` baked into `products.html`). The bottom nav it must clear is `62px + env(safe-area-inset-bottom)` tall. On Android (inset 0) the 60px offset clears the ~55px bar. **On a notched iPhone (inset up to ~34px) the nav is ~89–96px tall and paints above (z-60) — the buy bar's lower ~29px, including the vertical center where the price line sits (`align-self:center`), is behind the nav.** The CTA link stretches the bar's full height, so its top portion stays tappable; the price line can be half-clipped. Also noted in the same spot: the spacer `.homectasp` is defined at **52px** in the baked inline style and **56px** in `styles.css:688` (the inline block wins) — the fix should unify them. Fix (one line, fix pass): `bottom:calc(62px + env(safe-area-inset-bottom))`. **S2.**

---

## 3. PWA / iOS risk list + Android Readiness Pack cross-check

### 3.1 The app as baked today
Manifest (`files/app/manifest.webmanifest`, identical in the bake): name "The Prevention Desk — Exam Prep App", `scope:"./"`, `start_url:"index.html"`, `display:"standalone"`, `theme_color:#B3271E`, `background_color:#F7F4EE`, icons 192 (any) + 512 (any) + 512 (maskable) — all three present in the bake. Every app page carries the manifest link, `theme-color`, `apple-mobile-web-app-capable`, `apple-touch-icon` (180×180), and `viewport-fit=cover` with **no** `user-scalable=no`/`maximum-scale` (pinch zoom survives — correct). Service worker (`files/app/sw.js`): cache-first with network fill, versioned cache with old-version purge on activate, navigation fallback to `index.html`, non-GET bypass. **Precache weight: CORE ≈ 568 KB** (+ `vault.enc.json` ≈ 788 KB cached tolerantly) — far under any platform cache quota; install is fast.

### 3.2 Platform risks

| Risk | Applies? | Consequence | Mitigation / residual |
|---|---|---|---|
| iOS has no `beforeinstallprompt` | Yes | No programmatic install prompt on iOS, ever | **Mitigated in copy:** the handler exists for Android (`files/app/app.js:626`, relabels `.dl` buttons "⬇ Install the app"); for iOS the site's `app.html` carries the manual "Add to Home Screen" path (Share → Add to Home Screen). Residual: iOS install is a manual, multi-tap flow — inherent to the platform, named again in §5 |
| iOS storage eviction (unused-app / storage-pressure eviction of SW caches + localStorage) | Yes | A returning iOS user may find the offline shell re-downloaded and on-device-only study state gone | Partially mitigated: account-synced state lives server-side in the webapp; the static app is the offline shell and re-precaches on next visit. **Residual stands** — only real-device, real-time passage proves eviction behavior; see §5 |
| iOS Web Push requires an *installed* PWA (16.4+) | No | — | We use no push API anywhere (census: no `PushManager`, no `Notification.requestPermission`). N/A by absence |
| iOS `100dvh`/URL-bar height quirks | No | — | No viewport-height units are used on any surface (§1, W-passes). Structurally immune |
| Android Chrome install criteria (manifest + SW + icons + HTTPS) | Yes | TWA/install quality depends on them | All present in the bake except HTTPS, which is a property of the live domain (deploy-day). Lighthouse ≥80 on the wrapped content can only be measured against the live URL — §5 |
| SW cache-first with **date-only** version stamp | Yes — **S2-1** | See below | Fix in the post-preview pass |
| Google Fonts as a runtime dependency | Yes | Blocked/slow fonts → fallback stacks (Archivo/Inter → Arial/sans-serif, declared everywhere); PWA offline sessions after first load use fallbacks (fonts are not in SW CORE) | Cosmetic only. **S3 (note)** |

### 3.3 S2-1 — same-day redeploys do not reach installed users until the next day's build

Both service workers are cache-first with **no revalidation**, and the bake stamps their cache names with the **build date only** (`~/workspace/tmp-build/build_all.py:309–313`: `pd-YYYYMMDD` for the site worker, `pd-YYYYMMDD-app` for the app worker; the stamp logic's own comment aims at "a redeploy can never serve last week's pages"). Across days that holds. **Within a day it does not:** a morning deploy and an afternoon fix-deploy share one cache name, so an installed PWA (or a site-SW client) keeps serving the morning's shell — the worker never sees a new version to activate. This bites hardest exactly when it matters most: sitting-day and launch-week fix redeploys. Fix direction (fix pass): stamp with build datetime or a content hash, or add stale-while-revalidate for documents. **S2.**

### 3.4 Android Readiness Pack (2026-10-18) assumptions vs. the current bake

| Pack assumption | Current bake | Verdict |
|---|---|---|
| TWA target `https://thepreventiondesk.com/app/`; manifest scope `./` resolves to `/app/` | Manifest unchanged; scope `./` ✓ | Holds |
| Icons 192/512/maskable byte-verified | Same three files in the bake | Holds |
| SW stamp `pd-20261019-app`, CORE precache + tolerant vault caching | Bake stamp matches today's date; CORE/OPTIONAL structure unchanged | Holds (stamping *discipline* is S2-1, a build-pipeline note the pack did not cover) |
| `assetlinks.json` drafted, one slot open (Play signing SHA-256), ships in webapp `public/` at deploy | `webapp/public/` still holds only `og-image.png` — the file is correctly absent pre-deploy; the fingerprint cannot exist yet | Holds — deploy-day step, unchanged |
| Listing copy promises purchases happen "on our website" (consumption model) | The Play build still carries no purchase CTAs of its own; nothing in the four new builds added any | Holds |
| Screenshots captured post-domain (G-4) | Still owed, by design | Holds |
| Package `com.thepreventiondesk.app`, target API 36 at packaging (F-3) | Console-side; nothing in the bake can confirm or refute | Holds — packaging-day check, in §5 |

Since the pack was written, the app gained the Station line, the Daily Size-Up rename, and the GOLD-8 paragraph in `demo.html` — none of them touches a pack assumption.

---

## 4. The four new builds — render verification (bake + prerender)

| Build | Check | Result |
|---|---|---|
| **Daily Size-Up rename** (573d78d) | Presence + leftovers | "Daily Size-Up" present: site bake index ×5, qotd.html ×5 (its `<title>` and H1 both read "The Daily Size-Up" in the jsdom smoke), app bake index ×4, webapp prerender index ✓. **"Question of the Day" occurs 0 times in the entire visitor bake.** The qotd page executed error-free in jsdom |
| **GOLD-8 Guardian paragraph** (b7061a0) | Presence + exact placement | Exactly 1 occurrence in each of: site `emt.html`, app `demo.html`, webapp prerender `/cert/emt`. Positional probe on site + webapp: the paragraph sits **between** "Credit where it is due" (offset 7188/8144) and "The honest part" (7925/8906), addition at 7478/8434 — the ruled slot, both surfaces |
| **Station line** (dee3096) | Presence + position under the H1 | Present on all three homepages. Positional probe: on site and app the `station-line` element sits **after the `<h1>` and before the lede** (site 6057 → 6137 → 6265; app 3640 → 3720 → 3848); webapp prerender likewise (h1 6201 → station-line 6277). CSS: `.station-line` in `styles.css` + `.hero .station-line` amber variant. jsdom smoke: homepage H1 + line render, 0 errors |
| **SV-1 bottom-nav Home item** (dee3096) | Source + baked script + live DOM | `files/site/bottomnav.js` item array leads with `['index.html','🏠','Home']`; the baked copy matches; jsdom injection produced `.pd-bottomnav` in the DOM on every sampled site page (index re-probed directly after a first-pass harness-timing false negative). No layout breakage: the bar is the same fixed height with five `flex:1` items (§2.1). The brand link also carries the Station Voice pairing — `title="Back to the Station"` with a literal `aria-label="The Prevention Desk — home"` — verified in the baked header |

No layout breakage attributable to any of the four at mobile widths: the Station line is a block paragraph inside the hero (wraps normally, `max-width:640px`), the GOLD-8 paragraph is inside an existing card, the rename changes text lengths marginally (the tabs row wrap count is unchanged at 3 rows), and SV-1 adds no height.

---

## 5. THE RESIDUAL — what this pass cannot prove, printed plainly

Nothing below was verified by this pass, and none of it should be read as covered by the "no ship-stoppers" verdict:

1. **Real iPhone Safari rendering** — actual layout (my heights are CSS-metric estimates, not rendered measurements), the S2-2 overlap's exact pixel bite, iOS focus-zoom behavior (W-3), date-input rendering, and PWA standalone presentation on notched hardware. **Caught by:** sitting-week device checks on a physical iPhone + the Play closed test does NOT cover iOS — the iPhone check is a named sitting-week item and remains one; the preview packet's walk is desktop-bake captures and does not discharge it either.
2. **Real Android Chrome install + TWA fullscreen** — install prompt firing, asset-links verification (no browser bar), splash/theme behavior, target-API-36 packaging. **Caught by:** the Play closed test's real devices (≥12 testers × 14 days, Android Readiness Pack §3) — the only net that can prove it; packaging-day checks per the pack's §5.
3. **Real-device performance** — Lab drills, vault decrypt (788 KB AES-GCM on a low-end phone CPU), and animation smoothness on low-end Android. jsdom timing proves nothing about device CPUs. **Caught by:** the Play closed test's device spread + sitting-week checks; no other net exists pre-launch.
4. **Service-worker behavior over real time** — update propagation across real deploys (S2-1 is a code-proven defect, but the *fixed* behavior needs a live two-deploy test), iOS eviction timing, cache quota under pressure. **Caught by:** a live two-deploy SW test during sitting week (deploy → redeploy → installed client picks up v2), plus closed-test devices for eviction.
5. **Lighthouse / TWA quality score on the live URL** — measurable only against `https://thepreventiondesk.com/app/` on the production host. **Caught by:** deploy-week gate G-3 in the Android Readiness Pack.
6. **Firefox/Edge at real pixels** — the matrix is feature-support analysis; no Gecko or Edge rendering was executed (jsdom is neither). The estate's conservative CSS/JS profile makes surprise unlikely, not impossible. **Caught by:** the preview packet's own walk (captures) for gross breakage + closed-test device spread (Android Chrome/Edge share Blink); desktop Firefox remains the thinnest net and is named here as such.

---

## Findings register

| ID | Sev | Finding | Routes to |
|---|---|---|---|
| CB-1 | **S2** | SW cache names stamped by build *date* only + cache-first/no-revalidation → same-day redeploys invisible to installed clients until the next day's build (`build_all.py:309–313`; both workers) | Post-preview fix pass (pipeline lane) |
| CB-2 | **S2** | `.homecta` fixed at `bottom:60px` overlaps the bottom nav by ~29px on notched iPhones (products pages, all tiers); `.homectasp` spacer defined inconsistently (52 vs 56px) | Post-preview fix pass |
| CB-3 | S3 | FE-8 measured: 100 words / ≈570–650px of chrome before the H1 at 360px; certbar ≈45–50% of the stack; SV-1 added Home at zero height cost (§2.1 is the verdict input) | Post-preview fix pass (verdict input) |
| CB-4 | S3 | `:has()` decoration lost on FF <121 / Safari <15.4 / Chrome <105 — card accents + BYOB highlight (BYOB independently signaled twice over) | Note; fix only if a JS class hook is ever added for other reasons |
| CB-5 | S3 | `.labstage` `aspect-ratio` has no fallback — Lab stage collapses on pre-2021 engines | Post-preview fix pass (one-line min-height/padding fallback) |
| CB-6 | S3 | iOS focus auto-zoom on crossword/word-search cell inputs (13px) | Note (bounded to two games) |
| CB-7 | S3 | Webapp `.calc-grid` minmax(300px) overflows ~12px at 320px-wide viewports (~52px at 280px) | Post-preview fix pass |
| CB-8 | S3 | Webapp `.chip` 36px / `.runmap-cell` 40px targets below the 44px house guideline (above WCAG AA floor) | Note |
| CB-9 | S3 | Guardian note: post-Nov-1 pre-hydration/no-JS first paint shows the pre-close state until the client swap (by design, documented in the component) | Note — no action; re-verify at the Nov 1 Keeper check |
| CB-10 | S3 | Flex `gap`, `text-wrap`, `backdrop-filter`, legacy-date-parse path, Google-Fonts runtime dependency — progressive-enhancement notes (§1) | Note |

**Bottom line for the preview gate:** the estate's compat posture is unusually conservative — no viewport-height units, no exotic JS syntax, guarded storage/crypto, disciplined hydration — and nothing found here blocks the preview packet. Two S2s (same-day SW staleness; iPhone notch overlap on the products bar) and the FE-8 measurement go to the post-preview fix pass with the rest of that queue. The printed residual (§5) stands: real-device proof is still owed, and its nets are the sitting-week device checks and the Play closed test — not this pass, and not the packet.
