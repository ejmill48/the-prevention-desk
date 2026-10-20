# Sitting Steps ②–④ — Eric Tap Scripts (STAGED Oct 17, 2026)

*Prepared for the launch sitting so Eric's remaining account taps take minutes each with zero hunting. Read-only verification only — no accounts created, no code changed, nothing spent. Sources: `files/Launch Tap-Through Pack - 2026-10-17.md`, `files/Launch Sitting Checklist.md`, and the webapp code itself (`webapp/`, verified on disk Oct 17, 2026). Where the docs and the code disagree, this file flags it — code wins.*

---

## 0. Verification summary (what was checked on disk)

**Migrations — all six exist** in `webapp/supabase/migrations/`:

| File | Size | What it does |
|---|---|---|
| `0001_init.sql` | 8,189 B | Schema, RLS policies, profile trigger (profiles/entitlements/orders/questions) |
| `0002_seed_products.sql` | 8,064 B | Seeds the 37-slug catalog into `public.products` + recreates the "questions by access" RLS policy (grew from 7,552 B / 34 slugs when the BYOB Tiered Extension added byob-4/5/6) |
| `0003_attempts_profiles.sql` | 2,280 B | Widens `attempts.mode` check, adds `profiles.exam_date`, new-user trigger carries `display_name` + `target_certs`. Header: "ADDITIVE ONLY… Apply after 0002 at the launch sitting." |
| `0004_tutor.sql` | 6,802 B | AI Tutor tables (`tutor_explanations`, `tutor_conversations`, `tutor_messages`, `tutor_usage_daily`) + cap functions. Header: "ADDITIVE ONLY… Apply after 0003 at the launch sitting." |
| `0005_voucher_inventory.sql` | 8,185 B | EMT Voucher Bundle code inventory (`voucher_codes`) + security-definer assign/reveal/release functions; RLS enabled with NO client policies (codes are service-role only — treated as cash). Header: "ADDITIVE ONLY… Apply after 0004 at the launch sitting." Landed Oct 17 with the voucher reveal UI build — after this file was first staged. |
| `0006_tei_attempts.sql` | 3,360 B | TEI (technology-enhanced item) support: `attempt_answers` gains `chosen_set` / `chosen_order` / `question_type` (chosen_index becomes nullable) and `questions` gains the TEI type/key columns, so multi-select and ordering answers persist end to end. Header: "ADDITIVE ONLY — 0001–0005 untouched… Apply AFTER 0005 at the launch sitting." Landed Oct 17 with the TEI engine build — after this file was first staged. |

**Correct full run order: 0001 → 0002 → 0003 → 0004 → 0005 → 0006 → the entitlements index addendum (step 2.5 below).** ✅ **DONE — Oct 17, 2026 ~9:15 PM:** migrations 0001 → 0006 + the entitlements(order_id) index ran clean on production project `pxxcdevkijadvrewuqur`; verified: 12 tables, 37 products, RLS on all. (The order above stands as the record of the run; it is no longer a pending sitting step.)

*Reconciliation note (Oct 17, post-staging): `0005_voucher_inventory.sql` landed with the voucher reveal UI build after this file was staged. The run order in §0, step ② item 8, and §5 item 1 has been updated to include it; see `hidden_files/Sitting Docs Reconciliation - 0005 and Stale Tests - 2026-10-17.md`.*

*Second reconciliation note (Oct 17, later): `0006_tei_attempts.sql` landed with the TEI engine build, and the BYOB Tiered Extension grew the 0002 seed to 37 slugs (byob-4/5/6). The §0 table, run order, seed count, LS mapping, step ② item 8, and §5 have been updated accordingly; see `hidden_files/Consolidation Pass - Join BYOB 0006 iOS Stores - 2026-10-17.md`.*

### ⚠️ DISCREPANCY 1 — the docs understate the run order
- Tap-Through Pack §3 lists 0001, 0002, "2b" 0003, and the index — then says of 0004: *"The AI Tutor's tables arrive later as 0004 with the tutor build."* The tutor build has since landed and `0004_tutor.sql` exists on disk; it must run at the sitting or every tutor table is missing.
- The Pack's own tap list (row 2) is worse: *"Runs migrations 0001 → 0002 → the unique-index addendum"* — omits 0003 **and** 0004.
- `files/Go-Live and Revenue Outline - 2026-10-17.md` step 3 likewise reads *"migrations 0001 → 0002 → 0003 → entitlements order_id unique index"* — omits 0004.
- **At the sitting, use the order in this file, not any of those three.**
- *(Reconciled Oct 17, later passes: the Pack §3, the Pack tap list, and the Go-Live Outline step 3 have since been corrected to the full run — now including 0006. The quotes above stand as the record of what was caught at staging; the order in this file remains the operative one.)*

### The entitlements(order_id) index is a SEPARATE MANUAL STEP — it is in NO migration
Verified: `grep` for `entitlements_order_id_uniq` / any `order_id` unique index across all six migration files = **not found**. (0005 carries its own partial unique index on `voucher_codes(assigned_order_id)` — a different index, for a different table; it is not this addendum.) It exists only as paste-ready SQL in the docs. Exact doc lines:

- Tap-Through Pack §3, item 3: "**Addendum (Webapp Lead cross-verification, Oct 17)** — partial unique index closing a narrow duplicate-entitlement window if a grant's order insert fails and LS retries. Paste → Run:" followed by:
  ```sql
  create unique index if not exists entitlements_order_id_uniq
    on public.entitlements (order_id)
    where order_id is not null;
  ```
- Checklist, payments cross-verification addendum (1): "Add a partial unique index on `entitlements(order_id)` to the sitting's migration run — it runs last, after `0006_tei_attempts.sql` — closes a narrow duplicate-entitlement window if a Supabase grant's order insert fails and LS retries (audit tidiness only; revocation catches both rows either way)." *(Quote updated Oct 17 to match the Checklist's reconciled wording, and again in the consolidation pass for 0006.)*

Run it **after 0006**, as its own paste → Run in the SQL Editor. Idempotent (`if not exists`). ✅ **DONE — Oct 17, 2026 ~9:15 PM:** ran clean on production project `pxxcdevkijadvrewuqur` as the final step of the migration run; verified: 12 tables, 37 products, RLS on all.

### Catalog seed — 37 slugs CONFIRMED in the SQL
Counted row-by-row in `0002_seed_products.sql`'s single idempotent upsert: 18 per-cert packets (6 certs × guide/system/system-upgrade) + `fi2-guide-upgrade` + `guides-bundle`, `systems-bundle`, `career-track`, `all-access` + `fi2-exam-room-kit`, `ff1-exam-room-kit`, `emt-voucher-bundle` + `byob-2`, `byob-3`, `byob-4`, `byob-5`, `byob-6` + `plus-3mo`, `plus-6mo`, `plus-1yr` + `crew-5`, `crew-10` + `sprint` = **37 exactly** (recounted Oct 17 after the BYOB Tiered Extension; the count was 34 at first staging). Prices in the seed match the Tap-Through table (spot-checked: kits 16900¢, voucher bundle 22900¢, PLUS terms 3900/6500/8900¢ with 90/180/365 term_days).

**LS mapping expectation (Pack §2):** 29 of the 37 get Lemon Squeezy variants — the 8 deferred are `byob-2`, `byob-3`, `byob-4`, `byob-5`, `byob-6`, `crew-5`, `crew-10`, `sprint` (manual/none fulfillment). Of the 29 created, **28 are live**; the **EMT Voucher Bundle is created INACTIVE** until the store goes live, but joins the test-order sweep. PLUS ×3 are **one-time products, never subscriptions**. Test-mode variant IDs ≠ live-mode IDs — production env takes the LIVE IDs.

---

## 1. Definitive env list — built from CODE (grep of `process.env.*`, Oct 17)

21 configured names are read by the webapp source (`app/`, `lib/`, `components/`, `scripts/`, `next.config.ts`): 19 via `process.env.*` plus 2 vault key names read via `process.env[envName]` string literals (census note below; count corrected Oct 17, 2026 — Foundation fix loop F-17, which also added the missing `ANTHROPIC_WORKSPACE_ID` row). All go in **Vercel → Project → Settings → Environment Variables → Production**. After setting/changing any `NEXT_PUBLIC_*`, redeploy.

### Production flip — required

| Variable | Side | Source of value |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase → Project Settings → API → anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only** | Supabase → Project Settings → API → service_role (reveal). Via Secure Vault form only — never chat, never git |
| `NEXT_PUBLIC_LS_STORE_ID` | Public | LS dashboard → Settings → Store |
| `NEXT_PUBLIC_LS_VARIANTS` | Public | JSON map slug → **live-mode** variant ID, assembled by Slappy from the 29 created variants |
| `NEXT_PUBLIC_LEMONSQUEEZY_PLUS_DISCOUNT_CODE` | Public | `PLUS10` (the code created in LS, scoped to exactly 13 products) |
| `LEMONSQUEEZY_WEBHOOK_SECRET` | **Server-only** | Shown when the LS webhook is created. Via Secure Vault form only |

*Key-sourcing update (Oct 17, 2026 ~9:15 PM): the three Supabase values in the table above (Project URL, anon key, service-role key) are pulled via the Supabase Management API at env-wiring time — Eric does NOT manually retrieve them from Project Settings → API. The service-role value moves tool-to-tool only, never into chat or files.*

### Optional / fallback

| Variable | Note |
|---|---|
| `LEMONSQUEEZY_PLUS_DISCOUNT_CODE` | Server fallback for the public var above; same value `PLUS10`. Harmless to set both |

### Tutor — in CODE, must be set deliberately

| Variable | Note |
|---|---|
| `ANTHROPIC_API_KEY` | **Server-only.** Created in step ③; pasted into Vercel by Eric via the Secure Vault flow. Without it the tutor stays dark — never fake |
| `ANTHROPIC_WORKSPACE_ID` | **Server-only.** Paired with `ANTHROPIC_API_KEY` — the key is org-unscoped, so the tutor client sends this value as the `anthropic-workspace-id` header on every Anthropic call (`lib/tutor/config.ts` + `provider.ts`, commit a3772c8). Value comes from the Anthropic Console workspace list; moves via the Secure Vault flow with the key, never chat. Without it, Anthropic rejects the calls |
| `TUTOR_ENABLED` | Kill switch: tutor is dark unless this is `1`/`true` (`lib/tutor/config.ts`). Set to `1` only when the Anthropic key is in and the sitting's live tutor proofs are run |
| `TUTOR_PROVIDER` | **MUST BE UNSET in Vercel production** (Checklist hard-gate line, verbatim: "`TUTOR_PROVIDER` must be **UNSET** in Vercel production"). Code already fails closed — in Supabase mode the mock can never be selected whatever this says — but verify it is absent from the production list anyway |

### Tutor — in CODE with safe defaults (no sitting action needed)

`TUTOR_MODEL_EXPLAIN` (default `claude-haiku-5-5`), `TUTOR_MODEL_PLAN` (default `claude-sonnet-5-5`), `TUTOR_MONTHLY_BUDGET_USD` (default `50` — the in-app budget guard already matches the $50/mo Anthropic cap from step ③), `TUTOR_CAP_FREE` / `TUTOR_CAP_OWNER` / `TUTOR_CAP_PLUS` / `TUTOR_CAP_PLAN` (tier caps, defaults in code). Leave all unset at launch.

### Census note — vault keys and the deliberately-unset tuning vars (F-17, Oct 17, 2026)

- **Vault keys are grep-invisible to a naive `process.env.*` census:** `lib/vault.server.ts` reads them via `process.env[envName]` with string literals — `APP_VAULT_KEY_MEMBER` and `APP_VAULT_KEY_PLUS` (the Vercel-side names; the bake-side names are `PD_VAULT_KEY_MEMBER` / `PD_VAULT_KEY_PLUS`). They are production-required (the vault fails closed without them) and are set in Vercel with the other server-only values at the sitting; the hard gate proves both pairs with real accounts.
- **The 7 tutor tuning vars are deliberately unset at launch** (safe defaults in code): `TUTOR_MODEL_EXPLAIN`, `TUTOR_MODEL_PLAN`, `TUTOR_MONTHLY_BUDGET_USD`, `TUTOR_CAP_FREE`, `TUTOR_CAP_OWNER`, `TUTOR_CAP_PLUS`, `TUTOR_CAP_PLAN`. Setting any of them is a post-launch ops decision, not a sitting step.
- Amended-table verification (F-17): a fresh code census (names only — `process.env.*` literals across `app/ components lib scripts` + the two `keyFromEnv("…")` literals) diffs clean against this section's list: 21 names, 0 in either direction.

### NOT env-driven (checked, so nobody hunts for them)

- **Site URL:** hard-coded `https://thepreventiondesk.com` (`app/layout.tsx` metadataBase, sitemap/OG). No `NEXT_PUBLIC_SITE_URL` exists or is needed. The Supabase Auth **Site URL** setting (Supabase → Authentication → URL Configuration) is a dashboard setting, not an env var — Slappy sets it to `https://thepreventiondesk.com` at go-live.
- **GoatCounter:** NO env variable anywhere in the webapp. `next.config.ts` only allows its hosts in CSP; no GoatCounter script/env is wired into the webapp layout. Nothing to set at the flip. (GoatCounter activation remains a step-⑤/static-side item, not a Vercel env item.)
- **Gemini fallback key:** no `GEMINI`/`GOOGLE_AI` variable exists in code — the fallback provider is deferred post-launch, confirmed by grep (zero hits).

### ⚠️ DISCREPANCY 2 — docs vs code on env
- The Pack §1 says "All **8** variables (Section 3)" but its own §3 table has **9 rows** (incl. the server fallback) plus the `TUTOR_PROVIDER`-unset row. Neither the Pack nor the README mentions `ANTHROPIC_API_KEY` or `TUTOR_ENABLED` — both are **required code inputs** for the tutor Eric ruled into launch scope. The Checklist's hard-gate section is the only doc that names them: *"the tutor is dark until ANTHROPIC_API_KEY + TUTOR_ENABLED are deliberately set."*
- The five tutor tuning vars (models, budget, caps) appear in **no** launch doc — fine, because they have safe defaults, but they are recorded here so the production env list can be audited completely.

### ⚠️ DISCREPANCY 3 — `webapp/README.md` is STALE (do not run the sitting from it)
At staging, the README's launch section still said: run only `0001` + `0002`; catalog has "**31** slugs" with "**26 variants** go live at launch"; question banks "350 questions." All superseded: **37 slugs, 29 LS variants created / 28 live, migrations 0001→0002→0003→0004→0005→0006 + index, corpus 440.** The README has since been reconciled in the Oct 17 doc passes (it now lists the full migration run and 37 slugs); the Pack + this file still govern on any conflict.

---

## 2. STEP ② — SUPABASE: Eric's tap script (~3 min + ~2 min provisioning)

*Docs basis: Pack tap list row 2 — "sign up at supabase.com → New project named `prevention-desk`, region US East (N. Virginia), set the database password (via the Secure Vault form when prompted)" (~3 min). Everything after his taps is Slappy's.*

1. Go to **supabase.com** → **Sign up**. Email: **ejmill48@msn.com**. Set the Supabase account password via the Secure Vault form when Slappy presents it — never in chat.
2. Verify the email if Supabase sends a confirmation (open ejmill48@msn.com, click the link).
3. **New organization** (first-run wizard): Name = **The Prevention Desk**. Plan for the org: Free (see plan recommendation below). Create.
4. **New project**: Name = **`prevention-desk`**.
5. **Database password**: this is a NEW password for the project's Postgres database (not the account password). Set it via the Secure Vault form — Slappy never sees, generates, or stores it in chat.
6. **Region: East US (North Virginia)** — pick exactly this; it pairs with Vercel's default `iad1` (Washington, D.C.) so auth/entitlement round-trips stay single-digit ms.
7. Leave every other setting at default → **Create new project**. Wait ~2 minutes for provisioning (spinner is normal).
8. **Stop there and hand back.** Slappy then: opens SQL Editor → runs **0001 → 0002 → 0003 → 0004 → 0005 → 0006 → the entitlements index addendum** (each paste → Run) → copies the Project URL + anon key + service-role key from Project Settings → API into Vercel env (service-role via Secure Vault form), and later sets the Auth Site URL to `https://thepreventiondesk.com`. *(Update — Oct 17, 2026 ~9:15 PM: the migration run in this item is ✅ DONE — migrations 0001 → 0006 + the entitlements(order_id) index ran clean on production project `pxxcdevkijadvrewuqur`; verified: 12 tables, 37 products, RLS on all. And the keys are pulled via the Supabase Management API at env-wiring time — Eric does NOT manually retrieve them; the service-role value moves tool-to-tool only, never into chat or files.)*

### Plan choice — TEAM RECOMMENDATION (docs are silent in the Tap-Through Pack)
**Start on the Free plan ($0).** Reasoning: `files/Architecture.md` already records the design as Supabase **free tier**, with the known limits stated there: *"Free tiers have limits (Supabase pauses idle free projects — mitigation: the weekly cron pings it; upgrade is ~$25/mo only when revenue justifies)."* Launch traffic is dozens of orders; the free tier (500 MB DB, 50k monthly active users) is nowhere near stressed by this catalog, and the Desk's daily-health + Monday Keeper crons already ping the stack, which mitigates the idle-pause risk in the launch window. **Upgrading to Pro (~$25/mo) is a SPEND — Eric's approval, his tap — recommended only when:** first revenue lands, or an idle-pause is ever actually observed, whichever comes first. Do not buy Pro at the sitting "just in case."

> 💲 **Spend/irreversible flags for step ②:** account creation = free, reversible. Choosing a paid plan or adding a card = **STOP — Eric's decision only.** The database password he sets is effectively permanent for the project (rotating it later is possible but disruptive) — it goes through the vault, once, carefully.

## 3. STEP ③ — ANTHROPIC (AI Tutor key): Eric's tap script (~7 min)

*Basis: Eric ruled the tutor into launch scope and accepted this tap (Console account + billing + $20 starter credit + $50/mo cap + `prevention-desk-prod` key → Vercel env `ANTHROPIC_API_KEY`). The Checklist hard gate adds: tutor stays dark until `ANTHROPIC_API_KEY` + `TUTOR_ENABLED` are deliberately set, and `TUTOR_PROVIDER` must be UNSET in production.*

1. Go to **console.anthropic.com** → sign up with **ejmill48@msn.com** (password via Secure Vault form if prompted by Slappy's card).
2. Organization/workspace name if asked: **The Prevention Desk**.
3. **Billing** → add his payment method (Eric enters card details himself — never through Slappy).
4. 💲 **SPEND TAP: purchase the $20 starter credit.** Confirm the amount reads $20 before confirming — this is the only Anthropic spend at the sitting.
5. **Set the monthly spend limit / cap to $50/mo** in the Console's billing/limits settings. (Belt-and-braces: the app also self-caps — `TUTOR_MONTHLY_BUDGET_USD` defaults to 50 in code.)
6. **API Keys → Create key**: name it exactly **`prevention-desk-prod`**.
7. The key value is shown **once**. Hand it to Slappy **via the Secure Vault form only** — never paste it in chat, never screenshot it. Slappy puts it in Vercel as `ANTHROPIC_API_KEY` (server-only, Production scope).
8. Hand back. Slappy then: confirms `TUTOR_PROVIDER` is absent from Vercel production env, sets `TUTOR_ENABLED=1` only at the tutor go-live moment of the hard gate, runs the Batch pre-generation + live tutor proofs (the tutor never goes live fake — no key, no tutor).

> **Update — Eric's ruling, Oct 17 ~8:30 PM: "I want the live tutor."** This step is a **required** launch item, not an optional add-on: the tutor launches LIVE with the store. Two specifics on top of the script above: (a) when setting the $50/mo cap in step 5, **auto-reload stays OFF**; (b) the key must be **verified working on a live test call BEFORE the hard gate** — status Oct 17, 2026: the first key Eric provided tested INVALID ("invalid x-api-key"); a corrected key via the secure form is pending verification in the main chat, and the hard gate requires a VERIFIED key. The Checklist's hard gate now carries the live tutor proofs (SME sample on the real key · Batch pre-generation + import · production corpus/tier proofs) as go/no-go items.

> 💲 **Spend/irreversible flags for step ③:** $20 credit purchase = **Eric's tap, real money**. The $50/mo cap is a ceiling, not a charge. A leaked API key is a spend risk — vault-only handling is the control; if the key is ever exposed, Eric revokes it in the Console and a new one is issued.

## 4. STEP ④ — VERCEL (deploy + Pro): Eric's tap script (~3 min + one later spend tap)

*Basis: Pack §1 + tap list row 3. Slappy deploys from this machine via the Vercel CLI — no GitHub account needed.*

1. Go to **vercel.com** → **Sign Up** → sign up with **ejmill48@msn.com**.
2. Verify the email if Vercel sends one.
3. When Slappy runs the CLI link step, the browser opens a Vercel confirmation page → Eric clicks **Confirm** once. That's his whole deploy tap.
4. Slappy then: links the project from the `webapp/` folder, sets all Production env vars (Section 1 of this file — public values pasted directly; `SUPABASE_SERVICE_ROLE_KEY`, `LEMONSQUEEZY_WEBHOOK_SECRET`, `ANTHROPIC_API_KEY` via the vault handoffs), deploys to a `*.vercel.app` URL, and runs the **GO-LIVE HARD GATE** on the production deployment (Supabase mode active · `/api/dev/register` refuses · forged cookie grants nothing · `/api/grade` 403s · pack-path 404 proofs · both CSPs · tutor checks · rate limits). **Any failure stops the launch.**
5. 💲 **SPEND TAP (later, before the first real order): Billing → upgrade to Pro — $20/mo, Eric's card, Eric's tap.** Hobby is free but its terms are personal/non-commercial; a store cannot take its first real order on Hobby. Nothing about the deploy or the hard gate waits on Pro — only the first sale does.

> 💲 **Spend/irreversible flags for step ④:** sign-up + Confirm = free, reversible. **Pro upgrade ($20/mo recurring) = Eric's spend decision and tap.** Adding the custom domain in step ⑤ changes public DNS — that is the sitting's point of no return and stays last, after the hard gate passes.

---

## 5. Consolidated risk / discrepancy register

1. **Run-order drift in three docs** (Pack tap list row 2; Pack §3's "arrive later" note on 0004; Go-Live Outline step 3) — all omitted `0004_tutor.sql`, one omitted 0003 too. **Correct order: 0001 → 0002 → 0003 → 0004 → 0005 → 0006 → index addendum.** Risk if followed literally: attempts persistence (0003), all tutor tables (0004), the voucher code inventory (0005), and the TEI answer shapes (0006) missing in production. (The three docs were corrected in the Oct 17 reconciliation passes; the risk stands as the reason those passes ran.) *(Status — Oct 17, 2026 ~9:15 PM: the full run is ✅ DONE on production project `pxxcdevkijadvrewuqur` — migrations 0001 → 0006 + the entitlements(order_id) index ran clean; verified: 12 tables, 37 products, RLS on all. See §0.)*
2. **The entitlements(order_id) index is in NO migration file** (grep-verified). It survives only as doc SQL. If the runner works purely from the migrations folder, it will be skipped. It is step 2.5 of the run — in this file, in the Pack §3, and in the Checklist addendum; nowhere else. ✅ **DONE — Oct 17, 2026 ~9:15 PM:** ran clean on production project `pxxcdevkijadvrewuqur` with the full migration run; verified: 12 tables, 37 products, RLS on all.
3. **README was stale** (31 slugs / 26 variants / 0001+0002 only / 350 questions) — a second person running the sitting from the README would have under-seeded and under-created. Reconciled in the Oct 17 doc passes: the README now lists migrations 0001–0006 + the index and 37 catalog slugs / 29 created / 28 live. The Pack still governs on any conflict.
4. **Env count confusion** — Pack says "all 8 variables," its own table lists 9, and the code reads 18 distinct vars (7 required + 1 fallback + 3 tutor launch vars + 7 defaulted tutor tuning vars). The two that matter most and appear in almost no doc: `ANTHROPIC_API_KEY`, `TUTOR_ENABLED`.
5. **Supabase free-tier idle pause** — accepted launch risk with a standing mitigation (health/Keeper crons ping the stack; Architecture.md). Pro upgrade (~$25/mo) is deliberately deferred until revenue or an observed pause — Eric's spend call.
6. **Secrets handling** — three server-only values move at the sitting (`SUPABASE_SERVICE_ROLE_KEY`, `LEMONSQUEEZY_WEBHOOK_SECRET`, `ANTHROPIC_API_KEY`) plus two passwords Eric sets (Supabase account + database). Every one moves via the Secure Vault form or Eric's own typing — never chat, never git, never this file.
7. **`TUTOR_PROVIDER` must be UNSET in production** — a checklist line, not an env-table row; easy to miss because it's an *absence* to verify. It is on the hard-gate checklist and restated in steps ③/④ above.
8. **LS "28 live" is a store-state, not a seed state** — the seed always carries all 37 slugs so the FK holds whichever variant activates first; the EMT Voucher Bundle variant is created inactive and joins the test-order sweep. No conflict, but the two numbers (37 seeded / 29 created / 28 live) must not be conflated at the sitting.

*End of staging document. Verified against the files on disk Oct 17, 2026. Nothing in this document was executed.*
