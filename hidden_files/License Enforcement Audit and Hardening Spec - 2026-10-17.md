# License Enforcement Audit and Hardening Spec — 2026-10-17

**Directive (Eric, Oct 17, 2026 ~9:32 PM):** "Make sure that everything purchased and used is for the user. Not shared. Can't be copied and sent. User gets it. No one else." — the single-user license law.

**Scope & method:** read-only audit of the current build (files + grep evidence, Oct 17, 2026). No code was changed and no build was run for this report. Where a prior audit already proved a claim on the baked artifact (Security F3, voucher, tutor, TEI, deletion, E2E), this audit cites it rather than re-proving it.

**Bottom line up front:** the money gates are genuinely strong — paid banks are server-gated per account in the webapp, the app payload ships as ciphertext, there are no downloadable paid files anywhere, and a purchase cannot be claimed by a different account. The real-world exposure is not the gates; it is (1) plain credential sharing, which nothing technical currently deters, (2) one accepted design residual — the app vault's single key spans member + PLUS datasets, and (3) the preview-tier containment rule, which is procedural: the plaintext it protects against leaking must simply never be hosted. Details, ranked gaps, and a sized hardening spec follow.

---

## (a) Enforcement census — every paid asset, how it is delivered, what stops a non-buyer

| Asset | Delivery | Entitlement check | Downloadable? | Verdict |
|---|---|---|---|---|
| 6× Study Guides ($59) | Webapp account library — online study in the buyer's account (house delivery model; no guide files exist as downloads) | Server-side: `getServerAccess()` (`webapp/lib/entitlements.server.ts`) verifies the Supabase token, loads entitlements from Postgres by user_id | No file exists to download | **Strong** |
| 6× Exam Systems ($99) | Webapp `/practice/[cert]/system` — server-rendered run; questions pass through `toPublic()` (`webapp/lib/questions.ts`), which strips every key field before serialization; grading is server-side at `/api/grade` | Page gate `access.canSystem(cert)` (upsell + zero question data on refusal); `/api/grade` mirrors the same predicates and 403s (E2E gates battery 29/29; TEI audit 77/77) | No | **Strong** |
| FI-II timed bank (50 Q, keyed) | Webapp sim/system data (`data/questions/fi2-timed.json`, server-side import only); in the static bake it ships **encrypted** inside the app vault (`vault_bake.mjs`: "the timed bank ships ENCRYPTED in vault.enc.json") | Same server seam (webapp); AES-256-GCM ciphertext (app) | No | **Strong** |
| Exam Room Kits FI-II / FF-I ($169) | Bundle-class: the paid value is Guide + System entitlements (above). The concierge layer (materials list, tab plan, scheduling walkthrough) is **public by Eric's ruling** (Desk Packet C11, KEEP PUBLIC) — `app/kit/fi2`, `app/kit/ff1` carry no access gate, deliberately | Entitlement rides on the underlying packets (server-gated) | No (public pages, nothing paid to download) | **By design** — the free layer is marketing; the paid content behind it is gated |
| EMT Voucher Bundle ($259) | Guide + System entitlements (above) + one NREMT voucher code held **server-side only** (`voucher_codes`, RLS enabled with ZERO policies) | `GET /api/vouchers` 401 signed-out; `POST /api/vouchers/reveal` 403 for non-owners **with zero code bytes in the response**; assignment is a security-definer function, idempotent per grant (voucher audit 22/22) | The code is text by nature — once revealed it is the buyer's to use at NREMT; it is bound to one order/account until reveal | **Strong** |
| PLUS — 50-Q Exam Sim | Webapp `/practice/[cert]/sim` | `access.canSim()` server gate; `/api/grade` sim mode checks the same predicate | No | **Strong** |
| PLUS — QOTD archive | Webapp `/qotd/archive` | `access.isPlus` server check (`app/qotd/archive/page.tsx`) | No | **Strong** |
| PLUS — full 50-card decks, puzzle archive, PLUS games (static app) | Static app datasets inside `vault.enc.json` (AES-256-GCM), decrypted in-memory after `/api/app/unlock` | Unlock requires a verified session (401 signed-out; production key from env, fail-closed 503). **But one key opens the whole envelope** — member and PLUS datasets share it; PLUS features inside the app are then gated client-side by the returned `tier` | No file; ciphertext only in the payload (f3_guard: 418 canaries, 0 hits outside the allowlist) | **Adequate, one known residual** — see Gap 2 |
| PLUS — in the webapp (archive, sim, tutor tier) | Webapp server surfaces | `isPlus(entitlements)` computed from the session user's own entitlements only | No | **Strong** |
| AI Tutor tiers (free 5/day · owners 25/day · PLUS 150/day + plan) | Webapp `/api/tutor/*` | Gate order 401 → kill switch → scope → budget → atomic cap; usage is keyed by user_id (`tutor_usage_daily`, `tryConsumeChat(userId, day, cap)`); conversations are owner-checked (`getConversation(id, userId)`); cross-verification confirmed caps exact, scope refusals unbilled, tier-leak canary CLEAN | No | **Strong** |
| Member-tier content (free account: Sprint 25Q, track games, glossary, member decks) | Static app vault datasets + webapp member surfaces | Any verified account unlocks the app vault (by design — member content is the free tier's value); webapp money gates unaffected | No | **By design** |
| Crew packs (5/10 seats) | Not yet sold live (deferred LS list; manual fulfillment) | Copy binds seats per person (see §d census); fulfillment is an ops process, not yet an in-app assignment system | No | **Copy strong, mechanism pending** — see Gap 5 |
| Free tier (15-Q samples, diagdata, QOTD daily question, free decks) | Public on purpose | None — this is the funnel's front door | n/a | **By design** — allowlisted public content, incl. the samples' keys (they are the free diagnostic) |

**Census result:** no paid asset is reachable without an entitlement check on its delivery surface; no downloadable paid file (PDF/ZIP/print-pack) exists on any surface — a grep for `.pdf`/`.zip` hrefs across the static site returns zero; the static bake's visitor tier contains no keyed bank data (0 `answerIndex` hits in the baked visitor tier's timed-bank.js; the app payload carries ciphertext + a 222 B null bank stub).


---

## (b) Confirmed-strong layers (with evidence)

1. **One server-side access seam for the whole webapp.** `webapp/lib/entitlements.server.ts` — `getServerAccess()` is the single gate every paid page and API route calls. In Supabase mode it verifies the `pd_sb_token` against Supabase Auth and loads entitlements from Postgres with the service role; the dev cookies are **never read in that mode**, so a forged `pd_session`/`pd_ent` grants nothing (also a GO-LIVE HARD GATE item, proven in the E2E forgery pair: 403 with zero data in simulated Supabase mode). Cookie payloads are shape-validated so malformed input degrades to "no access," never to a 500-or-grant.
2. **Keys never ship to the client.** `lib/questions.ts` `toPublic()` builds the client question shape with the key fields *absent from the type* — "never serialize a paid bank to the client" is enforced structurally, not by filtering discipline. Grading happens server-side (`/api/grade` re-checks `canSystem`/`canSim` per request; TEI sanitization shared via `lib/tei.ts`; golden regression proved single-answer grade responses byte-identical).
3. **A purchase cannot be claimed by a different account.** Checkout carries the signed-in buyer's user id as LS custom data (`lib/checkout.ts`). The webhook grant (`lib/store.server.ts` `grantForOrderSupabase`) resolves the buyer by (i) custom-data user id **verified against the profiles table**, then (ii) profile email match. If neither matches, the order is recorded with `user_id NULL` + `unmatched: true` for manual reconciliation and **nothing is granted**. Duplicate deliveries return the prior grant instead of double-granting; the `entitlements(order_id)` partial unique index (applied to production at the sitting) closes the double-grant window at the database level.
4. **Refunds actually revoke.** Webhook refund/dispute → entitlements **expired, not deleted** (audit row kept), in three match tiers with a guard so a term refund can't strip unrelated permanent packets; unrevealed voucher codes return to inventory, revealed codes never re-sell.
5. **RLS is a real second layer.** Migration 0001: RLS enabled on all tables; `own entitlements read` / `own orders read` / `own profile` policies keyed to `auth.uid()`; a `questions by access` policy gates bank rows by entitlement. `voucher_codes` (0005) has RLS with **zero policies** — reachable only through security-definer functions. Production DB verified at the sitting: 12 tables, RLS on all 12.
6. **The app payload is ciphertext.** F3 remedy: 8 keyed datasets AES-256-GCM-encrypted into `vault.enc.json`; bank.js bakes as a 222 B null stub; `f3_guard.py` fails the build on any of 418 canaries outside the allowlist; `/api/app/unlock` returns the key only to a verified session (401 signed-out, 503 fail-closed when the production key is unset) with `Cache-Control: no-store`. Cross-verified independently and signed off by the Coordinator Oct 17.
7. **Voucher codes are owner-only end to end.** Code values live server-side only; non-owner reveal attempts return 403 with zero code bytes; reveal stamps once (`coalesce`); assignment is idempotent per grant and skips locked rows (`FOR UPDATE SKIP LOCKED`). Audit 22/22.
8. **Tutor value can't be pooled.** Caps, conversations, plans, and history are all keyed by user_id in Postgres and in the dev store alike; the shared Explain-this cache holds only our own per-question rationale and is served only after the caller's scope gate passes (cross-verification: poisoned stale cache row never served; tier-leak canary clean).
9. **Account deletion respects the license boundary in reverse.** Deletion wipes entitlements/attempts/tutor data by cascade, detaches (never deletes) order records with buyer email scrubbed, and releases only *unrevealed* voucher codes — a deleted account leaves nothing claimable behind (deletion audit 39/39; cross-verification confirmed zero email hits post-delete).
10. **No signed or expiring content URLs exist** — because there is nothing to link to: delivery is session-rendered pages and one session-gated key endpoint. There is no URL a buyer could forward that would give a non-buyer content. (LS checkout URLs are public by nature, but buying is not access — access still requires the matching account, per layer 3.)

---

## (c) License-terms census — where the single-user license is actually stated

| Surface | Stated? | Text (substance) |
|---|---|---|
| Static buy decision (`files/site/buy.html`) | ✅ | "Packets are licensed to you alone: no downloads, no sharing." (shown at the buy decision, with the refund terms) |
| Static legal page (`files/site/legal.html`, Terms of use) | ✅ Strongest statement on file | "Products are licensed for the buyer's own study use (crew packs: one seat per person, as labeled)… no file downloads of paid products, and library items can't be copied or shared. Please don't redistribute or resell access…" |
| Static profile/library (`files/site/profile.html`) | ✅ | "they can't be downloaded or shared; each purchase is licensed to you." |
| One-pager (static `one-pager.html` + webapp `/one-pager`) | ✅ | "open inside the buyer's account library for online study (no downloads, licensed to the buyer)." |
| Crew pack copy (site products + webapp products) | ✅ Per-person | "each seat is one person's own Exam System access — any title, assigned by the owner." Seats are framed as named individuals' access, **not** a shared pool login. No surface anywhere offers or implies a shared login. |
| Refund Ops Runbook | ✅ (ops-side) | Refund/revocation + voucher carve-outs assume one buyer per purchase |
| Brand Playbook | ✅ | "Library delivery: bought products live in the buyer's account library; no downloads, no sharing." |
| **Webapp /profile library header** | ⚠️ **Missing** | The webapp profile shows the buyer's name/email as the page header, but the library section itself carries **no license line** (grep: no "licen…" in `app/profile/page.tsx`). The static mirror has it; the surface that actually delivers paid content doesn't. → Gap 4 |
| **Webapp products / checkout step** | ⚠️ **Partial** | Products pages carry the crew per-seat line and the one-pager carries the license line, but there is no license line at the webapp's own buy decision moment (the LS checkout handoff). → Gap 4 |
| **Webapp legal surface** | ⚠️ **Absent as a route** | The webapp has no `/legal` route; terms live on the static `legal.html` (the domain serves the webapp — the static legal page's reachability at launch depends on the deploy shape). → Gap 4 |

**No surface contradicts the license.** Nothing anywhere promises downloads, sharing, transfer, or multi-user access for a single purchase. The gaps are omissions on the webapp side, not conflicts.

---

## (d) Copy/share vectors — the honest enumeration

| Vector | State today | Stoppable? |
|---|---|---|
| Copy/paste of rendered text; screenshots; phone photos of the screen | Fully possible on any rendered page, on every platform that exists | **No — by anyone, at any price.** Any vendor claiming otherwise is selling theater. Mitigation is deterrence + identity display (below), not prevention |
| Printing a rendered run | Print CSS is a designed feature (free pages print cleanly; chrome is hidden in print). A buyer can print a practice run they are entitled to, one run at a time | Not fully; bounded by the fact that banks reshuffle per run and full-bank extraction via print would take dozens of manual runs |
| View-source / devtools on the webapp | Shows only `toPublic()` question shapes for the run in progress — no keys, no full bank | Already closed structurally (layer 2) |
| View-source on the static bake | Visitor tier: free-tier content only (samples with keys are free by design). **Member/plus preview tiers and the six pack masters contain full keyed content in plaintext** — they exist for preview only, behind the F2 containment rule (never hosted; preview-only markers + Disallow-all + X-Robots-Tag in every bake; domain serves the webapp only) | Closed **procedurally** — see Gap 3 |
| Account sharing (one login, several people) | Nothing detects or limits it: Supabase Auth permits concurrent sessions; the app has no session/device accounting (grep: no concurrency or device-limit code exists) | Partially deterrable — see Gap 1 |
| Credential forwarding (password sharing) | Same as account sharing; no 2FA on buyer accounts (email/password + reset flow) | Deterrable only |
| Link sharing | No content URLs exist to share (layer 10). A shared *session* is just account sharing by another name | Closed by architecture |
| App vault extraction | A signed-in member can, with devtools-level effort, extract the decrypted datasets from their own browser — including PLUS datasets (single key; Gap 2). The webapp's money gates are unaffected | Reducible (split keys), not eliminable — decrypted content in the user's own browser is inherent to offline study |
| Voucher code forwarding | Once revealed, the code is bearer text — the buyer can hand it to anyone, who redeems it at NREMT under their own name | By nature of the instrument; bounded to exactly one code per purchase, and the packets stay account-bound |
| Tutor output copying | Explanations/chat text can be copied like any text | No; and low value to a non-buyer without the bank + caps behind it |

---

## (e) Gaps, ranked by real-world risk

### Gap 1 — Credential sharing has zero technical deterrent (HIGHEST real-world risk)
The likeliest license violation in the real world is not hacking; it is one buyer giving their login to their crew. Today: no concurrent-session signal, no device/IP accounting, no buyer-identity display inside the delivered content, no sharing clause at the webapp buy decision. The tutor's per-account caps bound the AI cost of sharing, and packets are cheap enough that sharing is lazy rather than desperate — but nothing even *notices* it.
**Hardening spec (sized):**
- **1a. License line at every buy decision + library header** (copy only; §f text). ~1 build hour across surfaces. Stops: nothing technical; establishes the term the buyer agreed to, which is what makes revocation for abuse defensible.
- **1b. Buyer-identity display in the library** — "Licensed to {display name} · {email}" as the library header line on webapp /profile + app library (the identity is already shown as the profile page header; this puts it on the content itself). ~1–2 build hours. Stops: casual resharing of screenshots gets the buyer's own name in frame — the classic soft watermark; deters, doesn't prevent.
- **1c. Session-signal logging (detective, not blocking)** — record last-seen IP + user-agent + a coarse concurrent-session count on the existing server seams (grade/unlock/tutor calls) into a profiles-side field; surface only as an ops flag in the Learning Loop digest when an account shows implausible spread (e.g., 4+ distinct networks in a day). ~half a build day incl. privacy-policy line. Stops: nothing by itself; gives Eric a factual basis to act on egregious sharing under the terms. **Do NOT auto-block** — firefighters legitimately study from the station, the truck, and home.
- **1d. Terms remedy** — the legal page gains one sentence reserving revocation for account sharing/redistribution (pairs with 1a). Copy only.

### Gap 2 — App vault: one key spans member + PLUS datasets (KNOWN, previously accepted)
Any free member's unlock returns the single vault key; PLUS datasets (full decks, sim data, archive) sit in the same envelope, gated afterward only by the client-side `tier` value. Extracting PLUS content from the app is a devtools exercise for a free account. This was documented and accepted in the F3 sign-off ("any free member gets the key, by design — the money gates remain server-side in the webapp"), and the webapp's PLUS gates (Sim grading, archive, tutor tier) are genuinely server-side. Eric's Oct 17 directive re-opens the question, so it is re-flagged here rather than silently carried.
**Hardening spec:** split the envelope — two ciphertext payloads (member datasets under key A, PLUS datasets under key B); `/api/app/unlock` returns A to any member, B only when `isPlus`. ~half a build day (bake step + unlock route + PDVault dual-key handling + guard canaries ×2) + cross-verification. Stops: casual PLUS extraction by free members. Does NOT stop: a PLUS buyer extracting their own tier's content (inherent), or webapp-side copying (already bounded by toPublic).

### Gap 3 — Preview-tier containment is procedural (LOW probability, CATASTROPHIC impact)
The baked member/plus static tiers and the six `*-pack.html` masters hold full keyed banks in plaintext. Every safeguard is a rule + a check, not physics: F1 fail-closed bake guard, preview-only markers, deploy exclusions list, post-deploy 404 proofs as a hard-gate step, and the burned Oct 17 Netlify preview link as the standing lesson. If a future hand ever hosts the wrong ZIP, the entire bank leaks at once.
**Hardening spec:** keep the existing stack and add one structural tooth — the bake already refuses masters; extend the same fail-closed posture to distribution: preview ZIPs are built only by the pipeline (which packs *views*, post-F3-correction), and the sitting hard gate's 404 proofs (pack paths + /plus/ /member/ /app/) stay **blocking**, re-run after any future static-host change. ~0 build (process); the cost is discipline. Stops: accidental publication. Does NOT stop: a deliberate insider leak (nothing does).

### Gap 4 — Webapp omissions: no license line at its buy decision or library header; no webapp legal route (LOW risk, CHEAP fix)
The static surfaces state the license well; the webapp — the surface that actually delivers paid content — omits it at the two moments that matter (buy decision, library), and has no terms route of its own.
**Hardening spec:** add the §f license line to (i) webapp products/buy-decision area, (ii) webapp /profile library header (with Gap 1b identity), (iii) add a webapp `/legal` route carrying the same Terms of use text as static legal.html (or a server redirect to the canonical page, decided at build by which shape the domain serves). ~1–2 build hours total. Stops: "I didn't know" claims; completes the terms census.

### Gap 5 — Crew seats: per-person in copy, manual in mechanism (LOW now, MUST precede scale)
Crew copy correctly binds each seat to one person, assigned by the owner — but crew packs are not in the live LS catalog (deferred/manual fulfillment), and there is no in-app seat-assignment system: fulfillment is an ops act (grant to named accounts by email). That is safe *because* the grant machinery is per-account — a seat can only ever land on one named account — but nothing yet lets a pack owner assign/reassign seats self-serve, and Bureau Plan (post-launch) promises movable seats, which will need an assignment ledger.
**Hardening spec:** now — fulfillment runbook line: seats are granted only to named individual accounts (email per seat collected at fulfillment); never issue a shared/pool login (there is no such mechanism — keep it that way). At Bureau Plan build — seat-assignment table (pack → seat → user_id, owner-managed, moves logged). Sized with the Bureau Plan build, not before. Stops: pool-login drift at scale.

### Gap 6 — Members-exclusive source docs live outside the delivery system (INFORMATIONAL)
`files/members-exclusive/` (checklists, drill starters) and `files/paid-masters/` are source documents, not shipped files — they sit outside `files/site/` and outside the webapp, and no shipped surface links them. No action beyond keeping them out of any future bake input (the F1 guard's masters posture covers the pattern).

### The plain-language truth (for the record, and for any future copy)
No one — not us, not Pocket Prep, not a streaming service — can stop a buyer from photographing a screen or copying text they can read. What *can* be enforced, and is, is the stack around it: **no downloadable files, per-account server-gated access, keys that never reach the browser, an encrypted app payload, one buyer per purchase enforced at the grant, refunds that revoke, and the license stated where the buyer agrees to it.** Hardening Gaps 1/2/4 raises deterrence and evidence; it does not change the physics of screenshots, and no copy should ever claim it does.

---

## (f) The license line — exact text recommended for Eric's approval

**At every buy decision** (static buy page already carries a close variant; this unifies all surfaces incl. the webapp checkout handoff):

> **Licensed to you alone.** Your purchase is for one person's study — it lands in your account library for online study only. No downloads, no sharing, no shared logins. (Crew packs: one seat per person, as labeled.)

**As the library header** (webapp /profile + app library; renders the buyer's own identity — Gap 1b):

> 📚 My Library — licensed to {display name} ({email}). Everything here opens only in your account, for your study alone.

Both lines are consistent with the existing legal-page Terms of use, which remains the governing text; these are its point-of-decision and point-of-use echoes. One addition to legal.html is recommended with them (Gap 1d): *"Accounts and library access found shared or redistributed may be revoked without refund beyond the standard policy."*

## (g) Recommended Grand Audit charter addition

Add to the charter (`files/Grand Consensus Audit - Charter - 2026-10-17.md`) as a dated amendment:

> **L11 (Payments & Store) gains a named sub-lane: L11-L — License Enforcement**, owned by L11 with L1 (Code) supporting the route-level checks. L11-L re-runs this census on the audited bake and must confirm, with evidence: (1) no paid asset reachable without its entitlement check on any surface; (2) no downloadable paid file exists in the baked payload; (3) the license line (§f) present at every buy decision and every library header, all surfaces; (4) app vault state (single-key residual either closed per Gap 2 or explicitly re-accepted in the lane report); (5) preview-containment intact (bake guards pass; no member/plus/master content in any hosted artifact). **An L11-L FAIL caps L11 and L13** (license terms are a trust surface), per the charter's existing no-averaging-away rule. First run: on the Grand Audit trigger bake, against this file as the baseline.

Rationale for the home: L11 already owns the money chain (checkout → webhook → entitlements) that the license technically rides on; L13 (Conversion & Trust) is the secondary stakeholder because the license line is also a trust statement at the buy decision. A separate top-level lane was considered and rejected — license enforcement has no content of its own to judge; it is a property of the payments chain and the bake.

---

## Appendix — evidence index (all read Oct 17, 2026)

- `webapp/lib/entitlements.server.ts` (the seam; Supabase token verification; dev cookies unread in prod mode)
- `webapp/lib/store.server.ts` (`grantForOrderSupabase` buyer resolution + unmatched-no-grant; `revokeForOrderSupabase` tiered expiry)
- `webapp/lib/questions.ts` (`toPublic()` key-stripping; server-only bank imports)
- `webapp/lib/checkout.ts` (custom data: product_slug + user_id)
- `webapp/lib/vault.server.ts` + `webapp/app/api/app/unlock/route.ts` (key custody; 401/503 gate order; tier note)
- `webapp/app/api/grade/route.ts`, `app/practice/[cert]/system/page.tsx`, `app/practice/[cert]/sim/page.tsx`, `app/qotd/archive/page.tsx` (server gates)
- `webapp/app/api/vouchers/route.ts`, `app/api/vouchers/reveal/route.ts` (401/403 owner checks)
- `webapp/lib/tutor/store.ts` (user_id-keyed usage/conversations)
- `webapp/supabase/migrations/0001_init.sql` (RLS + policies), `0005_voucher_inventory.sql` (zero-policy codes table)
- `files/site/buy.html`, `files/site/legal.html`, `files/site/profile.html`, `files/site/one-pager.html`, `files/site/products.html`; `webapp/app/one-pager/page.tsx`, `webapp/app/products/page.tsx`, `webapp/app/profile/page.tsx` (terms census)
- Baked views (`~/workspace/tmp-build/views/`): visitor tier keyed-content grep = 0; preview markers present; `views/app/vault.enc.json` present
- Prior audits cited: Security F3 Remedy Build + Cross-Verification + Coordinator sign-off; Voucher Reveal UI Build (22/22); AI Tutor Build + cross-verification (74/74, 5/5 claims); TEI Engine Build (77/77); Account Deletion Build + Cross-Verification (39/39); E2E Functional Audit (gates battery 29/29); deploy-exclusions.md

## F-08 RULING — the QOTD pool is NOT public-by-design (Foundation fix loop, Oct 17, 2026)

Coordinator ruling, executed in the Foundation (L0) fix loop: **the 390-question
QOTD pool is not a public asset.** Answer keys never ship in any bake that can
be hosted or handed out. Implementation: every baked view (visitor / member /
plus / app) now ships the keyless public engine — an empty pool plus today's
single item with its key, which is public by the feature's own design — instead
of the full keyed pool file. The full pool remains only in the source tree
(`files/site/qotd-pool.js`, `files/app/qotd-pool.js`), which is a development
source, confirmed non-hosted: production serves the webapp only, and the app
bake's keyed datasets move exclusively through the two-envelope vault (F3).
Census proof at the fix loop's rig: all four baked `qotd-pool.js` files are
byte-identical (sha256 prefix 0bbe578ef330, 5,722 B vs the 334,051 B keyed
source). Where a future surface genuinely needs pool data client-side, it
ships keyless or under the same envelope discipline as other member content —
no third option.
