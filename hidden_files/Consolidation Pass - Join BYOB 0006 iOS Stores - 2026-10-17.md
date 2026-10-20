# Consolidation Pass — Join + BYOB + 0006 + iOS + Stores — 2026-10-17

**Scope:** one sequenced pass over the landed member-join build, the BYOB tiered extension, the TEI engine's migration 0006, and the App Store dossier's iOS PWA gaps. Working tree only — **NOT committed, nothing published, nothing sent.**

---

## Part 1 — Verification gaps closed, then bake

### 1.1 qa.py — BYOB anchors extended (gap flagged by the join build)
The join build's report noted qa.py executed the real `byobCalc` again (after its regex accommodation) but the anchor set still covered only the original 2/3-pick tiers. Added, executing the extracted `byobCalc` + `BYOB_PRICES` from `products.html`:
- **Six new anchor cases** (the BYOB report's verified mixes): 4S [99,99,99,99] list 396 → $219, save 177 · 2G+2S [59,59,99,99] list 316 → $219, save 97 · 5S [99×5] list 495 → $269, save 226 · 3G+2S [59,59,59,99,99] list 375 → $269, save 106 · 6S [99×6] list 594 → $319, save 275 · 3G+3S [59,59,59,99,99,99] list 474 → $319, save 155. The four original cases are unchanged.
- **Out-of-range assertions:** 1 pick and 7 picks must return `price === null` and `save === 0` (the 7th-pick refusal at the math layer).
- **Track-four reachability:** the extraction regex's capture already includes `BYOB_TRACK4`; the node block now asserts it exists with exactly 4 entries, and qa.py separately asserts the picker honesty-note text ("Career Track</a> — $187 there beats the $219 bundle price") is present in `products.html`.
- Standalone pre-check of the new block against the live page: exit 0, "BYOB anchors OK", honesty note present. Full qa in the bake: **ALL CHECKS PASSED**.

### 1.2 iOS PWA fixes G1–G4 + G8 (App Store dossier §2)
- **G1 — apple-touch-icon:** purpose-built `files/app/apple-touch-icon.png`, **180×180, RGB (flattened, no alpha)** — the brand shield mark on Paper #F7F4EE (dimension + mode verified programmatically). Referenced with `<link rel="apple-touch-icon" href="apple-touch-icon.png">` and added to the `sw.js` CORE precache.
- **G2/G3 — capable + status-bar metas:** `mobile-web-app-capable`, `apple-mobile-web-app-capable`, and `apple-mobile-web-app-status-bar-style` ("default") added to the heads of **all 8 app pages** (index, demo, library, pitch, pricing, profile, qotd-archive, tests) **and** the app template in `~/workspace/tmp-build/gen_qotd.py` (which regenerates qotd-archive.html every bake).
- **G4 — viewport + safe areas:** every head's viewport is now `width=device-width,initial-scale=1,viewport-fit=cover`; `files/app/styles.css`: `.bottomnav a` bottom padding → `calc(11px + env(safe-area-inset-bottom))`, body bottom padding → `calc(64px + env(safe-area-inset-bottom))` (inset = 0 on Android/desktop — no-op there).
- **G8 — manifest description:** `files/app/manifest.webmanifest` now carries the site manifest's current all-tracks wording verbatim: "ICC & NFPA exam prep: games, timed tests, and study systems for fire inspectors, firefighters, and EMTs." (was the stale FI-only "…exam prep for fire inspectors: original practice questions…").
- **App tests:** one structural assertion added — all 8 pages must carry both capable metas, the status-bar meta, the apple-touch-icon link, and `viewport-fit=cover`, and `apple-touch-icon.png` must exist. **App tests: 43 passed / 0 failed** (42 + the new assertion).
- **G5 splash screens: NOT generated** — per the dossier, explicitly not worth it at launch.

### 1.3 Play feature graphic (dossier §1.4 gap)
Created `files/brand/feature-graphic-1024x500.png` — **1024×500, RGB (verified programmatically)**. Brand composition only: Paper background, ember shield mark, "THE PREVENTION DESK" in Archivo Bold (Ink/Ember), the all-tracks line in Slate, and the signature heat-gradient band carrying the tagline "Built by professionals. Backed by the code." in white. No product UI, no screenshots, no claims — it is a graphic, not a capture. (Screenshots remain a post-domain-live capture task, as the dossier states.)

### 1.4 Bake — `python3 ~/workspace/tmp-build/build_all.py` → **BUILD OK**
- Site qa.py **ALL CHECKS PASSED** (38 pages; buy items in table: **35**).
- App tests **43 passed / 0 failed**.
- Bake: all six DRAFT pack masters excluded from each tier view (18 exclusions); **Security F1 guard passed**; baked a11y guard **PASSED** (104 pages, aria-live 136 ≥ floor 132); 3 ZIPs written fresh.
- **Baked censuses:**
  - BYOB: baked `products.html` carries `BYOB_PRICES={2:119,3:169,4:219,5:269,6:319}`; baked `buy.html` carries byob-2…byob-6 (qa count: 35 items); baked `one-pager.html` states "any 2 packets $119 flat, 3 for $169, 4 for $219, 5 for $269, 6 for $319"; baked app pricing states the tiers ("any 2 packets $119 flat, up to any 6 for $319") and library/pitch agree.
  - Join free (holds exactly, per tier): **"Join free" ×13** per tier view; footer "Join the Desk List — free" on **32/32 pages**; `.joinband` blocks **6**; `.joinvisitor` lines **6**; baked app "Join free" **×5**.
  - iOS: all **8/8 baked app pages** carry the apple-touch-icon link, capable metas, and viewport-fit=cover; `apple-touch-icon.png` present in the bake; `styles.css` carries both safe-area calcs; baked manifest description = the new all-tracks wording.
  - QOTD constants unchanged: pool **N = 390, STEP = 89** (the "N = 300" string in qotd_pool.py is a labeled history comment; baked qotd-pool.js stamps QOTD_N=390).
  - Banks unchanged: **ff1 100 · emt 90 · fi1 50 · fi2 50 · ff2 50 · cfi 50** (+ fi2-timed 50) in the webapp JSON after import_banks re-ran.

### 1.5 Build-tooling re-sync
Diffed every tooling file in `~/workspace/tmp-build/` against `hidden_files/build-tooling/`. Seven files differed and were copied over: **buy_gen.py, gen_certs.py, gen_flashcards.py, gen_qotd.py, qa.py, qotd_pool.py, view_template.js**. Post-copy `cmp` sweep over all tooling files: **ALL TOOLING COPIES MATCH**. (Note: buy_gen.py differed even though the BYOB build had synced it — the member-join lane's shared-FOOTER update had landed in tmp-build afterward; the copies are identical again now.)


---

## Part 2 — Document reconciliation

**Ground truth (verified against the tree before editing):** migrations on disk = 0001–0006 (0006 = 3,360 B); run = **0001 → 0002 → 0003 → 0004 → 0005 → 0006 → entitlements(order_id) index**. The 0002 upsert was recounted row-by-row in this pass: **37 rows** (its header now reads "All 37 slugs"); seed file is 8,064 B. LS map unchanged: **29 created / 28 live**. Deferred (not in LS) = **8**: byob-2, byob-3, byob-4, byob-5, byob-6, crew-5, crew-10, sprint. Store rulings (Eric, Oct 17): Play = only store submission after domain live, personal-account closed test (≥12 testers × 14 days) before production application, realistic Play live ~3–4 weeks after domain live; Apple DEFERRED to the first monthly review on 30 days of traffic data; iPhone covered by PWA install meanwhile.

### `files/Launch Tap-Through Pack - 2026-10-17.md`
1. Deferred list — Before: "**Deferred — do NOT create in LS at launch (5):** `byob-2` ($119), `byob-3` ($169), `crew-5` ($345), `crew-10` ($589), `sprint` ($149)." → After: "**(8):**" with `byob-4` ($219), `byob-5` ($269), `byob-6` ($319) inserted after byob-3.
2. §3 step 2 — "seeds all **34 catalog slugs**" → "seeds all **37 catalog slugs**".
3. §3 — new step **2e** inserted after 2d (0005): "`0006_tei_attempts.sql` — TEI (technology-enhanced item) support: `attempt_answers` gains set/sequence answer shapes and the `questions` table gains the TEI type/key columns… apply after 0005. Paste → Run." The enumerated run now reads 0001 → 0002 → 0003 → 0004 → 0005 → 0006 → the index addendum (step 3, unchanged, runs last).
4. §5 tap list, row 2 — "Runs migrations 0001 → 0002 → 0003 → 0004 → 0005 → the unique-index addendum" → "…→ 0005 → **0006** → the unique-index addendum".

### `files/Launch Sitting Checklist.md`
5. Step 4 (LS account) — "29 are created of the **34 catalog slugs**" → "**37 catalog slugs**"; "**BYOB ×2**, crew ×2, and Sprint variants are deferred" → "**BYOB ×5**, crew ×2, and Sprint variants are deferred".
6. Payments section, item 1 — "seeds all **34 catalog slugs** — extended in place Oct 17 to add `fi2-exam-room-kit`… and again by the Packet Integration to add `ff1-exam-room-kit` ($169) —" → "**37 catalog slugs**" + a third extension clause: "and again by the BYOB Tiered Extension (Oct 17) to add `byob-4` ($219), `byob-5` ($269), and `byob-6` ($319) —".
7. Payments addendum (1) — "it runs last, after `0005_voucher_inventory.sql`" → "after `0006_tei_attempts.sql`".
8. Post-sitting store item — **rewritten.** Before: "**Google Play listing (Eric, Oct 16, 2026: add to the launch plan; Apple stays web-install)** … Expect Google review to take days; the listing goes live when Google approves, not at submission. **Apple App Store: not planned** — iPhone users install via Share → Add to Home Screen…; revisit only if customers ask." → After: "**Google Play listing — the ONLY store submission (Eric's rulings, Oct 17, 2026, superseding the Oct 16 plan)**" with the F3-remedy precondition, the personal-account closed test (**≥12 testers × 14 consecutive days** before the production application, ~7 days review after), tester recruiting from account day one, "**Realistic Play go-live: ~3–4 weeks after the domain is live**", and "**Apple App Store: DEFERRED (Eric, Oct 17)** — decided at the first monthly review on 30 days of post-launch traffic data… iPhone users covered meanwhile by the PWA install path (with the iOS install-quality fixes landed Oct 17)", pointing at the readiness dossier.

### `hidden_files/Sitting Steps 2-4 - Eric Tap Scripts - STAGED - 2026-10-17.md`
9. §0 intro — "Migrations — **all five exist**" → "**all six exist**".
10. §0 table, 0002 row — "7,552 B | Seeds the **34-slug** catalog" → "**8,064 B** | Seeds the **37-slug** catalog … (grew from 7,552 B / 34 slugs when the BYOB Tiered Extension added byob-4/5/6)".
11. §0 table — **0006 row added** (3,360 B; TEI answer shapes + questions TEI columns; "ADDITIVE ONLY… Apply AFTER 0005"; landed with the TEI engine build, post-staging).
12. §0 run order — "0001 → 0002 → 0003 → 0004 → 0005 → the entitlements index addendum" → "…→ 0005 → **0006** → the entitlements index addendum"; a **second reconciliation note** appended under the first (0006 landed + seed grew to 37; pointers updated).
13. DISCREPANCY 1 — closing note added: the Pack §3, Pack tap list, and Go-Live Outline step 3 have since been corrected to the full run (now including 0006); the staging-time quotes stand as the record.
14. Index section — "across **all five** migration files" → "**all six**"; the Checklist addendum quote updated to "after `0006_tei_attempts.sql`" (footnote extended); "**Run it after 0005**" → "**after 0006**".
15. Catalog seed section — heading "34 slugs CONFIRMED" → "**37 slugs CONFIRMED**"; enumeration gains byob-4/5/6; "= **34 exactly**" → "= **37 exactly** (recounted Oct 17 after the BYOB Tiered Extension; the count was 34 at first staging)".
16. LS mapping — "29 of the **34**" → "29 of the **37**"; "the **5 deferred** are byob-2, byob-3, crew-5, crew-10, sprint" → "the **8 deferred** are byob-2, byob-3, byob-4, byob-5, byob-6, crew-5, crew-10, sprint".
17. DISCREPANCY 3 (README) — restated in the past tense with the current facts (37 slugs / full run incl. 0006 / corpus 440) and the note that the README has since been reconciled; the Pack + this file still govern on conflict.
18. Step ② item 8 — run order gains 0006 ("0001 → … → 0005 → **0006** → the entitlements index addendum").
19. §5 item 1 — correct order gains 0006 + the TEI answer shapes (0006) added to the at-risk list; closing note that the three docs were corrected in the reconciliation passes.
20. §5 item 3 — README item restated as reconciled (migrations 0001–0006 + index; 37 slugs / 29 created / 28 live).
21. §5 item 8 — "the seed always carries all **34** slugs" → "**37** slugs"; "(**34 seeded** / 29 created / 28 live)" → "(**37 seeded** / 29 created / 28 live)".

### `webapp/README.md`
22. Route table — "The full catalog (**34 items**)" → "(**37 items**)".
23. Launch step 2 — migration list gains `0006_tei_attempts.sql` after `0005_voucher_inventory.sql`, before the index addendum.
24. Launch step 3 — "the catalog has **34** slugs" → "**37** slugs"; deferred BYOB list "(`byob-2`, `byob-3`)" → "(`byob-2`, `byob-3`, `byob-4`, `byob-5`, `byob-6`)" (crew + Sprint unchanged; total deferred = 8).

### `files/Go-Live and Revenue Outline - 2026-10-17.md`
25. Step 3 — "migrations 0001 → 0002 → 0003 → 0004 → 0005 → entitlements order_id unique index" → "…→ 0005 → **0006** → entitlements order_id unique index".
26. Step 9 — Before: "Google Play listing (TWA wrap of the PWA; $25 developer account, Eric's tap; **Apple stays web-install per his ruling**)." → After: "Google Play listing — the ONLY store submission (Eric's rulings, Oct 17): … after the Security F3 remedy is built and cross-verified; … closed test of ≥12 testers for 14 consecutive days before the production application, so realistic Play go-live is ~3–4 weeks after the domain. **Apple App Store is DEFERRED:** decided at the first monthly review on 30 days of traffic data; iPhone is covered by the PWA install path meanwhile."

### Code comment
27. `webapp/lib/tutor/usage.ts` (doc comment, ~line 18) — "byob-2 / byob-3: the buyer names certs at checkout…" → "**byob-2 … byob-6**: the buyer names certs at checkout…". Comment only; the documented treatment is unchanged. `npx tsc --noEmit` re-run after the edit: clean (see Verification).

### Consistency proof
- `grep "0006"` hits in **all five docs** (Pack 2 · Checklist 1 · tap scripts 10 · README 1 · Outline 1), each in a migration-run context.
- `grep "37"` in the operative count contexts of all five (the Outline's only "37" match is the commit hash `c705379` in step 8 — it carries no slug count, consistent with the BYOB report's finding; no edit needed there).
- Stale-wording sweep across all five docs — "34 catalog / 34 slugs / 34 items / of the 34 / BYOB ×2 / Apple stays web-install / review to take days / App Store: not planned / after 0005 (index placement) / the 5 deferred / 29 of the 34": **zero hits**. The single remaining "34 slugs" string is the tap scripts' labeled historical parenthetical ("grew from 7,552 B / 34 slugs when the BYOB Tiered Extension added byob-4/5/6") — accurate history, left deliberately.
- Every edited passage was re-read in place after editing.


---

## Verification & discrepancies

**Verification runs in this pass:** qa.py BYOB block standalone (exit 0) → app test suite standalone (**43/43**) → full `build_all.py` (**BUILD OK**: site qa ALL CHECKS PASSED, app tests 43/43, baked a11y guard PASSED, F1 guard passed, ZIPs written — the app ZIP contains `apple-touch-icon.png`) → baked censuses (§1.4) → tooling `cmp` sweep (all match after re-sync) → doc greps + in-place re-reads (§Part 2) → `npx tsc --noEmit` after the usage.ts comment edit: **exit 0**.

**Discrepancies found but NOT resolved (flagged, not papered over):**
1. **Tap-Through Pack §3 step 2 still describes the 0002 seed's contents as of the Packet Integration** ("…recreates the questions RLS policy with `systems-bundle` — and, since the Packet Integration, the Exam Room Kit and EMT Voucher Bundle system-access clauses — included"). It does not mention that the seed now also carries byob-4/5/6 — but that is a *content description*, not a count or run-order statement, and the slug count in the same sentence is now correct at 37. Left as-is under the surgical-edit rule; the Checklist (edit 6) now carries the full extension history if a sitter needs it.
2. **App test count changed 42 → 43** (the new iOS assertion, per the brief). Any document quoting "app tests 42/42" as a current figure is now stale by one. The five reconciled docs were grepped for a test-count statement — none of them states one — so there was nothing to edit; the figure lives in build reports (dated, accurate as history). Flagged here so the Coordinator's next census quotes 43.
3. **`files/app/qotd-archive.html` is regenerated by gen_qotd.py on every bake** — its head edits exist in both the file and the generator template (both were edited in this pass), so they survive regeneration; verified in the baked output (8/8 pages). No action needed — recorded because a future hand-edit to the file alone would silently revert at the next bake.
4. Nothing else: no count in the code or tree contradicted the brief's ground truth (37 slugs recounted in the SQL itself; migrations 0001–0006 on disk; LS map untouched at 29/28).

*End of report. Working tree only — nothing committed, published, or sent.*
