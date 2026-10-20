# Sitting Docs Reconciliation — 0005 + Stale Tests — 2026-10-17

*Scope: documents + one test script's expectations only. No product code changed, nothing deployed, nothing sent. Every number below was re-counted from the code/data on disk before any edit was made.*

## Ground truth verified on disk first

- Migrations folder: `0001` (8,189 B), `0002` (7,552 B), `0003` (2,280 B), `0004` (6,802 B), **`0005_voucher_inventory.sql` (8,185 B)** — exists; its header reads "Apply after 0004 at the launch sitting." The `entitlements(order_id)` index is in **none** of the five files (grep-verified; 0005's own partial unique index is on `voucher_codes(assigned_order_id)` — different table).
- Catalog: `lib/products.ts` = **34 slugs** (18 generated per-cert + 16 literal), matching the 0002 seed count.
- Banks (`data/questions/*.json`, counted): ff1 **100**, emt **90**, fi1/fi2/cfi/ff2 **50** each = **390**; `fi2-timed` 50 → **440** total.
- Tutor corpus (`data/tutor/corpus.json` + `manifest.json`, counted): **513 chunks**, **440 question chunks**; per-cert sample 15 everywhere; packet = fi1 35, fi2 35 (+50 timed sim), cfi 35, ff1 85, ff2 35, emt 75. Matches the Packet Integration report ("513 chunks (was 423), 440 questions") exactly.

## Edits — staged tap scripts (`hidden_files/Sitting Steps 2-4 - Eric Tap Scripts - STAGED - 2026-10-17.md`)

1. §0 heading — before: "Migrations — **all four exist**" → after: "**all five exist**".
2. §0 migration table — added row: `0005_voucher_inventory.sql` | 8,185 B | voucher code inventory + security-definer functions, RLS with no client policies, "Apply after 0004," landed Oct 17 with the voucher reveal UI build.
3. §0 run order — before: "0001 → 0002 → 0003 → 0004 → the entitlements index addendum" → after: "0001 → 0002 → 0003 → 0004 → **0005** → the entitlements index addendum". A dated reconciliation note pointing at this report was added directly beneath it.
4. §0 index verification — before: "across **all four** migration files = not found" → after: "across **all five** migration files," plus a parenthetical distinguishing 0005's `voucher_codes(assigned_order_id)` index from the entitlements addendum.
5. §0 index placement — before: "Run it **after 0004**" → after: "Run it **after 0005**".
6. §0 DISCREPANCY 3 (stated current truth) — before: "migrations 0001→0002→0003→0004 + index" → after: "0001→0002→0003→0004→**0005** + index".
7. Step ② item 8 (Slappy's run list) — before: "runs 0001 → 0002 → 0003 → 0004 → the entitlements index addendum" → after: inserts **0005** before the addendum.
8. §5 risk item 1 — before: "Correct order: 0001 → 0002 → 0003 → 0004 → index addendum… attempts persistence (0003) and all tutor tables (0004) missing" → after: inserts **0005** and adds "and the voucher code inventory (0005)" to the risk clause.
9. §0's verbatim quote of the Checklist addendum (1) was updated to match the Checklist's reconciled wording (edit 10 below) and marked as updated, so the quote stays exact.

## Edits — Launch Sitting Checklist (`files/Launch Sitting Checklist.md`)

10. One clause only, in the payments cross-verification addendum (1) — before: "Add a partial unique index on `entitlements(order_id)` to the sitting's migration run — closes a narrow duplicate-entitlement window…" → after: "…to the sitting's migration run — **it runs last, after `0005_voucher_inventory.sql`** — closes…". Nothing else in the checklist was touched; its step 4 already states 29 variants created / 28 live.

## Edits — tutor audit expectations (`webapp/scripts/tutor-audit.mjs`, §G1+A3)

The three stale assertions counted the pre-integration corpus (350 = six 50-question banks' chunks). The data was NOT touched — only the expectations:

11. Before: `qChunks.length === 350` ("A3: 350 question chunks") → after: `=== 440` ("A3: 440 question chunks").
12. Before: `manifest.questions === 350` → after: `manifest.questions === 440`.
13. Before: per-cert check required `sample === 15 && packet === 35` for all six certs → after: per-cert expected-packet map `{ fi1: 35, fi2: 35, cfi: 35, ff1: 85, ff2: 35, emt: 75 }` (packet = bank − 15; FF-I bank 100, EMT bank 90 post-integration), with an explanatory comment and updated label.

## Edits — README (`webapp/README.md`)

14. Routes table — before: "The full catalog (**31 items**)" → after: "(**34 items**)".
15. "Real in every mode" — before: "Question banks (`data/questions/*.json`, **350 questions**)" → after: "**390 questions** across the six cert banks: FF-I 100, EMT 90, the other four 50 each — plus the 50-question FI-II timed bank, **440 in total**".
16. Launch step 2 — before: "run `0001_init.sql`, then `0002_seed_products.sql`…" → after: the full ordered run **0001 → 0002 → 0003 → 0004 → 0005 → `entitlements(order_id)` partial unique index addendum** (with the note that the addendum lives in no migration file and runs last).
17. Launch step 3 — before: "the catalog has **31** slugs, but only **26 variants go live at launch**" → after: "the catalog has **34** slugs; **29 variants are created** and **28 go live at launch** (the test-mode set of 29 was built Oct 17, 2026; live-mode IDs are captured at the sitting)"; the deferred five are now "DEFERRED — never created," and the EMT Voucher Bundle's created-but-INACTIVE status is stated.

## Tutor-audit re-run

`node scripts/tutor-audit.mjs` (against the existing production build, mock provider): **74 passed, 0 failed, exit 0** — up from 71 passed / 3 failed before the fix. All three repaired A3 checks pass with the live values (440 chunks; manifest match; per-cert map), and no other section changed result.

## Flags — read these, they were NOT silently resolved

- **The Checklist carries no enumerated migration run.** The brief assumed it did; on disk, the Checklist never lists 0001→… in order anywhere. Its only migration-run content is the addendum (1) instruction about the index, which named no sequence — so there was no stale sequence to rewrite, and per the "only if it omits 0005 / don't rewrite correct sections" rule I made the single clarifying clause edit (item 10) and nothing more. The canonical enumerated run now lives in the staged tap scripts and the README.
- **Two more docs still understate the run order and were out of this task's scope:** the Launch Tap-Through Pack (tap list row 2 omits 0003 and 0004; §3 calls 0004 "arrives later") and `files/Go-Live and Revenue Outline - 2026-10-17.md` step 3 (omits 0004) — both now also omit 0005. The staged file's DISCREPANCY 1 already warns sitters not to run from them, but a follow-up reconciliation pass on those two files is recommended before the sitting.
- No contradiction was found in the brief's numbers themselves: 34 slugs, 29 created / 28 live, banks 100/90/50×4 = 390, corpus 440 questions / 513 chunks, and the 0001→0005 + index order all verified against code, seed SQL, and data files on disk.

*End of report.*

---

**Addendum — Oct 17, 2026 (follow-up pass): the two flagged files are now aligned.** In `files/Launch Tap-Through Pack - 2026-10-17.md`: §3's run order previously ended step 2b (0003) with "(The AI Tutor's tables arrive later as 0004 with the tutor build.)" and jumped straight to the index addendum — it now carries step **2c** (`0004_tutor.sql` — "The tutor build has landed — this file exists; apply after 0003") and step **2d** (`0005_voucher_inventory.sql` — "Apply after 0004"), so the enumerated run reads 0001 → 0002 → 0003 → 0004 → 0005 → the `entitlements(order_id)` addendum, last; the follow-on line "Slappy can run all three via takeover" now reads "all of them" (the count grew); and the §5 tap-list row 2 changed from "Runs migrations 0001 → 0002 → the unique-index addendum" to "Runs migrations 0001 → 0002 → 0003 → 0004 → 0005 → the unique-index addendum." In `files/Go-Live and Revenue Outline - 2026-10-17.md`, step 3 changed from "migrations 0001 → 0002 → 0003 → entitlements order_id unique index" to "migrations 0001 → 0002 → 0003 → 0004 → 0005 → entitlements order_id unique index." Verification: `grep "000"` over both files returns only the full runs above (remaining hits are unrelated "1,000+" bank-wave and revenue figures in the Outline), and `grep -i "arrive"` returns nothing in either file — no "arrives later" wording about 0004/0005 survives. No other content in either file was touched; one out-of-scope staleness noticed but left alone is recorded in this pass's handoff (the Pack's §3 env checklist still heads "All 8 variables" above a 9-row table — a pre-existing discrepancy already flagged by the staged tap scripts, unrelated to the migration run).

---

**Addendum — Oct 17, 2026 (env-var reconciliation pass): the "All 8 variables" defect flagged above is now fixed.** In `files/Launch Tap-Through Pack - 2026-10-17.md`, the §3 env table gained the two tutor launch rows it was missing, in the table's existing format, placed directly above the pre-existing `TUTOR_PROVIDER` row: `ANTHROPIC_API_KEY` (**Server-only**; Anthropic Console → API Keys → key named `prevention-desk-prod`, created at sitting step ③; entered into Vercel via the Secure Vault form only — never chat/browser/code; without it the tutor stays dark/fail-closed, never fake) and `TUTOR_ENABLED` (Server; the tutor's kill switch — set to `1` in Vercel at the hard gate, step ④, only once the key is in and the live tutor proofs run; the tutor stays dark without the key regardless). The §3 table now has **11 rows, counted directly: 10 variables to set + the `TUTOR_PROVIDER` row, which is an absence to verify, not a variable to set** — that unset statement already existed as the table's `TUTOR_PROVIDER` row ("Must be UNSET in Vercel production") and was left untouched; it is now also restated in §1 and §5. Both stale counts were corrected to the true figure: §1's "All 8 variables (Section 3)" now reads "The Section 3 checklist has 11 rows — 10 variables to set and one (`TUTOR_PROVIDER`) that must stay UNSET," and the §5 Vercel tap row's "sets all 8 env vars" now reads "sets the env vars per the Section 3 checklist (10 to set; `TUTOR_PROVIDER` confirmed UNSET)." A one-line note after the table records the tutor tuning vars (`TUTOR_MODEL_EXPLAIN` / `TUTOR_MODEL_PLAN`, `TUTOR_MONTHLY_BUDGET_USD` default 50, `TUTOR_CAP_FREE` / `TUTOR_CAP_OWNER` / `TUTOR_CAP_PLUS` / `TUTOR_CAP_PLAN`) as in-code with safe defaults — leave unset, no sitting action. Verification: `grep "variables"` on the Pack returns only the corrected §1 sentence and the tuning note, and `grep "8 env|All 8|all 8"` returns nothing — no stale env count survives anywhere in the Pack. In `webapp/README.md`, which does enumerate env vars, the same two rows were added in its format (`server` side), bringing its table to **9 rows counted**; the README contains no env-count sentence anywhere (verified by grep), so no count correction applied there, and its `TUTOR_ENABLED` row carries the `TUTOR_PROVIDER`-must-stay-UNSET note plus the tuning-vars note. Noticed but NOT touched: (a) the staged tap-scripts file's "DISCREPANCY 2" section still describes this defect in the past tense as a staging-time record — accurate as history, now resolved by this pass; (b) the Pack §3 intro line "Set all of these in Vercel…" is generic wording the explicit `TUTOR_PROVIDER` row overrides — left as-is under the surgical-edit rule.
