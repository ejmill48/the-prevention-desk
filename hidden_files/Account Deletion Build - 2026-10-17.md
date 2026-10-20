# Account Deletion Build — 2026-10-17

Self-serve account deletion for the webapp: a signed-in member can delete
their own account and data from /profile, in both runtime modes. Working
tree only — nothing committed, published, deployed, or sent.

Why: privacy hygiene now; Apple Guideline 5.1.1(v) makes an in-app
deletion path mandatory for any future iOS submission because the app
offers account creation.

## What was built

**Entry point — `components/DeleteAccount.tsx`, rendered at the foot of
/profile (signed-in branch only).** A danger-zone card that states, in
plain language, before anything is asked:

- What deletion removes: the sign-in, profile, saved diagnostics and
  practice history, tutor conversations, and the library (packets and
  PLUS end with the account).
- What is kept and why: order records stay on file as business and tax
  records with name and email removed; a revealed NREMT voucher code's
  delivery record stays; an unrevealed voucher code returns to inventory.
- That it is permanent and cannot be undone.

**Confirmation — two deliberate steps, no dark patterns.** Step 1 opens
the confirmation form ("Delete my account…" — with a "Sign out instead"
button beside it, leaving exactly as easy as deleting). Step 2 requires
typing the account email; the final button ("Permanently delete my
account") stays disabled until the typed email matches. "Keep my
account" cancels with equal prominence. No guilt language anywhere.

**Server route — `POST /api/account/delete`** (`app/api/account/delete/route.ts`).
Gate order:

1. **401** — nobody signed in. Identity comes ONLY from the server
   access seam (`getServerAccess()`: verified Supabase token in
   production, dev session cookie locally). The route never accepts a
   client-supplied user id — there is no field for one.
2. **400** — the typed confirmation does not match the account's own
   email (from the verified session, never from the body).
3. **502** — the deletion itself failed; the user is told the account
   is still active and given the HereToHelp@ contact as the manual path.

On success the response expires all three session cookies
(`pd_session`, `pd_ent`, `pd_sb_token`), and the client
(`AuthContext.deleteAccount` in `lib/auth.tsx`) ends the local session
the same way sign-out does. In dev mode it additionally purges this
browser's `DevLocalStore` copy (`DevLocalStore.deleteUserData`), since
that store is the dev source of truth and leaving it would leave the
account resurrectable on the device.

**Post-delete landing — `app/account-deleted/page.tsx`.** A plain static
page confirming what happened, in the same words the danger zone used,
with links home and to signup. No email is sent and none is claimed —
there is no mail infrastructure live.

## Deletion order (lib/account.server.ts)

Deletion is fail-closed in both modes: any step that errors aborts the
whole operation (the route answers 502), and in Supabase mode an admin
reachability preflight runs BEFORE any mutation.

### Supabase mode

0. **Preflight (no mutations yet):** the service role must be configured
   (else throw — auth without the service key has no safe deletion
   path) and `auth.admin.getUserById(user.id)` must succeed. A
   configured-but-unreachable backend stops here with every row intact.
1. **Vouchers** (`prepareVouchersForAccountDeletion` in
   `lib/vouchers.server.ts`): unrevealed codes assigned to the user or
   to any of their grant keys return to stock (same field-clearing as
   the `voucher_release_for_order` RPC); revealed codes keep status,
   code, and `revealed_at` — the delivery record — with
   `assigned_user_id` nulled.
2. **Tutor data** (`TutorStore.deleteUserData`): the user's
   `tutor_messages`, then `tutor_conversations`, then
   `tutor_usage_daily` rows are deleted explicitly (countable, and
   identical in both modes). The shared `tutor_explanations` cache is
   keyed by question, not user — it is not user data and is untouched.
3. **Orders:** rows are RETAINED; `user_id` is nulled and the buyer
   email is scrubbed from `raw`. (Lemon Squeezy, as merchant of record,
   holds the payment record; this table is the fulfillment mirror.)
4. **Auth user deleted** via the service-role admin API — the point of
   no return. The schema cascade does the rest (see below).

### Dev mode

1. **Collect targets** (`collectDevDeletionTargets` in
   `lib/store.server.ts`, read-only): the session id PLUS every
   server-store row carrying the account email — the `/api/dev/register`
   mirror is a second row for the same person, and deleting only one id
   leaves the other to resurrect the account on re-register. Grant keys
   are collected across all of those ids' entitlements.
2. **Vouchers** — same helper as production, over `.devdb-vouchers.json`.
3. **Tutor data** — same interface, over `.devdb-tutor.json`.
4. **Apply** (`applyDevDeletion`): user rows, profiles, entitlements,
   and attempts removed for the whole id set; order rows kept with
   `userId` nulled. The browser-side purge (step 5 of the flow, in
   `lib/auth.tsx` / `lib/store.ts`) applies the same rules to the
   device's localStorage copy.

## Design decision: no migration 0007 — code-order deletion

The FK reality in 0001–0006 already does the heavy lifting: `profiles`
cascades from `auth.users`, and `entitlements`, `attempts` (→
`attempt_answers`), `tutor_conversations` (→ `tutor_messages`), and
`tutor_usage_daily` all cascade from `profiles`. Exactly two references
do NOT cascade — `orders.user_id` and `voucher_codes.assigned_user_id`,
both nullable plain references — and retaining orders is a requirement,
not a bug, so a cascade would be wrong there anyway. Both are detached
explicitly in code before the auth delete (steps 1 and 3 above). A
migration would only have restated that order in SQL while adding a
sitting-day apply step; the code path is the single, testable place.

**Voucher semantics note.** Deletion follows the same rules as the
refund path, per state: unrevealed → returns to inventory (reuse is
safe, the buyer never saw it); revealed → stays revealed/consumed
forever (NREMT sells codes final; the code was delivered), detached
from the deleted user so the row keeps the delivery record without
keeping the person. The outcome (counts released / detached) is logged
server-side and returned in the route response — no silent states.

## Files changed

New:

- `webapp/lib/account.server.ts` — the orchestrator (both modes).
- `webapp/app/api/account/delete/route.ts` — the route (401 → 400 → 502).
- `webapp/components/DeleteAccount.tsx` — profile danger zone.
- `webapp/app/account-deleted/page.tsx` — post-delete landing page.
- `webapp/scripts/account-deletion-audit.mjs` — the audit battery.

Modified:

- `webapp/lib/vouchers.server.ts` — `prepareForAccountDeletion` on the
  voucher store interface + both implementations; exported
  `prepareVouchersForAccountDeletion` wrapper (throws on failure —
  deletion fails closed, unlike the best-effort webhook helpers).
- `webapp/lib/tutor/store.ts` — `deleteUserData` on the tutor store
  interface + both implementations.
- `webapp/lib/store.server.ts` — `collectDevDeletionTargets` +
  `applyDevDeletion` for the dev file store.
- `webapp/lib/store.ts` — `DevLocalStore.deleteUserData` (browser copy).
- `webapp/lib/auth.tsx` — `deleteAccount` on the auth context.
- `webapp/app/profile/page.tsx` — renders `<DeleteAccount />`.

## Audit results

**`scripts/account-deletion-audit.mjs` — 39 passed, 0 failed.**
Dev-mode end-to-end over HTTP against seeded copies of all three dev
stores (restored byte-for-byte afterwards), plus the Supabase desk
check:

- Gates: signed-out → 401; missing typed email → 400; wrong typed
  email → 400; another user's session + this account's email → 400 —
  and after all refusals, all three store files are byte-identical.
- Happy path: 200 with outcome counts — 1 voucher released, 1 revealed
  voucher detached, 1 order retained anonymized — and the response
  expires all three session cookies.
- Disk truth: the deleted user's user rows (BOTH the session id and
  the mirror id), profiles, entitlements, and all 3 attempts are gone;
  tutor conversations, messages, and usage counters are gone; the
  second user's rows are intact everywhere; the shared explanation
  cache row survives.
- Orders: the deleted user's order row is present with `userId: null`,
  amount and status intact; the other user's order is untouched.
- Vouchers: unrevealed code back `in_stock` with assignment fields
  cleared; revealed code still `revealed` with its original
  `revealed_at`, holder detached; the other user's code and the free
  stock untouched.
- Session death: cookie-less reads of `/api/attempts` and
  `/api/vouchers` → 401. Re-registering the same email mints a fresh
  id whose attempts list is empty and voucher state is `"none"` —
  nothing resurrects.
- **Supabase desk check (configured-but-unreachable):** with the env
  pointed at an unroutable host and fake keys, the delete returns 401
  (the seam cannot verify the token, so no mutation is ever reached),
  never 200, and the dev DB file is byte-identical before and after —
  fail closed, no partial deletion, no fallback writes.

**The battery caught a real bug on its first run (34/39):**
`collectDevDeletionTargets` originally used `find()` for the mirror
row, which returns the session row itself when it was written first —
the mirror user, its profile, and its attempt survived deletion, and
re-registering the email adopted the surviving mirror (idempotent
`createUser`), resurrecting its attempt. Fixed to collect EVERY row
carrying the account email; the re-run is 39/39.

**Regression:** `npm run build` green (routes `ƒ /api/account/delete`
and `○ /account-deleted` present), `npm run lint` clean,
`scripts/voucher-audit.mjs` 22/22, `scripts/tutor-audit.mjs` 74/74 —
the two batteries whose modules gained methods still pass unchanged.

`build_all.py` was NOT run: every change is inside `webapp/` and
touches no shared surface (static site/app generators, banks, or
tooling are untouched), per the build brief.

## Scoped-down / honest limits

- **Dev-mode session replay.** In dev mode the session cookie is a
  client claim by design (the documented dev trust model), so a
  replayed pre-deletion cookie still *decodes*. What the audit asserts
  is that it reads back ZERO data (attempts `[]`, and the real client
  flow destroys the cookies via the response + local sign-out).
  Production closes replay for real: the seam verifies the token with
  Supabase Auth on every read, and a deleted auth user fails
  verification → 401. That production property follows from the seam's
  existing, already-audited behavior; it cannot be exercised from
  here without a live Supabase project.
- **Production cascade not executed live.** No real Supabase is
  reachable from this environment, so the Supabase path is proven by
  the preflight design + schema inspection (cascades verified in
  0001/0003/0004; the two non-cascading references are the ones the
  code detaches first). The first production deletion should be a
  team-owned test account at the launch sitting, watched in the
  dashboard — recommended as a hard-gate line.
- **Late-failure partial state.** If the auth delete itself fails
  after steps 1–3 (vouchers/orders already detached), the account and
  its access remain fully active, but the detach steps are not rolled
  back: an unrevealed voucher would return to stock while its
  entitlement still exists (the library's lazy assign-on-read draws a
  fresh code on the buyer's next visit — self-healing), and order rows
  stay anonymized (a books-vs-identity trade already made). The route
  still answers 502 and invites a retry, which is idempotent. This is
  a deliberate ordering choice: detaches are the safe-to-repeat steps;
  the irreversible step goes last.
- **No deletion confirmation email** — no mail infrastructure is live;
  the flow never claims one was sent. When transactional email lands,
  a "your account was deleted" notice is a small add.
- **Browser-local study state** (flashcard piles, streaks, saved
  sample reports in localStorage) is device data, not account data; it
  is not wiped by account deletion. The dev-mode account store itself
  (`pd_users` etc.) IS purged for the deleted user.


---

## Correction addendum — Oct 17, 2026 (post-cross-verification pass)

Closes the three items the independent cross-verification
(`hidden_files/Account Deletion Cross-Verification - 2026-10-17.md`)
left for the builder. The verification CONFIRMED the gates, disk
completeness, and all audit counts (39/39 · 22/22 · 74/74); the two
PARTIALs are pre-existing dev/Supabase seam properties (dev-cookie
replay; verify-fetch timeout), not defects in this build, and are
tracked as sitting hard-gate lines below. Nothing committed.

1. **Privacy-copy precision (defect-register item 3) — copy CHANGED.**
   Unmatched orders (recorded with `user_id` NULL and the buyer email
   in `raw` for reconciliation — `grantForOrderSupabase`,
   `lib/store.server.ts`) are never linked to an account, so account
   deletion cannot scrub them; only account-linked orders are
   anonymized (`lib/account.server.ts` deletes `raw.user_email` on
   rows where `user_id` matches). The danger-zone copy in
   `components/DeleteAccount.tsx` previously read: "Two things are
   kept, without your name or email attached: your order records,
   which stay on file as business and tax records…" — the blanket
   "without your name or email attached" overstated the order-record
   case. It now reads: "Order records are kept as business and tax
   records: the ones tied to your account are kept without your name
   or email, while a checkout record that was never linked to an
   account is kept as it stands, so it can be reconciled. If you
   revealed an NREMT voucher code, the delivery record for that code
   is kept too. A voucher code you never revealed goes back into
   inventory." No other copy changed; no new claims added.
2. **Final-step button parity (defect-register item 4, minor).** At
   the final confirmation step, "Permanently delete my account" used
   the primary `gbtn` while "Keep my account" used `gbtn alt`. "Keep
   my account" now uses `gbtn` on that step, giving it equal size,
   weight, and prominence; the delete button remains disabled until
   the typed email matches. Step 1 is unchanged (both actions already
   share `gbtn alt`). Markup-only change, confined to
   `components/DeleteAccount.tsx`.
3. **Hard-gate lines added** to `files/Launch Sitting Checklist.md`:
   (a) a production account-deletion proof in the hard-gate section —
   create a team test account, buy nothing, delete it via the live
   flow, then replay its cookies; all member endpoints must refuse or
   return zero data (closes the session-death claim on the real
   stack); (b) a sub-note under the AUTH TIMEOUT CHECK recording that
   a silent (accept-but-never-answer) Supabase host hangs token
   verification >45 s on the delete path too — fail-closed in
   substance, no mutation — and that the timeout check covers this
   route.

Re-proven after this pass (same session): `npm run build` exit 0,
`npm run lint` clean, `scripts/account-deletion-audit.mjs` still
39 passed / 0 failed.
