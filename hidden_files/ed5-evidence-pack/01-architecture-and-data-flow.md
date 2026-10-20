# 01 — Architecture + Data-Flow Summary

*Purpose: give an external assessor the system's shape before they see any
evidence. Assembled from `files/Architecture.md` (design record, Oct 15,
2026 — partially superseded by later build records, noted where so), the
migration files in `webapp/supabase/migrations/`, and the audit records cited
inline.*

## 1. Surfaces

| Surface | What it is | State |
|---|---|---|
| **Webapp** (`webapp/`, Next.js 16.4.2, TypeScript, App Router) | The product: storefront, accounts, exam engine, tutor, library, profile. At launch the domain `thepreventiondesk.com` serves **the webapp only**. | Built; not yet deployed. |
| **Static site** (`files/site/`) | Baked preview/marketing pages in three tier views (visitor/member/plus). Internal preview only — **never hosted publicly again** (post-deploy 404 proof is a launch hard-gate item; see doc 04). | Baked by the QA pipeline; not the production surface. |
| **Static app / PWA** (`files/app/`) | Offline-capable app shell; keyed datasets ship AES-256-GCM-encrypted (vault v2, §6 below). Ships to Google Play as a TWA wrap of `https://thepreventiondesk.com/app/` after the domain is live. | Built; store submission post-launch. |

Sync rule (standing): content changes land on all three surfaces from single
generators; tier-restricted data is stripped or encrypted per surface by the
bake pipeline (tier_scrub, fail-closed — doc 02).

## 2. Data stores

### 2.1 Supabase — production project `pxxcdevkijadvrewuqur`
- Region us-east-1; status ACTIVE_HEALTHY (Connector and Access Sweep —
  Refresh, Oct 18, 2026).
- Postgres + Supabase Auth (GoTrue). Passwords are hashed by Supabase Auth;
  the application never handles or stores a raw password.
- Migrations `0001`–`0006` + `entitlements(order_id)` partial unique index ran
  Oct 17, 2026 via the Management API and were independently verified:
  **12 public tables, 37 products seeded, RLS enabled on all 12 tables**
  (Launch Sitting Checklist, production DB record, Oct 17, 2026).
- Migrations `0007` (question_flags), `0008` (exam_run_state), `0009`
  (member_favorites, member_dates) run at the launch sitting → 16 tables.

### 2.2 Supabase — dev/rehearsal project `imautqjkwvabsmsvovqa`
- Region ca-central-1. Rehearsal only. All pre-launch auth exercising
  (Trust Sweep, Oct 18, 2026) ran against this project; production was never
  touched by test accounts.

### 2.3 Table + RLS posture (from the migration files)

| Table(s) | Migration | RLS posture |
|---|---|---|
| `profiles` | 0001 (+0003: exam_date, signup trigger) | RLS on; owner-read / owner-update policies (`auth.uid() = id`). |
| `entitlements` | 0001 | RLS on; owner-read only. **Writes: service role only** (webhook grant path / claim-heal). Partial unique index on `order_id`. |
| `orders` | 0001 | RLS on; owner-read only. Written by the webhook (service role). |
| `products` | 0001 (+0002 seed, 37 slugs) | RLS on; public catalog read. |
| `questions` | 0001 (+0002 policy alignment, 0006 TEI) | RLS on; single "questions by access" policy — rows served per the caller's access (paid-bank answer keys are never shipped to an unentitled browser). |
| `attempts`, `attempt_answers` | 0001 (+0003 mode union, 0006) | RLS on; owner all-operations policies. Grading is server-side (`/api/grade`). |
| `tutor_explanations`, `tutor_conversations`, `tutor_messages`, `tutor_usage_daily` | 0004 | RLS on; 3 policies in the migration; tutor data access is service-mediated (lib/tutor/service.ts) behind the access seam. |
| `voucher_codes` | 0005 | RLS on with **zero policies** — no anon/authenticated client can read or write a row, ever. All access via service role in server routes after session + entitlement verification. Assignment/reveal/release are `security definer` Postgres functions so a draw + stamp is a single statement (no double-draw under racing retries). |
| `question_flags` | 0007 (sitting) | RLS on, zero client policies; server-mediated via `/api/questions/flag`. |
| `exam_run_state` | 0008 (sitting) | RLS on, zero policies (deny-all to clients); service-role mediated, every query scoped by the session user's id (Trust Sweep Lane 2, Oct 18, 2026). |
| `member_favorites`, `member_dates` | 0009 (sitting) | RLS on, zero client policies in the migration; server-mediated via `/api/member/*`. |

Service-role key custody: server-only env var; pulled via the Supabase
Management API at deploy-time env wiring; the value moves tool-to-tool only,
never into chat, files, or git (Launch Sitting Checklist, Oct 17, 2026).

### 2.4 What does NOT exist
- **No department/tenant data model.** There are no department records,
  rosters, tenant workspaces, or department-admin accounts in the system.
  Attempts are **not** tagged by entitlement source (recorded design fact —
  Bureau Bridge disclosure states this limitation to members plainly).
  Cross-tenant isolation is therefore untestable today by design; it becomes
  assessable at console build (doc 05).
- **No file storage.** No Supabase Storage buckets, no upload endpoints
  (doc 03).
- **No admin UI** for voucher codes or content; operations run through server
  routes, the SQL editor (service role), and runbooks.

## 3. Identity + session flow
- Supabase Auth (email + password, email confirmation required —
  confirmation-required behavior proven on dev, Trust Sweep Lane 3).
- The browser mirrors the session access token into the `pd_sb_token` cookie;
  the server verifies it with Supabase Auth on each request and loads
  entitlements from Postgres. **Known issue (recorded, fails closed):** a
  returning member whose token expired between visits may briefly see locked
  gates on first load; it self-heals on reload and never grants wrongly
  (Launch Sitting Checklist, payments cross-verification addenda, Oct 17,
  2026). The @supabase/ssr session migration that retires the mirror is
  Phase-2 hardening.
- Anti-enumeration: wrong-password and unknown-email sign-ins return the
  identical error code and byte-identical copy; password-reset requests
  return 200 for existing and nonexistent emails alike (Trust Sweep Lane 3,
  exercised on dev GoTrue).
- Token verification has **no timeout** in the current verifier: against an
  *unreachable* host a garbage token stalled >120 s in the F3 rig — it fails
  closed (no key, no mutation, server healthy) but the production pass must
  prove prompt 401s against the *reachable* production host (doc 04).

## 4. Entitlement + payment data flow
1. Buyer checks out on **Lemon Squeezy-hosted** checkout (merchant of
   record). Card data never touches Desk servers. **Account-before-buy is
   enforced in the webapp:** signed-out visitors never receive a checkout
   URL — `buyAction` in `lib/checkout.ts` is the single decision point and
   returns an account CTA instead (Tier Funnel Fix Loop, Oct 18, 2026; live
   proof is a launch hard-gate item, doc 04).
2. LS sends a signed webhook to `/api/webhooks/lemonsqueezy`. The route
   verifies the HMAC signature (timing-safe comparison; **fail-closed** when
   the secret is unset in Supabase mode) and then applies the **payment gate
   before any grant work**: `order_created` grants only on status `"paid"`;
   `subscription_created` on `"paid"`/`"active"`; any other or absent status
   is logged and held with **nothing written** (RR-L11-02 fix, commit
   `cef734b`, probe 20/20 — Audit Re-Run Fix Loop, Oct 18, 2026).
3. Grants write an `orders` row + `entitlements` row(s) via the service
   role. Buyer resolution: checkout `user_id`, then email. An unmatched paid
   order is recorded (`user_id` NULL, `unmatched: true`) and grants nothing;
   the **A3 claim-heal** attaches it when the buyer later authenticates,
   re-applying the payment gate per row (Tier Funnel Fix Loop, Oct 18, 2026).
4. Refunds/disputes (`order_refunded`, `subscription_payment_refunded`,
   `order_disputed`) **expire** entitlements — never delete them — and mark
   the order. Refund issuance itself is Eric-only (Refund Ops Runbook, as
   amended Oct 18, 2026).
5. All product access decisions on the server go through one seam,
   **`getServerAccess()`** (31 references at the Bottom-Up Audit). No
   client-side entitlement decisions were found by the auditors.

## 5. Exam run-state (migration 0008)
- Server-side save/resume for practice and Exam Sim runs. Persisted state is
  the student's **answers + seed only**, passed through an allow-list
  sanitizer (`sanitizeRunState`) — no question text or answer keys can enter
  stored state. The server re-stamps cert/mode on write.
- Exam Sim carries `deadlineAt` in the same JSON state: the Sim clock is a
  hard deadline (time away is spent); on expiry the run auto-submits and
  grades what was answered (Sim Hard-Deadline build, Oct 18, 2026; runstate
  audit 62/62).
- Rows cascade-delete with the auth user.

## 6. App vault (Security F3 remedy)
- The static app's keyed datasets ship as `vault.enc.json`, **format v2: two
  envelopes** (`member`, `plus`), each AES-256-GCM under its own 32-byte key
  (bake env `PD_VAULT_KEY_MEMBER` / `PD_VAULT_KEY_PLUS`; Vercel env
  `APP_VAULT_KEY_MEMBER` / `APP_VAULT_KEY_PLUS`).
- Keys are handed only to signed-in accounts by `/api/app/unlock`; the PLUS
  key is returned **only** to accounts whose server-side entitlement tier is
  PLUS. Labeled dev keys exist for local bakes and cannot decrypt a
  production envelope.
- Bake guard (`f3_guard.py`, fail-closed) requires a valid v2 envelope and
  scans the baked app tree against canary strings from every keyed dataset
  (677 canaries at the Bottom-Up Audit; zero leaks).
- **Honest limits (from the F3 record itself):** decrypted data is visible in
  an entitled user's own browser (inherent to client-side study content);
  screenshots/copy of rendered text cannot be prevented by anyone. The
  enforceable controls are access + files, and no Desk copy claims more.

## 7. AI tutor ("Ask the Desk", lib/tutor/)
- Provider: Anthropic (live at launch by Eric's ruling). Grounding: the
  Desk's own reviewed corpus only (623 chunks); the tutor ingests **no**
  user documents.
- Tier caps (visitor demo / member 5/day / owner 25/day / PLUS 150/day
  fair-use) are consumed **atomically in the service layer before** any
  retrieval or provider call (Trust Sweep Lane 2).
- In Supabase mode the mock provider can never be selected (fail-closed,
  `lib/tutor/config.ts`). Monthly budget guard in code defaults to $50/mo;
  the Anthropic account cap is $50/mo with auto-reload OFF.

## 8. Account deletion
- `POST /api/account/delete` deletes the auth user; the schema cascade
  purges profiles, entitlements, attempts/answers, tutor data, run state,
  favorites, and dates. Exactly two references do **not** cascade —
  `orders.user_id` and `voucher_codes.assigned_user_id` are detached/nulled
  instead (financial-record retention; documented in the build record as
  intentional, not a bug). Dev-mode local stores are purged browser-side.
- Battery 39/39 (Account Deletion Build + Cross-Verification, Oct 17, 2026).
  **Production proof is a launch hard-gate item** (doc 04) — the cascade has
  not been executed against the production project.

## 9. External parties in the data flow
- **Lemon Squeezy** — merchant of record: checkout, payment data, tax
  remittance, webhook events. LS account 2FA is **active** (verified,
  Connector and Access Sweep — Refresh, Oct 18, 2026).
- **Supabase** — database + auth (above).
- **Vercel** — webapp hosting (account exists; 0 projects at the Oct 18
  sweep; deploy happens at the sitting).
- **Anthropic** — tutor inference only; receives tutor prompts + retrieved
  Desk corpus chunks.
- **Porkbun** — domain registrar/DNS.
- **GoatCounter** — aggregate analytics events (Learning Loop); no ad
  profiling, data never sold (standing rule).
- Platform-account MFA state for Supabase / Vercel / Porkbun: **UNVERIFIED**
  at pack preparation — platform-account MFA verification is a sitting-week
  checklist item (TDOC-11). LS 2FA is the only platform MFA verified today.

## 10. Known documentation drift (flagged, not hidden)
- Migration `0005`'s header comment describes loading voucher codes in
  pre-bought batches (≤5). Operations were superseded by Eric's Oct 18, 2026
  just-in-time ruling: **zero codes held by design**; one code is purchased
  per completed (paid) order and loaded then. The table and function
  mechanics are unchanged; the comment is stale. An assessor reading the
  migration will see the older process described — this note is the
  correction of record until the comment is refreshed.
- `files/Architecture.md` is the Oct 15 design record; its phase narrative
  predates several builds. Where it and a later audit record differ, the
  audit record governs.
