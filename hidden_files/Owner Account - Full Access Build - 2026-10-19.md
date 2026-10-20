# Owner Account — Full Access Build — 2026-10-19

**Eric's direction (Oct 19, 2026, ~3:07 AM PDT, verbatim):** "Make sure i have a full account to train on this thing! I want it!! I want the app. Full account."

**Outcome:** Eric gets ONE account — his identity, **ejmill48@msn.com** — that unlocks everything on every surface: all 37 products' content, PLUS active with no expiry, and the tutor's top tier. This record is the map, the grant mechanics, the dev proof census, and the production sitting step. **No password for Eric was created, set, stored, or logged anywhere in this build** — the grant keys on the account's verified email; Eric registers and signs in with credentials he sets himself (production: his own tap at the sitting; dev proof: throwaway accounts only, destroyed after).

**Build states (honest):** grant operation BUILT (dev face + production face) · dev sync seam BUILT · profile comp label BUILT · migration 0012 DRAFTED (rehearsal = the sitting's OWNER GRANT step; the dev proof runs on the file store, the environment every battery proves on) · production grant NOT RUN (it executes at the sitting, after the hard gate — see §5).

---

## 1 · The map — how accounts + entitlements actually work today

### Identity (who you are)
- **Production:** Supabase Auth owns identity. `profiles` (1:1 with `auth.users`) mirrors email/display data. The browser mirrors its Supabase access token into the `pd_sb_token` cookie; the server verifies the token with Supabase Auth (`lib/entitlements.server.ts` → `getServerAccess()` — THE access seam; every paid page and API reads access there and nowhere else).
- **Dev webapp:** a browser-local store (`lib/store.ts`, `DevLocalStore` over localStorage: `pd_users` / `pd_profiles` / `pd_entitlements` / `pd_orders`) is the session's source of truth. Signup/sign-in also mirror the account into the server file store via `POST /api/dev/register` (a second user row, id prefix `srv_`, password placeholder `"dev-mirror-no-login"` — a mirror, never a login). Session + entitlements are mirrored into the `pd_session` / `pd_ent` cookies, which is what `getServerAccess()` reads in dev mode.

### Entitlements (what you may open) — the store that owns the grant
- **Production:** Postgres `public.entitlements` is the ONLY source (`user_id`, `product_slug`, `source ∈ purchase|admin|promo`, `order_id`, `starts_at`, `expires_at`; RLS in migration 0001 mirrors the same predicates). The Lemon Squeezy webhook's `grantForOrder()` writes rows there with the service role (`lib/store.server.ts`), resolving the buyer by checkout `user_id`, then by profile email. Reads: `listEntitlementsAdmin(user.id)` inside `getServerAccess()`.
- **Dev:** TWO stores. The server file store (`webapp/.devdb.json` via `DevFileStore`, `PD_DEVDB_DIR`-isolated per battery) is where webhook grants land — keyed by the MIRROR (`srv_`) user id. The browser local store is where the session's entitlements live; `simulatePurchase` grants there directly (source `promo`).

### How the app learns of a grant
The static app (PWA, served at `/app/`) holds NO entitlement state of its own. When it needs to unlock, it calls `GET /api/app/unlock` with the account's session cookies; the server computes the tier from `getServerAccess()` entitlements and returns vault keys: the `member` envelope key to any signed-in account, the `plus` envelope key ONLY when `access.isPlus` (Security F3 tier split). So the app sees exactly what the server-side entitlements say — one identity, one grant, every surface that asks the server. The Mental Health Corner / static site bakes are not account surfaces (tier-scrubbed previews; the live domain serves the webapp only, and the post-deploy 404 proof keeps `/member/`, `/plus/`, `/visitor/`, `/app/` bakes off it).

### What the tutor tier resolver reads
`lib/tutor/usage.ts` → `resolveScope(access)`: from the SAME `getServerAccess()` entitlements — PLUS active ⇒ tier `plus`, cap `chatCap("plus")` = **150/day** (`lib/tutor/config.ts`); any packet ⇒ `owner` (25/day); signed-in free ⇒ `free` (5/day). `ownedCertsFor()` expands bundles (`all-access` ⇒ all six certs). **The tutor has no separate tier store and no owner flag** — a permanent PLUS entitlement + full packet ownership resolves the top tier by the ordinary rules.

### THE SEAM THAT WAS MISSING (found by this build, cured smallest-honest)
In **dev only**, a server-side grant never reached the browser session: webhook/owner grants land in the server file store under the mirror id, while the session reads the browser store and writes `pd_ent` from it. A granted account's browser stayed locked in dev despite fully-granted server state. (Production never had this gap — one store.) **Cure built:** `GET /api/dev/entitlements` (dev-gated, 409 in Supabase mode, same family as `/api/dev/register`) returns the mirror account's server-store entitlements for the validated dev session's email; `lib/auth.tsx`'s dev refresh pulls them and merges via the pure `mergeEntitlements()` (`lib/devsync.ts`) into the browser store through `DevLocalStore.importEntitlements()` — idempotent by entitlement id, re-keyed to the session's user id, local rows untouched. From there the rows are ordinary local entitlements: they ride `pd_ent`, open the webapp gates, and — through `/api/app/unlock` — the app.

---

## 2 · The owner grant — mechanics

**One operation, two faces, identical rules** (`webapp/scripts/owner-grant.mjs`):

| | Dev face | Production face |
|---|---|---|
| Command | `node scripts/owner-grant.mjs --email <email> --by "<grantor>" [--base <dev server>]` | `node scripts/owner-grant.mjs --prod --email <email> --by "<grantor>"` |
| Path | POSTs to `POST /api/dev/owner-grant` → `grantOwnerComp()` (`lib/ownergrant.server.ts`) → `DevFileStore` | Service role (env-passed, never printed/stored) → Postgres directly |
| Account resolution | `findUserByEmail` in the file store (the mirror row — the same row the webhook resolves) | `profiles.email` lookup |
| Catalog | `PRODUCTS` from `lib/products.ts`, at runtime | `select slug from products`, at runtime |
| Refusals | 404 no account · 400 no grantor · 409 in Supabase mode (route) | Fails loud, grants nothing: `ops_grants` missing (0012 not run) · no account · products unreadable |

**Rules (both faces):**
1. **Every current product slug** — derived at runtime (37 today). No hardcoded list exists anywhere in the grant path.
2. **No expiry on anything** — PLUS terms granted with `termDays`/`expires_at` = null. A permanent `plus_term` row makes `isPlus()` true forever, which is also the tutor's top-tier key. This no-expiry choice is the one deliberate difference from a purchase grant, and it applies to the owner's own account only.
3. **Ordinary rows, same path** — entitlements written with `source = 'admin'` (the schema's non-purchase source, CHECK-constrained since 0001), `order_id = NULL`, through `grantEntitlement` / a plain insert — the same write a webhook grant makes. **No backdoor flag, no email check in any access predicate; revoke the rows and the access is gone.** Access code was not touched except the profile's display label (§3).
4. **Idempotent** — a slug with ANY active entitlement (any source) is skipped and reported as already active; a re-run inserts nothing and appends a record showing 0 granted / 37 already active.
5. **Auditable, and never revenue** — the grant writes **no `orders` row** (orders mirror the payment processor; the sales ledger counts revenue from them — SW-15's ledger, when built, structurally cannot count this comp). Each run appends ONE grant record naming `source = owner-comp`, `granted_by`, the timestamp, and the exact granted/already-active slug lists. Dev face: the `grants` collection in the dev store (`GrantRecord`, `lib/types.ts`). Production face: `public.ops_grants` (migration **0012**, service-role-only — RLS on, zero policies, the voucher_codes posture).
6. **Deletion-safe** — account deletion anonymizes grant records exactly like order rows (ids + email detached; the audit row survives) in `applyDevDeletion`; the production table's FK is `on delete set null`.

**Password law:** the operation accepts an email and a grantor name — nothing else. There is no code path in this build that creates, sets, hashes, stores, or logs a password for the owner account. In dev, proof accounts are registered through the existing `/api/dev/register` mirror (whose stored password is the codebase's pre-existing non-login placeholder) and deleted through the real deletion route when the proof ends.

---

## 3 · The honest comp form on the account's own pages

Profile P4's honesty rules apply to the owner's history too:
- The profile Library list (`app/profile/page.tsx`) labels every entitlement by source; `admin` rows now print **"· owner grant — comp ($0, no charge)"** beside the item's name and its "Owned — never expires" line. (`promo` prints "granted in dev mode" as before; `purchase` rows print no qualifier — they are purchases.)
- The member export (`/api/member/export`) carries each entitlement's `source`, so the owner's own export shows 37 rows sourced `admin` — grants reading as grants in his records, never as purchases.
- Nothing anywhere prints a price, a "paid" state, or an order for a granted item, because no order exists.

---

## 4 · Dev proof census (A-5 — state read off disk, not off responses)

Battery: `webapp/scripts/owner-grant-audit.mjs` (port block 5000 / `PD_OWNER_PORT`, isolated store dir, harness-hygiene locks). Proof accounts: two throwaway addresses (`owner-a-<stamp>@example.com`, `owner-b-<stamp>@example.com`) + one ungranted control — **Eric's email was never used, registered, or granted in dev.**

**Result: `owner-grant-audit: 53 passed, 0 failed`** (bundle built inside the run under the tree-mutation lock; eslint clean on every touched file). The census, exactly as run:

*Phase 1 — unit (compiled from the real sources):*
- Catalog = **37 slugs**, incl. **3 `plus_term`** products; six certs.
- `mergeEntitlements`: adopts server rows re-keyed to the session user · keeps local rows first and in place · idempotent (same list back, no duplicates).
- `resolveScope` over a full admin grant: tier **`plus`**, cap **150**, `ownedCerts` = **all six certs** (ff1, emt, ff2, fi1, fi2, cfi); predicates: every system + the Sim open.

*Phase 2 — end-to-end (isolated store; sessions built from disk state):*
- Refusals first: unregistered email → **404** (nothing granted); no grantor named → **400**.
- Grant via the real CLI, by email: account A **37 granted / 0 already active**; account B **37 granted** by ITS email (email-keyed attachment, not id-keyed).
- Disk (A-5): A holds exactly **37 rows — all `source=admin`, all `expiresAt` null, all `orderId` null**; A's slug set equals the runtime catalog exactly; B holds 37; **control C holds ZERO** (the grant leaked nowhere); **ZERO order rows exist in the store** (comp not countable as revenue); **one GrantRecord per account** — grantor named, real timestamp, 37 slugs listed as granted.
- Surface census for A: **6/6 Exam Systems serve their full bank** (question ids present, zero upsell text) and stay locked for C; **Exam Sim opens** for A, locked for C; **`/api/app/unlock` → tier `plus` with BOTH vault keys** for A (the app surface sees the same unlock) vs member tier + no PLUS key for C; **A's own export lists 37 entitlements, every one `source: "admin"`**.
- Seam: `/api/dev/entitlements` returns A's 37 server rows for a session cookie alone (what the browser merges on refresh); signed-out → **401**.
- Idempotence: re-run reports **0 granted / 37 already active**; A's entitlement rows are the identical id set — no duplicates, no churn; a second GrantRecord shows 0/37 (trail, no state change).
- Hygiene: both proof accounts destroyed through the real `/api/account/delete` route; disk shows users + entitlements gone, **grant records surviving anonymized** (ids + emails detached); the shared `webapp/.devdb.json` hash is unchanged — the proof never touched it.

*Follow-on batteries (auth-adjacent, re-run solo after this build):* **profile-library 76/76** · **account-deletion 39/39** — both at their standing counts, so the store/deletion/auth changes disturbed nothing.

**What the dev proof does NOT show (named, not faked):** the browser-side merge was proven at its two ends — the endpoint's rows (HTTP) and the merge function's semantics (unit) — because no browser was driven in this battery; the in-browser refresh path is those two proven pieces composed, and Eric's sitting walk exercises it live in production shape (where the seam doesn't exist — Supabase is the single store). The production grant face (`--prod`) was NOT executed here: no production credentials are used outside the sitting. Its rules are the dev face's rules, and its census is a named sitting step (§5).

---

## 5 · Production step (written into `files/Launch Sitting Checklist.md`, "OWNER GRANT" section)

The checklist now carries the step verbatim: it runs **after** the hard gate (incl. its purchase proofs) **and after step 4's test-order sweep**, **before Eric's own first walk** of the live site:
1. Eric registers his own account himself (his email, his password — team's hands never touch it).
2. Migration `0012_ops_grants.sql` runs at that point (Management API).
3. `node scripts/owner-grant.mjs --prod --email ejmill48@msn.com --by "Slappy (launch sitting)"` with the production URL + service-role key in env from the vault.
4. Verification census read off stored state: 37 entitlements, all `source='admin'`, all `expires_at` NULL · one `ops_grants` row · zero grant-created orders · signed-in census (6/6 systems, Sim, unlock tier plus + both keys, tutor plus/150, profile comp labels).

### Conflicts flagged (not silently reordered)
- **Migration run order:** the sitting's pre-deploy run is 0007 → 0008 → 0009 → 0010 → 0011. This build adds **0012 AFTER the hard gate, mid-sitting**, rather than appending it to the pre-deploy run — deliberate, not an oversight: nothing pre-launch needs the table, and the grant it audits must not exist before the paid path's evidence is clean. The checklist states this in the step itself.
- **Test-order sweep buyer was unnamed:** step 4's sweep proved webhook grants "on the profile" without naming whose. The OWNER GRANT step now names it: **a separate dedicated test-buyer account, never Eric's** — so his history shows grants only, and the sweep's paid-path evidence stays untainted by the comp.
- No other checklist order changes were made; the step was appended after the GO-LIVE HARD GATE section, the position its preconditions require.

---

## 6 · Files

- `webapp/lib/ownergrant.server.ts` — the grant (dev face core).
- `webapp/lib/types.ts` — `GrantRecord`.
- `webapp/lib/store.server.ts` — dev store `grants` collection (+ shape coercion, `recordGrant`/`listGrants`, deletion anonymization).
- `webapp/lib/devsync.ts` — the sync merge (pure).
- `webapp/lib/store.ts` — `DevLocalStore.importEntitlements()`.
- `webapp/lib/auth.tsx` — dev refresh pulls + merges server-store entitlements.
- `webapp/app/api/dev/owner-grant/route.ts` — dev ops face (409 in Supabase mode).
- `webapp/app/api/dev/entitlements/route.ts` — the sync seam (409 in Supabase mode).
- `webapp/app/profile/page.tsx` — the comp label on `admin` entitlements.
- `webapp/scripts/owner-grant.mjs` — the repeatable operation (dev + `--prod`).
- `webapp/scripts/owner-grant-audit.mjs` — this proof's battery.
- `webapp/scripts/harness-hygiene.mjs` — port-map comment (+ owner-grant block 5000).
- `webapp/supabase/migrations/0012_ops_grants.sql` — the production audit table.
- `files/Launch Sitting Checklist.md` — the OWNER GRANT sitting step.
