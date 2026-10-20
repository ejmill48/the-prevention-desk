# Connector & Access Sweep — Refresh — 2026-10-18

Follow-up to Eric's Oct 18 direction ("Make sure we have all connections. You have access to what you need to do everything?"), run against the morning baseline (`Connector Health Sweep - 2026-10-18.md`, ~10:41 AM PDT). This refresh ran ~4:17–4:22 PM PDT, Oct 18, 2026.
READ-ONLY throughout — nothing changed, sent, bought, or logged into. No login was attempted anywhere; Porkbun was not touched (its saved password is known-bad; lockout risk — login happens only at the sitting, with a fresh Secure Vault password).

## Headline diff vs the morning baseline

**Nothing degraded. Nothing material changed.** Every live check reproduces the morning result exactly: Lemon Squeezy still in review with no approval email, Supabase both projects healthy, Vercel authenticated with 0 projects, the Anthropic connector's stored key still invalid (known, non-blocking), Outlook/Gmail/Plaid all readable. The only launch clock still outside the team's control remains the Lemon Squeezy review.

## Verdict table

| Service | Check type | Status | One-line verdict |
|---|---|---|---|
| Lemon Squeezy (custom) | LIVE | ✅ Valid, TEST mode | Store 500541; 29 products (28 published + 1 draft); PLUS10 live in test mode; still "In Review" |
| Outlook — LS approval watch | LIVE | ✅ Readable | **No approval email.** Newest LS mail is still the Oct 17 application-received note |
| Supabase (custom) | LIVE | ✅ Valid | Production + dev both ACTIVE_HEALTHY |
| Vercel | LIVE | ✅ Valid | Authenticated, hobby plan, billing active, 0 projects |
| Anthropic (custom connector) | LIVE | ⚠️ Stored key INVALID (401) | Confirmed unchanged; tutor's production key path is separate (Secure Vault at the sitting) |
| Outlook Mail | LIVE | ✅ Connected | ejmill48@msn.com readable, no reauth needed |
| Gmail | LIVE | ✅ Connected | Mailbox readable (live label read) |
| Plaid | LIVE | ✅ Connected | Chase link alive; 4 accounts read clean |
| Git custody (goal tree) | LIVE | ⚠️ No remote | `git remote -v` = empty — single-machine custody confirmed; ED-2 is the post-sitting fix |
| Porkbun / GoatCounter / Amazon Associates / Google Play / Printful–Printify | RECORD | ⏳ By design | Not yet opened or sitting-time items; see access inventory |

## Detail per service

### 1. Lemon Squeezy — ✅ live-checked, identical to baseline
- Proof call `me`: user "The Prevention Desk", email ejmill48@msn.com, `meta.test_mode: true`. Auth valid; the key is still a TEST-mode key, as expected while the store is in review.
- Stores: exactly 1 — id **500541**, "The Prevention Desk", slug thepreventiondesk, plan free, total_sales 0, total_revenue 0.
- Products (test mode), full census this run: **29 total = 28 published + 1 draft**. The single draft is product 1448975, "NREMT EMT — Voucher Bundle (Guide + Exam System + Exam Voucher)" — verified by direct read of that product; name, count, and status all match the morning baseline exactly.
- Correction note (same-run): an early parse of the paged product list briefly suggested a different draft name; that was a parsing artifact across the helper's 6000-character output truncation, not API data. The direct product read above is authoritative, and the raw responses contain no other voucher-bundle product name.
- Discounts: exactly 1 — **PLUS10**, published, 10% percent, `is_limited_to_products: true`, test_mode true. Matches the record.
- Orders (test mode): **0** — unchanged; test orders belong to sitting step ③.
- Review status: the LS API still exposes no review-status field; every observable signal (test-mode key, test-mode catalog, $0 sales, no approval email — §2) remains consistent with **still "In Review."**

### 2. Outlook — the LS approval has still NOT landed (live-checked)
- `--status`: connected. `accounts`: one mailbox, **ejmill48@msn.com** (default), `needs_reauth: false`.
- Lemon Squeezy search of the inbox (subjects/dates only; bodies not opened): 4 messages from Lemon Squeezy, **all dated Oct 17, 2026**. Newest: **"Your application has been received: The Prevention Desk" — Oct 17, 2026, 4:45:37 PM PDT**, from hello@lemonsqueezy-mail.com. The other three are Oct 17 "Verify Email Address" messages. A broader "lemon" sweep found nothing else from Lemon Squeezy (one Oct 17 Google notice about account data shared with LS; one unrelated newsletter).
- **No approval or status-change message exists.** Identical to the morning baseline.

### 3. Supabase — ✅ live-checked, both projects healthy
- Proof call `projects`: auth valid. Production **pxxcdevkijadvrewuqur** ("The Prevention Desk", us-east-1, Postgres 17) = **ACTIVE_HEALTHY**. Dev **imautqjkwvabsmsvovqa** (ca-central-1, Postgres 17) = **ACTIVE_HEALTHY**. Unchanged from baseline.
- Same standing limitation as the baseline, restated so it is never mistaken for a failure: this connector proves account/project state only. Table data, the 37-product seed, and migrations 0001–0006 (verified at apply time Oct 17) are proven by the app's checks and the sitting's hard gate, not re-provable here. Migrations 0007–0009 still run at the sitting.

### 4. Vercel — ✅ live-checked, identical to baseline
- `status`: connected, authenticated. `get_auth_user`: ejmill48@msn.com (username ejmill48-9981), plan **hobby**, billing status **active**.
- `list_projects` (default scope): **0 projects** — correct: nothing is deployed yet; the Pro upgrade remains the sitting's single purchase-ping item (Vercel Pro $20/mo, not yet bought — correctly so).

### 5. Anthropic — ⚠️ connector stored key confirmed INVALID; launch path unaffected (live-checked)
- Proof call `models` with the `anthropic-workspace-id` header (workspace "Default", wrkspc_012Vg8mJyKnXj9JQdYBkbhN7): **HTTP 401, "invalid x-api-key."** Confirmed, not fixed (per instructions and the connector doc's warning that a careless reconnect can replace the stored key with a worse one). No key material printed or logged.
- **The distinction that matters:** this connector's stored key is NOT the tutor's production credential. The tutor's key/workspace pair (org "Eric's Individual Org" + the Default workspace) was verified end-to-end separately on Oct 17 — model list (13 models) plus a live one-token call succeeded — and it wires into Vercel env (`ANTHROPIC_API_KEY` + `ANTHROPIC_WORKSPACE_ID`, with `TUTOR_ENABLED=1`) through the Secure Vault handoff at the sitting. The invalid connector key does not block launch.
- Needs Eric (only if he wants the connector itself repaired): a fresh key entered by Eric through the secure reconnect flow. Not required for launch.

### 6. Gmail — ✅ live-checked
- `status`: connected. Live read of the mailbox label list succeeded, proving mailbox access. Unchanged from baseline.

### 7. Plaid — ✅ live-checked
- `status`: connected, 1 linked institution. `accounts` read succeeded: Chase, 4 accounts returned, no item error. The Chase link is alive. (Balances were returned by the read but are not recorded in this sweep — connectivity is the subject.)

### 8. Access inventory — record-based items (no live check exists or none was attempted)
- **Porkbun (thepreventiondesk.com):** domain owned (bought Oct 17, $11.08, expires Oct 17, 2027, WHOIS privacy on). **No login attempted — by design.** The vault's saved Porkbun password is a known-bad early attempt and is never to be retried (lockout risk). At the sitting, Eric sets a fresh password through the Secure Vault form; then parking A records are deleted and DNS points to Vercel. **Eric tap item — sitting only.**
- **GoatCounter:** analytics for the Learning Loop; activates at go-live per the build record. No live account check performed in this sweep (record-based).
- **Amazon Associates:** `AMAZON_TAG` is dormant/empty by design; the tag is set at the sitting (or the Exam Room Kit disclosure adjusted). Record-based.
- **Google Play:** not yet — post-launch by Eric's ruling (Android first). Eric's personal developer account ($25 one-time + identity verification + final submit are his taps), then the closed test (≥12 testers × 14 days) before the production application. Record-based.
- **Printful / Printify:** accounts not yet opened — they open in Eric's name at the merch build step (Printful is the researched primary; the Oct 18 fee-consideration email to Printful support is sent and awaiting reply). **Eric tap items — at merch build, not now.**
- **Git custody:** **live-checked** — `git remote -v` on the goal tree returns empty. The code still lives on this one machine only. This is the verified gap behind deposit **ED-2** (private repo under Eric's account or equivalent off-machine backup), scheduled post-sitting with the DevOps position split at go-live. Nothing about today's work changes it; it stays on the record until ED-2 lands.

## What needs Eric — tap-level only, nothing new

1. **Nothing today.** No connector is waiting on an Eric action right now.
2. **At the sitting (unchanged):** fresh Porkbun password via the Secure Vault form; the Anthropic key handoff via Secure Vault; the single consolidated purchase ping (Vercel Pro $20/mo).
3. **Only if he wants it:** repairing the custom.anthropic connector's stored key (fresh key via his secure entry). Launch does not need it.
4. **Later, at their steps:** Google Play developer account taps (post-launch); Printful/Printify accounts in his name (merch build).

## Degraded since the morning sweep?

**No.** Item-by-item diff against `Connector Health Sweep - 2026-10-18.md`: Lemon Squeezy — same (in review, counts identical). LS approval email — same (none). Supabase — same (both ACTIVE_HEALTHY). Vercel — same (0 projects, hobby, billing active). Anthropic connector — same known-invalid state (a standing defect of the connector's stored credential, not a new degradation, and off the launch path). Outlook/Gmail/Plaid — same (connected, readable). Git — same (no remote; ED-2 pending post-sitting, as recorded).
