# GOLD-8 — Guardian Welcome Addition — Eric Pass Packet — 2026-10-19

**Status: DRAFT ONLY — nothing on any surface has been edited.** The Guardian orphan welcome is Eric-approved copy; this packet drafts an ADDITION for his exact-wording pass (the standing claims gate — the webapp component's own header records that Eric's approval gates publish). GOLD-8 was adopted 6–0 in the Consumer Voice + Competition Gold round (`files/Consumer Voice and Competition Gold - 2026-10-19.md`, §4 table): *"Guardian orphan welcome — name the annual/lifetime members"* — size S, time-sensitive (closure Oct 31, 2026).

**Why this addition exists:** the welcome as written tells the monthly-subscriber story accurately (Guardian stopped billing them Sept 30). It never names the other group: members who **prepaid** for an annual or lifetime plan. Guardian's own homepage, re-verified Oct 19, 2026 (Round 1 record §1, item 4), states for those members only that they "will not be charged again" and "We'll be reaching out to you directly by email" — **no refund terms and no migration/transfer terms are stated.** The addition names them, says that plainly, and points at the standing free door. No discount, credit, or freebie is offered anywhere in this packet, because none has been ruled — the welcome's existing terms govern.

---

## 1 · The current welcome, verbatim, every placement

The note lives in **three rendered placements**, all EMT-only. Paragraphs 1–3 and the footnote are word-identical across surfaces; paragraph 4 ("Start again free") carries surface-specific links. Quotes below are the rendered text (bold as printed; link targets noted).

### Placement A — static site: `files/site/emt.html`, line 25 (whole note on that line)

> **FOR GUARDIAN TEST PREP STUDENTS**
> 🚑 **Your prep is closing. This desk is open.** *(pre-close state; from Nov 1, 2026 local: "Your prep closed. This desk is open.")*
>
> *[pre-close]* Guardian Test Prep has announced it is closing: its site closes for good on **October 31, 2026**, and it stopped billing its monthly subscribers back on September 30. If you were prepping there, you are mid-cycle through no fault of your own — and your exam date does not move just because your prep did.
> *[post-close state]* Guardian Test Prep closed for good on **October 31, 2026**. It announced the closing ahead of time, and stopped billing its monthly subscribers back on September 30. If you were prepping there, you lost your prep home mid-cycle through no fault of your own — and your exam date did not move just because your prep did.
>
> Credit where it is due: they announced the closing early, stopped charging first, and told their students there was nothing they needed to do. That is how a closing should be run — and it is the standard we have written down for ourselves, if this desk ever has to close anything.
>
> **The honest part:** The Prevention Desk is a different company. We are not affiliated with Guardian Test Prep, and nothing about your account there moves here — we cannot see it, import it, or recover it, and we never hold their data. What is yours stays yours: your own notes, and the hours you have already put in, still count. Only the room changed.
>
> Start again free, today. The 15-question EMT sample below *(link: `#sampleplay`)* is this desk's diagnostic — play it and you get a Desk Check report: your score by domain and your weakest domain, named plainly. Create a free account *(link: `profile.html`)* (no card) and your report saves to your library, alongside the member games, flashcards, and the miss deck that brings your misses back until you own them. And if you want a say in what gets built here, the First Reader Program *(link: `products.html#first-readers`)* puts new packs in front of working candidates before launch — their straight feedback, good or bad, becomes the first review, published labeled and with permission.
>
> *Facts taken from Guardian Test Prep's own closing announcement, checked Oct 18, 2026. The Prevention Desk is not affiliated with Guardian Test Prep.*

**Source of truth for A:** `GUARDIAN_NOTE` in `gen_certs.py` (build copy: `hidden_files/build-tooling/gen_certs.py`, lines 120–127; working copy: `~/workspace/tmp-build/gen_certs.py`, same lines). `files/site/emt.html` is baked output — never hand-edited.

### Placement B — app: `files/app/demo.html`, line 39 (whole card on that line)

Identical to Placement A except: the heading is an `<h3>` under a "For Guardian Test Prep students" status line, and paragraph 4 reads:

> Start again free, today. Pick **NREMT EMT** below and play the 15-question diagnostic — it ends in a Desk Check report: your score by domain and your weakest domain, named plainly. Save the run — free, no card — and the full report lives in your library on this device, alongside the member games, flashcards, and the miss deck that brings your misses back until you own them. And if you want a say in what gets built here, the First Reader Program *(link: `pricing.html#first-readers`)* puts new packs in front of working candidates before launch — their straight feedback, good or bad, becomes the first review, published labeled and with permission.

Paragraphs 1–3 and the footnote are the same words as Placement A, including both date states. The card ships hidden (`hidden` attribute) and is shown only on the EMT demo by the app's own logic — the app test that guards it: `files/app/tests/run-tests.mjs`, line 72.

### Placement C — webapp: `webapp/components/GuardianWelcomeNote.tsx`, lines 44–108 (renders only when `cert === "emt"`, mounted from `webapp/app/cert/[slug]/page.tsx`, line 83)

Same words as Placement A. Paragraph 4's links differ: the sample links to `/practice/emt`, the free account to `/signup`, the First Reader Program to `/products#first-readers`. The date-state swap is the component's `useSyncExternalStore` clock (past-tense state from Nov 1, 2026 local). The component header (lines 29–42) records the provenance and the gate: *"Wording is a public claim about a named competitor's closure — Eric's exact-wording approval gates publish (standing claims gate)."*

---

## 2 · The drafted addition

**Placement within the note (all surfaces):** a new short paragraph set **immediately after "Credit where it is due" and before "The honest part."** Rationale: paragraph 2 praises the closing conduct in general terms; the addition qualifies it for the prepaid group before "The honest part" widens into the affiliation disclaimer — the reader is named while the subject is still Guardian's terms, not ours. The addition is deliberately **link-free and date-state-neutral** (its facts are true before and after Oct 31), so it is **byte-identical on all three surfaces** and needs no pre/post variant — the same pattern paragraphs 2, 3, and the footnote already follow.

### PRIMARY draft (3 sentences)

> **And if you paid ahead:** If you hold an annual or lifetime plan, this part is harder, and we won't dress it up. Guardian's announcement says you won't be charged again and that they'll reach out by email — but it offers no refund and no way to move what you paid for, and we can't recover it for you. What we can hand you is a free restart: the sample and Desk Check below, and a free account to keep them in — no card, starting today.

### ALTERNATE draft (tighter, 2 sentences)

> **Annual or lifetime plan?** Then the honest version is this: Guardian's announcement promises no refund and no transfer for what you prepaid — only that you won't be charged again and they'll reach out by email. We can't make that whole; we can only make the restart free, and it is — below.

### Claim-by-claim sources (both drafts)

| Draft claim | Source |
|---|---|
| Annual and lifetime plans exist and are the prepaid group | Guardian's own homepage, verified Oct 19, 2026 — Round 1 record (`files/Consumer Voice and Competition Gold - 2026-10-19.md`) §1, item 4: annual/lifetime members addressed as a distinct group from monthly subscribers |
| "You won't be charged again" | Same source, Guardian's words: annual/lifetime members "will not be charged again" |
| "They'll reach out by email" | Same source, Guardian's words: "We'll be reaching out to you directly by email" |
| "No refund and no way to move / no transfer" | Same source: **"no refund or migration terms are stated"** — the drafts say the announcement *offers/states* none; they do not claim Guardian refused a refund to anyone who asked (unverified either way) |
| "We can't recover it for you" | The welcome's own standing fact (paragraph 3, Eric-approved): a different company, not affiliated, nothing about the account moves here, cannot see/import/recover it |
| "Free restart: the sample and Desk Check below, and a free account — no card" | The welcome's existing ruled offer, paragraph 4, unchanged: free 15-question EMT sample + Desk Check report; free account, no card. **No new offer of any kind is introduced.** |
| Nothing disparaging beyond the facts | The drafts name only what Guardian's announcement itself says and omits; paragraph 2's praise ("Credit where it is due") stands unedited above the addition |

**One tension Eric should see before approving:** paragraph 2's praise — "stopped charging first" — is exactly true for monthly subscribers and incomplete for prepaid members, whose money was already taken for time that will not be delivered. The addition is written to sit under that paragraph as its qualification, not its contradiction. If Eric prefers, the alternate's blunter opening ("Then the honest version is this") sharpens that qualification; the primary keeps the note's warmer register.

**Footnote note for the build (not decided here):** the note's footnote says facts were "checked Oct 18, 2026." The annual/lifetime facts in this addition were verified on Guardian's homepage **Oct 19, 2026** (Round 1 record). Whether the footnote's check date moves to Oct 19 when the addition lands is a build-time call for the approver — flagged, not resolved by this packet.

---

## 3 · Placement mechanics + deadline math

- **Placements that change: all three** (A static, B app, C webapp) — one paragraph inserted at the same point in each, byte-identical text, no links, no date-state variant. Sync rule applies in full: site, app, and webapp land together or not at all.
- **Build steps once approved:** (1) edit `GUARDIAN_NOTE` in `gen_certs.py` (working copy + synced build-tooling copy) and rebake through the pipeline → Placement A; (2) edit the card in `files/app/demo.html` → Placement B, and extend the guard test at `files/app/tests/run-tests.mjs` line 72 to assert the addition's presence in both surfaces it checks; (3) insert the paragraph in `webapp/components/GuardianWelcomeNote.tsx` after the "Credit where it is due" paragraph → Placement C, webapp build. Then the standard independent recheck before anyone calls it shipped.
- **Deadline math:** today is **Mon Oct 19, 2026**; Guardian closes **Sat Oct 31, 2026** — **12 days**. The addition's value is highest **before** the close: annual/lifetime members are making decisions now, while they still have course access (through Oct 31) and are reading welcome notes like this one. The build is same-day once approved, so the binding constraint is Eric's pass: **approval by ~Sat Oct 24 leaves a full week of pre-close exposure plus recheck buffer.** After Oct 31 the addition still reads true in the note's post-close state (the no-refund facts don't expire), so a late landing is not void — but every pre-close day is worth more than any post-close day.
- **What this packet does NOT do:** edit any surface, generator, test, or component; change any existing word of the welcome (paragraph 2's praise included — any softening of it is a separate Eric call); offer Guardian members anything not already ruled; state any fact about Guardian beyond its own homepage as verified Oct 19, 2026.

**ERIC'S PASS SURFACE:** approve the PRIMARY, approve the ALTERNATE, edit either, or hold. Nothing builds until he rules.
