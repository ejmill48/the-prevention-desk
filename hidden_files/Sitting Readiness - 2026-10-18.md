# Sitting Readiness — Oct 18, 2026

Prepared after Eric's Oct 18 messages: the JIT voucher ruling, and "Once thats
ready let's get the log ins and get going." Read-only checks; no login was
attempted against any account that carries lockout risk.

## 1. JIT voucher ruling — RECORDED

Eric ruled (Oct 18, 2026): "Can we just purchase a nremt voucher code as
someone buys it to fulfill it?" — adopted by the manager. **No pre-bought
inventory; one $104 code is purchased per completed Voucher Bundle order and
loaded; the buyer's "preparing" state covers the gap; refund carve-out
unchanged.** Superseding dated notes added at every place the batch-≤5 model
was stated as the plan (history preserved, not rewritten):

- `hidden_files/Voucher Inventory Loading - Runbook Addendum - 2026-10-17.md`
  — full JIT ruling section appended (the operative process record).
- `files/Refund Ops Runbook.md` — dated update in the voucher-fulfillment
  Inventory block (Eric chose the buy-after-order model the runbook already
  named as his fallback).
- `files/Launch Tap-Through Pack - 2026-10-17.md` — dated update under the
  row-28 voucher-inventory line; the sitting test order is the first JIT proof.
- `hidden_files/Next Cycle Build List - 2026-10-18.md` — §7 item 2 marked
  RESOLVED (the bundle no longer waits on an inventory-purchase decision).

**Open operational line the ruling creates:** the per-order code purchase is a
live purchase step at the NREMT store, executed at order time by a human/agent
step — the webhook grants and assigns, it does not buy. Who/what executes it
must be named in the sitting runbook before the first live voucher sale.

## 2. Lemon Squeezy approval — STILL PENDING (checked Oct 18, ~11:00 AM PDT)

Outlook connector search of ejmill48@msn.com (inbox + junk folder):

- 4 Lemon Squeezy messages exist, **all from Oct 17**. Newest: **"Your
  application has been received: The Prevention Desk" — Oct 17, 2026, 4:45 PM
  PDT.** The other three are that day's "Verify Email Address" messages.
- **Nothing newer than Oct 17, 4:45 PM PDT. No approval or activation
  message.** Junk folder: zero Lemon Squeezy messages.
- Verdict: the store review is still in LS's hands (expedite reply sent Oct
  17, 8:19 PM PDT). **The launch clock is unchanged — the sitting still waits
  on LS approval.** This morning's API check agrees: store in test mode, 29
  products (28 published + Voucher Bundle draft), $0 sales.

## 3. Sitting login readiness

| Path | State | Evidence |
|---|---|---|
| **Vercel** | ✅ Ready | Reconfirmed today: connector authenticated as **ejmill48@msn.com**, hobby plan, billing active, default team present, **0 projects** (nothing deployed yet — expected). The $20/mo Pro upgrade rides the sitting's single purchase ping. |
| **Supabase (Management API)** | ✅ Ready | Verified this morning (connector sweep): production `pxxcdevkijadvrewuqur` ACTIVE_HEALTHY; migrations 0001–0006 applied; 0007 runs at the sitting. Not re-checked per brief. |
| **Lemon Squeezy (API)** | ✅ Ready | Verified this morning (connector sweep): auth valid, store readable, test mode. Account approval itself is §2 above — pending. |
| **Outlook mailbox** | ✅ Ready | Connector connected, `needs_reauth: false`, ejmill48@msn.com readable (used for §2). |
| **Porkbun** | ✅ Plan confirmed — **no login attempted** | Every sitting record already carries the correct path: **fresh password via the Secure Vault form; the vault's saved password is a known-bad early attempt and is never retried** (Tap-Through Pack final-step table; Go-Live Outline steps; Directive Sweep item E10). **No record implies using the saved password — no correction was needed.** The fresh-password step happens at the DNS step of the sitting, last in the ruled order. |
| **Anthropic (tutor)** | ✅ Ready — vault-only handoff confirmed as recorded | Launch Sitting Checklist step 6 + hard gate: the `prevention-desk-prod` key moves **via the Secure Vault form only** (never chat/code/git) into Vercel production as `ANTHROPIC_API_KEY`, with `ANTHROPIC_WORKSPACE_ID` and `TUTOR_ENABLED=1`; `TUTOR_PROVIDER` confirmed **UNSET**. Key + workspace pair verified end-to-end Oct 17 (live call succeeded; $20 credit paid, receipt #2318-2777-6103). Only the deploy-time handoff remains. (The Anthropic *connector's* stored key is invalid — known state from this morning's sweep; it is not on the sitting path and blocks nothing.) |

## 4. What the sitting still needs

1. **Lemon Squeezy approval** — the only external clock; nothing to do but
   receive it (§2).
2. **Eric in the chair for the sitting taps** — Porkbun fresh password via the
   Secure Vault form, Anthropic key via the vault, and the single purchase
   ping (Vercel Pro $20/mo only).
3. **One runbook line to name before the first live voucher sale:** who/what
   executes the per-order JIT code purchase (§1).
