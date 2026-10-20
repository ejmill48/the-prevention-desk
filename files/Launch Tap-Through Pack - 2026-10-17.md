# The Prevention Desk — Launch Tap-Through Pack

*Prepared Oct 17, 2026 by the Code Professional (Desk Team). Companion to the Launch Sitting Checklist. Everything in here is pre-decided and paste-ready so Eric's remaining taps are minutes each. Verified against `webapp/lib/products.ts`, `webapp/README.md`, and the webapp source on Oct 17, 2026.*

**Verification status (Oct 17, 2026):** clean production build PASS (`.next` deleted, `npm run build` green, all 32 routes generated) · lint PASS (zero findings) · `npm audit` **could not run from this VM** — the managed registry proxy rejects the audit endpoint itself (`403 policy_denied`), so the audit still has to run from Eric's own network or post-deploy. It stays on the hard-gate list; nothing here pretends it passed.

---

## 1. HOSTING — Recommendation: Vercel

**Deploy the Next.js webapp on Vercel.** It is Vercel's own framework, and this app uses Next 16 features (Cache Components / partial prerendering) that Vercel supports natively with zero configuration — no adapter, no `vercel.json` needed. The repo deploys from the `webapp/` folder as-is.

Why, point by point:

- **Supabase proximity.** Create the Supabase project in **US East (N. Virginia)** and leave Vercel functions in their default Washington, D.C. region (`iad1`). Auth checks and entitlement reads are server round-trips to Supabase on every gated page; same-coast placement keeps them to single-digit milliseconds.
- **Env handling.** The Section 3 checklist has 15 rows — 14 variables to set and one (`TUTOR_PROVIDER`) that must stay UNSET — all handled in Project Settings → Environment Variables, Production scope. ⚠️ `NEXT_PUBLIC_*` values are baked in at build time — after setting or changing any of them, redeploy (Vercel: Deployments → ⋯ → Redeploy). Slappy handles this; Eric never touches the env screen unless he wants to.
- **Custom domain.** Project → Settings → Domains → add `thepreventiondesk.com` (and `www.thepreventiondesk.com`). Vercel shows the exact DNS values to copy into Porkbun (Section 4) and issues the HTTPS certificate automatically once DNS resolves.
- **Cost at our scale.** $0 to deploy and run the hard-gate proofs on the free Hobby tier. One honest catch: Vercel's Hobby terms are for personal, non-commercial use. This is a store, so **upgrade to Pro ($20/mo) before the first real order** — one tap in Billing, budgeted in the Launch Plan. Pro also removes the Hobby limits we'd eventually hit.
- **Strongest objection (named, per Coordinator style):** vendor lock-in pricing — if traffic ever spikes, Vercel bandwidth/function pricing grows faster than a flat VPS would, and we'd be migrating under pressure. At launch scale (dozens of orders, mostly static pages) that's a year-away problem at worst, and the alternative (self-hosting Next 16) trades it for server babysitting we don't have staff for. Netlify was the runner-up: our static preview lived there happily, but Netlify runs Next through a runtime layer that historically lags brand-new Next features — exactly what this codebase uses.

**Eric's click-path (≈3 minutes of taps):**

1. Go to **vercel.com** → **Sign Up** → sign up with **ejmill48@msn.com** (email signup is fine; no GitHub account needed — Slappy deploys from this machine via the Vercel CLI).
2. Verify the email if Vercel sends one (Slappy can fetch the code from the inbox if it goes to email).
3. When Slappy runs the CLI link step, the browser opens a Vercel confirmation page — **click Confirm** once. That's it: Slappy links the project, sets env vars, deploys, and runs the hard-gate proofs.
4. Later, before the first real sale: Settings → Billing → upgrade to **Pro ($20/mo)** — Eric's tap because it's his card.

---

## 2. LEMON SQUEEZY CREATION TABLE — 29 variants created, 28 live at launch (row 28, the EMT Voucher Bundle, is created INACTIVE until the store goes live — its EMT gate opened Oct 17, 2026 with Assembly A, so it joins the test-order sweep)

**Account order (Eric, before any products exist):** sign up at lemonsqueezy.com with ejmill48@msn.com → complete **identity verification (KYC)** → connect **bank payout** → enter **tax info using EIN 43-2483765** (never his SSN). Lemon Squeezy is merchant of record: it collects and remits sales tax; its fee is 5% + $0.50 per sale.

**Create the products in TEST MODE first** (toggle in the LS dashboard). Test mode is a sandbox with its own variant IDs: the test-order sweep runs there, then the same 29 products are recreated in **live mode** and the env map gets the live IDs. Slappy drives the dashboard for the recreation (mechanical duplication); Eric's taps stay the account/KYC ones.

**How to create each row:** Products → **New product** → paste the display name → set the price → one single variant per product (the default) → Publish. After creating each, copy its **variant ID** (shown on the product/variant page and in its URL) into the running list Slappy keeps — those 29 IDs become `NEXT_PUBLIC_LS_VARIANTS` (Section 3). Every row below is a **one-time purchase**. ⚠️ **The three PLUS rows are one-time products too — NEVER create them as subscriptions.** The term (90/180/365 days) lives in our catalog, not in LS.

### Packets — 18 (6 certs × Guide / Exam System / Guide-Owner Upgrade)

| # | Display name (paste exactly) | Our slug | Price |
|---|---|---|---|
| 1 | Firefighter I — Study Guide + Flashcards | `ff1-guide` | $59 |
| 2 | Firefighter I — Exam System | `ff1-system` | $99 |
| 3 | Firefighter I — Exam System (Guide Owner Upgrade) | `ff1-system-upgrade` | $69 |
| 4 | NREMT EMT — Study Guide + Flashcards | `emt-guide` | $59 |
| 5 | NREMT EMT — Exam System | `emt-system` | $99 |
| 6 | NREMT EMT — Exam System (Guide Owner Upgrade) | `emt-system-upgrade` | $69 |
| 7 | Firefighter II — Study Guide + Flashcards | `ff2-guide` | $59 |
| 8 | Firefighter II — Exam System | `ff2-system` | $99 |
| 9 | Firefighter II — Exam System (Guide Owner Upgrade) | `ff2-system-upgrade` | $69 |
| 10 | ICC Fire Inspector I — Study Guide + Flashcards | `fi1-guide` | $59 |
| 11 | ICC Fire Inspector I — Exam System | `fi1-system` | $99 |
| 12 | ICC Fire Inspector I — Exam System (Guide Owner Upgrade) | `fi1-system-upgrade` | $69 |
| 13 | ICC Fire Inspector II — Study Guide + Flashcards | `fi2-guide` | $59 |
| 14 | ICC Fire Inspector II — Exam System | `fi2-system` | $99 |
| 15 | ICC Fire Inspector II — Exam System (Guide Owner Upgrade) | `fi2-system-upgrade` | $69 |
| 16 | NFPA Certified Fire Inspector (CFI-I) — Study Guide + Flashcards | `cfi-guide` | $59 |
| 17 | NFPA Certified Fire Inspector (CFI-I) — Exam System | `cfi-system` | $99 |
| 18 | NFPA Certified Fire Inspector (CFI-I) — Exam System (Guide Owner Upgrade) | `cfi-system-upgrade` | $69 |

### Owner ladder + bundles — 5

| # | Display name (paste exactly) | Our slug | Price |
|---|---|---|---|
| 19 | ICC Fire Inspector II — Study Guide (Inspector I Owner Price) | `fi2-guide-upgrade` | $39 |
| 20 | Guides Bundle — Inspector I + II Study Guides | `guides-bundle` | $82 |
| 21 | Systems Bundle — Inspector I + II Exam Systems | `systems-bundle` | $119 |
| 22 | Full Career Track — Inspector I + II, Guides + Systems | `career-track` | $187 |
| 23 | All-Access Pass — all 12 packets | `all-access` | $499 |

### PLUS terms — 3 (ONE-TIME products, never subscriptions)

| # | Display name (paste exactly) | Our slug | Price | Term (ours, not LS) |
|---|---|---|---|---|
| 24 | Prevention Desk PLUS — 3 months | `plus-3mo` | $39 | 90 days |
| 25 | Prevention Desk PLUS — 6 months | `plus-6mo` | $65 | 180 days |
| 26 | Prevention Desk PLUS — 1 year | `plus-1yr` | $89 | 365 days |

### Launch-day additions — 3 (all ruled Oct 17, 2026)

| # | Display name (paste exactly) | Our slug | Price | Note |
|---|---|---|---|---|
| 27 | ICC Fire Inspector II — Exam Room Kit | `fi2-exam-room-kit` | $169 | Live at launch |
| 28 | NREMT EMT — Voucher Bundle (Guide + Exam System + Exam Voucher) | `emt-voucher-bundle` | $229 | **Create it, but leave the variant INACTIVE** — it activates when the store goes live (the EMT gate itself opened Oct 17, 2026, when Eric approved Assembly A; the bundle therefore joins the Section 5 test-order sweep) |
| 29 | Firefighter I — Exam Room Kit | `ff1-exam-room-kit` | $169 | Live at launch (the C10 mirror of row 27, ruled in Eric's Desk Packet Oct 17, 2026) |

**Voucher inventory (for row 28):** Voucher codes are bought in small batches under Eric's product ruling; the reveal UI (inventory table + library reveal endpoint) is a sitting-phase build before the first voucher sale — codes are treated as cash (runbook).

**UPDATE — Oct 18, 2026 (supersedes the purchase model in the line above):** Eric ruled fulfillment **JUST-IN-TIME** — no pre-bought batches. One $104 code is purchased per completed bundle order and loaded; the buyer's "preparing" state covers the gap. The reveal UI is built (Oct 17). The sitting's row-28 test order is the first end-to-end JIT proof: buy → JIT code purchase → load → reveal.

**JIT executor (named Oct 18, 2026 — the manager's assignment, per the Bottom-Up Audit register):** the **Coordinator/agent executes the $104 NREMT code purchase at order time**, under Eric's JIT ruling — the money comes out of the completed $229 order, never ahead of payment. The webhook grants and assigns; it does not buy. The purchase is the agent's watched manual step between payment completing and the code landing in the buyer's library.

**Deferred — do NOT create in LS at launch (8):** `byob-2` ($119), `byob-3` ($169), `byob-4` ($219), `byob-5` ($269), `byob-6` ($319), `crew-5` ($345), `crew-10` ($589), `sprint` ($149). Their fulfillment is manual or doesn't exist yet; their site buttons stay in the honest pre-launch state.

### PLUS discount code

- **Create at:** Discounts → New discount.
- **Code text:** `PLUS10` (this value becomes `NEXT_PUBLIC_LEMONSQUEEZY_PLUS_DISCOUNT_CODE`). It is public by design — it ships inside checkout URLs. The enforcement is the scope below, not secrecy.
- **Amount:** 10% off.
- **Scope — apply ONLY to these 13 products:** the 6 Guides (`ff1-guide`, `emt-guide`, `ff2-guide`, `fi1-guide`, `fi2-guide`, `cfi-guide`), the 6 Exam Systems (`ff1-system`, `emt-system`, `ff2-system`, `fi1-system`, `fi2-system`, `cfi-system`), and `career-track`. Never bundles, BYOB, crew, Sprint, All-Access, or the owner-ladder upgrades — PLUS pricing does not stack with those, and scoping the code in LS makes that airtight even if a customer types the code by hand.
- **Expiry/uses:** no expiry, no use cap (it is a standing member benefit; our checkout only offers it to signed-in PLUS members on in-scope items).

### Webhook

- **Create at:** Settings → Webhooks → Add endpoint.
- **URL:** `https://thepreventiondesk.com/api/webhooks/lemonsqueezy`
- **Events:** `order_created`, `order_refunded`, `order_disputed` (if LS offers it), `subscription_created`, `subscription_payment_refunded`. (We sell no subscriptions at launch; the subscription events are insurance — the handler processes them and it costs nothing to listen.)
- **Signing secret:** LS shows it when the webhook is created → it goes into `LEMONSQUEEZY_WEBHOOK_SECRET` (server-only, Section 3). Hand it over via the Secure Vault form, never in chat.
- **Nothing else to configure:** checkout custom data (`product_slug`, `user_id`) is already sent by `lib/checkout.ts` on every checkout URL.
- **⛔ BLOCKING — account-before-buy gate (Tier Funnel A1/A2, Oct 18, 2026):** before this sitting's env wiring is treated as done, verify live on the production deployment that **A1 holds**: with checkout configured, a signed-out visitor's buy buttons render account CTAs (create free account / log in, carrying return-to-buy) and **zero `app.lemonsqueezy.com` checkout anchors appear anywhere signed-out** (home, /products, /cert/*, /kit/*); signed in, the checkout renders and completes. **Static/app buy flows are never wired to a checkout except through the account-first webapp flow** — buy.html and the app's `buyItem()` stay at their honest launch notes unless they route through the webapp. If this check fails, the launch stops here like any other hard-gate failure: a guest who pays with no account matches nothing, and the webhook records the order unmatched and grants nothing (A3's claim-heal is the safety net, never the plan).
- **⛔ BLOCKING — production email verification (Trust Sweep TS-L3, Oct 18, 2026):** Production email verification: confirm-email setting ON + real confirmation email received + real reset email received end-to-end + production send quota/SMTP headroom verified (the built-in mailer capped at test volume on dev — TS finding). Verify on the PRODUCTION project with a real inbox: a fresh signup's confirmation email arrives and its link signs the member in; a password-reset email arrives and its link completes a reset; and the send-quota/SMTP headroom behind those sends is confirmed sufficient for launch volume (custom SMTP or a verified quota), because the built-in Supabase mailer hit its hourly cap (429 `over_email_send_rate_limit`) under nothing more than sweep-test volume on dev.

---

## 3. SUPABASE RUN ORDER + ENV CHECKLIST

### Run order (SQL Editor, in this exact order)

1. `webapp/supabase/migrations/0001_init.sql` — schema, RLS, profile trigger. Paste → Run.
2. `webapp/supabase/migrations/0002_seed_products.sql` — seeds all **37 catalog slugs** into `public.products` and recreates the questions RLS policy with `systems-bundle` — and, since the Packet Integration, the Exam Room Kit and EMT Voucher Bundle system-access clauses — included. Paste → Run. **Not optional:** entitlement/order inserts foreign-key to `products.slug`; without the seed, every webhook grant fails.
2b. `webapp/supabase/migrations/0003_attempts_profiles.sql` — attempts mode widening (graded-run persistence), profiles.exam_date, and the new-user trigger carrying display_name + target_certs from signup. Paste → Run.
2c. `webapp/supabase/migrations/0004_tutor.sql` — AI Tutor ("Ask the Desk") tables: the shared Explain-this cache + tutor usage. The tutor build has landed — this file exists; apply after 0003. Paste → Run.
2d. `webapp/supabase/migrations/0005_voucher_inventory.sql` — EMT Voucher Bundle code inventory (codes treated as cash; RLS enabled with no client policies, service-role reads only). Apply after 0004. Paste → Run.
2e. `webapp/supabase/migrations/0006_tei_attempts.sql` — TEI (technology-enhanced item) support: `attempt_answers` gains set/sequence answer shapes and the `questions` table gains the TEI type/key columns, so the engine's multi-select and ordering formats persist end to end. The TEI engine build has landed — this file exists; apply after 0005. Paste → Run.
2f. `webapp/supabase/migrations/0007_question_flags.sql` — Learning Loop question flags (RLS enabled, zero policies — service-role only). The Learning Loop build has landed — this file exists; apply after 0006. Paste → Run.
2g. `webapp/supabase/migrations/0008_exam_run_state.sql` — in-progress Exam System / Exam Sim run state (RR-L15-02: mid-run save/resume; RLS enabled with no policies, service-role via /api/runs only; state carries the student's own answers + run seed, never keys). The RR-L15-02 build has landed — this file exists; apply after 0007. Paste → Run. **Until 0008 runs, saved runs answer "kept in this browser" honestly and nothing breaks — but the cross-device resume promise is only true once it has run, so it belongs in this order, not after.**
2h. `webapp/supabase/migrations/0009_member_library.sql` — Profile/Library Wave (Next Cycle rank 8): `attempts.duration_seconds` (nullable; honest graded-run practice time, VDOC-1), `member_favorites` (per-account library favorites, VDOC-2), `member_dates` (member-entered certification/training dates, VDOC-5 + MDOC-8) — RLS enabled with no policies, service-role via the member APIs only. The Profile/Library build has landed — this file exists; apply after 0008. Paste → Run. **Until 0009 runs, /library favorites and profile dates read empty in production and saves refuse with an error — nothing fabricates or half-writes — run it in this order, with the rest.**
2i. `webapp/supabase/migrations/0010_grade_marks.sql` — durable grade marks (RC-1): the `grade_marks` table that keeps `/api/grade` idempotent across the run-state lifecycle — the "already graded" mark must outlive the consumed run state, or a retry after a late grade could slip a second attempt. RLS enabled with no policies — service-role via the grade API only. The RC-1 build has landed — this file exists; apply after 0009. Paste → Run.
2j. `webapp/supabase/migrations/0011_exam_editions.sql` — member-declared exam editions (Exam-Edition Tab build, Oct 19, 2026): `profiles.exam_editions` carries the FI-I member's declared Exam 66 code year (2021 / 2024), persisted on the profile and carried into signup. Apply after 0010. Paste → Run. **The sitting run order is now complete: 0001 → 0006 (base, already on production) → 0007 → 0008 → 0009 → 0010 → 0011.** (`0012_ops_grants.sql` is deliberately NOT in this run — it runs later, at the owner-grant step, per the checklist.)
3. **Addendum (Webapp Lead cross-verification, Oct 17)** — partial unique index closing a narrow duplicate-entitlement window if a grant's order insert fails and LS retries. Paste → Run:

```sql
create unique index if not exists entitlements_order_id_uniq
  on public.entitlements (order_id)
  where order_id is not null;
```

Slappy can run all of them via takeover once Eric is signed in — Eric's only Supabase taps are account + project creation (Section 5).

### Env checklist — every variable the webapp reads

Set all of these in **Vercel → Project → Settings → Environment Variables (Production)**. After setting any `NEXT_PUBLIC_*` value, redeploy.

| Variable | Public or server-only | Where the value comes from | Notes |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase → Project Settings → API → **Project URL** | Setting this + the anon key flips the app from dev mode to production mode (dev ribbon disappears, dev register route dies) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase → Project Settings → API → **anon / public key** | RLS-protected; safe to ship in the browser |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only** | Supabase → Project Settings → API → **service_role key** (click reveal) | Bypasses RLS — the webhook grant/revoke writer and the server seam's entitlement reader. Never in the browser, never in git, handed over via Secure Vault form only |
| `NEXT_PUBLIC_LS_STORE_ID` | Public | Lemon Squeezy dashboard → Settings → Store (also embedded in every checkout URL) | — |
| `NEXT_PUBLIC_LS_VARIANTS` | Public | Built from the 29 variant IDs copied during product creation (Section 2) | One JSON object, slug → variant ID, e.g. `{"fi2-guide":"123456","plus-1yr":"234567"}`. Slappy assembles it; use the **live-mode** IDs in production |
| `NEXT_PUBLIC_LEMONSQUEEZY_PLUS_DISCOUNT_CODE` | Public | The code text created in LS: `PLUS10` | Rides on PLUS members' checkout URLs for in-scope items so the register charges the displayed PLUS price |
| `LEMONSQUEEZY_PLUS_DISCOUNT_CODE` | Server (fallback) | Same value: `PLUS10` | Optional — honored as a fallback if the public var is ever unset. Setting both is harmless |
| `LEMONSQUEEZY_WEBHOOK_SECRET` | **Server-only** | Shown when the LS webhook is created (Section 2) | Signature check is enforced whenever set; unsigned events are rejected outright in production mode. Via Secure Vault form only |
| `APP_VAULT_KEY_MEMBER` | **Server-only** | Generated fresh at the sitting (32 random bytes); the SAME value is passed to the production app bake as `PD_VAULT_KEY_MEMBER` | The app vault's member-envelope key (AES-256-GCM, format v2), read in code at `lib/vault.server.ts` and handed to signed-in member accounts by `/api/app/unlock`. Never the labeled dev keys, never committed. Both key pairs are proven at the hard gate (the checklist's APP VAULT KEYS item) |
| `APP_VAULT_KEY_PLUS` | **Server-only** | Generated fresh at the sitting (32 random bytes, different from the member key); the SAME value is passed to the production app bake as `PD_VAULT_KEY_PLUS` | The app vault's PLUS-envelope key — `/api/app/unlock` returns it ONLY to accounts whose tier is PLUS (server-side, from entitlements) |
| `NEXT_PUBLIC_GOATCOUNTER_CODE` | Public | The GoatCounter site code created for thepreventiondesk.com at the sitting | Powers the Learning Loop's funnel analytics (`lib/analytics.ts`). Fail-silent by design: unset, the loader injects nothing and nobody notices — which is exactly why it sits in this table. Public by design; baked in at build time, so redeploy after setting |
| `ANTHROPIC_API_KEY` | **Server-only** | Anthropic Console → API Keys → the key named `prevention-desk-prod` (created at sitting step ③) | The AI Tutor's provider key. **Required at launch** (Eric's ruling, Oct 17 ~8:30 PM — see the note under this table). Entered into Vercel via the Secure Vault form only — never in chat, never in the browser, never in code/git. Without it the tutor stays dark (fail-closed) — never fake |
| `ANTHROPIC_WORKSPACE_ID` | **Server-only** | Anthropic Console → the workspace paired with the `prevention-desk-prod` key (workspace "Default" in Eric's Individual Org; the ID itself is copied at the sitting and never printed in this doc) | The production key is unscoped, so the tutor client sends this workspace in the `anthropic-workspace-id` header on every call (`lib/tutor/config.ts`). Set it beside `ANTHROPIC_API_KEY` at step ③ — without it, the tutor's calls fail even with a valid key |
| `TUTOR_ENABLED` | Server | Set deliberately in Vercel at the hard gate (sitting step ④) | The tutor's kill switch: tutor is dark unless this is `1`/`true`. Set to `1` only once `ANTHROPIC_API_KEY` is in and the sitting's live tutor proofs run — and the tutor stays dark/fail-closed without the key regardless of this value |
| `TUTOR_PROVIDER` | — | **Must be UNSET in Vercel production** | Belt-and-braces check: the code already fails closed (in Supabase mode the mock provider can never be selected, whatever this var says), but confirm it is absent from the production env list so no mock answers can ever reach real customers |

**Tutor tuning — no sitting action:** the tutor's tuning variables exist in code with safe defaults and are deliberately NOT in the table — `TUTOR_MODEL_EXPLAIN` / `TUTOR_MODEL_PLAN`, `TUTOR_MONTHLY_BUDGET_USD` (default 50, matching the Anthropic account cap), and `TUTOR_CAP_FREE` / `TUTOR_CAP_OWNER` / `TUTOR_CAP_PLUS` / `TUTOR_CAP_PLAN`. Leave all unset at launch.

**TUTOR LAUNCHES LIVE — Eric's ruling, Oct 17 ~8:30 PM ("I want the live tutor"):** the three rows above are not an optional add-on. Anthropic is a required sitting item (step ③ in the tap scripts): $20 starter credit purchased, account cap $50/mo with auto-reload OFF, and the `prevention-desk-prod` key **verified working on a live test call before the hard gate** (status Oct 17: the first key provided tested INVALID — "invalid x-api-key" — a corrected key via the secure form is pending verification; the hard gate requires a VERIFIED key). At the hard gate (step ④) `ANTHROPIC_API_KEY` + `TUTOR_ENABLED=1` are set in Vercel production, `TUTOR_PROVIDER` is confirmed UNSET, and the live tutor proofs (SME sample on the real key · Batch pre-generation + import · production corpus/tier proofs) run as go/no-go gate items. The fail-closed wording in the rows above is the safety property only — a dark tutor at go-live now fails the gate.

**Where Eric finds things, in one line each:** Supabase keys = one screen (Project Settings → API) — URL at top, both keys below it. LS store ID = Settings → Store. LS variant IDs = each product's page during creation. LS webhook secret = the webhook's detail page at creation.

---

## 4. DNS + MAIL — Porkbun, at go-live

Current state (verified Oct 17): Porkbun default nameservers (do **not** move them — DNS stays hosted at Porkbun), parking **A records 207.207.210.23 / .36 / .50** on the root, WHOIS privacy ON.

### DNS changes (Slappy does these once Eric signs in — Section 5, step 7)

**Delete:**
- The three parking **A** records on `@` (207.207.210.23, 207.207.210.36, 207.207.210.50).

**Add** (copy the exact values from Vercel → Settings → Domains at attach time; the standard values are):

| Type | Host | Value | Purpose |
|---|---|---|---|
| A | `@` (root) | `76.76.21.21` | Apex → Vercel |
| CNAME | `www` | `cname.vercel-dns.com` | www → Vercel (set www to redirect to the apex in Vercel) |

If Vercel shows a project-specific A value instead, use exactly what it shows. HTTPS certificates issue automatically once these resolve. Mail records (below) live alongside these and do not conflict.

**Also at go-live (Slappy):** set the Supabase Auth **Site URL** to `https://thepreventiondesk.com` (Supabase → Authentication → URL Configuration) so signup/reset emails link to the real domain.

### HereToHelp@thepreventiondesk.com — mailbox options

| Option | Cost | Receives | Sends as the address | Deliverability |
|---|---|---|---|---|
| **Porkbun email forwarding** (HereToHelp@ → ejmill48@msn.com) | **$0** | Yes, into Eric's existing inbox | Not natively — replies come from his MSN address | Receiving is fine; no DKIM/SPF identity of its own |
| Google Workspace (Business Starter, 1 user) | ~$7/user/mo | Yes, full mailbox | Yes, properly | Best — full SPF/DKIM/DMARC on the domain |
| Microsoft 365 Basic (1 user) | ~$7/user/mo | Yes, full mailbox | Yes | Comparable to Google |
| Zoho Mail Lite | ~$1/user/mo | Yes | Yes | Decent; smaller ecosystem |

**Recommendation: start on Porkbun forwarding ($0) at go-live.** Support volume in week one is near zero, forwarding takes one rule to set up, and every inbound support email lands in the inbox Eric already reads. **Upgrade trigger:** the moment we need to *send* as HereToHelp@ — refund replies, order help, the welcome sequence — move to Google Workspace (~$7/user/mo) and set up SPF/DKIM/DMARC; sending brand mail from a forwarded alias without DKIM lands in spam, and support mail in spam is worse than no support mail. (Marketing sends, when they start, go through a dedicated sending platform either way — a mailbox is not a bulk sender.)

---

## 5. ERIC'S TAP LIST — the whole sitting, only-his-hands steps

*In order. Everything not listed here is Slappy's job and happens immediately after each step.*

| # | Eric's tap | His time | What Slappy does immediately after |
|---|---|---|---|
| 0 | **WA business license** — ✅ DONE Oct 17, 2026: filed + paid via My DOR, confirmation **0-054-653-018**, $55 ACH | 0 min (done) | UBI pending DOR processing (~10 business days; look up ≈ Oct 30–31, 2026); record in `hidden_files/launch-records/` |
| 1 | **Lemon Squeezy account:** sign up (ejmill48@msn.com) → KYC identity verification → connect bank payout → tax info with **EIN 43-2483765** | ~12 min of taps (KYC approval itself may take background time — it runs while we do steps 2–3) | Drives the dashboard: creates the 28 test-mode variants from the Section 2 table, the `PLUS10` discount, and the webhook; collects variant IDs |
| 2 | **Supabase:** sign up at supabase.com → New project named `prevention-desk`, region **US East (N. Virginia)**, set the database password (via the Secure Vault form when prompted) | ~3 min (+ ~2 min provisioning wait) | Runs migrations 0001 → 0002 → 0003 → 0004 → 0005 → 0006 → the unique-index addendum; copies URL + anon key + service-role key into Vercel env (keys handed over via Secure Vault form) |
| 3 | **Anthropic (AI Tutor — LIVE at launch per Eric's ruling, Oct 17):** Console account → billing → **$20 starter credit** 💲 with the $50/mo cap set and **auto-reload OFF** → create the `prevention-desk-prod` API key — handed over via the Secure Vault form only, never pasted in chat | ~7 min | Verifies the key on a live call before the hard gate, sets `ANTHROPIC_API_KEY` + `ANTHROPIC_WORKSPACE_ID` + `TUTOR_ENABLED=1` in Vercel (`TUTOR_PROVIDER` confirmed UNSET), and runs the live tutor proofs at the hard gate |
| 4 | **Vercel:** sign up at vercel.com (ejmill48@msn.com), verify email if asked, then **Confirm** once on the CLI login page Slappy opens | ~3 min | Links the project, sets the env vars per the Section 3 checklist (14 to set; `TUTOR_PROVIDER` confirmed UNSET), deploys to a `*.vercel.app` URL, runs the **GO-LIVE HARD GATE** on the production deployment: Supabase mode active, `/api/dev/register` refuses, forged entitlement cookie grants nothing, `/api/grade` 403s without a real entitlement. **Any failure stops the launch here** |
| 5 | *(Watching brief, not a tap)* Slappy runs the **test-order sweep** in LS test mode: one order per family → webhook grants → entitlement on profile → paid page opens; a PLUS member's second purchase proving the 10% is what's *charged*; PLUS expiry dates checked | 0 min | Fixes anything the sweep exposes before real money can touch it |
| 6 | **Refund one test order** in the LS dashboard (or approve Slappy doing it under takeover) | ~1 min | Verifies the entitlement is revoked — profile drops the product, the paid page closes |
| 7 | **Porkbun sign-in:** set a fresh strong password via the Secure Vault form (the parked item — the vault's saved password is a known-bad early attempt; do not retry it) and sign in | ~2 min | Deletes the parking A records, adds the Vercel A + CNAME records, sets the HereToHelp@ forwarding rule, sets Supabase Site URL. **The domain goes live on the production deployment** |
| 8 | **LS live mode:** confirm the store is activated for live selling (KYC-dependent) | ~1 min | Recreates the 29 variants + discount + webhook in live mode, swaps `NEXT_PUBLIC_LS_VARIANTS` to the live IDs, redeploys, spot-checks one live checkout URL |
| 9 | **Vercel Pro upgrade** (Billing → Pro, $20/mo, his card) — before the first real order | ~1 min | Confirms plan change; store is fully live |
| 10 | **Eyeball pass:** Eric opens https://thepreventiondesk.com on his phone, taps around | ~2 min | Starts the sales ledger (Side A of the Finance Ledger — `hidden_files/finance/Finance Ledger - 2026.md`, the single home), begins the Desk Team readiness pass on the live deployment, wires sample packs → Desk List signup → welcome sequence |

**Total Eric-hands time: ≈ 32 minutes** across the sitting (the WA license step is DONE — filed + paid Oct 17) — excluding background waits that run themselves (KYC review, Supabase provisioning, DNS propagation). Total launch cash unchanged: ~$70 ($55 license + $11.08 domain, already paid) + $20/mo Vercel Pro starting at step 9 + $20 Anthropic starter credit (AI Tutor, step 3).

**Known issue to say out loud once live** (from the cross-verification addenda): a returning member whose Supabase token expired between visits may briefly see locked gates on first load — it fails closed, never grants wrongly, and self-heals on reload. Support wording: *"If your packets ever look locked right after signing in, reload the page once."*

**S9 decision still owed at the sitting:** the baked static views include the bannered DRAFT `*-pack.html` review masters. Recommendation on file stands: **exclude them from the deploy.** The webapp never serves them either way.
