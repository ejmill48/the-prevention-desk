# Fix Loop A — Prices, Wording, License — 2026-10-17

**Scope:** three ruled/verified item groups executed in one sequential pass on the tree at HEAD `a3772c8` + uncommitted nav/pathway part B (left untouched except where an item names it). **Nothing committed.** One full pipeline run at the end (`build_all.py` → **BUILD OK**), webapp build + lint green. Tooling re-synced to `hidden_files/build-tooling/` (cmp-verified).

**Sources:** Item 1 = Eric's ruling Oct 17, 2026 ~9:31 PM ("Fix both seams") + `files/Pricing Review - Team Consensus - 2026-10-17.md` §4/§7. Item 2 = `hidden_files/Nav Pathway Build - Cross-Verification - 2026-10-17.md` (claims 1, 4, 6). Item 3 = `hidden_files/License Enforcement Audit and Hardening Spec - 2026-10-17.md` §f + Gap 4/Gap 1b.

---

## ITEM 1 — Price seams

### 1a. Systems Bundle $135 → $119

Changed everywhere it prints:

| Surface | Change |
|---|---|
| `tmp-build/buy_gen.py` (→ baked `buy.html`) | `price=135 → 119`; blurb "save 30%" → "save 40%" |
| `files/site/products.html` | price $119; "List $198 — **save $79 (40%)**" (was $63/30%); button $119 |
| `files/site/one-pager.html` | "Systems Bundle $119" |
| `files/app/data.js` | `price:135 → 119`, `pct:30 → 40` |
| `files/app/checks.js` | assertion updated in place: "Systems Bundle is $119 and saves 39%+", price guard 119, threshold 0.39 (actual 39.9%) |
| `files/app/tests.html` | "Systems $119/−40%" in the published-ladder line |
| `files/app/README.md` | "Systems $119" |
| `webapp/lib/products.ts` | `price: 135 → 119` (list 198 unchanged; the card's Save renders $79 — verified in built output) |
| `webapp/app/one-pager/page.tsx` | "Systems Bundle $119" |
| `webapp/supabase/migrations/0002_seed_products.sql` | `systems-bundle` 13500 → **11900** |
| `files/Launch Tap-Through Pack - 2026-10-17.md` §2 | row 21: $119 |
| `files/Go-Live and Revenue Outline - 2026-10-17.md` | funnel line "bundles ($82 / $119)" |
| `files/Catalog Roadmap.md` | cascade-#2 "current base" figure updated to $119 (with a pointer note) + new dated **price-seam fix block** recording both seams, the math, and the NREMT standing trigger |
| `files/social/Launch Posts + 14-Day Calendar.md` | header price line updated to $119, labeled as the Oct 17 seam fix |

Savings math (recomputed, honest): list $198 → save **$79 = 39.9%**, printed as 40% (the house rounding pattern — cf. Guides Bundle 30.5% printed 30%, Career Track 40.8% printed 40%). LS net at $119: $119 − $6.45 = **$112.55**.

### 1b. EMT Voucher Bundle $259 → $229, with all knock-ons

| Surface | Change |
|---|---|
| `tmp-build/buy_gen.py` (→ baked `buy.html`) | `price=259 → 229`; refundnote "remaining $155" → "**$125**" |
| `tmp-build/gen_certs.py` (→ baked `emt.html`) | KITCARDS EMT card $229 ×2; header comment updated |
| `files/site/products.html` | price + button $229; copy now prints the list saving: "Bought separately, the three pieces list at $262 — **the bundle saves you $33**." |
| `files/app/data.js` | `price:259 → 229` (note already stated the $262 list — accurate as-is) |
| `files/app/library.html` | "See the EMT Voucher Bundle — $229" |
| `webapp/lib/products.ts` | `price: 259 → 229`; `refundNote` "remaining $155" → "**$125**" (the card's Save renders $33 — verified in built output) |
| `webapp/components/VoucherCard.tsx` | pre-reveal refund copy "remaining $155" → "**$125**" |
| `webapp/supabase/migrations/0002_seed_products.sql` | `emt-voucher-bundle` 25900 → **22900** |
| `webapp/supabase/migrations/0005_voucher_inventory.sql` | header comment "($259)" → "($229)" |
| `files/Refund Ops Runbook.md` | section heading ($229); the quoted customer carve-out "remaining $155" → "$125"; "full $259 refund" → "full $229 refund"; "refund at most the $155 packet portion" → "$125"; "priced into the $259 decision" → "$229 decision" |
| `files/Launch Tap-Through Pack - 2026-10-17.md` §2 | row 28: $229 |
| `files/Launch Sitting Checklist.md` | payments addendum "emt-voucher-bundle ($229)" |
| `hidden_files/Sitting Steps 2-4 - Eric Tap Scripts - STAGED - 2026-10-17.md` | seed spot-check figure "voucher bundle 22900¢" |

Refund split as re-derived and re-printed everywhere: **$104 voucher portion non-refundable once revealed (unchanged); packet portion $125** under the standard 14-day/never-accessed policy; unrevealed + unaccessed + ≤14 days = full **$229** refund with the code returning to inventory.

Savings claim, kept precise: list $262 → **save $33**. The bundle also beats the best DIY path (ladder packets $128 + $104 voucher bought direct = $232) by $3 — recorded in the Catalog Roadmap block; customer copy prints only the list saving, per the brief's "keep it simple."

**Contribution at $229 (recomputed exactly):** $229.00 − LS fee ($11.45 + $0.50 = $11.95) − $104 voucher cost = **$113.05** per sale (was $141.55 at $259).

**Checked and NOT changed:** `hidden_files/Voucher Inventory Loading - Runbook Addendum - 2026-10-17.md` — grep-verified to contain **no dollar figures at all** (pure inventory process); the brief assumed a $155 figure there and there is none to update.

### 1c. Census proof (baked output + sources)

- **Baked views (visitor/member/plus/app): grep for `$135`, `$259`, `13500`, `25900` = ZERO hits.** New prices present: `$119` on baked products/buy; `$229` price + button on baked emt.html and products.html; webapp built products page carries $119 ×5, $229 ×4, rendered "Save $79" (systems) and "Save $33" (voucher).
- **Every remaining `$135`/`$259`/`$141.55`/`$155` hit in sources is justified:**
  - `files/Pricing Review - Team Consensus - 2026-10-17.md` — the dated decision record itself (Eric's ruling was made from it; §217 of that file explicitly conditions any reprice on re-deriving the split first — done here).
  - `files/Exam Bundle Feasibility - 2026-10-17.md` — dated Oct 17 analysis deriving the original $259/$141.55; historical record.
  - `hidden_files/Voucher Reveal UI Build - 2026-10-17.md`, `hidden_files/License Enforcement Audit and Hardening Spec - 2026-10-17.md` (§(a) census baseline), `hidden_files/Consumer Panel Round 1 - 2026-10-17.md`, `hidden_files/New Material Review - Lane 5 Consumer - 2026-10-17.md` — dated build/audit/panel records describing the state at their writing; the license spec is the L11-L audit baseline by design.
  - `files/Eric Desk Packet - Rulings and Reviews - 2026-10-17.md` — dated rulings record ($259 in the D2 presentation item).
  - `files/Catalog Roadmap.md` line 256 — the Oct 15, 2026 dated pricing announcement (history; superseded by the cascade-#2 block and the new seam-fix block that follow it in the same file).
  - `files/Catalog Roadmap.md` lines 206/228 — "$135" there is the **EMT Sprint / Sprint Challenge working model** for unbuilt future products ("finalized at build"), a different product from the Systems Bundle; already flagged in Pricing Review §161 for a separate doc pass.
  - `webapp/components/ByobPicker.tsx` comment + `hidden_files/BYOB Tiered Extension - 2026-10-17.md` + qa/test BYOB vectors (`474, 319, 155`) — that "$155" is the BYOB 3-Guides+3-Systems basket saving ($474 − $319), unrelated to the voucher split.

### ⚠️ Two flags for the sitting (NOT done here, by design)

1. **Production DB UPDATE owed:** production Supabase was already seeded (main chat's migration run) with `systems-bundle` at 13500 and `emt-voucher-bundle` at 25900. The 0002 seed edit covers future runs only. **Main chat must run the matching UPDATE** (or re-run the corrected 0002 upsert) so production `products.price_cents` reads **11900 / 22900** before the first order. This loop did not touch production.
2. **Lemon Squeezy test-mode variant prices:** the LS test variants were created at the old prices. At the sitting: **Systems Bundle test variant → $119; EMT Voucher Bundle test variant → $229** (and the live variants, when created, at $119 / $229). This loop cannot edit LS.

---

## ITEM 2 — Cross-verification fixes

### 2a. Pathway-next headings unified (static)

`tmp-build/gen_certs.py` `NEXTPATH`: FF-I/FF-II headings "🧑‍🚒 The Firefighter Pathway" → "**🧑‍🚒 Next on your pathway**"; FI-I/FI-II/CFI headings "🔰 The Inspector Pathway" → "**🔰 Next on your pathway**". EMT already carried "🚑 Next on your pathway" (unchanged). Ladder context stays in the body text of every block (unchanged). Webapp `PathwayNext` was already exact (verifier-confirmed; untouched).
**Proof:** baked census — "Next on your pathway" present on all 6 cert pages × 3 tiers = **18/18**; zero `<h2>` ladder-name headings remain in any baked tier.

### 2b. BookExam clarifying line (both surfaces, verifier's wording verbatim)

- `webapp/components/BookExam.tsx` (CFI block, CFI-I practicum step) and `tmp-build/gen_certs.py` (static CFI booking steps): the step now ends "…completed inside your 12-month window **— that's the closed CFI-I program's workbook split; the current CFI (1030) practicum splits differently: 4 administration, 2 legal, 8 field inspection, 3 plan review.**" (In the .tsx the text is line-wrapped JSX; rendered text is identical.)
- Static CFI Practicals sentence: "Candidates finishing the closed CFI-I program work the **same** 17-activity practicum structure…" → "work **their own 17-activity practicum**…".
**Proof:** the clarifying sentence and "work their own 17-activity practicum" both present in baked `visitor/cfi.html` (grep-verified; the tiers bake from the same source).

### 2c. Chrome on flashcards.html + study-plan.html (all tiers)

Diagnosis (sharper than "no chrome"): both generators already copied `<header>` + `<footer>` from `profile.html`, but in the standard chrome the **tabs nav and certbar nav sit between `</header>` and `<main>`** — outside the copied slices — so the two tool pages shipped with header/footer but no tabs/certbar. Fix, via the generators (not baked hand-edits): `tmp-build/gen_flashcards.py` and `tmp-build/gen_studyplan.py` now also extract that in-between slice (`subnav`, 897 chars = tabs + certbar, exactly as profile.html carries them) and emit `{header}{subnav}<main …>`. Full standard chrome achieved — no fallback needed.
**Proof:** baked census — `class="certbar"` present on flashcards.html + study-plan.html in **all 3 tiers (6/6)**, tabs nav likewise; qa.py's certbar-order guard (which checks every page that carries a certbar) passes on them in the green pipeline run.

---

## ITEM 3 — License trio (spec §f wording verbatim)

### 3a. Webapp — license line at the buy decision + identity library header

- `webapp/app/products/page.tsx`: a terms line now sits directly above the "Refunds, plainly" cite at the close of the products page (the buy-decision terms cluster every card's Buy button answers to): "**Licensed to you alone.** Your purchase is for one person's study — it lands in your account library for online study only. No downloads, no sharing, no shared logins. (Crew packs: one seat per person, as labeled.)" — spec §f verbatim. Verified present in the built `/products` HTML.
- `webapp/app/profile/page.tsx`: the library card header now renders the spec's identity line from the signed-in account — h3: "📚 My Library — licensed to {display name} ({email})" (falls back to email alone when no display name is set), with the spec's second sentence as the cite beneath: "Everything here opens only in your account, for your study alone." Identity comes from the existing auth state (`profile.displayName` / `user.email`, the same fields the page header already renders) — no new data source.

### 3b. Static app — identity line: NOT implementable from an existing source (reported, not invented)

The static app has **no identity source**: `files/app/vault.js` fetches `/api/app/unlock`, whose response is exactly `{ key, tier }` — no account fields; nothing else in the app holds the signed-in name/email (the app profile page's "Alex Carter" block is a labeled preview persona, not account data). Per the brief's decision rule, no source was invented and no fake line was shipped. **Recommended follow-up (small, server-side):** extend `/api/app/unlock` to include `{ name, email }` from `getServerAccess()` (it already resolves both), have `PDVault` retain them post-unlock, and render the §f line in `files/app/library.html` + the app profile library section when present. The app library page already carries the license substance in static text ("products open inside your account, licensed to you. They are not downloads, so they can't be shared or passed along." — `files/app/library.html`, pre-existing).

### 3c. Webapp legal route — ADDED

No `/legal` route existed (route list checked). Created `webapp/app/legal/page.tsx` carrying the static `legal.html` text in webapp dress: Privacy (short version), **Terms of use** (the single-user license in full), **Refunds** (the complete policy incl. bundles, crew seats, PLUS terms, and the two always-exceptions), Affiliation, Corrections. Wiring: footer link "Privacy, Terms & Refunds" added in `app/layout.tsx`; `/legal` added to `app/sitemap.ts` static routes. Build table confirms `○ /legal` prerendered static; the license line is present in the built HTML. One adaptation: static legal.html points readers to an About/Contact page for corrections; the webapp has neither route, so the Corrections section names HereToHelp@thepreventiondesk.com directly (same substance, no dead links).
**Scope call (flagged):** the spec's Gap 1d sentence — "Accounts and library access found shared or redistributed may be revoked without refund beyond the standard policy." — was added to the Terms of use on **both** legal surfaces (new webapp route + static `files/site/legal.html`, one sentence, after the redistribution sentence) so the twins stay consistent, as §f recommends the addition "with them." It is the only copy in this loop not quoted from a pre-existing surface.

---

## Proof pass (single sequential run, final tree)

- `python3 ~/workspace/tmp-build/build_all.py` → **BUILD OK — all suites green, views baked, ZIPs fresh.** (site qa incl. certbar guards, F1 pack-master guard, F3 vault guard 418 canaries clean, baked a11y guard 110 pages / 142 aria-live — all passed inside the run; the bake again used the local dev vault key, so the standing production-key hard-gate warning applies as before.)
- **App tests: 78 passed, 0 failed, 78 total** (direct run of `files/app/tests/run-tests.mjs` on sources; the in-place updated checks.js bundle assertions pass at the new figures). No new fixtures were added by this loop — count matches the nav-build baseline of 78.
- **Webapp:** `npm run build` green — 50+ routes incl. new `○ /legal`; `npm run lint` clean.
- **Price census:** baked views zero stale hits (§1c); webapp built `/products` + `/one-pager` zero `$135`/`$259`.
- **Heading census:** "Next on your pathway" 18/18 baked cert pages (§2a).
- **Tooling re-sync:** `buy_gen.py`, `gen_certs.py`, `gen_flashcards.py`, `gen_studyplan.py` copied to `hidden_files/build-tooling/` and **cmp-verified identical**; `qa.py` / `build_pack.py` / `build_all.py` were not changed by this loop (cmp confirms the synced copies already match).

## Files changed by this loop (summary)

Generators: tmp-build `buy_gen.py`, `gen_certs.py`, `gen_flashcards.py`, `gen_studyplan.py` (+ their build-tooling copies). Static sources: `files/site/products.html`, `one-pager.html`, `legal.html` (+ regenerated `buy.html`, `emt.html`, `flashcards.html`, `study-plan.html`, cert pages via the pipeline). App sources: `files/app/data.js`, `checks.js`, `tests.html`, `README.md`, `library.html`. Webapp: `lib/products.ts`, `components/VoucherCard.tsx`, `components/BookExam.tsx`, `app/products/page.tsx`, `app/profile/page.tsx`, `app/one-pager/page.tsx`, `app/layout.tsx`, `app/sitemap.ts`, **new `app/legal/page.tsx`**, `supabase/migrations/0002_seed_products.sql`, `0005_voucher_inventory.sql` (comment). Docs: `files/Refund Ops Runbook.md`, `files/Launch Tap-Through Pack - 2026-10-17.md`, `files/Launch Sitting Checklist.md`, `files/Catalog Roadmap.md`, `files/Go-Live and Revenue Outline - 2026-10-17.md`, `files/social/Launch Posts + 14-Day Calendar.md`, `hidden_files/Sitting Steps 2-4 - Eric Tap Scripts - STAGED - 2026-10-17.md`. Nothing committed.
