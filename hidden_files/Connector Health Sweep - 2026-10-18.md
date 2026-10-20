# Connector Health Sweep — 2026-10-18

Eric's direction (Oct 18, 2026): "Check connectors make sure everything is working right."
READ-ONLY sweep — nothing changed, sent, or bought. Each connector checked through its own documented health route. Run ~10:41–10:45 AM PDT, Oct 18, 2026.

## Verdict table

| Connector | Status | Auth | One-line verdict |
|---|---|---|---|
| Lemonsqueezy (custom) | CONNECTED | Valid | Store live in TEST mode, counts match the record exactly; still in review |
| Supabase (custom) | CONNECTED | Valid | Production project ACTIVE_HEALTHY; table/migration detail not readable via this connector |
| Anthropic (custom) | CONNECTED | **INVALID stored key** | Connector's stored key returns 401 — known documented state; tutor key path (Secure Vault → Vercel) unaffected |
| Vercel | CONNECTED | Valid | Account reachable, 0 projects — matches expectation (nothing deployed yet) |
| Outlook Mail | CONNECTED | Valid | ejmill48@msn.com readable; NO Lemon Squeezy approval message newer than Oct 17 |
| Plaid | CONNECTED | Valid | Chase link alive, accounts read clean |
| Gmail | CONNECTED | Valid | Mailbox readable (live label read) |

## Detail per connector

### 1. Lemonsqueezy — ✅ matches expectations in full
- Proof call `me`: returned user "The Prevention Desk", email ejmill48@msn.com, `meta.test_mode: true`. Auth valid; key is a TEST-mode key, as expected while the store is in review.
- Stores: exactly 1 — id 500541, "The Prevention Desk", slug thepreventiondesk, plan free, total_sales 0, total_revenue 0.
- Products (test mode): **29 total = 28 published + 1 draft** — matches the record exactly. The single draft is "NREMT EMT — Voucher Bundle (Guide + Exam System + Exam Voucher)", the known Draft/inactive variant.
- Discounts: 1 — PLUS10, published, 10% percent, limited to products, test mode. Matches the record (active in test mode, scoped).
- Orders (test mode): 0. Consistent — test orders belong to sitting step ③, not yet run.
- Review/activation status: the LS API exposes no explicit review-status field on the store. Every observable signal (test-mode key, all products in test mode, $0 sales, and no approval email — see Outlook below) is consistent with **still "In Review"**, unchanged from the record. The connector cannot move the review.

### 2. Supabase — ✅ project state matches; one unverifiable-by-design note
- Proof call `projects`: auth valid. Production **pxxcdevkijadvrewuqur** ("The Prevention Desk", us-east-1, Postgres 17) status **ACTIVE_HEALTHY** — matches expected. Dev project imautqjkwvabsmsvovqa (ca-central-1) also ACTIVE_HEALTHY. Eric's Oct 17 ruling stands in fact: both projects East-side healthy, nothing changed.
- Migrations list via Management API (`GET /v1/projects/pxxcdevkijadvrewuqur/database/migrations`) returned an **empty array** — no migration-history rows are visible through this API. The products seed count (37) and the 12-table / migration 0001–0006 state could **not** be re-verified through this connector: per its doc, it proves account/project state only, and table data runs through project keys inside the app, not this connector. This is **not** evidence the migrations are missing (they were verified at apply time on Oct 17); it means this connector cannot re-prove them. The sitting's hard gate remains the proof point.
- 0007 still pending the sitting — nothing in this sweep changes that.

### 3. Anthropic — ⚠️ connector stored key INVALID (documented known state; launch path unaffected)
- Proof call `models` with the `anthropic-workspace-id` header (workspace "Default", wrkspc_012Vg8mJyKnXj9JQdYBkbhN7): **HTTP 401, "invalid x-api-key."** Validity only reported — no key material printed or logged anywhere in this sweep.
- This is exactly the state the connector doc warns about: the connector's stored credential was replaced by an invalid value during setup on 2026-10-17, and the doc instructs treating it as unverified until a models call succeeds. It does not succeed.
- **Impact boundary:** the tutor does NOT depend on this connector's stored key. The verified working key/workspace pair (org "Eric's Individual Org" + Default workspace) was proven end-to-end on Oct 17 (model list + live call) and moves into Vercel env (`ANTHROPIC_API_KEY` + `ANTHROPIC_WORKSPACE_ID`) through the Secure Vault handoff at the deploy step. Launch is not blocked by this connector state.
- **Fix when wanted:** reconnect the connector with a valid key from the Console in the key's own organization (a reconnect replaces the stored key — do not do it casually). Not attempted here: read-only sweep, and the credential handling is Eric's.
- Model list could not be re-verified this sweep because auth failed first; the Oct 17 verification (13 models incl. the tutor defaults) stands as the last good proof.

### 4. Vercel — ✅ matches expectations
- `status`: connected, authenticated. `get_auth_user`: ejmill48@msn.com (username ejmill48-9981), plan **hobby**, billing status active.
- `list_projects` (default scope): **0 projects** — matches expectation: no Prevention Desk project or production deployment exists yet; the Pro upgrade is still the sitting's purchase-ping item (Vercel Pro $20/mo, not yet bought — correctly so).
- Minor wrinkle, not a blocker: passing the account's defaultTeamId explicitly to list_projects returned a 403 on that scope ("re-authenticate to this scope"); the default-scope call works and is the route to use.

### 5. Outlook Mail — ✅ connected; the LS approval has NOT landed
- `--status`: connected. `accounts`: one mailbox, **ejmill48@msn.com** (default), `needs_reauth: false`. Mailbox readable.
- Lemon Squeezy search (subjects + dates only; bodies not opened, per instructions): 4 messages from Lemon Squeezy, **all dated Oct 17, 2026**. Newest: **"Your application has been received: The Prevention Desk" — Oct 17, 2026, 4:45 PM PDT**, from hello@lemonsqueezy-mail.com (the in-review acknowledgment already on record). The other three are Oct 17 email-verification messages.
- **No approval or status-change message newer than Oct 17 exists.** The LS review clock is still running; nothing to act on.

### 6. Plaid — ✅ alive
- `status`: connected, 1 linked institution. `accounts` read succeeded: Chase, 4 accounts returned, item error null, read state "succeeded". Connectivity verified (balances not needed for this sweep and not recorded here).

### 7. Gmail — ✅ readable
- `status`: connected. Live read of the UNREAD label counter succeeded, proving mailbox access. Nothing further needed.

## Changed vs expectations / needs attention

1. **Anthropic connector stored key is invalid** — the only hard failure in the sweep. Already documented in the connector doc as a known state; does not block the launch (Secure Vault path), but the connector can't be used for tutor verification until it's reconnected with a valid Console key under Eric's credential handling.
2. **Supabase migration history reads empty through the Management API** — migrations/seed counts are not re-provable through this connector. Project health is confirmed; data state proof stays with the app checks + sitting hard gate, as the connector doc itself states.
3. **Lemon Squeezy: no change** — still in review, no approval email as of this sweep. Remains the one launch clock outside the team's control.
4. Everything else matches the record exactly, including LS product counts (29 / 28 published / Voucher Bundle the lone draft) and Vercel's empty project list on the hobby plan.
