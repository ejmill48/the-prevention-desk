# Sweep #2 Fix Pass + Visual Fix Pass — INDEPENDENT LIVE RECHECK (consolidated)

- **Target:** https://the-prevention-desk.vercel.app (deployment dpl_7uQq6aq5VMGeH3cDFay4Eq2qhvG6, source commit 54a4414 per tasking)
- **Recheck date/time:** Mon 2026-10-19, ~12:03–12:15 PDT
- **Method (honest):** No live browser. All evidence is from `curl` fetches of the LIVE deployment, its deployed JS/CSS chunks, and local file reads. Checks (d), (f), (h) are bundle/CSS-logic-level proofs, except (d) which is additionally proven by the server-rendered HTML of /products itself. Nothing was fixed; verification only.
- **Live assets examined:** CSS chunk `/_next/static/immutable/chunks/3vceuorv2p9a_.css` (48,538 B, referenced by both / and /products); products-page JS chunk `29-bwtiu4xnmb.js`; catalog chunk `32zuztvsje2uj.js` (module 50530).

## Verdict summary

| Check | Item | Verdict |
|---|---|---|
| (a) | Checkout URLs (S1, L5-01) | **REFUTED** — 28/29 pass, 1 live buy path 404s |
| (b) | Corner census (S1, L6-01) | **CONFIRMED** |
| (c) | App-shell doors (S1, L3-01) | **CONFIRMED** (with note on og:image meta) |
| (d) | Crew calculator (L4-01) | **CONFIRMED** |
| (e) | Legal carve-out (S2, L6-03) | **CONFIRMED** |
| (f) | TEI targets (S2, L1-01) | **CONFIRMED** (CSS-level proof) |
| (g) | Pack pages absent (S2, L2-01/L2-02) | **CONFIRMED** (with note on live robots.txt) |
| (h) X-1 | No dark scheme + light pin | **CONFIRMED** (CSS-level) |
| (h) X-2 | Cream cured, steel paper | **CONFIRMED** (CSS-level) |
| (h) X-3 | Track buttons fit | **CONFIRMED** (CSS-level) |
| (h) X-4 | Certbar overflow affordance | **CONFIRMED** (CSS-level) |
| (i) | App help-now has no promo banner | **CONFIRMED** |

---

## (a) CHECKOUT URLS — REFUTED (28 of 29)

Method: `curl -sI` (headers only, no purchase) against `https://thepreventiondesk.lemonsqueezy.com/checkout/buy/<uuid>` for every entry in `~/workspace/tmp-build/preview-deploy/ls-variant-uuids.json` (29 entries).

- **28 entries → HTTP 302** toward `https://thepreventiondesk.lemonsqueezy.com/checkout/cart/<cart-uuid>` (pass): all-access, career-track, cfi-guide, cfi-system, cfi-system-upgrade, emt-guide, emt-system, emt-system-upgrade, ff1-exam-room-kit, ff1-guide, ff1-system, ff1-system-upgrade, ff2-guide, ff2-system, ff2-system-upgrade, fi1-guide, fi1-system, fi1-system-upgrade, fi2-exam-room-kit, fi2-guide, fi2-guide-upgrade, fi2-system, fi2-system-upgrade, guides-bundle, plus-1yr, plus-3mo, plus-6mo, systems-bundle.
- **1 entry → HTTP 404 (FAIL):**
  - `emt-voucher-bundle` → UUID `9bffae41-8388-4fcd-92a4-cbde335321db`
  - Reproduced 4×: 3× HEAD + 1× GET, all `HTTP/1.1 404 Not Found` (Lemon Squeezy/Cloudflare), while a control re-check of emt-system in the same minute returned 302. Not a transient or rate-limit artifact.
- **Deployed-JS construction confirmed:** the live products chunk `29-bwtiu4xnmb.js` builds buy URLs as `` `https://${a}.lemonsqueezy.com/checkout/buy/${c}` `` (with checkout[email]/custom params appended). The UUID slug map embedded in that deployed chunk is **byte-identical to the file map** (29/29 slugs, verified by JSON diff) — so the live site *will* send EMT Voucher Bundle buyers to the 404 UUID. (A second, numeric-ID slug map also exists in the chunk; it is not the checkout map.)
- **This is user-facing, not a dead entry:** `emt-voucher-bundle` is a live catalog product on /products (deployed catalog: "NREMT EMT — Voucher Bundle (Guide + Exam System + Exam Voucher)", kind `bundle`, price 229, list 262; 3 mentions in the /products payload).
- SSR HTML having no buy anchors is expected (client-rendered) and was not counted as a failure.

**Fix needed (not applied — recheck only):** the Lemon Squeezy variant for emt-voucher-bundle (9bffae41-…) does not resolve — variant unpublished/missing on the LS side, or the map holds a wrong UUID for this slug.

## (b) CORNER CENSUS — CONFIRMED

Method: fetched `/profession/wellbeing`, `/profession/wellbeing/help-now`, `/profession/wellbeing/resources` (all HTTP 200), stripped `<script>…</script>` blocks, then counted each term exactly and case-insensitively.

| Term | wellbeing | help-now | resources |
|---|---|---|---|
| "Join free" | 0 | 0 | 0 |
| "Refund policy:" | 0 | 0 | 0 |
| "Crew packs" | 0 | 0 | 0 |
| "/pricing" | 0 | 0 | 0 |
| "lemonsqueezy" | 0 | 0 | 0 |
| "$59" | 0 | 0 | 0 |
| "$99" | 0 | 0 | 0 |
| "Buy" (incl. case-insensitive) | 0 | 0 | 0 |

Sanity: the Corner's own content is present — help-now carries "988 Suicide & Crisis Lifeline — Call or text 988 · chat: 988lifeline.org" (988 present after script-strip), wellbeing shows the Mental Health Corner overview, resources shows the Resource Directory.

## (c) APP-SHELL DOORS — CONFIRMED (with note)

Method: fetched `/app/` (308 → `/app`) and all eight app pages under `/app/` (index.html, pricing.html, demo.html, departments.html, library.html, start-here.html, tutor.html, help-now.html — all HTTP 200) and censused hrefs.

- **Absolute hrefs to `https://thepreventiondesk.com`: ZERO on all 8 pages.**
- Note: each page contains exactly one occurrence of the domain string, and it is **not a door**: `<meta property="og:image" content="https://thepreventiondesk.com/og-image.png">` (social-preview metadata). No `<a href>` uses it.
- Doors are relative `.html` links inside /app/ (e.g. pricing.html ×32, library.html ×29 across pages) plus root-relative webapp routes (/cert/cfi, /cert/ff1, /signup, /calculators, /practicals, /profession, /one-pager, /login…). Other absolute hrefs are external references/fonts/tel:/sms:/mailto: only.
- Spot-checks of root-relative doors against the preview host — **all HTTP 200**: /cert/cfi, /cert/ff1, /calculators, /practicals, /profession, /signup, /one-pager (7/7).

## (d) CREW CALCULATOR — CONFIRMED

Location: client component on **/products** (/pricing is 404 on this deployment). Evidence is from the **deployed bundle**, plus the server-rendered /products HTML.

Deployed code (chunk `29-bwtiu4xnmb.js`, module 44758):

- Inputs: `crew-5` and `crew-10` via `productBySlug`, single-seat price `r = productBySlug("fi2-system").price`; seats-per-pack derived as `Math.round(list / r)`; default slider state is `useState(8)` — the 8-seat case is the default.
- Optimizer: for tens t∈0..2, fives a∈0..3 — pack seats `u = t·n + a·i`, singles `d = max(0, l − u)`, **covered `o = u + d`**, cost `f = t·crew10.price + a·crew5.price + d·r`; cheapest wins (tie → fewer singles).
- **Printed per-seat price is `money(d.cost / d.covered)`** — cost ÷ seats **DELIVERED**, never cost ÷ requested.
- `money()` (catalog chunk `32zuztvsje2uj.js`, module 50530): `` e%1==0 ? `$${e}` : `$${e.toFixed(2)}` `` → 58.9 renders as `$58.90`.
- Deployed constants (same catalog chunk, also in the /products payload): crew-5 price 345 / list 495; crew-10 **price 589 / list 990**; single = $99 (list ratios 495/99=5, 990/99=10).

Recomputation for 8 requested seats: 1×10-pack = $589 covered 10 ← winner; 5-pack + 3 singles = 345+297 = $642; 8 singles = $792. Per-seat = 589/10 = **$58.90**. The buggy value 589/8 = $73.63 cannot occur on this code path.

**Direct rendered proof (strongest evidence):** the SSR HTML of /products renders the calculator's default state verbatim:

> "Cheapest cover: **1 × Exam System Crew Pack — 10 seats — $589 ($58.90 a seat)** · covers 10, so 2 spare seats for the next hires · saves $203 against $792 solo"

Page copy independently agrees: "$58.90 a seat in the 10-pack… Training eight? The 10-pack at $589 beats a 5-pack plus three singles ($642)".

## (e) LEGAL CARVE-OUT — CONFIRMED

Fetched `/legal` (HTTP 200). The EMT voucher carve-out is present verbatim (line breaks added):

> "Bundles follow the same rule as a whole, with one named exception: **the EMT Voucher Bundle includes a $104 NREMT exam voucher, and once the voucher code is revealed, that $104 portion is non-refundable — NREMT sells vouchers as final, non-refundable purchases, so there is no refund for us to pass on** (the code never expires, so it stays yours for any future attempt). **The remaining $125 of that bundle follows the standard rule above: a full refund within 14 days if the packet was never accessed.**"

Both required elements are present in substance and in figures: $104 non-refundable once revealed (NREMT final-sale rationale) and the remaining $125 under the standard 14-day / never-accessed rule. ($104 + $125 = $229, the bundle's deployed catalog price.)

## (f) TEI TARGETS — CONFIRMED (CSS-level proof)

From the live CSS chunk `3vceuorv2p9a_.css`:

- `.tei-move{min-height:var(--tap);min-width:var(--tap);justify-content:center;align-items:center;padding:4px 11px;line-height:1.2;display:inline-flex}`
- Token: `--tap:44px`

So .tei-move carries min-height and min-width of var(--tap), and --tap resolves to 44px. This is a CSS-level proof from the served stylesheet; no device render was performed.

## (g) PACK PAGES ABSENT — CONFIRMED (with note)

- (i) `~/workspace/goals/side-business-red-tag-prep-exam-products/files/site/` — full listing taken: **none** of emt-pack.html, ff1-pack.html, ff2-pack.html, fi1-pack.html, fi2-pack.html, cfi-pack.html is present (71 files listed, no *-pack.html).
- (ii) Review renders exist under `hidden_files/pack-review/`: all six — cfi-pack.html (29,562 B), emt-pack.html (72,898 B), ff1-pack.html (27,409 B), ff2-pack.html (26,731 B), fi1-pack.html (22,866 B), fi2-pack.html (21,341 B).
- (iii) `files/site/robots.txt` disallows all six, verbatim:
  `Disallow: /ff1-pack.html`, `/ff2-pack.html`, `/fi1-pack.html`, `/fi2-pack.html`, `/cfi-pack.html`, `/emt-pack.html` (with comment citing Sweep #2 L2-01/L2-02).
  - **Note:** the *live preview's* `/robots.txt` is the Next app's robots file (Disallow: /api/, /profile, /login, /signup, /qotd/archive) and does not repeat the pack lines. The outcome still holds live because the pages themselves 404 — see (iv). The file-level requirement as specified is met.
- (iv) Live paths — **all 12 return HTTP 404**: /emt-pack.html, /ff1-pack.html, /ff2-pack.html, /fi1-pack.html, /fi2-pack.html, /cfi-pack.html and the same six under /app/.

## (h) VISUAL LANE X-1…X-4 — all CONFIRMED (CSS-level, live chunk `3vceuorv2p9a_.css`)

- **X-1 CONFIRMED:** `prefers-color-scheme` occurs **0 times** in the live CSS (no dark blocks at all), and the light pin is present: `color-scheme:light` (1 occurrence).
- **X-2 CONFIRMED:** cream `#fffaf0` occurs **0 times** (case-insensitive) — the Daily Size-Up wash is gone from the served CSS. Steel-gray paper token present: `--paper:#e8ecf0` (in the :root token block).
- **X-3 CONFIRMED:** inside `@media (max-width:640px)` the homepage track grid/buttons carry explicit fit cures:
  - `.tracks{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}` — columns may shrink below content size (minmax(0,1fr)) instead of forcing overflow;
  - `.trackbtn{text-align:center;min-width:0;min-height:56px;padding:10px 3px;overflow:hidden}` — buttons can shrink, tight padding, overflow clipped;
  - `.trackbtn b{letter-spacing:.01em;overflow-wrap:break-word;font-size:clamp(.6rem,2.8vw,.92rem)}` — label type scales fluidly with viewport and may wrap mid-word rather than bursting the button;
  - `.trackbtn span{display:none}` — the subtitle line is dropped at narrow widths so the label owns the button.
  (Desktop base remains `.trackbtn{min-height:64px;padding:12px 14px}` with 1.02rem labels.) CSS-level proof; no device render performed.
- **X-4 CONFIRMED:** inside the same `@media (max-width:640px)` block, the cert bar (and the pill/tab nav `.tabs`) get a full overflow affordance:
  - `.certbar{scrollbar-width:none;flex-flow:row;padding-top:6px;padding-bottom:6px;overflow-x:auto;-webkit-mask-image:linear-gradient(90deg,#000 0 calc(100% - 30px),#0000 100%);mask-image:linear-gradient(90deg,#000 0 calc(100% - 30px),#0000 100%)}` — single-row horizontal scroll with a 30px right-edge fade (mask) signalling more content;
  - `.certbar::-webkit-scrollbar{display:none}` and `.certbar .cb-group,.certbar .cb-lead{flex:none}` — scrollbar hidden, groups never shrink/wrap, so the bar scrolls as one pill row. `.tabs` carries the identical treatment.

## (i) BONUS — APP HELP-NOW PROMO — CONFIRMED

Fetched `/app/help-now.html` (HTTP 200):

- `promo`: 0 occurrences; `"free demo included"`: 0; `"Free demo"`: 0 — the appbar promo banner is absent.
- Crisis content intact: `988` ×11, incl. "988 Suicide & Crisis Lifeline — Call or text 988 · chat: 988lifeline.org", Crisis Text Line (HOME to 741741), Veterans Crisis Line (988 then press 1).
- **Control:** the same banner *does* exist elsewhere in the shell — /app/index.html carries `<div class="appbar">…<span>Same Desk, in your pocket — free demo included.</span>…` — so its absence on help-now is a real, page-specific suppression, not a shell-wide absence.

---

## Bottom line for the parent

8 of 9 check groups pass clean. **One genuine launch blocker survives the fix pass: the EMT Voucher Bundle checkout URL 404s at Lemon Squeezy (UUID 9bffae41-8388-4fcd-92a4-cbde335321db), and the deployed site maps buyers to exactly that UUID.** Everything else — Corner commerce purge, app-shell doors, crew math ($58.90/seat delivered), legal carve-out, TEI 44px targets, pack-page removal, all four visual fixes, and the help-now promo suppression — is verified live.
