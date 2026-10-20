# Proactive Hunt 4 — The Money Path — 2026-10-19

**Hunter:** Proactive Hunt #4 (read-only). **Tree:** isolated mirror, `git archive` of HEAD `2bca61e`; the main tree was never written (Sweep Fix Pass running there). No bakes re-run. **Connector reads:** Lemon Squeezy API, GET only, test mode, store 500541 — pulled twice during this hunt with identical results. **Sources of truth:** `webapp/lib/products.ts` (37-slug catalog) · `webapp/supabase/migrations/0002_seed_products.sql` · `hidden_files/Pricing Consolidation - New Items - 2026-10-17.md` · `files/Pricing Review - Team Consensus - 2026-10-17.md` · `files/Refund Ops Runbook.md` · production DB prices verified Oct 17 (systems-bundle 11900 · emt-voucher-bundle 22900 · guides-bundle 8200) · DA-10 decimal-exact savings (30.5 / 39.9 / 40.8 / 47.4).

**Nothing was fixed. Findings only.**

## Verdict

The price PRINTS are in excellent shape — the census below matched the ruled catalog on essentially every figure on every surface. The defects this hunt found live one layer deeper, in the **grant → access chain**: one sold SKU whose entitlement the access seam refuses (S1), the owner ladder's unenforced precondition (S2), buy buttons that offer owners a second full-price purchase of what they already own (S2), and the Exam Room Kit's library display denying the Kit's own guide (S2). All four are pre-launch code states — checkout is unconfigured in production until the sitting and the LS store is still in review, so **no customer has been charged wrongly**. All four would go live exactly as written if the sitting proceeded on the current code.

**Tally:** S1 ×1 · S2 ×4 · S3 ×1 · S4 ×3 · UNVERIFIED ×1 · carried-known pair re-confirmed (no others).

---

## Findings

### H4-01 — S1 — The $69 Guide-Owner System Upgrade grants an entitlement the access seam refuses

The six `{cert}-system-upgrade` SKUs (ff1/emt/ff2/fi1/fi2/cfi, $69) are sold on every surface and in the LS test store (variants at 6900, published). Their catalog copy promises "Everything in the [cert] Exam System" (`webapp/lib/products.ts`, upgrade entries). The delivery chain breaks at the access seam:

- The webhook grants the purchased slug verbatim — `grantForOrder` → `grantEntitlement` in `webapp/lib/store.server.ts` inserts the entitlement with the exact slug; there is **no expansion or normalization anywhere** in the grant path (`grep "upgrade"` across `lib/store.server.ts`, `lib/supabase.server.ts`, `app/api/**` = 0 hits).
- `canAccessSystem` (`webapp/lib/entitlements.ts:46–59`) honors `${cert}-system`, `${cert}-exam-room-kit`, `emt-voucher-bundle`, `systems-bundle`, `all-access`, `career-track`, and PLUS. It does **not** honor `${cert}-system-upgrade`.
- Every consumer of that predicate therefore refuses the upgrade buyer: the system page gate (`webapp/app/practice/[cert]/system/page.tsx:41`), run creation (`webapp/app/api/runs/route.ts:46,80`), and grading (`webapp/app/api/grade/route.ts:80`).
- Production RLS mirrors the omission: the "questions by access" policy (`0002_seed_products.sql:99–109`) lists kit and voucher-bundle — **not** `-system-upgrade`. The migration's own comment states its purpose: so a "buyer can actually read the paid bank rows their purchase unlocks."
- The library contradicts the seam: `isBankBacked` (`webapp/lib/library.ts:141`) treats the upgrade AS the system and `studyLinksFor` (`library.ts:74`) links the buyer to the Exam System — the buyer is walked to a door that refuses them. The BuyButton shows "✓ In your library."
- No battery guards this path: `grep "upgrade"` across `webapp/scripts/*.mjs` = 0 hits.

**Precedent inside the code:** the predicate's comment at `entitlements.ts:50–53` records the Oct 17 "Packet Integration catch," which fixed this exact bug shape for the Exam Room Kits and the EMT Voucher Bundle. The system-upgrade slug is the third instance of the same shape, never carried into the fix.

**Fix-pass note (not a fix):** the cure must land in the predicate AND the mirrored RLS policy together, and H4-02 must be cured in the same pass (below). The sitting's test-order sweep should add an explicit line: buy each upgrade SKU as a guide owner and open that cert's Exam System.

### H4-02 — S2 — The owner ladder's prices are copy-gated, not ownership-gated

The seven ladder SKUs (6 × system-upgrade $69 + `fi2-guide-upgrade` $39) are *named* for their precondition — "Guide Owner Upgrade," "Inspector I Owner Price" — and their copy asks "Already own the … Guide?" Nothing enforces the precondition:

- Cert pages label them "Owner price" and render a live `BuyButton` to every signed-in account (`webapp/app/cert/[slug]/page.tsx:288–307`; products page `labelFor`, `webapp/app/products/page.tsx:87`).
- `BuyButton` checks only whether the viewer owns *that SKU itself* (`webapp/components/BuyButton.tsx:34`). Neither checkout nor the webhook grant checks ownership of the prerequisite guide.
- Any account can therefore check out the FI-II Study Guide at the $39 owner price (shelf $59) and any Exam System at the $69 owner price (shelf $99) without owning any guide.

Today the system-upgrade arm of the leak is masked by H4-01 (the buyer is refused access anyway). **Curing H4-01 without H4-02 opens a standing $30-per-system / $20-per-guide discount leak.** The two findings are one fix.

### H4-03 — S2 — Buy buttons offer owners a full-price re-purchase of components they already own

`BuyButton`'s owned state is exact-slug only (`components/BuyButton.tsx:34`, `ownsProduct(entitlements, product.slug)`). No call site adds covering/bundle logic (products page, cert pages, homepage, profile shelf, kit pages — all render `BuyButton` bare). Consequences:

- A Guides Bundle, Systems Bundle, Career Track, All-Access, Kit, Voucher Bundle, or Crew owner is shown a live "Buy — $59 / $99" checkout for components their purchase already includes.
- A completed second purchase succeeds end-to-end: the grant path dedupes per *order* (replay protection), not per product ownership, so it inserts a fresh entitlement row for content the buyer already accesses. The buyer pays twice for the same content through the Desk's own UI.
- The library solves this correctly for bundles via `COVERS` (`library.ts:120–128`, "Yours — via …") — the buy surface never consults it.

The refund runbook's double-charge exception covers an accidentally duplicated *charge*; it does not contemplate the Desk's own buy surface inviting a second, distinct purchase of owned content.

### H4-04 — S2 — Exam Room Kit owners' library renders the Kit's promised guide as "Not yet yours"

Kit copy (catalog `includes`, static kit pages, app `data.js` kit notes) promises the Study Guide + Flashcards and the Exam System inside the $169 Kit. The system half delivers: `canAccessSystem` honors `${cert}-exam-room-kit` (the Oct 17 catch). The guide half does not:

- `COVERS` (`webapp/lib/library.ts:120–128`) has **no kit entries**. For a kit owner, `coveringSlug("fi2-guide", owned)` returns null (same for `fi2-system`, and both ff1 equivalents), so `itemAccess` (consumed at `webapp/components/LibraryClient.tsx:196`) renders the FI-II Study Guide item — and the `${cert}-guide` full-deck item — as "Not yet yours," with buy-side doors.
- Compounded by H4-03: the same buyer's cert page offers them the guide again at $59.
- No battery asserts kit library coverage (`profile-library-audit.mjs`: zero "kit" assertions).

The sitting hard gate already carries a kit-owner access proof; it should extend explicitly to the library display (guide + system items render owned for both kits).

### H4-05 — S3 (latent) — All-Access library coverage is a kind-filter, not the ruled 12

`webapp/lib/library.ts:125`: `COVERS["all-access"] = PRODUCTS.filter(p => p.kind === "packet")` = **19 slugs** today (18 cert packets + `fi2-guide-upgrade`), not the ruled 12. Effects:

- **Today:** harmless duplication — the 7 extra are ladder SKUs whose content duplicates the 12. Access predicates key on the `all-access` slug itself, so this is a display/promise defect, not an over-grant of access. Stated precisely.
- **Latent:** the filter auto-absorbs the *next* packet-kind product the day it enters the catalog. The decided CFPS Guide ($79, roadmap) is priced explicitly *outside* All-Access per the Pricing Review ("a professional tier outside All-Access"), and All-Access copy promises a snapshot ("All 12 packets on the shelf at purchase"; app note: "in the catalog today"). The day CFPS ships, every All-Access owner's library would label it "yours via All-Access" — contradicting the snapshot promise in the Desk's own display.
- Same mechanism at `library.ts:126–127` for crew-5/crew-10 (`endsWith("-system")` = the 6 systems today). Crew copy says "any titles," so this reads as by-design; noted, not counted.

Fix shape (for the fix pass): pin `COVERS["all-access"]` to the explicit 12 slugs.

### H4-06 — S2 (extends SW-8) — "Best value" superlative has a third instance, in the catalog source

The Full-Team Sweep's SW-8 caught the superlative on the two baked profile PLUS cards (`files/site/profile.html:22` · `files/app/profile.html:24` — both still present at HEAD; cure in the running Sweep Fix Pass). A third instance lives in the catalog source itself:

- `webapp/lib/products.ts:293` — plus-1yr blurb: "A full year of PLUS — **the best-value term**."

It renders wherever the catalog blurb prints (webapp products page). Fixing only the baked cards leaves the source instance alive. (The $89 year term *is* the cheapest per-month — the defect is the unruled superlative form per SW-8's disposition, not a false price.)

### H4-07 — S4 (extends the SW-27 / SW-9 rounded-% family) — Webapp cert page prints whole-percent bundle savings

`webapp/app/cert/[slug]/page.tsx:357`: "Bundles save **up to 47%**" — the DA-10 standard is decimal-exact (true max 47.4%, All-Access). SW-27 already owns the static buy.html instance ("Save 47% versus list," from `hidden_files/build-tooling/buy_gen.py:56`, still at HEAD). The running pass's decimal cure is scoped to the app data (SW-9) and buy.html (SW-27); this webapp line is a sibling instance at risk of escaping both. It *understates* by 0.4 pt — no overcharge; a standards deviation only.

### H4-08 — S4 (corroborates / extends SW-11) — Voucher delivery copy states a fulfillment mechanism that does not exist

`webapp/lib/products.ts:215` and `hidden_files/build-tooling/buy_gen.py:110` (→ baked `files/site/buy.html`): the EMT Voucher Bundle's delivery note says the code is "**drawn from our NREMT inventory**."

Under the Oct 18 just-in-time ruling there is **no inventory**: zero codes held; one $104 code is purchased per completed order; every buyer passes through the implemented "preparing" state. SW-11 (in the running Sweep Fix Pass) cures the non-disclosure of the preparing state. This hunt flags the mechanism sentence itself: a cure that only adds preparing-state disclosure leaves a false mechanism printed in both catalog sources. The refund split itself is clean (see census): $104 non-refundable once revealed / $125 remainder under the standard policy prints verbatim-consistent in `products.ts` (refundNote), the runbook carve-out, and `webapp/components/VoucherCard.tsx`.

### H4-09 — S4 — Static buy embed drops the FI-II Guide Upgrade's list price

Programmatic diff of `files/site/buy.html`'s embedded ITEMS (34 items) against the ruled catalog: **every price, PLUS figure, and list price exact**, with one asymmetry — `fi2-guide-upgrade` carries no struck list price in the static embed, while `products.ts` sets list 5900 and the webapp prints the $59 strikethrough. Presentation inconsistency only; no wrong charge anywhere.

### H4-U1 — UNVERIFIED — PLUS10's scoped variant list could not be re-verified through the connector

Discount **1187261** (PLUS10) attributes verified fresh this hunt: amount 10, percent, `is_limited_to_products = true`, status published, no start/expiry, unlimited redemptions, test mode. The scoped-variant enumeration could not be re-pulled:

- `GET /v1/discounts/1187261/variants` → **403 "This action is unauthorized"** (both the `related` link and the `relationships` path).
- The `?include=variants` payload exceeds the connector helper's 6,000-character print limit before reaching the included block.

Last structural verification of "exactly 13 variants" = the Oct 19 Full-Team Sweep (QA lane). PLUS scope in the catalog is exactly the 13 plusPrice carriers (census below). The sitting must re-verify the scope in live mode regardless; the hard gate's PLUS-10%-actually-charged test order is the functional proof.

### Carried-known — LS test-store stragglers, re-confirmed fresh, no others

Fresh connector census this hunt (29 products · 28 published + EMT Voucher Bundle **draft** · exactly 1 variant per product · all variants one-time, `is_subscription=false`):

- **Systems Bundle, variant 2261781 = 13500** — ruled **11900**.
- **EMT Voucher Bundle, variant 2261791 = 25900** — ruled **22900**.
- The other **27 variants are price-exact** against the ruled catalog (full table in the working record; every guide 5900, system 9900, upgrade 6900, owner guide 3900, guides-bundle 8200, career-track 18700, all-access 49900, kits 16900 ×2, PLUS 3900/6500/8900).
- Absences from the test store are **exactly** the 8 ruled deferrals: byob-2…6, crew-5, crew-10, sprint. No unexpected products; no unexpected absences.

Already carried as the sitting LS-pass correction (RR-L11-01 lineage). This hunt's contribution: the other 27 verified clean and no additional mismatches exist.

---

## Clean territory — what was checked and held

**Catalog three-way.** `products.ts` (37 slugs) = `0002_seed_products.sql` (37 rows) = the ruled record: every price, list, plusPrice, and termDays matched, by read and by programmatic diff. PLUS scope = **exactly 13** plusPrice carriers (12 packets + career-track). PLUS-view prices exact wherever printed: Guide $53.10 · System $89.10 · Track $168.30 (59/99/187 × 0.9, arithmetic verified). PLUS never stacks: ladder/bundle/kit/crew/BYOB items carry no plusPrice, and `priceFor` serves a PLUS price only on the 13.

**Production DB.** Prices verified Oct 17 (systems-bundle 11900 · emt-voucher-bundle 22900 · guides-bundle 8200) — consistent with the ruled catalog; the two stale prices exist only as LS *test-mode variants* (carried-known, above).

**Static site census.** Every distinct dollar figure across `files/site/` traced to a ruled or dated-factual source. Savings dollars exact everywhere ($36 / $79 / $129 / $449). Odd figures all resolved as legitimate: $275 (BYOB-6 saving) · $401 (crew-10 saving) · $642 (crew comparison: 345 + 3×99) · $150 (crew-5 saving) · $49 (Sprint Track-owner add-on; also the staged-vs-Track commitment saving — staged path foots: 59+69+39+69 = 236) · $236 (staged path) · $80 (IFSTA book, dated Oct 17) · $100 (used-book market note) · $203 (2021 IBC list). `buy.html`'s embedded 34-item catalog diffed programmatically: all figures exact (one S4 asymmetry, H4-09); Sprint absent (waitlist-only) ✓.

**App census.** `files/app/data.js`: 12 packets at 59/99 · bundles 82/119/187/499 with exact lists · kits 169 ×2 · voucher 229 · PLUS 39/65/89 — all exact (the rounded `pct` fields are the sweep's SW-9, cure running, with the FC-01 guard coupling noted there). Full $ census of app HTML/JS: every figure traced (the single "$180" hit is SVG path data, not a price). App All-Access note enumerates exactly the 12 (six desks × guide + system) ✓.

**Webapp figures.** Every non-catalog dollar figure in `webapp/app/**` and `components/**` traced: the ByobPicker worked examples ($375/$474/$97/$106/$155/$226/$177/$158/$217/$128/$48) all foot arithmetically. BYOB honesty suite present on both implementations — webapp `ByobPicker.tsx` (Guides Bundle match warning, Systems Bundle note, guide-only "Honest math" warning for the $118-singles-vs-$119 case, running totals) and the static `products.html` picker (all four steering branches present). BYOB tiers 119/169/219/269/319 exact on all surfaces.

**Bundle composition (copy).** Guides Bundle = FI-I + FI-II guides ✓ · Systems Bundle = both FI systems ✓ · Career Track = the 4 FI packets ✓ · All-Access = the 12, named correctly on webapp and app ✓ · Kits = guide + system + concierge layer ✓ as copy (the delivery gap is H4-04, in the library layer) · Voucher Bundle = EMT guide + system + $104 voucher ✓ · Crew = Exam Systems at $69.00 / $58.90 per seat, exact.

**Promise chain — the parts that hold.** `grantForOrder` grants only on a paid/completed status with identifier match; PLUS one-time orders receive their term from the catalog via `termDaysForSlug` (90/180/365); refunds expire entitlements (never delete) and release unassigned voucher codes for return; voucher reveal is server-side and inventory-gated, with the preparing state implemented in `VoucherCard` — the disclosure gap is SW-11/H4-08 (sales copy), not the mechanism. Tutor owned-certs cover kits and bundles correctly (`BUNDLE_CERTS` + per-product `cert`).

**Refund wording.** Uniform with the runbook on every surface checked — static `legal.html` (full policy including the complete PLUS clause), the webapp legal twin, `buy.html`'s short line, products pages, kit pages, app `pricing.html`, app `departments.html` crew line: 14 days / never accessed / bundles as a whole / crew unused seats only / PLUS no-access / broken-or-double-charge exception. **Zero** "money-back guarantee" or "satisfaction guarantee" language anywhere (grep census). Voucher split ($104/$125) verbatim-consistent in all three homes.

**Email file.** Every figure in `files/Email Welcome Sequence.md` is ruled or factual (59/99/39/65/89/82/119/187/316/198/118/948/499/104 + the factual $320 Exam 67 fee and $15.99 Pocket Prep price). EMT break-even line verbatim on `emt.html` and `index.html` ("breaks even in about 3.7 months"; 59 ÷ 15.99 = 3.69 ✓).

**Leak census (internal-only figures).** Bureau $119/seat · $297/seat · $99–$129 range · Guide-crew quotables $279/$499 · Class Pass $29/head: **zero hits** on any customer surface (the only "$297" anywhere is an internal ByobPicker worked-example comment = 3-systems list value, legitimate). HazMat Awareness/Operations and Driver/Operator static pages carry **zero** dollar figures, as ruled. CFPS $79/$119 prints nowhere on customer surfaces. Sprint is waitlist-only on all three surfaces, with no LS product.

**Merch packet vs vendor research.** Retail figures match the vendor record (tee $26.99 · hoodie $46.99 · packet+tee $24.99 · Track Set $66.99 · crewneck variant $57.99 · Rep Set $69.99); sample lines foot to the $106.08 subtotal. The bare "≈ $108" at packet lines 13 and 168 (§7) versus the "+ tax" form at line 103 is the sweep's restatement item — cure is in the running Sweep Fix Pass (the packet is among its modified files); cross-reference only, not re-filed.

**Android pack / Play listing.** No product prices anywhere (consumption model); the $25 developer fee and the corrected Play fee structure are documented accurately.

**Cross-references sighted unchanged at HEAD (sweep-owned, not re-filed):** SW-6 shared PLUS block · SW-9 app rounded pcts · SW-10 Corner chrome · SW-11 voucher instant-delivery copy (extended by H4-08) · SW-27 buy.html "Save 47%" (extended by H4-07) · the D/O proximity line (webapp home + products pages print "Guide $59 · System $99 on every live rung" adjacent to the in-development D/O door — the sweep's S4 skim-risk item).

---

## Method note

Isolated mirror only; no fixes attempted; no bakes re-run (tree discipline with the running Sweep Fix Pass). Where this hunt extends a sweep finding, the sweep item is named so the running fix pass can absorb the new instance rather than open a second cure. H4-01 + H4-02 are one fix; H4-03 + H4-04 share the `COVERS` mechanism the library already uses. All four S1/S2 findings are code-state defects with zero current customer exposure (checkout unconfigured in production; store in review) — they are graded on what the code will do at the sitting, which is the standard every prior hunt applied.
