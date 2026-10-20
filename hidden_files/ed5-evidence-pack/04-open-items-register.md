# 04 — Open-Items Register: Launch Hard-Gate Proofs

> **READ FIRST — two different gates.** Everything in this document belongs
> to the **consumer-launch hard gate** (the sitting's go/no-go checklist).
> None of it is ED-5 assessment scope, and none of it is ED-5's to prove.
> ED-5 gates the **Bureau console / department-tenant data** only. This
> register exists in the pack for one reason: so that nobody — internally,
> or an assessor skimming the pack — confuses the launch proofs still owed
> with the assessment's scope, or mistakes this pack for a claim that they
> are done. **Every item below is OPEN at pack preparation (Oct 18, 2026).**

## A. The six carried proofs (named carries from the Oct 18 audit cycle)

| # | Item | Why it's carried | Source record |
|---|---|---|---|
| A-1 | **Production email quota / SMTP verification** — the built-in Supabase mailer hit its hourly send cap (429 `over_email_send_rate_limit`) at dev test volume. Production needs custom SMTP or verified quota headroom before any email-delivery proof means anything. | Email delivery cannot be proven on the dev project. | Trust Sweep Lane 3 + carried-items list (Oct 18, 2026) |
| A-2 | **Resend-confirmation successful-send proof** — the resend wiring is proven against GoTrue's real API response, but the dev mailer cap refused the actual send. A successful production send is unproven. | BLOCKING carry from the Trust Fix Loop. | Trust Fix Loop (Oct 18, 2026): "✅ (wiring) / carried (live send → sitting)" |
| A-3 | **A1 live proof** — account-before-buy verified against the compiled build (single decision point, zero checkout anchors signed-out). The live production proof (signed-out buy buttons render account CTAs on the real deployment) is a **⛔ BLOCKING** sitting check. | The defect class (live checkout anchor for signed-out viewers) only exists when LS env vars are set on a real deployment. | Tier Funnel Fix Loop (Oct 18, 2026); Launch Tap-Through Pack §2 BLOCKING check |
| A-4 | **Both vault key pairs, live** — generate two fresh 32-byte production keys (Vercel `APP_VAULT_KEY_MEMBER/PLUS` = bake `PD_VAULT_KEY_MEMBER/PLUS`), then prove on the live deployment: signed-out unlock → 401; member account unlocks member envelope, receives **no** PLUS key, PLUS content stays locked; PLUS account unlocks both. | Labeled dev keys cannot decrypt production envelopes; pair-matching can only be proven live. | Launch Sitting Checklist, APP VAULT KEYS section (Oct 17, 2026) |
| A-5 | **Account-deletion production proof** — create a team test account on production, buy nothing, delete via the live flow, replay its cookies: every member endpoint must refuse / return zero data. | The cascade is battery-proven (39/39) but has never executed against the production project. | Account Deletion Cross-Verification (Oct 17, 2026); Launch Sitting Checklist |
| A-6 | **F4 host rate-limit proof** — host-level rate limits on `/api/grade` + auth routes, confirmed on the deployed host. | Rate limiting is a deploy-time configuration; no pre-deploy evidence can exist. | Launch Sitting Checklist hard gate (P7 addendum); Bottom-Up Audit L0 ("deploy-time proofs… on the sitting hard-gate list") |

## B. Remaining launch hard-gate security proofs (same gate, from the checklist)

| # | Item | Source record |
|---|---|---|
| B-1 | Supabase mode active on the production build (env vars set) | Launch Sitting Checklist, GO-LIVE HARD GATE (P7, Oct 16, 2026) |
| B-2 | `/api/dev/register` refuses/absent in production (409) | Same |
| B-3 | Hand-forged entitlement cookie grants nothing on production | Same |
| B-4 | `/api/grade` returns 403 for system/sim without a real entitlement **on the production deployment** | Same |
| B-5 | Post-deploy 404 proof: `/ff1-pack.html`, `/emt-pack.html`, `/fi2-pack.html` (+ spot-checks) and `/plus/`, `/visitor/`, `/member/`, `/app/` all return 404 on the live domain (domain serves webapp only) | Launch Sitting Checklist, POST-DEPLOY 404 PROOF |
| B-6 | **Live webhook re-probe** against production LS + production Supabase, incl. the no-access-before-payment-completed proof | Bottom-Up Audit L0 carry (Oct 18, 2026) |
| B-7 | Both CSPs confirmed as deployed (bake `_headers` + webapp) | Launch Sitting Checklist hard gate; Bottom-Up Audit L0 |
| B-8 | `npm audit` run from a network that reaches the audit endpoint | Launch Sitting Checklist hard gate |
| B-9 | Confirm-email setting proof + a **real** confirmation email delivered on production; real password-reset email delivered end-to-end on production | Trust Sweep carried-items list (Oct 18, 2026) |
| B-10 | **Refresh-token reuse detection** — inconclusive on dev (connection resets); folds into the sitting auth proof | Trust Sweep Lane 3 (Oct 18, 2026) |
| B-11 | Auth/token-verification **timeout** proof: garbage token against the reachable production host returns a clean 401 promptly (no >120 s stall) | Security F3 Cross-Verification (Oct 17, 2026); Launch Sitting Checklist AUTH TIMEOUT CHECK |
| B-12 | Live tutor proofs on production: real-key SME sample; corpus/tier proofs (owned-cert retrieval only, caps enforced, citations validate, refusals unbilled); `TUTOR_ENABLED=1` set; `TUTOR_PROVIDER` confirmed UNSET | Launch Sitting Checklist, TUTOR gate |
| B-13 | Test-order sweep incl. PLUS-10%-actually-charged and refund-revocation on live variants | Launch Sitting Checklist step 4 |
| B-14 | LS refund path verified to require Eric's own action | Sitting sequence record (Oct 17–18, 2026) |
| B-15 | Platform-account MFA verification (Supabase, Vercel, Porkbun) — sitting week (TDOC-11). LS 2FA already verified active. | Technical Digestion TDOC-11; Connector and Access Sweep — Refresh (Oct 18, 2026) |

## C. Explicitly NOT in either gate's way
- The NVDA/VoiceOver human accessibility walk is owed before the manager's
  100/100 live call. It is a launch-quality gate, **not** a security proof,
  and appears here only to keep it from being mistaken for ED-5 scope.
- Migrations `0007`–`0009` run at the sitting before the proofs above that
  depend on them (run-state, flags, member library).

## Closure rule
When the sitting executes an item, the proof record (name + date + HEAD) is
written into doc 02's status column and the item is struck here. Nothing in
this register closes by assertion.

## Correction note — 2026-10-19 (S4-04, append-only)

> Section C above is preserved verbatim as the Oct 18, 2026 snapshot. Its
> migration-family statement — "Migrations `0007`–`0009` run at the
> sitting" — is **stale and superseded**: at HEAD on Oct 19, 2026 the
> sitting family is migrations **0007–0011 + 0013 pre-sweep** (run before
> the test-order sweep; 0007 question flags, 0008 run state, 0009 member
> library, 0010 grade marks, 0011 exam editions, 0013 upgrade access)
> and **0012 mid-sitting** (ops grants, inside the OWNER GRANT step,
> after the hard gate and the test-order sweep). Source: S4 Section
> Report (2026-10-19), finding S4-04, independently rechecked CONFIRMED;
> `files/Launch Sitting Checklist.md` run order. Do not use the §C
> sentence as a run reference.
