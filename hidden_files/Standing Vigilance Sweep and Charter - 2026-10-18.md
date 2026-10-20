# Standing Vigilance Sweep + Post-Launch Vigilance Charter — 2026-10-18

**Order:** Eric, Oct 18, 2026, ~9:35 PM — the team, even after launch, is
ALWAYS reviewing: dead code · broken links · data breaches · upgrades ·
what is working and what is not · evaluate · take feedback · learn ·
research material / new material / material used · research competitors ·
research pricing. And verify the integrity surfaces NOW: log-in pages ·
password reset · saving data · emailing · payment issues · cheating ·
hacking.

**Method:** all verification ran in an isolated copy
(`~/workspace/tmp-vigil/webapp`, built fresh from HEAD `b97d911`-era tree)
or directly against the DEV Supabase project (`imautqjkwvabsmsvovqa`).
Production was never touched. Batteries re-ran at standing counts unless
stated. Nothing in this record upgrades a claim without the evidence
named beside it.

---

# PART 1 — VERIFY NOW

> **CORRECTION (same night, before anything relied on §(b)/(f) as first
> written):** two deliveries of the same probe run reported conflicting
> results for the direct-REST data probes. A single clean confirmation
> probe plus the migration source settled it: `exam_run_state` (0008),
> `member_favorites` and `member_dates` (0009) are **server-mediated
> only — RLS enabled with NO policies**; direct client access is
> denied by design, for the owner too. §(b) and §(f) below are the
> corrected text. The app-layer battery proofs were never in question.
> One more casualty of the conflicting deliveries: §(a)'s cascade
> line now rests on the confirmation probe (service-inserted rows,
> user deleted, 0 remaining) — re-proven there, not on the disputed
> runs.

## (a) AUTH FLOWS — PROVEN on dev, end to end

Live probes against dev GoTrue (fresh throwaway users, deleted after):

- **Create + sign-in:** Admin-create and password-grant sign-in both 200
  for two independent users. Public sign-up endpoint responds correctly
  with **confirm-email ON** (`mailer_autoconfirm=false` on dev, read from
  the project's auth config): no session is issued before confirmation —
  the intended posture.
- **Session persistence:** an access token issued at sign-in still
  authenticates a fresh request after delay (`GET /auth/v1/user` → 200,
  correct identity). JWT lifetime on dev = 3600s (config).
- **Password reset — the full token chain is PROVEN:** recover request
  accepted for a valid address → recovery artifact issued
  (`generate_link`, `hashed_token`) → `verify` → session → password
  updated (200) → **sign-in with the NEW password = 200; sign-in with
  the OLD password = rejected.** What this does NOT prove is inbox
  delivery of the reset email — see (c) for the exact line.
- **Page surface:** `/login`, `/signup`, `/forgot-password`,
  `/reset-password` all exist, compile in the fresh isolated build, and
  are linked from the surfaces that should reach them.
- **Account deletion — re-run live, two layers:**
  - The battery: **the deletion itself is proven; the battery's
    outcome-count checks are intermittent.** Across five runs tonight:
    every gate check (401/400/cross-user), the happy path, **every
    disk-state proof** (user rows/profiles/entitlements/attempts gone,
    B's data intact, voucher codes returned to stock on disk, order
    retained anonymized on disk, fail-closed on unreachable Supabase)
    passed in **every** run. But the three checks that read the
    outcome counters off the delete *response* (1 unrevealed voucher
    released · 1 revealed detached · 1 order retained) failed in
    three of five runs (36/39), passed in two (39/39) — including
    from clean store states, so this is NOT seed residue. One run
    also collided on the battery's own port 3114 (a prior boot's
    server lingering) and timed out. **Finding V-2 (S3):** the
    delete response's outcome counters intermittently disagree with
    the always-correct disk state — a reporting-accuracy defect in
    the outcome path (or a race in how the counters are tallied),
    NOT data loss: in no run did any user data survive that should
    have died, or die that should have survived. Owner: QA Mgr with
    Platform & Ops; root-cause before the sitting's production
    deletion proof (A-5), which must read its evidence off disk,
    not off the response counters, until V-2 closes.
  - Data layer on dev Supabase: deleting a user cascaded — run-state
    rows inserted for the user (service role) were gone after the
    delete = **0 remaining** (clean confirmation probe; see the
    correction note at the head of Part 1).

## (b) DATA SAVING — PROVEN (app layer + data layer)

- **App layer:** runstate battery **89/89** — save → fresh session →
  resume returns the run byte-for-byte (seed, answers, position,
  remaining seconds); overwrite wins; DELETE discards; completed runs
  land in attempts. Profile-library battery **76/76** — favorites,
  reviewed dates, practice time / timed-attempt duration persisted
  under the owner's id.
- **Data layer (dev Supabase, clean confirmation probe):** the three
  member-data tables are **server-mediated only** (0008/0009: RLS on,
  NO policies — the posture 0008's header specifies, identical to
  `voucher_codes`). Measured: direct inserts with a user JWT into
  `exam_run_state` / `member_favorites` / `member_dates` =
  **403 (42501)**; direct reads with the owner's JWT = **empty**;
  another user's JWT = empty. The app's actual path — service role —
  inserts **201** and reads back the exact row written
  (`{"answers":{"q1":"B"},"idx":3}`, seed 424242). So persistence is
  proven at the layer the promise is made (the app, via the batteries
  above) and the direct-access posture is *stronger* than
  owner-row RLS: no client credential reads or writes these tables at
  all. On the policy tables, isolation measured as designed: A's
  profile row visible to A (1 row), invisible to B (0 rows); B read
  **0** of A's entitlements.

## (c) EMAILING — the line, stated exactly

**Provable pre-sitting, and proven:**
- Templates/triggers/wiring exist and respond: GoTrue accepts recover
  requests for valid addresses and attempts the send; the resend-
  confirmation wiring is proven against GoTrue's real API response
  (trustfix battery, static phase ALL GREEN this sweep; Trust Sweep
  record stands).
- The reset token chain works end to end once a recovery artifact
  exists (see (a)).
- The dev project's built-in mailer cap was **measured live this
  sweep**: after probe volume, recover requests return
  **429 `over_email_send_rate_limit`** — the exact A-1 constraint,
  reproduced on demand. This is *why* delivery cannot be proven on dev.

**BLOCKING at the sitting hard gate — unchanged by anything here:**
- **A-1** production email quota / custom SMTP verification.
- **A-2** resend-confirmation successful-send proof on production.
- **B-9** a real confirmation email and a real password-reset email
  delivered end to end on production.
No wording in any surface may claim email delivery is proven before
those three close.

**New micro-finding V-1 (S4, watch — routed to the sitting auth
proof):** at low send volume, recover requests for two synthetic
addresses with a two-segment dotted local part
(`vigil.c.<digits>@…`, `vigil.a.<digits>@…`) returned
**400 `email_address_invalid`**, while a one-dot address passed format
validation (and later hit the 429 cap, masking further comparison).
Accounts can be *created* with dotted addresses (admin create = 200
throughout). If the pattern is real, a dotted-address user could sign
up but be refused at reset-request. The token chain itself is proven
and the dev mailer cap prevents clean re-testing, so this is NOT
called a defect — the sitting auth proof gains one case: a
reset-request for a dotted-local-part address on a real mailbox Eric
controls, on the production mailer.

## (d) PAYMENT INTEGRITY — standing proofs re-proven on dev

Batteries re-run this sweep, in the isolated copy:

- **tierfix 38/38** — account-before-buy sealed (signed-out surfaces
  carry zero checkout anchors; the gate is a single decision point);
  **PLUS10 scope = exactly 13 products**; webhook-shaped grants are
  idempotent (a second gated request grants nothing twice); an order
  for a never-registered email stays unmatched.
- **trustfix ALL GREEN** (static phase; its live phase needs the dev
  URL/key env and was covered instead by the direct probes in (a)/(b)).
  The RR-L11-02 shape — **grants only on `paid`/`active`; refund →
  EXPIRED** — was proven 20/20 in the fix loop and its checks stand
  inside these batteries, green again tonight.
- **voucher 22/22** — reveal is server-side only; an empty shelf
  answers an honest `preparing` state carrying **no code field at
  all**.
- **TDOC-2 cheat census, re-attacked fresh** (inside runstate 89/89,
  incl. the RC-1 cells): a client-minted 10-hour Sim deadline is
  clamped server-side; a grade POSTed after the deadline grades the
  SAVED answers only and records exactly one attempt; replaying a
  consumed submission returns its recorded result and records nothing;
  a double-grade is impossible (durable per-submission grade marks).
- **License-sharing, stated honestly:** what stops it today is
  structural — entitlements are server-checked per account, banks live
  in the encrypted vault, nothing paid is downloadable, crew seats are
  locked to named individuals, run state is account-keyed (a shared
  login literally overwrites its own saved run — TDOC-2 F3 behavior).
  What does NOT exist: concurrent-session detection or device limits.
  The license audit's honest limit stands untouched: rendered-content
  copying cannot be prevented by anyone, and no copy may claim more.
  Post-launch session-anomaly signals belong to the Learning Loop's
  aggregate watch (§Charter 5), never to per-user surveillance claims.

## (e) DEAD CODE + BROKEN LINKS — census

**Baked surfaces (167 HTML pages across visitor/member/plus/app
views), full href/src census, read-only:**
- **Dead internal links: 0.** Every internal reference resolves.
  (The census's raw hits were `sms:` crisis links — live by design —
  and the preview root chooser, whose tier refs resolve.)
- **Orphaned pages: none that are defects.** `404.html` per tier is
  unlinked by design. `advice.html` per tier is an intentional
  "has moved" stub for retired URLs.
- **Webapp routes: 40 pages + 19 API routes.** Every content route
  carries inbound references from app/components/lib; the only
  low-inbound routes are the by-design landings (`/account-deleted`,
  reached from the delete flow; `/reset-password` + `/forgot-password`,
  reached from the email/flow path).

**Dead-code CANDIDATES — listed, NOT deleted** (deletion is a build
decision for Platform & Ops + QA, through find→fix→recheck):
1. `~/workspace/tmp-build/rig/*.mjs` — 16 one-off proof rigs
   (guardian/m2/pr1/sim/taste-cutoff…). Evidence artifacts; archive
   candidates, keep until the sitting's proofs supersede them.
2. Preview-only bake furniture: views-root chooser `index.html` +
   `_PREVIEW_ONLY_DO_NOT_HOST` — must never ship; already fenced by
   the F1/F3 guards.
3. `files/brand/redesign-2026-10-18/favicon-test-*.png` — sizing
   exploration artifacts beside the adopted favicons.
4. Dev-store files (`.devdb*.json`) in the webapp tree — runtime
   state, not code; listed so nobody mistakes them for source.
Explicitly NOT dead, do not touch: the six contaminated
`files/sample-pack/*DRAFT.md` masters + `files/site/*-pack.html`
(quarantined by law, not by neglect), one-off scripts still wired to
standing batteries (`webapp/scripts/*-audit.mjs` — all ran tonight).

## (f) SECURITY POSTURE vs the ED-5 UNVERIFIED list

- **D5 / B-10 refresh-token reuse — STAYS UNVERIFIED.** This sweep
  reproduced the Trust Sweep's inconclusiveness with better
  instrumentation, and the honest result is *inconsistent behavior on
  dev*: rotation is ON (every refresh issues a new token — measured).
  An immediate reuse of a rotated-out token was accepted (grace) in
  every run. At +12s the outcomes CONFLICT: one delivery of the probe
  reported **rejected 400**; a second delivery of the same probe and
  a separate fresh-session probe both reported **accepted 200**, with
  the current token still valid after (no family revocation
  observed). Conflicting probes, no closure — the item does not
  close on dev evidence. The production proof at the
  sitting remains the decider, and the register's caution is
  vindicated, not lifted.
- **D6 / B-11 token timeouts — dev-side evidence GAINED, production
  item unchanged.** A garbage bearer token against the *reachable*
  dev host was refused **403 in 197ms** — fails fast, no stall (the
  F3 rig's >120s stall was against an unreachable host). B-11 still
  runs against the production host at the sitting.
- **G3 / B-8 `npm audit` — STAYS UNVERIFIED.** Attempted this sweep
  from this VM: the audit endpoint returned an error (the known
  network constraint, reproduced). Runs at the sitting from a
  network that reaches it.
- **G5 / B-15 platform MFA — STAYS UNVERIFIED** (sitting-week
  checklist, TDOC-11). LS 2FA verified-active stands.
- Everything else in the ED-5 register (A-1…A-6, B-1…B-15) is
  production-shaped by construction and untouched by this sweep —
  listed here so nobody mistakes tonight's dev proofs for closures.

---

# PART 2 — THE POST-LAUNCH VIGILANCE CHARTER

Eric's order, made standing. Owners are the chartered managers
(`files/Desk Managers - Charters and Roster - 2026-10-18.md`); cadences
ride the Keeper rhythm and ED-4's existing clocks — nothing here
invents a second calendar.

| # | Surface | Owner | Cadence | What is watched |
|---|---|---|---|---|
| 1 | Broken links + dead code | QA Mgr (census) · Platform & Ops (fixes) | Every build (pipeline link census — this sweep's census becomes a pipeline step) · full census monthly | 0 dead internal links; orphan list reviewed; dead-code candidates disposed by build decision, never drift-deleted |
| 2 | Security + breach watch | Platform & Ops | Continuous (host/platform alerts) · weekly estate-health read (charter) · quarterly ED-5 register re-read + dependency scan | Estate health one-liner; UNVERIFIED items shrink only on evidence; `npm audit` monthly from a network that reaches the endpoint |
| 3 | Auth integrity (login · reset · session · deletion) | QA Mgr | Battery re-run on ANY auth-touching change · monthly on dev regardless | The standing batteries (deletion 39 · runstate 89 · tierfix 38) green; V-1-class edges filed as findings, not vibes |
| 4 | Payments + entitlements | Finance & Admin (ledger) · QA Mgr (probes) | Weekly ledger reconciliation from go-live (charter) · webhook re-probe on ANY webhook/entitlement change | Grants only on paid/active; refunds revoke; PLUS10 scope exact; refund ledger exact; approvals stay Eric-only |
| 5 | What is working / what is not | Coordinator, from Learning Loop + Keeper §5c digest | Weekly digest · monthly item analysis | Funnel movement, per-question miss outliers, flag queue, tutor sampling — proposals drafted under ED-8 weights (accuracy 30 · learning 25 · speed/UX 20 · instructor ease 15 · evidence 10 · novelty 0) |
| 6 | Feedback | Customer & Community Mgr | Weekly: inbox zero-or-explained · requests digest into Keeper §5e | Response-time read; requests triaged to the backlog; the hub answers like it means it |
| 7 | Research — material | Material Review Mgr + Cert Managers | Weekly flag/citation pipeline · quarterly Currency Register (next due 2027-01-18) · quarterly per-desk absence question | New material intake (hub requests, standard revisions); material IN USE re-verified on the register's clocks; nothing printed without a register row |
| 8 | Research — competitors | Keeper §5d · Sales & Marketing Mgr consumes | Monthly deep check (next 2026-11-18) · event-driven on any Keeper hit | Named watches incl. FireOpsSim; competitor claims re-verified before any Desk response; claim discipline unchanged |
| 9 | Research — pricing | Sales & Marketing Mgr | Weekly price-identity census (PS-8) · quarterly pricing review vs the competitor set | A SKU's price identical on every surface; savings claims recompute; pricing changes are Eric's fork, never cadence drift |
| 10 | Upgrades (framework · dependencies · platform) | Platform & Ops | Monthly evaluation · applied only through find→fix→recheck with the full battery + Panel-After-Build for anything material (§6.1) | No silent upgrades; every upgrade lands with its recheck record or it doesn't land |

**Change-triggered rechecks (Eric, Oct 18, ~9:35 PM — "rechecks with
all the teams when changing and adding new things. Material
anything."):** any change to auth, payments, entitlements, or content
re-runs the owning battery before it ships; any material addition
takes the Panel-After-Build gate; nobody verifies their own work.

**Escalation:** find → fix → recheck, severity-first. S1/S2 findings
go to the Coordinator the day they are found, not at cadence. A
suspected breach or a payment-integrity failure is a same-day
Coordinator item with the evidence attached.

**What reaches Eric:** his standing rules govern — gates and results,
never process noise. Routine no-change vigilance is silent (the daily
health cron's green = silence precedent). What surfaces: a breach or
attempted breach with evidence · a payment-integrity failure · any
finding that changes a printed claim, a price, or a launch/hard-gate
item · the weekly digest's exceptions, not its routine.

**The charter's own review:** this cadence is re-read at the first
monthly review post-launch and quarterly thereafter (Material Review
Mgr keeps the clock) — a vigilance system that is never itself
reviewed becomes the dead code it hunts.

---

## Findings routed out of this sweep

1. **V-1 (S4)** → sitting auth proof gains the dotted-address
   reset-request case (§1c). Owner: QA Mgr.
2. **V-2 (S3)** → delete-response outcome counters intermittently
   disagree with the (always-correct) disk state (§1a); root-cause
   before A-5's production proof, which reads evidence off disk
   until V-2 closes. Owners: QA Mgr + Platform & Ops.
3. **D5 stays UNVERIFIED with fuller evidence** → ED-5 register doc 02
   gains this sweep's two-probe summary at its next update; B-10
   unchanged. Owner: Platform & Ops.
4. **Link census → pipeline step** (Charter §1). Owner: Platform &
   Ops builds it; QA owns the bar (0 dead).
5. **Dead-code candidates (§1e)** → Platform & Ops disposition at the
   next build decision; nothing deleted by this sweep.
