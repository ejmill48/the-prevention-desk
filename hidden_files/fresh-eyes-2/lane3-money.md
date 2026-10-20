# Lane 3 — Money Path Double-Check (Fresh-Eyes Audit #2) — 2026-10-19

**Lane:** LANE 3, money path only. **Mode:** AUDIT ONLY — nothing was fixed, edited, or re-deployed.
**Tree:** webapp HEAD `e05935406f95b1c1f198b15a70224085e79d6629` (verified via `git rev-parse HEAD`; matches the brief's `e059354`).
**Live surface:** https://the-prevention-desk.vercel.app (text fetch, Mon 2026-10-19 ~12:25 PDT onward).
**LS reads:** connector helper `custom.lemonsqueezy`, GET only. Proof: `me` → user "The Prevention Desk", `meta.test_mode: true`. Store 500541, slug `thepreventiondesk` — TEST mode only, as briefed.
**Standard applied:** the ruled prices in the lane brief (Guide $59 / System $99; Guides Bundle $82; Systems Bundle $119, list $198; Career Track $187, list $316; All-Access $499, all 12 packets, list $948, save $449 = 47.4%; Exam Room Kit $169; EMT Voucher Bundle $229, list $262; PLUS term 3mo $39 / 6mo $65 / 1yr $89; PLUS10 = 10% off Guides, Systems, Career Track ONLY, exactly 13 products, PLUS-view $53.10 / $89.10 / $168.30; crew $345/5 ($69.00/seat), $589/10 ($58.90/seat); savings decimal-exact 30.5 / 39.9 / 40.8 / 47.4%).

---

## Verdict

**NEW findings: S1 ×0 · S2 ×0 · S3 ×0 · S4 ×0 — clean-zero on every new-money-path check.**

Every printed price, list price, savings dollar, savings percent, per-seat figure, and PLUS-view price on the live preview and in source matched the ruled standard. The only wrong prices anywhere in the money path are the **two already-known LS test-variant stragglers** (flagged separately below, not counted as new), and they exist **only** in Lemon Squeezy test mode — a full-text scan for `$135` / `13500` / `$259` / `25900` / `Save 47%` across webapp source, static site, and app returned **zero hits**.

Two items remain **UNVERIFIED** (not findings): 3 of 29 checkout text-fetches timed out at the fetch service (no HTTP status returned; not 404s), and the PLUS10 scoped-variant enumeration is API-forbidden (403), exactly as in Hunt 4 (H4-U1).

---

## Carried-known sitting items — current state CONFIRMED (not counted as new findings)

| # | Item | Evidence (fresh, this lane) | State change since last record |
|---|------|------------------------------|----------------------------------|
| K-1 | Systems Bundle LS test variant **2261781** priced **13500 ($135)** vs ruled **11900 ($119)** | LS variants pull, 2026-10-19: product 1448965 "Systems Bundle — Inspector I + II Exam Systems", variant 2261781, price 13500, `is_subscription: false`. Every printed surface says $119 (live /products: "$198 $119 Save $79"; products.ts `price: 119`; static buy.html ITEMS `systems-bundle: 119, list 198`). A test checkout today would charge $16 over the printed price. | Unchanged. Still the sitting LS-pass correction. |
| K-2 | EMT Voucher Bundle LS test variant **2261791** priced **25900 ($259)** vs ruled **22900 ($229)** | LS variants pull: product 1448975, variant 2261791, price 25900. Every printed surface says $229 (live /products and /cert/emt: "$262 $229 Save $33"; products.ts `price: 229, list: 262`; buy.html ITEMS `emt-voucher-bundle: 229, list 262`). A test checkout today would charge $30 over the printed price. | **Product 1448975 is now `published` in test mode** (was `draft` in Hunt 4). Its checkout URL resolves to a named checkout page (see link table row 25). The price mismatch is unchanged; the product's reachability is new and matches the brief's expectation. |

No other LS variant mismatches exist: the other **27 of 29 variants are price-exact** against the ruled catalog (full table below).

---

## (a) Price census — live preview + source vs ruled prices

### Live preview (fetched this lane)

| Surface | Figures checked | Result |
|---|---|---|
| Home `/` | Guide $59, System $99 (FF-I, EMT cards); PLUS $39/3mo, 6mo $65, 1yr $89; Career Track $316 → $187, Save $129; BYOB $119–$319, "Save up to $275"; All-Access $948 → $499, Save $449; crew "from $69.00 a seat"; staged-vs-Track "$187 vs $236" | All exact |
| `/products` (full 997-line fetch) | All 6 certs × Guide $59 / PLUS $53.10, System $99 / PLUS $89.10, owner upgrade $69; FI-II guide upgrade $59 → $39, Save $20; Kits $169 ×2; Voucher Bundle $262 → $229, Save $33, voucher split $104 / $125; BYOB 119/169/219/269/319; Guides Bundle $118 → $82, Save $36; Systems Bundle $198 → $119, Save $79; Career Track $316 → $187, Save $129, PLUS $168.30; All-Access $948 → $499, Save $449; PLUS terms $39/$65/$89; crew $495 → $345, Save $150; $990 → $589, Save $401; crew worked example ($589 beats $642 = 5-pack + 3 singles; 8-seat cover saves $203 vs $792 solo — arithmetic foots); Sprint $149, waitlist-only, "not on sale yet, nobody is charged today"; staged ladder $236, saves $49 (59+69+39+69 = 236 ✓) | All exact |
| `/cert/fi2` | Guide $59/$53.10, System $99/$89.10, upgrade $69, FI-II guide $59 → $39, Kit $169, Track cross-sell $187 / PLUS $168.30, PLUS terms $39/$65/$89, "Bundles save up to 47.4%", Exam 67 fee $320 (ICC fee, labeled) | All exact |
| `/cert/emt` | Guide $59/$53.10, System $99/$89.10, upgrade $69, Voucher Bundle $262 → $229, $104 voucher / $125 remainder split, PLUS terms, 47.4% bundle line, NREMT fee $104 (labeled), Pocket Prep $15.99/mo competitor contrast (labeled) | All exact |
| `/cert/cfi` | Guide $59/$53.10, System $99/$89.10, upgrade $69, PLUS terms, 47.4% bundle line; NFPA fees $499 exam / $249 retest — factual NFPA fees, labeled as NFPA's, not Desk prices | All exact |
| `/officers` | Crew packs "5 seats $345 ($69.00 a seat), 10 seats $589 ($58.90 a seat)" | Exact |
| `/departments` | 5 seats $345 vs $495, **30.3%** saving; 10 seats $589 vs $990, **40.5%** saving; per-seat $69.00 / $58.90 | Exact — crew percents are decimal-exact for crew math (150/495 = 30.30…%; 401/990 = 40.50…%) |
| `/kit/fi2` | Kit $169, Track $187 / PLUS $168.30; third-party book prices $203 ICC list / $80 IFSTA, dated "checked Oct 17, 2026", labeled publisher prices | Exact |
| `/one-pager` | Packets $59/$99; bundles $82/$119/$187/$499; BYOB 119/169/219/269/319; PLUS $39/$65/$89 + 10% scope; crew $345 ($69.00/seat) / $589 ($58.90/seat) | All exact |

The remaining cert pages (ff1, ff2, fi1) render from the same cert template + the same `products.ts` catalog censused below, and every one of their products also appears with exact prices on the fully-fetched live `/products` page.

### Source

- **`webapp/lib/products.ts` (HEAD e059354): full read, every entry.** Guides 59 / plusPrice 53.1; Systems 99 / plusPrice 89.1; system-upgrades 69 (no plusPrice); fi2-guide-upgrade 39, list 59; guides-bundle 82, list 118; systems-bundle 119, list 198; career-track 187, list 316, plusPrice 168.3; all-access 499, list 948; fi2/ff1 Exam Room Kits 169 (no plusPrice); emt-voucher-bundle 229, list 262 (no plusPrice); BYOB 119/169/219/269/319 (no plusPrice); PLUS terms 39 (90d) / 65 (180d) / 89 (365d); crew-5 345, list 495; crew-10 589, list 990; sprint 149 (waitlist). **Zero deviations from the ruled standard.**
- **Static `files/site/buy.html`:** embedded ITEMS parsed programmatically — **34 items, every price / list / plus figure exact** (same values as products.ts, plus the "plus" item carrying the three PLUS terms $39/$65/$89). Header copy: "Guides $59 · Exam Systems $99 … Systems Bundle $119 … All-Access $499 (all 12 packets, list $948)". Note: `fi2-guide-upgrade` now **does** carry `list: 59` in the static embed — Hunt 4's H4-09 asymmetry is cured at this HEAD.
- **Static site + app dollar/percent census:** every `$` figure across `files/site/*.html`, `files/app/*.html|*.js`, and webapp `app/lib/components` was enumerated and traced. All Desk figures are ruled values or dated-factual third-party figures ($320 Exam 67 fee, $104 NREMT fee, $15.99 Pocket Prep, $203 IBC list, $80 IFSTA, $249 CFI-I retest, $499 CFI exam fee). Worked-example figures in the BYOB/crew pickers ($375/$474/$97/$106/$155/$226/$177/$158/$217/$128/$48, $642, $792/$203) foot arithmetically. Odd webapp hits resolved as non-prices: 29.5% (internal tutor-store code comment), $73.63 (code comment in CrewCalculator), $180 in app files (SVG path data).
- **Savings arithmetic, recomputed:** Guides Bundle 36/118 = 30.508% → prints **30.5%** ✓ · Systems Bundle 79/198 = 39.899% → **39.9%** ✓ · Career Track 129/316 = 40.823% → **40.8%** ✓ · All-Access 449/948 = 47.363% → **47.4%** ✓. These four decimal-exact percents print identically on static cert pages, static products, and app pricing. The webapp cert-page bundle line now reads **"Bundles save up to 47.4%"** (`app/cert/[slug]/page.tsx:370`) — Hunt 4's H4-07 whole-percent instance ("up to 47%") is cured at this HEAD. No rounded or contradictory percent was found anywhere.

### Account-before-buy + BYOB-out-of-LS (structural checks)

- `webapp/lib/checkout.ts`: `buyAction()` returns a live LS checkout URL **only** when checkout is configured **and** a user is signed in; signed-out → account CTAs only; unconfigured/unmapped → honest "note" state, never a dead URL. Hosted URLs are built from variant **UUIDs** (the numeric-id form that 404'd is gone). Account-before-buy is enforced at this single construction point — consistent with the rule.
- **BYOB slugs stay out of LS: confirmed.** The LS store holds exactly 29 products; the absences are exactly the 8 ruled deferrals — byob-2…byob-6, crew-5, crew-10, sprint. No unexpected products, no unexpected absences. Crew is sold by quote/roster on /departments ("not a checkout button"), Sprint is waitlist-only — both consistent with their absence from LS.

---

## (b) 29 checkout destinations — full verification table

Source of destinations: LS API `buy_now_url` for each of the 29 test-mode products (identical to the variant UUID in the variant map; hosted form `https://thepreventiondesk.lemonsqueezy.com/checkout/buy/<uuid>`). Each URL was fetched this lane. "RESOLVED" = fetch returned a checkout page titled "<Product> - Checkout". "FETCH-TIMEOUT" = the text-fetch service timed out with **no HTTP status returned** — that is a fetch-service failure, **not** a 404 and **not** evidence the checkout is dead; those 3 were not retried per audit protocol and are reported as unverified-by-fetch (all 3 products are `published` in the API with the same URL pattern as the 26 that resolved).

| # | Product (LS name) | Product ID | Variant ID | LS price | Ruled price | Price match | Checkout URL (UUID) | Fetch result |
|---|---|---|---|---|---|---|---|---|
| 1 | All-Access Pass — all 12 packets | 1448968 | 2261784 | $499.00 | $499 | ✓ | 902db140-e6a0-4477-984e-930356642806 | RESOLVED |
| 2 | Firefighter I — Exam Room Kit | 1448977 | 2261794 | $169.00 | $169 | ✓ | 673f3819-b9a8-4d94-884a-1c3f2760e1f6 | RESOLVED |
| 3 | Firefighter I — Exam System | 1448936 | 2261749 | $99.00 | $99 | ✓ | 5627129d-2014-47f1-8c26-45d430727305 | RESOLVED |
| 4 | Firefighter I — Exam System (Guide Owner Upgrade) | 1448938 | 2261751 | $69.00 | $69 | ✓ | d255384e-8204-4209-8cd1-f8f0987216d7 | RESOLVED |
| 5 | Firefighter I — Study Guide + Flashcards | 1448934 | 2261747 | $59.00 | $59 | ✓ | 9c19f2b2-0aed-44bf-8895-1f4d44844e93 | FETCH-TIMEOUT (unverified) |
| 6 | Firefighter II — Exam System | 1448947 | 2261760 | $99.00 | $99 | ✓ | 7dd125f3-fe9f-4989-b863-ae2d959f14e3 | RESOLVED |
| 7 | Firefighter II — Exam System (Guide Owner Upgrade) | 1448949 | 2261762 | $69.00 | $69 | ✓ | 3c359340-d3e7-4e89-96ae-fa4dabb84e2a | RESOLVED |
| 8 | Firefighter II — Study Guide + Flashcards | 1448945 | 2261758 | $59.00 | $59 | ✓ | c8a199e3-aed9-4def-a63e-118fe59555d6 | RESOLVED |
| 9 | Full Career Track — Inspector I + II, Guides + Systems | 1448966 | 2261782 | $187.00 | $187 | ✓ | 2ebf1eb5-50a1-45d6-a16b-48c3e63c540f | RESOLVED |
| 10 | Guides Bundle — Inspector I + II Study Guides | 1448963 | 2261777 | $82.00 | $82 | ✓ | f9dab36a-cdc4-4faa-b45d-135fef09d12c | RESOLVED |
| 11 | ICC Fire Inspector I — Exam System | 1448952 | 2261765 | $99.00 | $99 | ✓ | 5727951e-624e-4792-993e-c24ae9141f38 | FETCH-TIMEOUT (unverified) |
| 12 | ICC Fire Inspector I — Exam System (Guide Owner Upgrade) | 1448953 | 2261766 | $69.00 | $69 | ✓ | c20342fe-1051-46fa-a8ec-f13e1ac2b6ec | RESOLVED |
| 13 | ICC Fire Inspector I — Study Guide + Flashcards | 1448951 | 2261764 | $59.00 | $59 | ✓ | 3c0c3e3e-2f1c-4104-bf6c-36e43646ef18 | RESOLVED |
| 14 | ICC Fire Inspector II — Exam Room Kit | 1448974 | 2261790 | $169.00 | $169 | ✓ | a3baa44c-09cf-4d2d-b5e6-c6f2dda0bd2d | RESOLVED |
| 15 | ICC Fire Inspector II — Exam System | 1448956 | 2261770 | $99.00 | $99 | ✓ | 9461b8e1-3355-40d2-ad71-b2f86f0d1d91 | RESOLVED |
| 16 | ICC Fire Inspector II — Exam System (Guide Owner Upgrade) | 1448957 | 2261771 | $69.00 | $69 | ✓ | 61c4ec8e-6e30-44f6-a626-15d58b953ec3 | RESOLVED |
| 17 | ICC Fire Inspector II — Study Guide (Inspector I Owner Price) | 1448962 | 2261776 | $39.00 | $39 | ✓ | 5f3bbeaf-4198-4add-9db6-f99f54d716e9 | RESOLVED |
| 18 | ICC Fire Inspector II — Study Guide + Flashcards | 1448955 | 2261769 | $59.00 | $59 | ✓ | a61e88b4-ea82-4c9f-8bef-19b765f6380b | RESOLVED |
| 19 | NFPA CFI-I — Exam System | 1448959 | 2261773 | $99.00 | $99 | ✓ | d70ecf0d-e4f9-4546-bd8c-451d328edca4 | RESOLVED |
| 20 | NFPA CFI-I — Exam System (Guide Owner Upgrade) | 1448961 | 2261775 | $69.00 | $69 | ✓ | 70c2adfb-78db-4d48-bc15-2b0cd5d2e9cd | RESOLVED |
| 21 | NFPA CFI-I — Study Guide + Flashcards | 1448958 | 2261772 | $59.00 | $59 | ✓ | b0a755c7-9dbd-4991-9449-b7632c1b383f | RESOLVED |
| 22 | NREMT EMT — Exam System | 1448941 | 2261754 | $99.00 | $99 | ✓ | 6b65f290-db3c-488e-9da5-e6a3c2ebe6d2 | RESOLVED |
| 23 | NREMT EMT — Exam System (Guide Owner Upgrade) | 1448943 | 2261756 | $69.00 | $69 | ✓ | 32712ea7-ba74-45a1-b5da-0a5a43e6c7e5 | RESOLVED |
| 24 | NREMT EMT — Study Guide + Flashcards | 1448940 | 2261753 | $59.00 | $59 | ✓ | 83c02664-0df1-4a8c-a419-a609c250edc1 | RESOLVED |
| 25 | NREMT EMT — Voucher Bundle | 1448975 | 2261791 | **$259.00** | **$229** | **✗ KNOWN K-2** | 9bffae41-8388-4fcd-92a4-cbde335321db | RESOLVED (product now published) |
| 26 | Prevention Desk PLUS — 1 year | 1448973 | 2261789 | $89.00 | $89 | ✓ | 11ee8fcf-f0e5-421c-ba27-f08b1f4cde81 | RESOLVED |
| 27 | Prevention Desk PLUS — 3 months | 1448970 | 2261786 | $39.00 | $39 | ✓ | 9b0ccc94-6bdb-45f7-8f92-e32319b85ba6 | RESOLVED |
| 28 | Prevention Desk PLUS — 6 months | 1448971 | 2261787 | $65.00 | $65 | ✓ | dbf3daa3-2e35-4fa9-bfb6-2b8fdb778bf0 | FETCH-TIMEOUT (unverified) |
| 29 | Systems Bundle — Inspector I + II Exam Systems | 1448965 | 2261781 | **$135.00** | **$119** | **✗ KNOWN K-1** | d4aea3a5-663b-4b82-86e6-caafa05d564c | RESOLVED |

**Summary:** 29 products, 29 variants (exactly 1 per product), all 29 products `published` in test mode, all 29 variants `is_subscription: false`. **26/29 checkout URLs directly verified** resolving to their named checkout page; **0 returned a 404 or dead page**; 3 unverified due to fetch-service timeouts (rows 5, 11, 28). Full URLs are `https://thepreventiondesk.lemonsqueezy.com/checkout/buy/` + the UUID in the table.

---

## (c) PLUS never worded as a subscription — CLEAN-ZERO

Full-context grep for "subscription" across webapp app/lib/components, static site, and app:

- Every customer-facing instance is a **negation** ("Packets are one-time purchases from $59 — no subscription", "One payment per term — never a subscription, never auto-renews", "PLUS itself is $39 / $65 / $89 by term, one payment, never a subscription", "no subscription required") or a **competitor contrast** ("The subscription math: Pocket Prep premium runs $15.99 a month…", "The big subscription apps run $15.99 a month"). Zero instances call PLUS a subscription, a membership plan with renewal, or month-to-month billing. PLUS is worded only as a locked **term** ("Terms only: pick a length, your rate is locked for the whole term. No monthly plan, no auto-renew surprises.").
- LS corroboration: all three PLUS variants (and all 29 variants) carry `is_subscription: false`.
- Non-customer note: the internal webhook handler (`app/api/webhooks/lemonsqueezy/route.ts`, `lib/store.server.ts`) names LS's `subscription_created` event in code/comments. That is LS event vocabulary in server code, never printed to a customer, and no LS subscription product exists for it to fire on. Not a wording finding.

## (d) PLUS10 scope — language matches the 13-product rule; LS variant list UNVERIFIED

- **Printed language, everywhere checked:** "10% off Guides, Exam Systems, and the Career Track (while you're a member)" — live home, /products, every cert page, /one-pager, static buy.html header, static cert pages, app pricing. Non-stacking is printed with it ("it never stacks on bundles, Kits, or All-Access"; Kits and All-Access carry explicit "PLUS 10% packet pricing does not stack" lines). No surface extends the 10% to bundles, kits, BYOB, crew, upgrades, or the Voucher Bundle. ✓
- **Source scope is exactly 13:** `products.ts` carries `plusPrice` on the 12 cert packets (6 Guides @ 53.1, 6 Systems @ 89.1, via the cert template) + career-track @ 168.3 — and on **nothing else** (bundles, kits, voucher bundle, BYOB, crew, upgrades, PLUS itself carry none). Static buy.html ITEMS: the `plus` field appears on exactly the same 13 slugs (verified programmatically). App `data.js` price fields match. PLUS-view prices print exact wherever shown: Guide $53.10, System $89.10, Track $168.30. ✓
- **LS discount 1187261 (PLUS10), fresh pull:** amount 10, `amount_type: percent`, `is_limited_to_products: true`, status published, no start/expiry, unlimited redemptions, test_mode true. ✓ attributes
- **UNVERIFIED (carried from Hunt 4 H4-U1):** the scoped-variant enumeration still cannot be pulled — `GET /v1/discounts/1187261/variants` returned **403 "This action is unauthorized"** again this lane. The "exactly 13 variants in LS" claim therefore rests on the Oct 19 Full-Team Sweep's last structural verification plus this lane's source/print verification. The sitting's PLUS-10%-actually-charged test order remains the functional proof, and live-mode re-verification is still owed at the sitting.

## (e) Hunt for OTHER stale/contradictory prices — CLEAN-ZERO

- Full `$` and `%` census of webapp source, static site, and app (method in §a): every figure traced to a ruled price, a footing worked example, or a dated/labeled third-party fee. **No third stale price exists.**
- Text scan for the known-stale values (`$135`, `$259`, `13500`, `25900`) and rounded savings (`Save 47%`) across all customer source: **zero hits** — the two stale prices live only as LS test variants K-1/K-2.
- Cross-surface contradictions: none. The same product prints the same price on home, /products, its cert page, its kit page, the one-pager, static buy.html/products.html, and app pricing/data.js in every case checked.
- Prior-lane money items re-checked at this HEAD and found **cured, not re-filed**: H4-07 (webapp cert page now 47.4%), H4-09 (static embed now carries fi2-guide-upgrade list $59), H4-06's catalog instance (PLUS 1-year blurb now reads "the lowest monthly cost of the three terms" — no "best-value term" superlative in products.ts).

---

## Findings register

| Severity | New findings |
|---|---|
| S1 | **0 — clean-zero** |
| S2 | **0 — clean-zero** |
| S3 | **0 — clean-zero** |
| S4 | **0 — clean-zero** |
| Carried-known (not counted) | K-1 Systems Bundle variant 2261781 at $135 (ruled $119) · K-2 EMT Voucher Bundle variant 2261791 at $259 (ruled $229), product 1448975 now published in test mode |
| Unverified (not findings) | U-1: 3/29 checkout fetches timed out at the fetch service (rows 5, 11, 28) — no HTTP status, not 404s · U-2: PLUS10 LS scoped-variant list returns 403 (same as Hunt 4 H4-U1) |

## Method note

Audit only: no files in the goal tree were edited (this report is the sole write), no LS writes were attempted, no bakes were re-run. Live-preview checks were text fetches of the deployed preview, not a browser visit; checkout destinations were verified by fetching each LS hosted checkout URL returned by the API. Signed-in buy-button rendering on the preview follows the `buyAction()` gate in source (§a) and was not exercised with an account in this lane.
