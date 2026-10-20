# Hunt #4 Fix Pass — Results — 2026-10-19

**Status: FIXED — PENDING INDEPENDENT RECHECK.**
Authority: `hidden_files/Proactive Hunt 4 - Money Path - 2026-10-19.md` (findings H4-01 … H4-05). The recheck also spot-verifies the parallel RC cure (landed `c0c09ef`).

One pass, six cures, all in the webapp money path. No price changed. No catalog copy changed. The only new customer-visible words are the BuyButton ladder-locked note (§2) — enforcement honesty, minimal and factual.

---

## 1. H4-01 + H4-02 — the upgrade ladder, cured as ONE fix (as ruled)

**What was broken.** The six `{cert}-system-upgrade` SKUs ($69) and their predicate disagreed: a paid upgrade entitlement granted a slug that `canAccessSystem` (`webapp/lib/entitlements.ts`) did not honor, and the production RLS policy (`0002_library.sql`) replicated the refusal at the bank-read layer — a buyer paid $69 and every door stayed shut. Separately, the ladder's owner precondition (the six upgrades and `fi2-guide-upgrade`, $39, are sold only to owners of the prerequisite guide) was enforced nowhere: not at the buy surface, not at grant.

### (a) The predicate (H4-01)

`canAccessSystem` now honors `{cert}-system-upgrade` for its own cert (one clause, commented in code). Design note recorded in the source: the predicate states what an entitlement *means*; *eligibility to receive one* is enforced at grant time (the ladder fence, below) — the two never blur, so a legitimately held upgrade (grant, comp, reconciliation) always opens.

### (b) The RLS mirror — migration `0013_upgrade_access.sql`

Production `0001`–`0006` already ran, so the policy change ships as a new migration: **`0013_upgrade_access.sql`** (numbered after `0012_ops_grants`). It drops and recreates the `questions by access` policy in 0002's exact shape plus one clause: `or public.has_product(auth.uid(), cert || '-system-upgrade')`.

- **Dev rehearsal (Management API, Oct 19):** pre-state read back from the DEV project (`imautqjkwvabsmsvovqa`) showed the live policy WITHOUT the upgrade clause (exactly the pre-cure shape). 0013 applied cleanly; the read-back shows `has_product(auth.uid(), (cert || '-system-upgrade'))` present; a second apply also ran clean (drop/recreate is idempotent). Production (`pxxcdevkijadvrewuqur`) untouched.
- **Sitting order (checklist amended):** 0013 runs immediately **after 0011 and before step 4's test-order sweep** — deliberately NOT grouped with 0012, which runs after the sweep by its own design. The sweep's new per-SKU upgrade proof exercises exactly this policy.

### (c) Ladder enforcement at BOTH fences (H4-02)

A single ladder map now drives both layers — `LADDER_RUNGS` + `ladderRung()` in `lib/entitlements.ts`: exactly seven rungs (six `{cert}-system-upgrade` ← prerequisite `{cert}-guide`, delivers `{cert}-system`; `fi2-guide-upgrade` ← prerequisite `fi1-guide`, delivers `fi2-guide`).

**Buy fence (surface).** `purchaseGate()` in `lib/library.ts` resolves any product against the signed-in account's active entitlements and returns one of three states; `components/BuyButton.tsx` renders accordingly:

- `owned` — held directly or via a covering product → "✓ In your library" (or the covered language, §3); never a second checkout.
- `ladder-locked` — a rung whose prerequisite the account does not hold → **no buy control at all**, only: *"Owner pricing — this price belongs to owners of the {prerequisite}. It unlocks here, at this price, on the account that owns that guide."* + a link to start with that guide. (Pre-cure, a non-owner saw the $69 owner price with a live checkout.)
- `open` — everything else renders the unchanged purchase control.

Prerequisite "ownership" goes through the same coverage resolution as the library (`coveringSlug`), so a Guides Bundle owner can buy the FI-I upgrade — the bundle's guide is her guide. Coverage that already includes the rung's *delivers* product reads `owned`, never a second sale (e.g. a Career Track owner is never offered the $69 rung for a system the Track already covers).

**Grant fence (backstop — the real fence).** `lib/store.server.ts`: every webhook grant of a ladder SKU first checks the buyer's *persisted* entitlements for the prerequisite. The named behavior on refusal — **`HELD, NOT STRANDED`**:

- The paid order is recorded **on the buyer's own account** with `orders.status = 'held_ladder_prerequisite'` (new exported constant `LADDER_HELD_STATUS`) and `raw.ladder_held` naming the missing prerequisite.
- **Zero entitlement is written.** The refusal is loud (`console.error`, and the webhook answers `granted: false`).
- The held order is deliberately *not* shaped like an unmatched order, so the claim-heal can never launder it into a grant if the buyer later buys the guide — and **both claim-heal paths** (Supabase + dev) re-check the prerequisite fresh per row before healing any ladder order.
- **The refusal is sticky per order:** redelivery changes nothing, and completing the ladder does not revive it. Reconciliation is a named human act: verify the ladder was completed, then grant by hand — or refund per the Refund Ops Runbook (refunds remain Eric-only).
- The Supabase path fences *after* buyer resolution, so a refused order already carries the buyer's `user_id` and is visible in their account history.

*Scope note (recorded honestly):* `simulatePurchase` in `lib/auth.tsx` is dev-mode-only practice tooling that writes practice entitlements (source `"promo"`) to the local store and never participates in a sale; it is deliberately outside the grant fence. Every real-money path (webhook grant, claim-heal) is fenced.

## 2. H4-03 — BuyButton consults COVERS

`purchaseGate` (above) is the BuyButton's owned-state: direct holding, `COVERS` coverage, and ladder-delivers coverage all render owned. Covered components render **"✓ Yours — via {covering product name}"** — the library's own language (`LibraryClient` renders the same "Yours — via …"). Guide-packets held via a cover keep their door to the cert desk; other covered packets door to the Exam System, as the pre-gate direct-owned state did. All BuyButton call sites (products, cert, home, profile shelf, kit pages) inherit the behavior because the gate lives in the shared component. Fixture proof: the upgrade battery's Phase 1 matrix + the profile-library additions (§5).

## 3. H4-04 — COVERS gains the Exam Room Kits

`COVERS` in `lib/library.ts` gains `"fi2-exam-room-kit": ["fi2-guide", "fi2-system"]` and `"ff1-exam-room-kit": ["ff1-guide", "ff1-system"]`, under a comment recording the scope law: a kit covers its cert's guide + system pair ONLY (never decks or PLUS — the library items hang off the guide/system, so the pair unlocks them). A Kit owner's library now renders that cert's guide, full-deck item, and system owned — "Yours — via … Exam Room Kit" — matching both kits' printed copy and the access predicate's existing kit clauses. The crew `endsWith("-system")` behavior is **untouched** (hunt-adjudicated by-design).

## 4. H4-05 — All-Access pinned to the ruled 12

`COVERS["all-access"]` is now the exported literal `ALL_ACCESS_PACKET_SLUGS` — the twelve packet slugs (ff1/emt/ff2/fi1/fi2/cfi × guide+system), replacing the kind-filter that silently absorbed any future packet-kind SKU (the leak the hunt proved with `fi2-guide-upgrade`). Any future packet joins the pass only by deliberate amendment of the list. The ladder rungs are provably NOT covered by All-Access (assertion in both batteries).

---

## 5. Batteries — the proof

**New: `webapp/scripts/upgrade-access-audit.mjs` — 123 passed, 0 failed.**
- *Phase 1 (unit, tsc-compiled libs):* per cert — an upgrade entitlement opens its own system, no other cert's, and the guide alone still doesn't; `LADDER_RUNGS` is exactly the 7 ruled rungs; the `purchaseGate` matrix — non-owners ladder-locked on all 7 rungs with the prerequisite named; guide owners open on their own rungs only; Guides Bundle owners unlock covered rungs; Career Track / Kit / Voucher / Crew owners read covered components as owned via the right product; expired guides do not unlock; All-Access = the pinned 12 and absorbs no rung.
- *Phase 2 (HTTP, dev store, per cert × 6):* guide webhook → upgrade webhook (granted) → both entitlements on the account → `/practice/{cert}/system` serves the full bank with **no lock note** → `/api/runs` passes the gate → **a system run grades (200)**. Backstop: a non-owner's paid upgrade order is refused (`granted: false`, zero entitlement, order recorded `held_ladder_prerequisite` on the buyer's account, page locked, runs/grade 403); redelivery stays refused; buying the guide does NOT revive the held order; a NEW upgrade order then grants and the system opens. The $39 rung: refused for a stranger, granted to the FI-I guide owner.

**Mutation evidence (required):** with ONLY the predicate clause reverted in a scratch edit of `lib/entitlements.ts` and the app rebuilt, the battery fails **92 passed / 31 failed** — every failure on an "opens" assertion (6 unit + 24 per-cert page/runs/grade + the backstop completion), while grants still landed: the pre-cure H4-01 state, reproduced on demand. Cure restored from backup, rebuilt — **123/123 green** again.

**Extended: `profile-library-audit.mjs` — 90 passed, 0 failed** (76 + 14): per kit (FI-II + FF-I) — `coveringSlug` covers guide + system, and the library items (guide, system, full-deck) resolve owned *via the Kit's name*; a non-owner still reads them as not-theirs; plus the All-Access pinned-12 and no-rung-absorption assertions.

**Standing set re-run (solo, sequential — no regressions):** pipeline `BUILD OK` (app suite **141/141**) · webapp `npm run build` + `npm run lint` green · tei **106** · tutor **74** · voucher **22** · deletion **39** · runstate **89** · tierfix **38** · rank10 **60** · TDOC-1 frozen set **124/124** · owner-grant **53** (bonus — the grant module was touched).

## 6. Sitting checklist (amended)

`files/Launch Sitting Checklist.md`: (a) run-order addendum — 0013 after 0011, before the sweep, not grouped with 0012; (b) step 4 gains three explicit lines — the **per-SKU upgrade sweep** (all six certs: guide → $69 upgrade → Exam System opened end-to-end with a graded run; plus the $39 FI-II rung as an FI-I owner), the **ladder negative proof** (fresh account offered no rung; a webhook ladder order refused + recorded held, zero entitlement), and the **Kit library-display proof** (guide + deck + system "Yours — via … Exam Room Kit", no covered re-purchase offered); (c) the hard gate gains a **MONEY-PATH PROOFS** block re-proving all three on the live deployment — any failure stops the launch.

## 7. What ships where

| Layer | Change |
|---|---|
| `webapp/lib/entitlements.ts` | predicate honors `-system-upgrade`; `LADDER_RUNGS` / `ladderRung()` |
| `webapp/lib/library.ts` | `purchaseGate()`; kit COVERS; pinned `ALL_ACCESS_PACKET_SLUGS` |
| `webapp/components/BuyButton.tsx` | owned / covered / ladder-locked rendering via `purchaseGate` |
| `webapp/lib/store.server.ts` | grant fence + `LADDER_HELD_STATUS`; claim-heal re-checks both paths |
| `webapp/supabase/migrations/0013_upgrade_access.sql` | RLS policy mirror (dev-rehearsed; production at the sitting) |
| `webapp/scripts/upgrade-access-audit.mjs` | NEW battery, 123 checks |
| `webapp/scripts/profile-library-audit.mjs` | +14 kit/pin assertions (90 total) |
| `webapp/scripts/harness-hygiene.mjs` | port-map line for the new battery |
| `files/Launch Sitting Checklist.md` | run order + sweep lines + hard-gate money-path block |

**FIXED — PENDING INDEPENDENT RECHECK.** The recheck also spot-verifies the parallel RC cure (`c0c09ef`).
