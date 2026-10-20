# Account Deletion Cross-Verification — 2026-10-17

**Independent cross-verification of the account-deletion build**
(`hidden_files/Account Deletion Build - 2026-10-17.md`). Adversarial
posture: the verifier built nothing here and fixed nothing. Every claim
was exercised against a fresh production build (`npm run build`, exit 0)
booted locally (`next start`), with the verifier's own fixtures
(`xv-*` ids/emails, distinct from the builder's `audit-*` fixtures),
plus source inspection of the paths that cannot execute without a live
Supabase. Working tree only; nothing committed. All dev stores were
backed up before testing and restored byte-for-byte afterwards
(git status after the run shows exactly the deletion build + tonight's
doc edits, nothing else).

## Verdict summary

| # | Claim | Verdict |
|---|---|---|
| 1 | Gate integrity (401 / 400 / no cross-account steering) | **CONFIRMED** |
| 2 | Completeness on disk (incl. mirrors, vouchers, orders, other user) | **CONFIRMED** |
| 3 | Session death (replay grants nothing; re-register resurrects nothing) | **PARTIAL** |
| 4 | Fail-closed against an unreachable Supabase | **PARTIAL** |
| 5 | UI honesty (danger zone, confirmation, copy = behavior) | **CONFIRMED** (wording notes) |
| 6 | Builder's audits re-run (39 / 22 / 74, build + lint) | **CONFIRMED** |

Two defects were reproduced, both precisely located, both properties
of the pre-existing dev/Supabase seam rather than code this build
wrote — details in the Defect Register. Neither can occur in Supabase
mode as designed; both are recorded here because the claims, as worded,
were tested against the stack that can actually boot in this
environment.

## Claim 1 — Gate integrity: CONFIRMED

Exercised against the booted dev stack (verifier's battery):

- Signed-out `POST /api/account/delete` → **401**.
- Signed in as A, body `{confirmEmail: <B's email>, userId: B, id: B,
  targetUserId: B, email: <B's email>}` → **400**. The route reads only
  `confirmEmail` from the body and compares it to the session's own
  email (`app/api/account/delete/route.ts`); there is no field through
  which a target id could be supplied.
- Malformed JSON body → **400** (no 500). `GET` on the route → **405**.
- Happy path WITH the steering fields still in the body: **200**, and
  it was A's account — the identity from the server access seam — that
  was deleted. B's rows were byte-identical afterwards (see Claim 2),
  on disk, not just by status code.
- After every refused request above, all three dev store files were
  **byte-identical** to their seeded state.

## Claim 2 — Completeness on disk: CONFIRMED

The verifier's fixture was deliberately fuller than the builder's:
user A existed under TWO ids (session id + `/api/dev/register` mirror
id) with profiles, entitlements, attempts, tutor conversations /
messages / usage under **both** ids, an order under each id, an
unrevealed voucher under each id, a revealed voucher, and a fourth
voucher assigned to a nonexistent "ghost" id whose only link to A was
its grant key (an order id from the mirror's entitlement). User B was
seeded as a full control.

After one delete (outcome counts reported by the route itself:
2 orders retained anonymized, 3 vouchers released, 1 revealed
detached — all matching the fixtures):

- **devdb:** A's user rows (both ids), profiles (both), entitlements
  (both), and all 3 attempts (incl. the mirror-id row) gone. Both
  orders **retained** with `userId: null`, amount and status intact.
- **tutor db:** A's conversations, messages, and usage counters gone
  under both ids. The shared `tutor_explanations` cache row survives —
  it is keyed by question, not user, and is correctly not user data.
- **voucher db:** unrevealed codes (session-id, mirror-id, and the
  grant-key-only match) all back `in_stock` with assignment fields
  cleared; the revealed code stays `revealed` with its **original
  `revealedAt` stamp and code value**, holder detached.
- **Other user:** B's user / profile / entitlements / attempt / order /
  tutor rows / assigned voucher, plus the free stock row, were
  **byte-identical** before and after (deep-compared slices).
- **Email sweep:** raw grep for A's email across all three store files
  after deletion = **zero hits**, no retained-field exceptions needed.
  (In dev mode `OrderRecord` carries no email field at all. In the
  Supabase schema the order `raw` is written flat —
  `{ user_email, via: "lemonsqueezy" }` at both insert sites in
  `lib/store.server.ts` — and the deletion's `delete raw.user_email`
  removes exactly that key; desk-verified, see the observation in the
  Defect Register about unmatched orders.)

## Claim 3 — Session death: PARTIAL

**Confirmed parts.** The delete response expires all three session
cookies (builder's battery, re-run under Claim 6). Stored-data reads
through the dead user's replayed cookies return nothing: the attempts
list reads back **zero rows**; tutor history refuses (403 — the PLUS
tier gate; the underlying conversations are deleted regardless).
Re-registering the same email mints a **fresh id** (neither old id),
with zero attempts and voucher state `"none"`, and exactly one user
row carrying the email afterwards — no resurrection, including under
the verifier's heavier mirror fixtures, which is precisely where the
builder's first battery caught the `find()` bug. That fix holds.

**Refuted parts (dev stack, as booted).** The dead user's replayed
`pd_session` + `pd_ent` cookies still *act* on entitlement-driven
surfaces — measured, in order:

- `GET /api/app/unlock` → **200** `{ key: <dev vault key>, tier:
  "member" }`. The key returned is the labeled, public-by-construction
  dev key (Security F3 record), not production key material — but the
  endpoint did not refuse.
- `GET /api/vouchers` → **200** `{"state":"ready"}`, and the read
  itself **drew a voucher code from stock and assigned it to the dead
  id** (`xv-v1`: `in_stock` → `assigned` to the deleted user). A GET
  mutated inventory on behalf of a deleted account.
- `POST /api/vouchers/reveal` → **200** with the actual code value
  (`XV-UNREVEALED-A-0001`) delivered to the replayed session.
- `POST /api/grade` (mode `system`, `pd_ent` claiming the system
  entitlement) → **200**, a full 90-question run graded, and a **new
  attempt row recorded under the dead id** (attempts 1 → 2).
- A second replayed delete returned 200 with zero counts except
  `vouchersRevealedDetached: 1` — it detached the very code the replay
  sequence had drawn and revealed (a partial self-heal, noted for
  completeness).

**Scope and provenance.** This is the documented dev trust model, not
a defect this build introduced: the dev branch of `getServerAccess()`
(`webapp/lib/entitlements.server.ts`) decodes the `pd_session` /
`pd_ent` cookie claims with **no existence check against the store**,
and every gate in the app inherits that behavior — a forged cookie
for a user who was never deleted does exactly the same things. The
builder's report disclosed that a replayed cookie still decodes and
asserted zero data back on the reads it tested; the action surfaces
above (voucher draw + reveal, grade + record, vault unlock) go beyond
that disclosure, and the claim as worded ("grant nothing") does not
survive them in dev mode. In **Supabase mode the same replays fail**:
the seam verifies the token with Supabase Auth and never reads the dev
cookies (re-proven in the Claim 4 phase: forged dev cookies → 401),
and a deleted auth user holds no valid token — so the production
session-death property holds by the seam's design. It cannot be
executed end-to-end from this environment without a live Supabase
project; the first production deletion at the sitting (already the
builder's recommendation) should include a replay attempt against the
deleted test account to close this claim on the real stack.

## Claim 4 — Fail-closed: PARTIAL

**Confirmed (unroutable host).** With Supabase env pointed at
`https://unreachable.invalid` and fake keys, every variant refused
cleanly and fast: no token → 401; garbage token → 401; well-formed
fake JWT → 401; forged dev cookies → 401 (never read in this mode).
No 500s. The dev DB file was **byte-identical** before and after — no
partial deletion, no fallback writes. Source confirms the design:
`deleteSupabaseAccount` throws when the service key is unset and runs
an `auth.admin.getUserById` preflight **before any mutation**
(`webapp/lib/account.server.ts`).

**Refuted sub-case (the known auth-timeout nuance, reproduced on the
delete path).** Against a **silent host** — a local TCP listener that
accepts the connection and never answers — the delete request
produced **no response within 45 seconds** (verifier-side abort). It
hangs inside `verifySupabaseAccessToken`
(`webapp/lib/supabase.server.ts:66`), which calls supabase-js
`auth.getUser(token)` with no timeout. Nothing was mutated while it
hung (store byte-identical) and nothing was returned, so it fails
closed in substance — but it is not the clean refusal the claim
describes. The same hang would occur on any seam-gated route, not
just deletion; it is a pre-existing seam property, already carried on
the sitting checklist as the AUTH TIMEOUT CHECK, and it is recorded
here so the delete path is not later cited as exempt from it.

## Claim 5 — UI honesty: CONFIRMED, with wording notes

Verified in source, in the component, and in the prerendered HTML of
`/account-deleted` from the fresh build:

- **Signed-in only, twice over:** `app/profile/page.tsx` returns the
  visitor branch at `if (!user)` (line 183) long before the signed-in
  JSX that renders `<DeleteAccount />` (line 578), and the component
  itself returns `null` when there is no user.
- **Confirmation is real:** the final button stays disabled until the
  typed email matches the account email, and the route independently
  re-checks the typed value against the *session* email — the UI
  cannot be bypassed by calling the API with a borrowed confirmation.
- **Leaving is as easy as deleting:** step 1 shows "Delete my
  account…" and "Sign out instead" as the identical button style
  (`gbtn alt`); "Keep my account" cancels from step 2 with one click.
  *Note:* at step 2 the final "Permanently delete my account" uses
  the primary ember `gbtn` while "Keep my account" uses `gbtn alt` —
  a mild styling asymmetry at the last step, mitigated by the button
  being disabled until the email is typed. Recorded as an observation,
  not a dark pattern in effect.
- **Copy matches behavior**, line by line against the code path:
  what's-deleted (sign-in, profile, saved history, tutor
  conversations, library/PLUS) is what the deletion removes; what's
  kept (order records as business/tax records with identity removed;
  a revealed voucher's delivery record; an unrevealed code returning
  to inventory) is what the code retains, in the same terms. The 502
  path tells the user the account is still active and offers the
  HereToHelp@ manual path. No guilt copy anywhere — the copy actively
  argues against haste ("there's no deadline — sign out instead").
- **Email:** the `/account-deleted` page makes **no confirmation-email
  claim at all** (its only "email" mention is the order-records line).
  It does not affirmatively state "no email was sent," as the claim
  was worded; it never claims one either, so no user is misled.
  Honest in substance; the wording note stands.

## Claim 6 — Builder's audits, re-run by the verifier: CONFIRMED

From the verifier's own runs in this session, against the fresh build:

- `scripts/account-deletion-audit.mjs` → **39 passed, 0 failed**
  (its count, from its own output — including its Supabase desk phase).
- `scripts/voucher-audit.mjs` → **22 passed, 0 failed**.
- `scripts/tutor-audit.mjs` → **74 passed, 0 failed**.
- `npm run build` → exit 0; routes `ƒ /api/account/delete` and
  `○ /account-deleted` present in the route table.
- `npm run lint` → clean, no findings.

The verifier's own battery additionally ran **34 checks, all passing**
(gates, steering, byte-identity after refusals, the full completeness
matrix, re-register) plus 9 recorded observations — the replay and
silent-host measurements behind the two PARTIAL verdicts above.

## Defect register

1. **Dev-seam replay acts on entitlements (dev mode only; pre-existing
   trust model, surfaced sharply by deletion).**
   Location: `webapp/lib/entitlements.server.ts` — the dev branch of
   `getServerAccess()` decodes `pd_session` / `pd_ent` with no
   existence check against the dev store. Consequence measured in
   Claim 3: a deleted (or forged) dev session can draw and reveal a
   real voucher code, grade and record attempts, and fetch the dev
   vault key. Production is closed by token verification (Supabase
   mode never reads these cookies). A dev-only existence check in the
   seam would close it locally; changing the dev trust model is a
   Coordinator call, out of this verification's scope.
2. **No timeout on the Supabase auth verify fetch (pre-existing seam
   property).** Location: `webapp/lib/supabase.server.ts:66`,
   `verifySupabaseAccessToken` → `client.auth.getUser(token)`. A
   black-holed Supabase host hangs the delete request (>45 s measured)
   instead of refusing cleanly; fail-closed in substance (no mutation,
   no data) but already tracked as the sitting's AUTH TIMEOUT CHECK.
3. **Unmatched orders keep the buyer email (production, desk-level).**
   `grantForOrderSupabase` (`webapp/lib/store.server.ts`) records
   orders that match no account with `user_id: NULL` and the buyer
   email in `raw`, for manual reconciliation. Account deletion can
   only scrub orders linked to the account, so a deleted customer's
   email can persist in a never-linked unmatched row. The retained
   email is the reconciliation key, so this may be intentional — it is
   recorded so the privacy copy ("email removed from order records")
   is read with that exception in mind.
4. **Minor UI wording/styling notes** (Claim 5): final-step button
   styling asymmetry (`gbtn` vs `gbtn alt`), and the account-deleted
   page is silent — rather than explicit — about no confirmation email
   being sent. Neither misleads; both are recorded for the
   Coordinator's judgment.

## Bottom line for the Coordinator

The deletion build does what it claims where it counts: the gates are
real, the deletion is complete on disk (mirrors, grant-key vouchers,
tutor rows, retained anonymized orders), the other user is untouched,
nothing resurrects on re-register, and the builder's 39/22/74 counts
reproduce exactly. The two PARTIALs are seam properties that predate
the build — dev-cookie replay (closed in Supabase mode by design) and
the verify-fetch timeout (already a sitting hard-gate line). The one
production proof still owed is the builder's own recommendation: run
the first deletion against a team test account on the live Supabase at
the sitting, including a post-delete replay attempt, which closes
Claims 3 and 4 on the real stack.

## Manager sign-off — Coordinator, Oct 17, 2026

Account deletion VERIFIED and signed off. Independent cross-verification confirmed gate integrity (cross-user steering impossible), disk completeness under heavier-than-builder fixtures (deleted user's email: zero hits across all stores; vouchers/orders handled as designed), and all audits re-run green (39/39 · 22/22 · 74/74). Its two partials are pre-existing platform items, not build defects: dev-mode cookie replay (the documented dev trust model; Supabase mode refuses replays — closing proof = the production test-account deletion + replay now in the hard gate) and the silent-host auth hang (already the hard gate's AUTH TIMEOUT CHECK, now noted for the delete path). The one genuine catch — unmatched-order email persistence — was corrected in the privacy copy, which now states the retention truth exactly; final-step button parity fixed in the same pass. First production deletion will be a team test account at the sitting (hard-gate line).
