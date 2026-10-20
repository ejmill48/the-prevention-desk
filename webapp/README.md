# The Prevention Desk — web application

Next.js 16 (App Router, TypeScript) + Supabase (Auth/Postgres) + Lemon Squeezy
(merchant of record). One codebase is the storefront, the school, and the
checkout plumbing. Brand: "Built by professionals. Backed by the code."
Design tokens live in `app/globals.css`, ported from `../files/Design System.md`.

```bash
npm run dev     # local dev (works fully in dev mode — see below)
npm run build   # production build (must stay green)
npm run lint
```

## Routes

| Route | What it is |
|---|---|
| `/` | Hero, track cards (per-cert accents), Question of the Day — one global question drawn from all six banks (request-time), Career Track + PLUS highlights |
| `/cert/[slug]` | Per-cert desk: exam facts strip, domain coverage, its own QOTD, its products |
| `/practice/[cert]` | Free 15-question sample (proportional draw from the bank, client-graded, immediate feedback) |
| `/practice/[cert]/system` | Paid Exam System — **server-gated**, questions ship without answers, graded by `/api/grade` |
| `/practice/fi2/sim` | PLUS Exam Sim — 50 timed questions, 2-hour clock, server-graded, scaled-75 readout |
| `/products` | The full catalog (37 items) with bundles, PLUS terms, crew packs, Sprint |
| `/profile` | Account home: status label, editable profile, library, PLUS upgrade card, dev tools |
| `/login`, `/signup` | Working auth forms (interface-backed, both modes) |
| `/api/grade` | POST `{cert, mode, answers}` → score, per-domain breakdown, post-attempt review |
| `/api/webhooks/lemonsqueezy` | Order/subscription events → entitlement grants (HMAC-verified) |
| `/api/dev/register` | Dev-only: mirrors browser signups into the server dev store |

## What is real vs dev-mode

**Real in every mode**

- Question banks (`data/questions/*.json` — 390 questions across the six cert
  banks: FF-I 100, EMT 90, the other four 50 each — plus the 50-question
  FI-II timed bank, 440 in total) and all loaders
  (`lib/questions.ts`): proportional 15-question samples, deterministic daily QOTD.
- Catalog + pricing (`lib/products.ts`) — the single place prices live.
- Server-side grading (`lib/grading.ts` via `/api/grade`). Paid-bank
  `answerIndex` values never serialize to the client: paid pages receive
  `PublicQuestion` (answer/explanation/citation stripped) and submit choices.
- Server-side entitlement gates (`lib/entitlements.server.ts`): the paid
  practice pages check access in a server component and return an upsell with
  zero question data when it fails. The pure rules (`lib/entitlements.ts`)
  mirror the RLS policies in the migration.
- The account label (FREE MEMBER / PAID MEMBER) is always computed from
  entitlements — never stored, never hand-set.
- The Lemon Squeezy webhook: verifies `X-Signature` (HMAC-SHA256 of the raw
  body against `LEMONSQUEEZY_WEBHOOK_SECRET`, 401 on mismatch, fails closed
  in production mode) and grants via `grantForOrder()`. In production the
  grant writes to Postgres with the service role (buyer resolved by
  checkout `user_id`, then email; unmatched orders are recorded with
  `user_id` NULL for reconciliation). Refund and dispute events
  (`order_refunded`, `subscription_payment_refunded`, `order_disputed`)
  run the chain in reverse via `revokeForOrder()` — entitlements expired,
  order marked — so refunded buyers never keep access.

**Dev mode** (active while Supabase env vars are absent — a ribbon says so)

- Auth/profile/entitlements run on `DevLocalStore` (localStorage). Signups
  also mirror to the server dev store (`.devdb.json`) so the webhook can find
  the user; identity + entitlements are mirrored into `pd_session` / `pd_ent`
  cookies, which is what the server gates read.
- Passwords use a throwaway FNV hash in dev — production passwords live in
  Supabase Auth and never touch this codebase.
- Buy buttons show the honest "checkout opens at launch" state; profile and
  product pages offer a clearly-labeled **DEV ONLY: simulate purchase** that
  grants the entitlement so the FREE → PAID flip and the paid gates can be
  demonstrated end-to-end.
- The server dev store is a JSON file (`.devdb.json`, gitignored) — it exists
  so the webhook can be exercised with curl; it is deleted at launch.

**Production mode** (Supabase env vars set)

- `lib/auth.tsx` selects `lib/auth.supabase.ts` automatically: Supabase Auth
  sessions, `profiles` / `entitlements` tables, RLS enforced in Postgres.
- The server access seam (`getServerAccess()` in
  `lib/entitlements.server.ts`) is built for both modes: in production the
  browser mirrors the Supabase access token into the `pd_sb_token` cookie
  (kept fresh by the Auth state listener); the server verifies the token
  with Supabase Auth and loads entitlements from Postgres with the service
  role. The dev cookies are never read in this mode — a forged `pd_ent`
  grants nothing (verified against the production build shape at the
  Oct 17 payments-readiness pass).

## Environment variables

| Variable | Side | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | public | Supabase project URL — setting this + the anon key flips auth to production |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | Supabase anon key (RLS-protected) |
| `SUPABASE_SERVICE_ROLE_KEY` | server | Service-role key (bypasses RLS) — the webhook grant/revoke writer and the server seam's entitlement reader. Never expose client-side |
| `NEXT_PUBLIC_LS_STORE_ID` | public | Lemon Squeezy store id |
| `NEXT_PUBLIC_LS_VARIANTS` | public | JSON map of product slug → LS variant id, e.g. `{"fi2-guide":"123456","plus-1yr":"234567"}` |
| `NEXT_PUBLIC_LEMONSQUEEZY_PLUS_DISCOUNT_CODE` | public | LS discount code carrying the PLUS 10% packet price (see launch step 3). Public by design — it ships in checkout URLs. The unprefixed `LEMONSQUEEZY_PLUS_DISCOUNT_CODE` is honored as a fallback |
| `LEMONSQUEEZY_WEBHOOK_SECRET` | server | Webhook signing secret — signature check is enforced whenever this is set, and unsigned events are rejected outright in production mode |
| `ANTHROPIC_API_KEY` | server | AI Tutor provider key (Anthropic Console, key named `prevention-desk-prod`) — entered into Vercel via the Secure Vault form only; never in chat, the browser, or code. Without it the tutor stays dark (fail-closed) |
| `ANTHROPIC_WORKSPACE_ID` | server | The Anthropic workspace paired with the production key (workspace "Default"; the ID is copied at the sitting, never printed here). The production key is unscoped, so the tutor client sends this in the `anthropic-workspace-id` header on every call (`lib/tutor/config.ts`) — without it, tutor calls fail even with a valid key |
| `TUTOR_ENABLED` | server | Tutor kill switch — the tutor is dark unless this is `1`/`true`; set to `1` at the hard gate once `ANTHROPIC_API_KEY` is in. `TUTOR_PROVIDER` must stay **UNSET** in production (the code fails closed in Supabase mode regardless). Tutor tuning vars (`TUTOR_MODEL_EXPLAIN` / `TUTOR_MODEL_PLAN`, `TUTOR_MONTHLY_BUDGET_USD` default 50, `TUTOR_CAP_*`) exist in code with safe defaults — leave unset |
| `APP_VAULT_KEY_MEMBER` | server | App vault member-envelope key (AES-256-GCM format v2), read at `lib/vault.server.ts` and handed to signed-in member accounts by `/api/app/unlock`. Must equal the value the production app bake used as `PD_VAULT_KEY_MEMBER`. Generated fresh at the sitting; never the labeled dev keys |
| `APP_VAULT_KEY_PLUS` | server | App vault PLUS-envelope key — `/api/app/unlock` returns it only to PLUS-tier accounts. Must equal the bake's `PD_VAULT_KEY_PLUS` |
| `NEXT_PUBLIC_GOATCOUNTER_CODE` | public | GoatCounter site code for the Learning Loop's funnel analytics (`lib/analytics.ts`). Fail-silent when unset (the loader injects nothing) — set it at the sitting or the Loop flies blind. Baked in at build time; redeploy after setting |

## Launch sitting — flipping to production

1. **Business first** (Eric): EIN, WA business license, domain
   `thepreventiondesk.com`.
2. **Supabase**: create the project → run the migrations in order —
   `supabase/migrations/0001_init.sql`, `0002_seed_products.sql` (the catalog
   seed — entitlement/order inserts FK to `products.slug`, so grants fail
   without it), `0003_attempts_profiles.sql`, `0004_tutor.sql`,
   `0005_voucher_inventory.sql`, `0006_tei_attempts.sql` — then the `entitlements(order_id)` partial
   unique index addendum (paste-ready SQL in the Launch Tap-Through Pack §3;
   it lives in no migration file and runs last), in the SQL editor → copy
   the project URL + anon key into
   `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` and the
   service-role key into `SUPABASE_SERVICE_ROLE_KEY` → redeploy. The dev
   ribbon disappears; accounts become real.
3. **Lemon Squeezy**: create the store and one product/variant per catalog
   slug — the catalog has **37** slugs; **29 variants are created** and
   **28 go live at launch** (the test-mode set of 29 was built Oct 17, 2026;
   the live-mode variant IDs are captured at the sitting): BYOB (`byob-2`,
   `byob-3`, `byob-4`, `byob-5`, `byob-6`), crew (`crew-5`, `crew-10`), and Sprint (`sprint`) variants
   are DEFERRED — never created (their fulfillment is manual or doesn't
   exist yet — buttons for them stay in the honest pre-launch state), and
   the EMT Voucher Bundle variant is created but stays INACTIVE until the
   store goes live. PLUS terms are created as **one-time products, never
   subscriptions**. Also create the PLUS discount: a 10%-off code scoped to
   the Guide / Exam System / Career Track products, and set its code as
   `NEXT_PUBLIC_LEMONSQUEEZY_PLUS_DISCOUNT_CODE` — `lib/checkout.ts` then
   rides it on PLUS members' checkout URLs so the register charges the
   displayed PLUS price. → fill `NEXT_PUBLIC_LS_STORE_ID` +
   `NEXT_PUBLIC_LS_VARIANTS` → Buy buttons turn into live checkout links
   automatically.
4. **Webhook**: in LS, point the webhook at
   `https://thepreventiondesk.com/api/webhooks/lemonsqueezy` for
   `order_created` + `subscription_created` + `order_refunded` +
   `subscription_payment_refunded` (+ `order_disputed` if LS offers it),
   paste its signing secret into `LEMONSQUEEZY_WEBHOOK_SECRET`, and set
   checkout custom data (`product_slug`, `user_id`) — `lib/checkout.ts`
   already sends both.
5. **Verify**: test order in LS test mode → entitlement appears on the
   buyer's profile → paid practice opens. As a PLUS member, buy a packet
   and confirm the discounted amount is what's actually charged. Then
   refund a test order in the LS dashboard and confirm the entitlement is
   revoked (profile drops the product; the paid page closes).
6. **Clean up**: delete `.devdb.json`; the dev ribbon, dev register route,
   and simulate-purchase buttons are inert once Supabase env vars exist, but
   remove them in the first post-launch pass.
7. Point the domain at the deployment (Vercel), confirm the sitemap/OG data,
   and the static Netlify preview retires.

## Notes & decisions made in this slice

- Next 16 with Cache Components on: date-dependent QOTD resolves at request
  time via `await connection()` inside a Suspense boundary (`components/QotdSection.tsx`);
  paid-gate cookie reads live in Suspense-wrapped gate components for the
  same reason.
- Exam Sim scaled score: raw % reported on the scaled readout (75 = pass
  line), mirroring Exam 67's reporting for practice. Documented in
  `lib/grading.ts`.
- PLUS grants paid-practice access (mirrors the migration's RLS policy);
  the Sim itself is PLUS / All-Access only.
- FI-II guide "owner price" ($39) is the FI-I-guide-owner ladder item
  (`fi2-guide-upgrade`); every cert also has a $99 System owner upgrade.
  Ladder and bundle prices never stack with the PLUS 10% (they carry no
  `plusPrice`).
