# S1 — Section Report — Money Path & Catalog — Full Re-Run — 2026-10-19

**Owning team:** Finance & Admin Manager + Sales & Marketing Manager (charters §8/§2).
**Fresh-eyes reviewer:** QA Manager — audit lane (countersignature pending; no finding in
this report is self-certified).
**Tree:** HEAD `d62d738` at census time; fix commit `f6e472d` on top.
**Baseline:** `hidden_files/Proactive Hunt 4 - Money Path - 2026-10-19.md`, its fix pass
(`Hunt 4 Fix Pass - Results`), and the Combined Recheck (H4 CONFIRMED-WITH-NOTES).

## Scope re-run

Ruled catalog (Guide $59 · System $99 · Guides Bundle $82 · Systems Bundle $119/list $198 ·
Full Career Track $187 · All-Access $499/list $948, save $449, 47.4% · BYOB 2–6
$119/$169/$219/$269/$319 · PLUS $39/$65/$89 one-time, never subscriptions · PLUS 10% scope
13 products only, PLUS-view $53.10/$89.10/$168.30 · owner ladder $39 FI-II guide / $69
System upgrades · Exam Room Kits $169 · EMT Voucher Bundle $229/list $262 · crew
$345/$589 · decimal-exact savings 30.5/39.9/40.8/47.4), censused — not sampled — across
`files/site`, `files/app`, `webapp` (app/components/lib), the catalog data, the 0002 seed,
the static buy embed + its generator, the email file, and the live Lemon Squeezy test
store; refund wording vs `files/Refund Ops Runbook.md`; voucher copy vs the Oct 18
just-in-time ruling; Hunt #4's cures re-verified at HEAD in source, not cited on faith.

## Censuses (counts)

- **Catalog three-way:** `webapp/lib/products.ts` (37 slugs: 18 generated cert packets +
  19 explicit) = `0002_seed_products.sql` (37 rows, programmatic diff) = ruled table.
  **0 price/list mismatches, 0 missing, 0 extra.** PLUS scope = **exactly 13** plusPrice
  carriers (12 packets + career-track); ladder/bundle/kit/crew/BYOB carry no plusPrice.
- **Static site $ census:** every distinct dollar figure in `files/site/**/*.html|js`
  traced to a ruled or dated-factual source — **0 untraced**. Savings printed
  decimal-exact everywhere (30.5/39.9/40.8/47.4; $36/$79/$129/$449). Figures new since
  Hunt #4 traced individually: $33 (products.html — Voucher Bundle saving, $262−$229 ✓),
  $249 (cfi.html — NFPA CFI-I retest fee, factual/register ✓).
- **App $ census:** every distinct figure in `files/app` traced — **0 untraced**;
  `data.js` bundle pct fields are exactly [30.5, 39.9, 40.8, 47.4]; the $180 hit is
  picker arithmetic ($499−$319) ✓.
- **Webapp $ census:** every distinct figure in `webapp/app|components|lib` traced —
  **0 untraced** (ByobPicker worked examples all foot, as in Hunt #4).
- **Static buy embed:** 34 ITEMS keys (33 priced + collapsed PLUS item) diffed against
  the ruled catalog — every price and list exact after the F2 fix below.
- **Email file:** all figures in `files/Email Welcome Sequence.md` ruled or factual ✓.
- **Leak census:** Bureau $119/$297-per-seat, Guide-crew quotables, Class Pass $29/head
  pricing — **0 customer-surface hits** (the one Class Pass mention in app
  `departments.html` is unpriced, "in build / not orderable"). CFPS $79/$119 prints
  nowhere. HazMat/D-O pages carry $0 figures. Sprint is waitlist-only on all surfaces
  (price prints, no checkout) ✓.

## Lemon Squeezy (fresh pull, this pass — GET only, test mode)

- `me` returns test_mode **true**; store **500541** "The Prevention Desk" — still
  **test mode / In Review** (carried-known state, confirmed unchanged).
- **29 products: 28 published + EMT Voucher Bundle draft; exactly 1 variant each;
  all variants one-time (`is_subscription=false`).**
- Variants price-exact: **27 of 29**. The **2 known stale test variants re-confirmed,
  no others**: Systems Bundle variant **2261781 = 13500** (ruled 11900) · EMT Voucher
  Bundle variant **2261791 = 25900** (ruled 22900). Absences are exactly the 8 ruled
  deferrals (byob-2…6, crew-5, crew-10, sprint). Carried as the sitting LS-pass
  correction — not a new finding.
- **PLUS10 (discount 1187261):** attributes re-verified — amount 10, percent,
  `is_limited_to_products=true`, published, no start/expiry, unlimited redemptions,
  test mode. Scoped-variant enumeration retried once this pass:
  `GET /v1/discounts/1187261/variants` → **403 "This action is unauthorized"** again.
  Recorded as **carried H4-U1** (unverified), NOT a new finding, per brief.

## Hunt #4 cures — re-verified at HEAD (source, not citation)

- **H4-01 predicate:** `entitlements.ts:58` honors `${cert}-system-upgrade`; migration
  `0013_upgrade_access.sql:39` mirrors it in the RLS policy. **Holds.**
- **H4-02 ladder fences:** `LADDER_RUNGS` = exactly 7 rungs (`entitlements.ts:100`);
  grant fence `LADDER_HELD_STATUS = "held_ladder_prerequisite"` in `store.server.ts`
  (refusal/held/sticky paths present); BuyButton renders via `purchaseGate`
  (`BuyButton.tsx:41`). **Holds.**
- **H4-03 COVERS at the buy surface:** BuyButton owned-state is `purchaseGate`
  (direct + COVERS + ladder-delivers). **Holds.**
- **H4-04 kit COVERS:** `library.ts:153–154` — both kits cover their guide+system pair.
  **Holds.**
- **H4-05 pinned All-Access:** `ALL_ACCESS_PACKET_SLUGS` literal 12 (`library.ts:128`),
  `COVERS["all-access"]` spreads it (`:155`); kind-filter gone. **Holds.** Post-recheck
  commits touching `library.ts` are naming-only (Miss Deck → The Second Look, QOTD →
  The Daily Size-Up) — verified by diff `88f1319..HEAD`.
- **H4-06:** plus-1yr blurb now "the lowest monthly cost of the three terms" — "best
  value/value" superlative census **0** on all surfaces. **Cured.**
- **H4-07:** webapp cert page now prints "Bundles save up to **47.4%**"; whole-percent
  "47%" census **0** across site/app/webapp/build-tooling. **Cured.**
- **H4-08:** voucher copy is just-in-time at every source — `products.ts` ("one voucher
  code is prepared for your order"), `buy_gen.py` → baked `buy.html` (same text),
  `VoucherCard.tsx` ("we hold no standing inventory; each code is bought for the order").
  "Drawn from our NREMT inventory" / held-inventory claims: **0 hits**. **Cured.**
- **H4-09:** was still open at HEAD — see F2.

## Refund wording

Uniform with the runbook on every surface checked (site `legal.html` full policy incl.
PLUS clause · webapp `legal/page.tsx` twin · `buy.html` short line · kit pages · app
`pricing.html` full + short forms · app `departments.html` crew line): **14 days AND
never accessed · bundles as a whole · crew unused seats only · PLUS no-access ·
broken/double-charge exception**. Voucher split ($104 non-refundable once revealed /
$125 remainder) verbatim-consistent in `products.ts`, `buy_gen.py`/`buy.html`, and the
runbook carve-out. "Money-back/satisfaction guarantee" language: **0 hits** anywhere.

## Findings

| # | Sev | Finding | Fix state |
|---|---|---|---|
| S1-F1 | **S3** | **Carried A-N1 (Combined Recheck note, program known-item):** career-track parity asymmetry persists at HEAD — app predicate scopes `career-track` to fi1/fi2 (`entitlements.ts:67`) while the RLS policy in 0002/0013 grants it unconditioned. App layer is the stricter side, so no buyer-facing over-grant; the layers are not the exact mirrors the Desk's convention claims. Cure = a future migration scoping the SQL clause — cross-cutting (migration + dev rehearsal), not landed in this pass. | **found** (carried; state confirmed unchanged) |
| S1-F2 | **S4** | **H4-09, still open at HEAD:** static buy embed dropped the FI-II Guide Upgrade's list price — `buy_gen.py` ITEMS and baked `buy.html` carried `fi2-guide-upgrade` at price 39 with no list, while `products.ts` sets list 59 (webapp prints the $59 strikethrough / "List $59 — you save $20"). Presentation only; no wrong charge. **Fixed in this pass** (commit `f6e472d`): `list=59` added to the generator and the baked embed, matching generator serialization order; price unchanged. | **fixed-and-rechecked** (QA countersign below) |

**Totals: S1 ×0 · S2 ×0 · S3 ×1 (carried, found) · S4 ×1 (fixed-and-rechecked).**
Carried-known, re-confirmed, not findings: LS In Review/test mode · the 2 stale LS test
variants (2261781/2261791) · PLUS10 scoped-variant scope (H4-U1, 403 on the one retry).

Signed — **Finance & Admin Manager + Sales & Marketing Manager**

---

## Fresh-eyes countersign — QA Manager (audit lane), 2026-10-19

**COUNTERSIGNED, QA Manager (audit lane)** — no dissent.

Independent verification (own work, not the section's):

1. **Own price census — 10 prices, 2 surfaces, all match the ruled catalog (`webapp/lib/products.ts`):**
   Surface A, static `files/site/buy.html` ITEMS — fi1-guide $59 · fi1-system $99 ·
   guides-bundle $82/list $118 · systems-bundle $119/list $198 · career-track
   $187/list $316 · all-access $499/list $948 · emt-voucher-bundle $229/list $262 ·
   fi2-guide-upgrade $39/list $59 — 8/8 exact. Surface B, app `files/app/data.js` —
   fi2-exam-room-kit $169 (catalog $169) · crew-5 $345 (catalog $345/list $495),
   with the four bundles above also re-read there at identical prices — 10/10 total.
2. **S1-F2 fix verdict: FIXED-AND-RECHECKED.** Diff of `f6e472d` read directly:
   exactly 2 files, 1 line each — `buy_gen.py` ITEMS gains `list=59` on
   `fi2-guide-upgrade` (pre-fix: `price=39,` no list) and baked `files/site/buy.html`
   gains `"list": 59` (pre-fix: `"price": 39,` no list). At HEAD both still carry
   `price 39 / list 59`, matching `products.ts` (`price: 39, list: 59`). Price unchanged.
3. **S1-F1 / A-N1 state description: ACCURATE.** `webapp/lib/entitlements.ts:67`
   scopes career-track to `cert === "fi1" || cert === "fi2"`; the RLS clauses in
   `0002_seed_products.sql` (line 108) and `0013_upgrade_access.sql` grant
   `has_product(auth.uid(), 'career-track')` with no cert condition — asymmetry
   persists unchanged, app side stricter, exactly as F1 states.
