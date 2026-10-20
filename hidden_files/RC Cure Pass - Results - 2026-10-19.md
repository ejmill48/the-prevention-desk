# RC Cure Pass — Results — 2026-10-19

**Authority:** `hidden_files/Full-Team Sweep - Fix Pass Finder Recheck - 2026-10-19.md` (§RC-1…RC-4).
**Scope:** records + ledger merge only. No builds, no batteries, no price or customer-copy changes. Files touched are listed per cure; everything was staged by explicit path.
**Status claimed: CURED — spot-verification rides the H4 fix pass's independent recheck.**

---

## RC-1 (S3) — Ledger fork MERGED; the Finance Ledger is the single home

**What was done**
- `hidden_files/finance/Finance Ledger - 2026.md` — Side A was rebuilt to carry the standalone artifact **in full**:
  - The Sales Ledger's four tables, field-for-field: **A1 Orders** (Date (PT) · LS order id · Product slug · Gross · LS fee · Net · Buyer email · Entitlement verified · Notes) · **A2 Refunds** (incl. the runbook reason codes `UNUSED / BROKEN / DUPLICATE / DECLINED-ACCESSED / DECLINED-WINDOW` and the **Eric approved (date)** column) · **A3 Voucher codes** (code ↔ NREMT order reference ↔ LS order ↔ buyer ↔ state) · **A4 Payouts reconciliation** (incl. Chase match).
  - One structural addition, made to preserve Side A's own field spec: the Orders table gained a **Status** column (Side A's spec carried status — paid / refunded / chargeback — which the standalone Orders table lacked). No field from either file was dropped: Side A's refund fields (Eric-approval ref + reason code) live in A2, its voucher field (code ↔ order state) in A3.
  - All six governing rules now print in Side A's "Revenue rules": built from orders only · **comp grants never appear** (`source='admin'`, `order_id=NULL`; "if a grant ever shows up in a sales total, the total is wrong") · refunds at gross with LS fees as a cost line + Eric as sole approver with approval date · gross/fee recorded separately (Schedule C Line 10) · voucher codes logged the day purchased (JIT, no standing inventory) · payouts matched to the Chase deposit before a period closes (incl. Side A's payout-destination note: personal account today, reroutes when business checking opens).
  - Provenance and state preserved: the artifact's "created empty-but-real Oct 19, 2026 (SW-15)" origin, the source-of-truth line ("a row that cannot be reconciled is a finding, not a rounding difference"), and the state line (tables empty = true pre-launch state; sitting test-order rows marked TEST, never counted as revenue) all carried over. Side B (expenses) and the FIN-3 compliance calendar are untouched.
  - The Finance Ledger's own merge note was updated in place: it no longer says the artifact "has not landed" — it records that the standalone file landed Oct 19, 2026, was filed as RC-1, and was merged the same day; the single-home instruction stands ("do not create a second sales ledger file; extend Side A").
- `files/Sales Ledger.md` — **retired to a pointer**: a short note naming `hidden_files/finance/Finance Ledger - 2026.md` Side A as the single home, the merge date, and the RC-1 reason. It carries **no tables and no rules text** (verified: zero table rows).

**Reference census (this pass, direct greps of the tree)**
- Exactly **ONE** file carries live revenue-ledger tables: the Finance Ledger (census key: the distinctive table headers "Entitlement verified" / "Chase match" appear in exactly one file tree-wide).
- Live documents that point a reader at the ledger now name the single home (edited in this pass, all records inside the fence):
  - `files/Launch Sitting Checklist.md` — the "start the sales ledger" sitting step now states the ledger already exists as Finance Ledger Side A and the sitting writes its first rows there. (The checklist's OWNER GRANT passage also says "the sales ledger (built from orders)" — a rule description, accurate as written; unchanged.)
  - `files/Launch Tap-Through Pack - 2026-10-17.md` — step 10's "Starts the sales ledger" now names Side A of the Finance Ledger as the single home.
  - `files/Refund Ops Runbook.md` — Step 4's "log it the same day in the sales ledger" now names the home (Side A of the Finance Ledger). The Runbook's second mention (voucher codes, Step: "logged in the sales ledger the day it arrives") is governed by the same document's pointer; the ledger's own A3 rule text carries the same instruction.
- Historical / chain records mentioning the artifact — **left untouched, as records**: the Sweep record, the Fix Pass Results (SW-15 item), and this chain's Finder Recheck. They describe what was built and found; rewriting them would falsify the chain.
- Checked, **outside this pass's fence, no edit made** (for the Coordinator): `files/Desk Managers - Charters and Roster - 2026-10-18.md` (live charter) describes the Finance & Admin seat as owning "the sales ledger (every order, refund, and payout reconciled against Lemon Squeezy)" — a generic function description, consistent with Side A *being* the sales ledger, and the same charter already routes fulfillment writes to "the Finance Ledger" by name. No fork language; no change recommended.

## RC-2 (S4) — Fix-record precision corrected (append-only)

A dated **CORRECTION NOTE** was appended to `hidden_files/Full-Team Sweep - Fix Pass Results - 2026-10-19.md`; the original text is unedited. It records that item 7's "One sentence, same words on every sales surface" is imprecise for `emt.html`, where the disclosure is a two-sentence "it is" variant at source in `gen_certs.py` (verified at the generator: *"…as soon as it is ready. NREMT voucher value never expires."*), substance identical on every surface. No surface text was changed.

## RC-3 (S4) — Codie control extraction rule amended (append-only)

A dated **AMENDMENT** was appended to the Codie control addendum in `hidden_files/Edition Tab Build - FI-I 2021-2024 - 2026-10-19.md`; the addendum itself is unedited. The printed extraction rule now includes the missing step — **fold U+2019 (’) to '** — under which the registered control reproduces exactly: normalized-stream md5 `f66da59339fce3b8f224a93332e7908c` · 1,473 chars · 221 words, identical on all five placements. The amendment also registers the **known false-alarm signature**: `9f228cc9…` is what the pre-amendment rule (no fold) computes on untouched copy — that value alone is not a finding.

## RC-4 (S4) — MINIEXAM adjudication documented

Finder's adjudication (recheck item 15): **no mis-key.** 7 of the 10 MINIEXAM items (`files/app/data.js`) have timed-bank twins and their keyed TEXT agrees on all 7 in substance (2 under uniform demo relabeling); option ORDER differs on 5 of the 7; the remaining 3 items are independently authored demo items with facially correct keys.

**Disposition recorded here: MINIEXAM is independently authored demo content** — a reworded, unscored 10-item demo subset, not a rendering of the timed bank, and its option order is its own. It is not re-derived from TBANK, and no item, order, or key was changed in this pass (the shipped timed bank itself is uniform across all three copies — recheck item 14).

**Placement note (per the brief's collision rule):** the documentation lives in **this record only**. `files/app/data.js` was NOT edited: the MINIEXAM array sits inside a machine-keyed block (`/*PD-KEYED-BEGIN:MINIEXAM*/ … /*PD-KEYED-END:MINIEXAM*/`) in a file the H4 fix lane owns, so a comment edit risks both the keyed-block tooling and a staging collision. If a future app-lane pass works in that file for its own reasons, it may copy this disposition into a comment above the block.

---

**Carried to the H4 recheck for spot-verification:** the single-home census (one file, live tables) · the pointer file's table-free state · the three sitting-doc pointers · the two append-only notes (originals unedited — diff-checkable).
