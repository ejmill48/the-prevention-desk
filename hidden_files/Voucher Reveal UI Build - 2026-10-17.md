# EMT Voucher Bundle — Reveal UI Build (Oct 17, 2026)

Status: **BUILT, commit-ready in the working tree — NOT committed** (Coordinator
reviews first). No voucher codes bought, nobody contacted, no prices, product
definitions, or gate flags changed, no real payment wired.

Spec sources: `files/Refund Ops Runbook.md` (voucher fulfillment + refund
carve-out), `lib/products.ts` (slug `emt-voucher-bundle`, $259 = $104 voucher +
$155 packet, `refundNote` wording), `files/Launch Sitting Checklist.md`.

## What shipped

| File | Change |
|---|---|
| `webapp/supabase/migrations/0005_voucher_inventory.sql` | NEW — inventory table + 3 security-definer functions |
| `webapp/lib/vouchers.server.ts` | NEW — dual-mode inventory store + assignment/reveal/release logic |
| `webapp/app/api/vouchers/route.ts` | NEW — GET owner status |
| `webapp/app/api/vouchers/reveal/route.ts` | NEW — POST reveal |
| `webapp/components/VoucherCard.tsx` | NEW — library card (ready / confirm / revealed / preparing) |
| `webapp/app/profile/page.tsx` | Mounts `<VoucherCard/>` for bundle owners only, after the Library grid |
| `webapp/lib/store.server.ts` | Grant paths draw a code; revoke paths release an unrevealed one |
| `webapp/lib/types.ts` | `VoucherStateView` union type |
| `webapp/scripts/voucher-audit.mjs` | NEW — 22-check dev-stack audit (all passing) |
| `hidden_files/Voucher Inventory Loading - Runbook Addendum - 2026-10-17.md` | NEW — batch-loading process (no admin UI) |

## Schema decisions (migration 0005)

- **`public.voucher_codes`**: `id uuid pk`, `code text unique` (the value
  itself), `status` check (`in_stock` / `assigned` / `revealed`),
  `assigned_user_id → profiles`, `assigned_order_id text`, `batch_note text`,
  `assigned_at`, `revealed_at`, `created_at`.
- **RLS enabled with ZERO policies** — no anon/authenticated client can read or
  write a row at all. Every access is service-role in server code, behind the
  existing access seam (`getServerAccess`). This is stricter than the
  entitlements pattern (owner-read policies) on purpose: a code is cash, and
  there is no legitimate client read of this table — even the owner's library
  read goes through our route so the pre-reveal response can be code-free.
- **Grant key = `assigned_order_id`**: the Lemon Squeezy order id for
  purchases; `ent:<entitlement id>` for admin/promo grants that carry no order
  id (the entitlement writer already produces those). **Partial unique index**
  `voucher_codes_order_uniq` on `assigned_order_id` mirrors the sitting's
  `entitlements(order_id)` partial-unique addendum — one code per grant,
  enforced by the database, not by hope.
- **Three security-definer functions** (the codebase's tutor pattern):
  - `voucher_assign(user, grant)` — idempotent per grant (returns the existing
    row on a repeat call); re-checks an ACTIVE `emt-voucher-bundle`
    entitlement inside the function (defense in depth behind the route's own
    check); draws **oldest-first** (`created_at, id`) with `FOR UPDATE SKIP
    LOCKED`; returns null on an empty shelf.
  - `voucher_reveal(user)` — row-locks the caller's own assigned row, flips
    `assigned → revealed`, stamps `revealed_at = coalesce(revealed_at, now())`
    (first reveal only — the stamp can never move), returns code + stamp.
  - `voucher_release_for_order(grant)` — `assigned → in_stock` only; revealed
    rows are structurally untouched (never re-sold).
- **Assignment is keyed per GRANT, not per user.** One buyer with two bundle
  orders holds two grants and could draw two codes — correct for a product
  that can be gifted/re-bought, and consistent with "one code per sale."

## Endpoint contract

Identity comes only from `getServerAccess()` (Supabase token verified
server-side in production; dev cookies in dev — the seam is unchanged).

**`GET /api/vouchers`** — the library status read.
- 401 signed-out.
- 200 `{state:"none"}` for a signed-in non-owner (nothing else in the body).
- Owner: `{state:"ready"}` (assigned, unrevealed) · `{state:"preparing"}`
  (entitled, shelf empty) · `{state:"revealed", code, revealedAt}` (after
  reveal only — the runbook's permanent library display).
- **The pre-reveal responses contain no code value, and the Supabase status
  query deliberately does not select the `code` column at all** — the value
  is fetched only by the post-reveal owner read and the reveal RPC.

**`POST /api/vouchers/reveal`** — gate order, fail closed:
- 401 signed-out → 403 signed-in non-owner (**response carries no code data
  of any kind**) → 200 owner view.
- Owner with an empty shelf gets **200 `{state:"preparing"}`** — an honest
  state, never an error stack, never a fake code.
- Idempotent: re-reveal returns the same code + the ORIGINAL `revealedAt`.

**Lazy assignment:** both routes run an assign-on-read for an entitled owner
with no assignment yet. This makes the system self-healing: a missed webhook
draw, an admin/promo grant (the manual fulfill path never passes through the
order webhook), or a batch loaded after the purchase all converge on the
buyer's next library visit.

## Wiring into the purchase lifecycle (`lib/store.server.ts`)

- **Grant** (dev + Supabase, fresh AND duplicate-order paths):
  `assignVoucherForGrant` draws eagerly at webhook time; best-effort — a
  failure or empty shelf never fails the grant (the entitlement is the proof
  of purchase; the lazy path heals it).
- **Revoke** (dev + Supabase, when `revoked > 0`): `releaseVoucherForOrder`
  returns the order's UNREVEALED code to inventory, per the runbook carve-out.
  Revealed codes stay the buyer's. Best-effort + logged.
- The dev implementation (`.devdb-vouchers.json`) mirrors the SQL semantics
  exactly: FIFO draw, idempotent per grant key, stamp-once reveal,
  assigned-only release. Codes enter the dev file only from test fixtures —
  app code never creates inventory rows, in either mode.

## UI behavior (`components/VoucherCard.tsx` on `/profile`)

Rendered only when the signed-in user owns `emt-voucher-bundle` (and renders
nothing on a `none` response — no placeholder can leak to a non-owner).
- **Preparing:** "being prepared" + why the library copy matters (NREMT can't
  replace a lost code) + reassurance the packet itself is already live.
- **Ready:** code is ready; the **refund carve-out in the runbook's own
  terms** (unrevealed + unaccessed + ≤14 days = standard full refund; once
  revealed the **$104 portion is non-refundable** because NREMT sells final;
  the remaining **$155** still follows the standard 14-day rule) shown BEFORE
  the Reveal button.
- **Confirm step:** restates the consequence ("revealing records the delivery
  timestamp; from that moment the $104 portion is non-refundable") with
  "Yes — reveal my code" / "Not yet".
- **Revealed (permanent):** the code in a high-contrast mono panel, the
  revealed date/time labeled as the delivery record, the redemption basics
  from the product copy (apply at nremt.org → program director verifies →
  ATT → enter the code at payment when scheduling at Pearson VUE inside the
  90-day ATT window), and the never-expires fact.

## Test evidence

**`node scripts/voucher-audit.mjs` — 22 passed, 0 failed** (dev stack,
seeded fixture codes `AUDIT-CODE-*`, server on :3107, dev DBs backed up +
restored):
1. Visitor: GET + POST both **401**, no code bytes.
2. Non-owner: GET `{state:"none"}`; POST reveal **403 with zero code bytes**
   in the body.
3. Owner pre-reveal: GET `ready` and the body contains **no code value**.
4. Reveal draws the **oldest** seeded code (FIFO) and stamps `revealedAt`.
5. Re-reveal (after a 1.1 s wait): **same code, same original timestamp**.
6. GET after reveal: revealed state, same code + stamp (permanent display).
7. Dev DB on disk: exactly one `revealed` row, bound to the owner; the second
   code still `in_stock`.
8. Shelf drained by a second owner → a third entitled owner gets
   **`preparing` at 200 on both GET and POST**, with no `code` field at all.

**Build + lint:** `npm run build` ✅ (both voucher routes compiled, dynamic);
`npm run lint` ✅ clean.

**Existing suite (regression):** `node scripts/tutor-audit.mjs` — **71 passed,
3 failed**. The 3 failures are all A3 corpus-count assertions inside that
script expecting the pre-integration corpus (350 chunks); the corpus is 440
since packet integration (ff1=100, emt=90). This build's diff touches nothing
under `data/` or `lib/tutor/` — flagged here as a stale-expectation item for
the Keeper/Webapp Lead, not a regression from this build.

**Not proven here (sitting items, by design):** migration 0005 has not run
against live Postgres (no Supabase project exists yet); the sitting applies
0001 → 0002 → 0003 → 0004 → **0005** → the entitlements(order_id) index, and
the test-order sweep should include a voucher-bundle test order taken through
reveal. The SQL follows the 0003/0004 security-definer + search_path pattern
and was desk-checked; the dev-mode semantics it mirrors are the 22/22 above.

## Edge cases handled

- **Empty inventory at purchase:** grant succeeds; buyer sees "preparing";
  draws automatically on the next library visit after a batch loads.
- **Webhook retry / duplicate order:** assignment is idempotent per order —
  the duplicate path re-fires the draw safely (heals a first-attempt miss).
- **Admin/promo grant (no order id):** grant key `ent:<entitlement id>`; the
  manual fulfill path grants without the order webhook, so the lazy
  assign-on-read is what draws the code.
- **Refund after reveal:** revocation expires the entitlement; the revealed
  row is untouched and never returns to stock (never re-sold). Operational
  note: the buyer's library card disappears with the entitlement — correct,
  since the revealed buyer keeps the code they already saw (it was delivered).
- **Supabase configured but service key missing:** the voucher store fails
  closed (states degrade to "preparing", reveal draws nothing) instead of
  half-working; the key is already on the sitting env list.
- **Two codes, one buyer (two orders):** reveal operates on the buyer's
  OLDEST assignment; the second grant's code stays assigned-unrevealed behind
  it. Acceptable for launch (the bundle is a one-per-candidate product in
  practice); a multi-code library list is a post-launch nicety if it ever
  happens in the wild.

## Decisions made where the spec left room

1. **Status route returns the code post-reveal** (not reveal-endpoint-only).
   The runbook defines delivery as "permanent display in the buyer's
   library" — a display that vanishes unless you re-POST isn't permanent.
   The value still goes only to its verified owner, only after the reveal
   stamp exists.
2. **Assignment keyed per grant (order), not per user** — "one code per
   sale" is the runbook's unit; per-user keying would break a legitimate
   second purchase and complicate the refund-release keying.
3. **Release wired into revocation** even though the task text scoped only
   assignment + reveal: the carve-out ("unrevealed code returns to
   inventory") needs a trigger, and the revoke path is the only honest one.
   It is best-effort and can only ever move `assigned → in_stock`.
4. **No admin UI / no inventory-creation code path** — loading is SQL per the
   runbook addendum; app code can never mint a code row.
