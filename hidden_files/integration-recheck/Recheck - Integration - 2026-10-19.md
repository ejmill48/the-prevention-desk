# Independent Recheck — Integrated Prevention Desk Build — 2026-10-19

**Rechecker:** independent subagent (did not build any of this). Read-only; no product files edited.
**Build under test:** deployment `dpl_7NWxta7ukY2yeaaYCbeqKckZ93TE` on https://the-prevention-desk.vercel.app (deployment id confirmed verbatim in `~/workspace/tmp-build/preview-deploy/deployment-result-integration.json`).
**Local tree:** `~/workspace/goals/side-business-red-tag-prep-exam-products`, git HEAD `8a49ed6588f50c6408d9d2929629068e1feac6d8` — matches the claimed `8a49ed6`. (The working tree carries pre-existing unrelated modified/untracked files; none are mine.)
**Fresh bake:** `~/workspace/tmp-build/views/` (app / visitor / member / plus tiers).
**Gate password:** not sought, not guessed, no Vercel env values read. Behind-gate verification ran against local artifacts exactly as prior rechecks did.

## Verdict summary

| # | Family | Verdict |
|---|---|---|
| 1 | Gate (live, unauthenticated) | **WITH-NOTES** |
| 2 | Webhook cure | **CONFIRMED** |
| 3 | App Corner | **WITH-NOTES** |
| 4 | Fabricated-claims census | **CONFIRMED** |
| 5 | Citations fi1-037 / fi1-040 | **CONFIRMED** |
| 6 | Story-order parity ×3 + Codie + M1 | **WITH-NOTES** |
| 7 | CTA fold (webapp, 390×844) | **WITH-NOTES** |
| 8 | Colours / WCAG ratios | **CONFIRMED** |
| 9 | Radio select-all exploit | **CONFIRMED** |
| 10 | Cadet hub | **WITH-NOTES** |
| 11 | Header state-aware control | **WITH-NOTES** (signed-in state **NOT-RUN**) |
| 12 | Checkout spot checks | **CONFIRMED** |

---

## 1. GATE — WITH-NOTES

Method: `curl` against the live alias, unauthenticated.

- `GET /` → **401**, 3,223 bytes. `GET /cert/ff1` → **401**, 3,231 B. `GET /help` → **401**, 3,227 B. `GET /app/wellbeing.html` → **401**, 3,241 B. All four bodies are only the holding page: `<h1>Still in training &mdash; the Station opens soon.</h1>`, one password form (`POST /api/gate`, hidden `next` = the requested path), **zero `href=` links**, zero commerce tokens (`$` amounts / checkout / buy / products = 0). Size spread is explained by the `next` value length.
- **Deviation:** `GET /app/` returns **308 Permanent Redirect → /app**, not a 401 in the first response. Following the redirect lands on the same 401 holding page (3,226 B, holding line present). No content leaks either way, but the claim "…routes (e.g. /app/) return 401" is not literally true for `/app/`.
- `POST /api/gate` with a wrong password → **303 See Other**, `Location: https://the-prevention-desk.vercel.app/?e=1`, `Content-Length: 0`, **no `Set-Cookie` header** (verified by explicit header grep).
- `GET /.well-known/assetlinks.json` → **200**, body `[]` (2 bytes).
- `X-Robots-Tag: noindex, nofollow` present on every gated response above, including the assetlinks 200 and the 303 bounce. The holding page also carries `<meta name="robots" content="noindex, nofollow">`.

## 2. WEBHOOK CURE — CONFIRMED

Method: ran `webapp/scripts/webhook-cure-audit.mjs` with `GATE_ENABLED=0` in env, plus a full read of `webapp/app/api/webhooks/lemonsqueezy/route.ts`.

- Battery result: **19 passed, 0 failed** ("WEBHOOK-CURE AUDIT: 19 passed, 0 failed"), covering: cheap variant paid while claiming all-access grants only the cheap product; custom_data claim of a second product not granted; amount mismatch → nothing granted, nothing written; PLUS-member price total grants; no-total event grants; duplicate delivery idempotent (one entitlement, one order row); unknown variant grants nothing.
- Source spot-check confirms the mechanism: the grant slug comes solely from `productSlugForVariant(variantId)` (variant actually paid); `meta.custom_data.product_slug` is only read into `claimedSlug` for a mismatch **log** and is never used to decide the grant; when `attrs.total` is present it must equal the derived product's catalog `price` or its `plusPrice` (cents) or the handler returns `amount_mismatch` and writes nothing; the payment-status gate (paid/active) runs before any grant work.
- Precision note (not a defect): on the **revoke** path only, the handler passes `custom_data.product_slug ?? variant-derived slug` as a matching hint into `revokeForOrder`. Revocation cannot grant anything, so the claim ("custom_data never grants") stands.

## 3. APP CORNER — WITH-NOTES

Method: raw-byte census over `tmp-build/views/app/wellbeing.html` and the identical-source `files/app/wellbeing.html`; anchor-level footer extraction over every app page.

- `wellbeing.html` **exists** in both (bake 7,947 B; files/app 7,905 B).
- Commerce census over **raw bytes = 0 for every token**: `$` (any) 0, price-`$<digit>` 0, word `buy` 0, `checkout` 0, `PLUS` 0, `subscri*` 0, word `cart` 0.
- Crisis numbers — **split result**:
  - In `wellbeing.html` itself: `988` ×10, `741741` ×5, `838255` ×2 — present and exact.
  - **Not in `wellbeing.html`:** `1-888-731-FIRE`, `(206) 459-3020`, `1-800-662-HELP`, `TTY 1-800-487-4889` — all four counts are **0** there. All four appear **exact, once each**, in `help-now.html` (including the literal `TTY 1-800-487-4889`), which wellbeing.html links to twice as "The full Help Now page → — every line, full-size, including the first-responder lines." So the full claimed number set is exact across the Corner (wellbeing + its Help Now page), but the claim is **not** true of wellbeing.html alone.
- Footer doors: anchor extraction over all 12 baked app HTML pages (13 in files/app, incl. `tests.html`) — every page's footer "First responder mental health resources — Mental Health Corner →" points to **`wellbeing.html`**, and "Help Now →" keeps its own separate door to `help-now.html` on every page. No footer Corner door points to help-now.html.
- Minor note: on `help.html`, a **body card** (not the footer) describing the Corner links "Help Now →" to help-now.html; its footer is correct.

## 4. FABRICATED-CLAIMS CENSUS — CONFIRMED

Method: pattern-family census (most members/buyers/users/people/crew/students/customers · most popular · `#1` · best-selling/seller · top-rated · everyone's favourite · most chosen/ordered/purchased · highest-rated) over `files/site`, `files/app`, `webapp/app`, `webapp/components`, and the whole bake `tmp-build/views`.

- **Banned family = 0 hits in every root.** No "Most Popular" badges, no "#1 rated", no best-seller language anywhere in customer copy.
- The literal string "most candidates" does occur (site 7, app 1, webapp 5, bake 22 — the bake count is the same pages duplicated across visitor/member/plus tiers). I read every occurrence: all are guidance/descriptive sentences about the credential road ("For most candidates: Fire Inspector I first…", "Most candidates come to it with inspection experience already logged…", "…the job most candidates skip…", "…how most candidates meet this credential…"), **none** asserts that customers/members choose or buy a product. I concur with the known classification of the homepage sentence "Most candidates meet this Desk through one of two doors…" as a descriptive non-claim.

## 5. CITATIONS — CONFIRMED

Method: direct reads of each carrier, citation read in context (citation field immediately following the question's explanation).

- `webapp/data/questions/fi1.json`: fi1-037 (assisted-living / Group I-1 stem) → `"citation": "2021 IBC §308.2"`; fi1-040 (four-story apartment / Group R-2) → `"2021 IBC §310.4"`. ✔
- `webapp/data/tutor/corpus.json`: same two entries, same citations (`§308.2` on q:fi1-037, `§310.4` on q:fi1-040). ✔
- `files/site/fi1.html`: both stems embedded with the same citations attached (§308.2 ×1, §310.4 ×1). ✔
- `files/app/diagdata.js`: same (§308.2 ×1, §310.4 ×1, attached to the same stems). ✔
- QOTD pools `files/site/qotd-pool.js` and `files/app/qotd-pool.js`: both citations present, attached to the same stems. ✔ Baked tiers (visitor/member/plus `fi1.html`) also carry each exactly once.
- **`§308.4` / `308.4` appears 0 times** in `files/site`, `files/app`, `webapp/app`, `webapp/lib`, `webapp/data`, and the bake. ✔
- Precision note: the static/app carriers do not carry the question IDs (`fi1-037` not found as a string there) — questions are embedded by stem — but each citation is attached to the correct stem, which is the substance of the claim.

## 6. STORY-ORDER PARITY ×3 — WITH-NOTES

Method: section-level extraction of `webapp/app/page.tsx`, `files/site/index.html`, `files/app/index.html` (section order, headings, component slots), not just heading text.

**Spine verified on all three, in order:** trackbar → hero → mission → Daily Size-Up / Today's Mission → Everything at the Station → **games band immediately after Everything** (Learn by playing + Play & Practice on webapp/static; Learn by playing band on app — no section intervenes on any surface) → Start where you are → How it works → Math & proof → Two front doors → Ask the Desk → Pathways → Profession → Career record → Kids Corner door → Practicals → Built-for-prevention → What's in the House → Pricing, plainly → review → Before you ask → close (last on all three).

Slot mapping details that required reading past headings:

- Webapp Ask-the-Desk slot is the `<TutorDemo />` component (eyebrow "Ask the Desk", heading "Meet the tutor that reads your runs"), placed between Two front doors and Pathways — spine position correct. Webapp Pathways heading is "Two ladders, one Desk"; the Profession slot is titled "More than the exam" (eyebrow "The Profession"); the Built slot is "Built different, on purpose"; the How-it-works slot's heading is the tagline "Find it fast. Know why. Walk in ready." under an eyebrow "How it works". All are the claimed slots under surface-specific titles.
- App How-it-works slot is titled "The app — the whole Desk, in your pocket" (per its DN-2 mapping); app Pathways heading is "Two pathways, one desk"; app carries an extra "The product line" section immediately before "Pricing, plainly".
- Kids Corner door href: webapp `/start-here#kids-corner` exactly; static/app `start-here.html#kids-corner` (the .html form of the same anchor). ✔
- Static carries one extra section — "📱 Get the app" — between Before you ask and the close; the close (final band + start-free band) is still last.

**Accepted deviations — verified as stated:**
- Static + app Codie review rides **inside** the Math & proof section: in both files the Math section opens at the section containing line 69 (files are largely single-line-per-section) and the Codie card sits at its end (the "First review" card ending at the section close, lines 94–101), immediately before the Two front doors section. It is not a standalone slot. ✔
- Webapp has an extra **Founder block** ("Who builds this / Written and reviewed by working professionals") between the Pricing section and the review section ("What the first reader said"). ✔
- App lacks standalone Two-front-doors and Before-you-ask sections. ✔ — **but** the DN-2 comment in `files/app/index.html` ("App renderings of the canonical story (DN-2): How it works = …; Pricing, plainly = …; Before you ask (FAQ) = the Library page; the Profession = …") maps Before-you-ask and does **not mention Two front doors at all**. So "lacks both (mapped in its DN-2 comment)" is only half-attested: the absence of both is real; the comment maps only the FAQ one.

**Codie review integrity (registered normalization): CONFIRMED.** Extraction per the registered rule — span from "An Exceptional Study Resource" through "passed her ICC Fire Inspector I exam" → strip tags → decode entities → fold ’ (U+2019) → `'` → collapse whitespace → trim → md5:

- `f66da59339fce3b8f224a93332e7908c`, **1,473 chars, 221 words** — reproduced exactly on: webapp home (`webapp/app/page.tsx`), webapp cert page (`webapp/app/cert/[slug]/page.tsx`), static index, static fi1, app index, baked member index, baked visitor index, baked app index (8 placements computed).

**M1 verbatim: CONFIRMED on all three** (whitespace-normalized comparison — the webapp JSX line-wrapping means it is not a single raw string there; in `files/site/index.html` and `files/app/index.html` it matches raw, character for character):
"The Prevention Desk helps the fire service train, advance, and learn — exam prep, hands-on training, and career support built by working professionals and grounded in the code — because training never stops, and looking out for each other is part of the job."

## 7. CTA FOLD — WITH-NOTES

Claim: `.cta-row` sits above the hero lede; CTA bottom ≈734 px < 844 at 390×844, by CSS arithmetic.

**Source-order part: CONFIRMED directly.** In `webapp/app/page.tsx` the hero renders eyebrow → h1 → station-line → **`<div className="cta-row">`** → `<p className="lede">` — the CTA row now precedes the lede.

**My arithmetic** (390 px wide; media ≤640, ≤700, ≤860, ≤480 all apply; body line-height 1.6):

| Stack element | Basis | Height |
|---|---|---|
| Sticky header at rest | header-row 8 top + 44 control row (`.station-chip`/`.career-door` min-height `--tap:44px`; brand mark 40) + 0 bottom = 52; tabs 6 + 44 (≤480 min-height) + 6 = 56; certbar 6 + 44 + 6 = 56; heat rule `::after` 4 | **168** |
| Trackbar | padding 18 + eyebrow (0.78 rem × 1.6 ≈ 20 + 10 margin) + tracks 56 (≤640 `.trackbtn` min-height) + padding-bottom 2 | **106** |
| Hero top | margin-top 16 (≤700) + padding-top 26 (≤480) | **42** |
| Hero eyebrow | ≈20 + 10 margin | **30** |
| H1 | clamp → 36.8 px × 1.05 = 38.6/line × 2 lines ("Pass the exam." / "Work the code." at ≈319 px content width) + 14 margin | **91** |
| Station line | 16 px × 1.6 = 25.6/line × 3 lines + margins 4 + 12 | **93** |
| → cta-row top | 168+106+42+30+91+93 + margin-top 26 | **≈556** |
| cta-row height | Button 1 "Start free — pick your certification" (≈347 px natural width > 319 container → wraps to 2 lines: 12+2×25.6+12 = 75) + gap 14 + Button 2 one line (12+25.6+12 = 50) | **≈139** |
| **→ CTA bottom** | | **≈695** |

Sensitivity: if the station line wraps to 4 lines instead of 3, the bottom is ≈721. My recomputation therefore gives **≈695–721 px**, i.e. ~15–40 px **above** the claimed ≈734, not on it — the exact figure depends on text-wrap assumptions that CSS arithmetic cannot settle (no rendered browser available, per the task). The substance of the claim — row above the lede in source, and its bottom comfortably above the 844 fold (by ≥ ~110 px under every assumption I tried) — **holds**.

## 8. COLOURS — CONFIRMED

Method: WCAG relative-luminance ratios computed from scratch (my own code) on the values shipped in the CSS.

- **Webapp certbar current link — claim 5.91:1 → computed 5.91:1 exactly.** `.certbar a[aria-current="page"] { color: var(--ember) /* #B3271E */; background: #FDF3E0 }` in `webapp/app/globals.css`. (The same pair ships in static `styles.css`.)
- **App `.tutor-tag` — claim 5.48:1 → computed 5.48:1 exactly.** `files/app/styles.css`: `.tutor-tag{color:var(--ember) /* #B3271E */}`; the tag sits on the screen body ground `--paper #E8ECF0` (the later `body{background:#fff}` rules are inside `@media print` only; `.tutor-demo` sets no background). #B3271E on #E8ECF0 = 5.48.
- **Focus rings on dark chrome — claim ≥4.83:1 → CONFIRMED.** `--focus-ondark:#FFFFFF` is defined in all three surfaces (webapp `globals.css`, static `styles.css`, app `styles.css`) and applied via dark-container-scoped `:focus-visible { outline-color: var(--focus-ondark) }` rules. White ratios: on ink #20262D **15.26**, on ember-d #8C1D15 **9.12**, on ember #B3271E **6.51**, on heat stop #9C6206 **5.04**, on the lightest heat stop #C7471F **4.83** — the minimum is exactly the claimed floor, 4.83:1.
- **Locked teaser — claim 4.70 / 5.25:1 → CONFIRMED (within 0.02).** Shipped rule on site + app: `[data-lock] .live { opacity:.8; filter:grayscale(.35) }`. Alpha-blending the body text colour #3E4854 at 0.8 over the ground gives **4.71** on paper #E8ECF0 and **5.27** on white #FFFFFF by plain blend; the additional `grayscale(.35)` filter in the shipped rule accounts for the remaining ~0.01–0.02 to the claimed 4.70 / 5.25.

## 9. RADIO EXPLOIT RE-DRIVE — CONFIRMED

Method: no named radio harness exists in `webapp/scripts/` or `hidden_files/build-tooling` (searched — none found), so I drove all three engines directly in Node: site/app/baked-app `lab.js` via their exported pure core (`PDLabCore.scoreRadio`), and `webapp/lib/lab-core.ts` transpiled with the repo's own TypeScript and executed. Test scenario mirrors the shipped rubric data (two multi fields with truths [0,1,3] and [0,1,2] of 4 options, one single field, unit+address supplied).

- Truthful picks: **4/4, "Covers the ground."** — on all three engines.
- **Select-all picks: 2/4** — both multi fields score state **`wrong`**, never `hit`; verdict "Early days — the model shows the shape." — on all three engines.
- Code agreement: all three implement the identical exact-set rule (`truth.length === picked.length && truth.every(t => picked.includes(t))`, with the "Exact set only (Lane 5 S2-1)" comment in each). The select-all exploit is closed in all three.

## 10. CADET HUB — WITH-NOTES

Method: census + verbatim checks over `webapp/app/cadet/page.tsx` and `files/site/cadet.html` (bake member `cadet.html` agrees).

- **Buy-door census in the hub body = 0 on both surfaces:** webapp page file — `/products` hrefs 0, `/buy` 0, `checkout` 0, `$<digit>` 0, `BuyButton` 0 (its doors: `/#tracks`, `/cadet/academy`, `/cadet/emt-class`, `/profession/success`, `/profession/success/hiring-road`, `/qotd`, `/signup`, `/start-here`). Static — inside `<main>`: products hrefs 0, price tokens 0, checkout 0, buy 0.
  - **Note:** a whole-file census of the static page finds exactly **2** `products.html` links — both in the standard site chrome (primary nav and the quick-links tab bar) that every static page carries. They are not Cadet buy doors; the webapp equivalent chrome lives in the layout, not the page file. The claim holds for doors; it does not hold as a naive whole-file grep on the static surface.
  - The static page also carries an explicit in-body card: "Nothing is sold on this page."
- **Safeguarding line present verbatim on both:** "Accounts are for adults (18+). Kids Corner is free, needs no account, and collects no information from children." ✔ (whitespace-normalized comparison; also present in the bake.)
- **Teen bridge = prose pointer to the Division Start Here page, present on both:** "Exploring early — under 18, or looking for a young person in your life? The Division's Start Here page carries the family shelf and the honest pointers, free and public, including Kids Corner, in preparation." followed immediately by the safeguarding line (webapp `page.tsx` lines 118–119 + following; static in the same section). ✔
- **Probie teaching line present on both:** "One word, honestly used: a cadet is pre-hire — in the academy or headed there. Once you're hired, you're the probie, serving your probationary year. This page is for the road to that day." ✔
- **Cadet tab FIRST in nav on both:** webapp `ChromeNav.tsx` `TABS[0] = { href: "/cadet", label: "🎓 Cadet" }`; static quick-links tab bar opens with `<a href="cadet.html" class="tab">🎓 Cadet</a>`. ✔

## 11. HEADER STATE-AWARE CONTROL — WITH-NOTES (signed-in state NOT-RUN)

Method: full read of `webapp/components/AuthNav.tsx` + `ChromeNav.tsx` + layout; local `next start` (GATE_ENABLED=0, pre-existing build output) served-markup inspection.

- **Source: CONFIRMED exactly as claimed.** `AuthNav` is one control in the header's right zone: `!user` → a single `<Link href="/login" className="career-door">` reading **"Log in"**; `user` → a single `<Link href="/profile" className="career-door">` reading **"My Career"**; while auth is unresolved it renders an empty `<nav className="mainnav authnav">`. The component header comment documents the E3 amendment in the same terms as the Cadet build record §E3 (whose text I also read: "the top-right header control is state-aware — signed OUT it reads…").
- **Served markup (signed-out): NOT as the claim's optional check hoped.** In the locally served home page, the authnav nav renders **empty** (`<nav class="mainnav authnav" aria-label="Account"></nav>`) and the string "Log in" occurs **0 times** in the served HTML — AuthNav is a client component whose `ready` flag is false during SSR/prerender, so the "Log in" label appears only after client hydration resolves auth state. It is therefore **not producible in local-build served markup**; only the source branch proves it. (The two "My Career" strings in served HTML are the ChromeNav tab and a footer link — a different control, the tab bar's `/profile` tab, which is always rendered.)
- **Signed-in state: NOT-RUN.** Verifying the rendered "My Career" branch requires a live authenticated session (an account + sign-in), which the hard rules exclude. The branch is proven in source only; I do not infer the rendered state from it.

## 12. CHECKOUT SPOT CHECKS — CONFIRMED

Method: read of `webapp/lib/checkout.ts` + consumer grep; plain `curl` fetches of three test-mode checkout URLs (no purchase, no account action).

- **Single construction point:** `checkoutUrl()` in `webapp/lib/checkout.ts` builds `https://{NEXT_PUBLIC_LS_STORE_SLUG}.lemonsqueezy.com/checkout/buy/{variantUUID}` from the `NEXT_PUBLIC_LS_VARIANT_UUIDS` map, appending `checkout[email]`, `checkout[custom][product_slug]`, `checkout[custom][user_id]` (and the PLUS discount code when applicable). It returns **null** when the store id / variant map / slug / UUID is missing, and `buyAction()` then yields the honest "note" state — never a dead URL (the file documents that the old numeric-id form 404'd and was replaced). Grep across `webapp/app`, `webapp/components`, `webapp/lib`: the **only** consumer is `components/BuyButton.tsx` via `buyAction`; no hardcoded checkout forms or buy URLs exist anywhere else. Signed-out buyers get kind `"account"` — no checkout URL is exposed to guests.
- **Three destinations fetched** (UUIDs from the workspace's own preview-deploy map `~/workspace/tmp-build/preview-deploy/ls-variant-uuids.json`, store slug `thepreventiondesk`): `ff1-guide`, `fi2-system`, `plus-3mo` — **all three return 302 → `https://thepreventiondesk.lemonsqueezy.com/checkout/cart/<cart-uuid>`** (a live cart, not a 404).
- Follow-through on one (ff1-guide): final **200**, cart payload confirms **`test_mode: true`**, product "Firefighter I — Study Guide + Flashcards", variant id 2261747 (matching the workspace slug→numeric map), total **5900 = $59.00**, matching the catalog price. No purchase or account action was attempted; the GETs necessarily created abandoned test-mode carts at LS, nothing more.

---

## NOT-RUN

- **Anything requiring an authenticated session on the live gated alias** — per the hard rules (gate password unavailable and not sought). All behind-gate items were verified against the local source, the bake, local build output, and harnesses, as instructed.
- **Item 11, signed-in header state (rendered)** — requires a live account session; verified in source only (see §11).
- **Rendered-browser measurements** (e.g., a true rendered CTA fold) — no browser is available to this agent; §7 is CSS arithmetic, as the task specified.

## Disagreements with the claims, collected

1. `/app/` answers 308→/app before the 401 holding page (§1).
2. Four of the seven claimed crisis numbers are not in `wellbeing.html`; they are exact in the linked `help-now.html` (§3).
3. The app DN-2 comment does not map the missing Two-front-doors section (§6).
4. My CTA-fold arithmetic lands at ≈695–721 px, not ≈734 px — the above-fold conclusion is unchanged (§7).
5. The static Cadet page's whole file contains 2 chrome `products.html` links; the zero holds for hub doors/body only (§10).
6. The signed-out "Log in" label is absent from server-rendered markup (empty authnav until hydration) (§11).
