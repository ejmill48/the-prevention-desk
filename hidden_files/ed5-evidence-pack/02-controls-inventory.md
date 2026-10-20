# 02 — Controls Inventory

*Every security control on record, with its evidence pointer. Status key:*
- **PROVEN (internal)** — exercised by an internal audit/build battery with a
  recorded result. Internal proof is not independent verification (ED-5 §2.1).
- **TO-PROVE (live)** — the control exists in code/design; its proof is only
  possible against the production deployment and sits on the launch hard gate
  (doc 04).
- **UNVERIFIED** — not yet checked anywhere. Listed plainly.

## A. Payments + entitlements

| # | Control | Evidence | Status |
|---|---|---|---|
| A1 | Webhook signature verification: HMAC, timing-safe comparison, **fail-closed** when the secret is unset in Supabase mode | Trust Sweep Lane 2 (Oct 18, 2026); Bottom-Up Audit L0 (Oct 18, 2026, tree `592fbce`) | PROVEN (internal, code + rig) · live re-probe TO-PROVE |
| A2 | **Paid-status gate before any grant work**: `order_created` grants only on `"paid"`; `subscription_created` on `"paid"`/`"active"`; held events write nothing (no order row, no entitlement) | RR-L11-02 fix, commit `cef734b`; probe 20/20 (pending/failed/absent → held; held-then-paid → grants) — Audit Re-Run Fix Loop (Oct 18, 2026); re-verified by code identity, Bottom-Up Audit L0 | PROVEN (internal) · live proof TO-PROVE |
| A3 | Refund/dispute events **expire** entitlements, never delete; orders marked refunded/disputed | Webhook route (both stores); probe included refund → EXPIRED (A2 record); Refund Ops Runbook | PROVEN (internal) · live proof TO-PROVE |
| A4 | Duplicate-delivery dedupe + `entitlements(order_id)` partial unique index (prevents double-grant on LS retry) | Launch Sitting Checklist payments addenda (Oct 17, 2026); index verified present on production | PROVEN (production DB object verified) |
| A5 | Account-before-buy: signed-out visitors never receive a checkout URL; `buyAction` is the single decision point; return-to-buy after signup/login | Tier Funnel Fix Loop (Oct 18, 2026), fix commit `3424432`, tierfix audit 38/38 + 9/9 | PROVEN (internal, compiled-build assertions) · **live proof TO-PROVE — BLOCKING hard-gate item (A1)** |
| A6 | Unmatched paid orders grant nothing; recorded `user_id: null, unmatched: true`; A3 claim-heal re-applies the payment gate per row before attaching | Tier Funnel Fix Loop (Oct 18, 2026) | PROVEN (internal) |
| A7 | PLUS10 discount scope = exactly 13 products (Guides, Systems, Career Track only); charged-not-just-displayed check in the test-order sweep | Catalog records; Bottom-Up Audit directive sweep (Oct 18, 2026); sweep itself runs at the sitting | PROVEN (scope, internal) · charged-price proof TO-PROVE at sitting test orders |
| A8 | Refund issuance gated on **Eric as sole approver** (ops control; policy defines eligibility only) | Refund Ops Runbook as amended (BU-L3-01 fix, commit `93ad708`, Oct 18, 2026); Eric directive Oct 18, 2026 | PROVEN (documented control) · LS-dashboard behavior (refund path requires Eric's own action) TO-PROVE at sitting |

## B. Access control + data layer

| # | Control | Evidence | Status |
|---|---|---|---|
| B1 | Single server-side entitlement seam `getServerAccess()`; no client-side entitlement decisions | Bottom-Up Audit L0 (31 references; Oct 18, 2026); Trust Sweep Lane 2 (every API route behind the seam, 401s signed-out) | PROVEN (internal) |
| B2 | RLS enabled on all production tables; owner-scoped policies where clients query directly | Migrations 0001–0006; production verification Oct 17, 2026 (12 tables, RLS on all 12) | PROVEN (production, at 0006) · 0007–0009 posture from migration files, applied at sitting |
| B3 | `voucher_codes`: RLS on, **zero policies**; service-role only; `security definer` assign/reveal/release functions make draw+stamp atomic; one code per order (unique index); reveal stamps once, never moves | Migration `0005_voucher_inventory.sql`; voucher battery 22/22 (Bottom-Up Audit L0 rerun) | PROVEN (internal + migration of record) |
| B4 | `exam_run_state`: RLS on, zero policies; service-role mediated; queries scoped by session user id; allow-list sanitizer (answers + seed only — no question text/keys can be stored); server re-stamps cert/mode | Trust Sweep Lane 2 (Oct 18, 2026); runstate audit 62/62 after the deadline build (Oct 18, 2026) | PROVEN (internal) |
| B5 | Paid-bank answer keys never shipped to an unentitled browser; grading server-side (`/api/grade` 403s without entitlement) | Architecture record; P7 hard-gate definition (Launch Sitting Checklist); Trust Sweep Lane 2 | PROVEN (internal) · production 403 proof TO-PROVE |
| B6 | Dev trust model is runtime-gated off in Supabase mode: `/api/dev/register` returns 409; hand-forged entitlement cookies grant nothing | Trust Sweep Lane 2; Launch Sitting Checklist hard gate items (1)–(4) | PROVEN (internal) · production proof TO-PROVE — hard gate |
| B7 | Cross-account isolation (member A can never read/affect member B's profile, attempts, run state, favorites, dates, flags, entitlements) | RLS policies (B2) + seam scoping (B1, B4); exercised per-route in Trust Sweep Lane 2 | PROVEN (internal, dev project + code) · assessor re-tests independently under ED-5 scope item 4 |
| B8 | Service-role key custody: server-only, Management-API pull at wiring time, never in chat/files/git | Launch Sitting Checklist (Oct 17, 2026); Bottom-Up Audit L0 secrets sweep (0 secrets in diff) | PROVEN (process, internal) |

## C. Content-tier integrity (bake pipeline)

| # | Control | Evidence | Status |
|---|---|---|---|
| C1 | `tier_scrub.py` fail-closed: visitor/member bakes physically exclude PLUS datasets + answer keys; page-body stubs in visitor bake | Grand Audit Run 1 fix (L3-01) + Audit Fix Sweep (Oct 18, 2026); Tier Funnel Check + Fix Loop (Oct 18, 2026) | PROVEN (internal, censuses per bake) |
| C2 | F1 bake exclusion: DRAFT sample-pack masters (full banks + keys) excluded from every baked view/ZIP; build **fails closed** if a master is found; sitemap scrubbed | Launch Sitting Checklist S9 (Oct 17, 2026); Bottom-Up Audit L0 (677 canaries, zero leaks) | PROVEN (internal) · post-deploy 404 proof TO-PROVE — hard gate |
| C3 | F3 vault: keyed app datasets AES-256-GCM, v2 two-envelope (member/plus) under separate keys; guard validates envelope shape + canary scan on every build | Security F3 Remedy Build + Fix Loop B (Oct 17, 2026); F3 Cross-Verification (Oct 17, 2026) | PROVEN (internal) · **both production key pairs TO-PROVE live — hard gate** |
| C4 | Unlock endpoint returns the PLUS key only to PLUS-tier accounts (server-side, from entitlements); signed-out → 401 | F3 Cross-Verification Claim 3 (Oct 17, 2026 — CONFIRMED, one sub-case discrepancy recorded in that file) | PROVEN (internal) · live proof TO-PROVE |
| C5 | Visitor Lab bake = byte stubs for gated packs; per-cert game segregation in data (LAB-13) | Games Coverage and Segregation Audit (Oct 18, 2026); Provenance Fix Loop segregation rider (Oct 18, 2026) | PROVEN (internal) |
| C6 | Baked gated surfaces carry `X-Robots: noindex` / Disallow-all signals; domain serves webapp only (F2 containment) | Bottom-Up Audit L0 (`_headers` check); Launch Sitting Checklist post-deploy proof | PROVEN (bake) · live state TO-PROVE |

## D. Authentication + session

| # | Control | Evidence | Status |
|---|---|---|---|
| D1 | Anti-enumeration: identical error for wrong password vs unknown email; reset returns 200 for existing + nonexistent emails | Trust Sweep Lane 3 (Oct 18, 2026, exercised on dev GoTrue) | PROVEN (dev project) · production behavior TO-PROVE with production mail |
| D2 | Email confirmation required (autoconfirm OFF); duplicate-signup state tells the truth ("already have an account", no false "confirmation sent") | Trust Sweep TS-L3-01 + Trust Fix Loop (Oct 18, 2026) | PROVEN (dev) · production confirm-email setting + real delivery TO-PROVE — hard gate |
| D3 | Resend-confirmation wired to GoTrue `/auth/v1/resend`, error-mapped incl. hourly-cap copy | Trust Fix Loop (Oct 18, 2026) | PROVEN (wiring, dev — refused by dev mailer cap) · **successful SEND UNPROVEN — BLOCKING hard-gate carry** |
| D4 | Session death on logout is server-side (reused token → 403 `session_not_found`); password change invalidates old password | Trust Sweep Lane 3 | PROVEN (dev) |
| D5 | Refresh-token **reuse detection** | Trust Sweep Lane 3: **INCONCLUSIVE** — attempts died at the connection level on dev | **UNVERIFIED** · carried to sitting auth proof (doc 04) |
| D6 | Token-verification timeouts (fail fast, not hang) | F3 Cross-Verification rig: garbage token vs *unreachable* host stalled >120 s; fails closed, no key/mutation | **UNVERIFIED for production** · TO-PROVE against reachable production host — hard gate |

## E. Tutor

| # | Control | Evidence | Status |
|---|---|---|---|
| E1 | Tier caps consumed atomically **before** retrieval/provider call | Trust Sweep Lane 2; tutor battery 74/74 | PROVEN (internal) |
| E2 | Mock provider can never be selected in Supabase mode (fail-closed config) | Fix Round — Tutor Hardening (Oct 17, 2026); Launch Sitting Checklist tutor gate | PROVEN (internal) · `TUTOR_PROVIDER` UNSET check TO-PROVE at deploy |
| E3 | Corpus boundary: retrieval scoped to the caller's owned certs; CFI-scoped retrieval returns zero ICC drill chunks | Provenance Fix Loop boundary probe 19/19; recheck re-derivation 17/17 (Oct 18, 2026) | PROVEN (internal) · live tutor proofs TO-PROVE — hard gate |
| E4 | Spend ceiling: account cap $50/mo, auto-reload OFF; in-code budget guard default $50 | Launch Sitting Checklist step 6 (Oct 17, 2026 — $20 starter credit paid, receipt #2318-2777-6103) | PROVEN (account state at purchase) · env wiring TO-PROVE at deploy |

## F. Deletion + retention

| # | Control | Evidence | Status |
|---|---|---|---|
| F1 | Account deletion purges via schema cascade (profiles, entitlements, attempts, tutor, run state, favorites, dates); `orders.user_id` + `voucher_codes.assigned_user_id` detached, not deleted (financial retention, documented intent) | Account Deletion Build (Oct 17, 2026); battery 39/39 | PROVEN (internal/dev) · **production proof TO-PROVE — hard gate** |
| F2 | Deleted-account session death: replayed cookies must refuse / return zero data on all member endpoints | Account Deletion Cross-Verification (Oct 17, 2026) | PROVEN (internal) · production replay proof TO-PROVE — hard gate |
| F3 | Own-data export (TDOC-9): owner-only; answers never queried | Profile Library Wave (Oct 18, 2026); profile-library audit 76/76 | PROVEN (internal) |

## G. Platform + deployment posture

| # | Control | Evidence | Status |
|---|---|---|---|
| G1 | Host-level rate limiting (F4) on `/api/grade` + auth routes | Recorded as host-level **at the sitting**, proven at the hard gate (Launch Sitting Checklist) | **TO-PROVE — no evidence exists yet, by design of the sequence** |
| G2 | Content-Security-Policy on both surfaces (baked `_headers` CSP; webapp CSP — script-src currently allows `'unsafe-inline'` for Next hydration; nonce tightening is a recorded consideration, not done) | Bottom-Up Audit L0 (bake `_headers` present); Launch Sitting Checklist (hard-gate confirmation of both CSPs) | PROVEN (bake) · **as-deployed state TO-PROVE** |
| G3 | Dependency posture (`npm audit`) | Checklist note: audit endpoint unreachable from the build VM; must run from a network that reaches it | **UNVERIFIED** · TO-RUN at the sitting |
| G4 | Lemon Squeezy account 2FA active | Connector and Access Sweep — Refresh (Oct 18, 2026) | PROVEN |
| G5 | Platform-account MFA — Supabase, Vercel, Porkbun | TDOC-11: verification is a sitting-week checklist item | **UNVERIFIED** |
| G6 | No secrets in the tree/diff; customer surfaces carry no personal name or home address | Bottom-Up Audit L0 full-diff sweep (0 secrets; 0 name hits on surfaces) | PROVEN (internal, at `592fbce`) |
| G7 | No upload surface anywhere in the product | Ideas Digestion Supplement §2.2 (Oct 18, 2026) + pack-preparation re-grep (doc 03) | PROVEN (internal) · assessor confirms absence under ED-5 |

## Standing batteries (internal regression evidence, latest full runs)
TEI 106/106 · tutor 74/74 · voucher 22/22 · deletion 39/39 · runstate 62/62 ·
tierfix 38/38 · profile-library 76/76 · rank10 60/60 · retention/missdeck/
trustfix ALL GREEN · app tests 129/129 · pipeline BUILD OK (166 baked pages at
HEAD `833d548`; wording micro-pass at `6e12cc7`).
Sources: Bottom-Up Audit (Oct 18, 2026) + the fix-loop records of Oct 18, 2026.
