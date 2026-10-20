# L15 — Consumer Panel, RE-RUN (Round 2 re-run) — Grand Consensus Audit

**Lane:** L15 Consumer Panel (Charter §2 L15 + IA amendment) · **Bake:** c48c94f (baked tree `~/workspace/tmp-build/views/`, baked 2026-10-18 15:06 UTC) · **Date:** 2026-10-18 · **Auditor:** RR-L15 lane
**READ-ONLY lane.** Findings only; nothing was fixed, built, or re-baked by this lane. This re-run judges the c48c94f bake FRESH: Round 2's open S2s are re-checked against this tree, not carried on faith, and the three changes Eric's brief names (TEI live, banks at 150, crew-offer build-out) are walked as a stranger meets them.

---

## 1. Method + stand-ins (stated exactly, per Round 1 discipline)

- **Artifact judged:** the baked tree `~/workspace/tmp-build/views/` (visitor / member / plus tiers, 46 pages each) + the app view (10 pages) + webapp **source-rendered** pages (`webapp/app/`, `webapp/components/`, `webapp/lib/`, `webapp/data/questions/`). Persona walks are structured spec walks over the real baked DOM/content with interaction paths code-traced to their handlers/stores — the Round 1 panel method, unchanged. Persona scores/verdicts are modeled judgments tied to the exercised evidence quoted per persona, not invented impressions.
- **Browser stand-in:** this VM's Chromium refuses loopback navigation (same limit as Rounds 1–2). What stood in: direct DOM/content inspection of the baked HTML, census scripts over the baked tree run by this lane, and code-tracing of every interactive path (handlers, `pd_*` localStorage stores, retention.js, QuizEngine.tsx, service worker). Layout / 200%-zoom / keyboard claims are **code-traced, not pixel-verified** — no real browser, no real device.
- **Checkout stand-in:** real checkout cannot be exercised pre-sitting (Lemon Squeezy in test mode). What stood in, exactly as Rounds 1–2: buy-decision pages' printed price + refund terms (incl. the corrected Voucher Bundle $229 with its printed carve-out — "Once the code is revealed, the $104 voucher portion is non-refundable — full terms on the purchase page, before you pay"), the one-pager's full terms, and the webapp's simulated-purchase honesty posture. No persona "paid" anything in this round.
- **Webapp-mirror limit — CLOSED since Round 2:** the stale `webapp-mirror/` that was Round 2's Finding L15-01 has been **deleted** (Audit Fix Sweep §6, adjudication A-1; this lane re-verified: the directory does not exist in this tree). Webapp claims below rest on the webapp sources + the Wave 2 / Recommendations verification batteries run on this lineage (TEI audit 106/106, tutor 74/74, voucher 22/22, deletion 39/39, retention ALL GREEN — quoted as the batteries' own outputs in those reports, not re-run by this read-only lane). No stale artifact was judged as the company this round.
- **Corner approval state (checked, not assumed):** unchanged from Round 2 — Eric's approval of the Corner copy as written is on file; this lane does not re-open Gate 1, and no Corner copy changed in this bake.
- **Standing rule honored:** no persona simulated a crisis. N5's task was run verbatim, at arm's length, on findability and tone only.

## 2. Button census — bake c48c94f

Census run by this lane over the baked tree (anchors + buttons + inputs + selects + textareas + onclick handlers + role=button):

| Surface | Pages | Interactive elements |
|---|---|---|
| Static site — visitor tier | 46 | 2,406 (2,139 a · 104 button · 62 input · 3 select · 1 textarea · 96 onclick · 1 role=button) |
| Static site — member tier | 46 | 2,406 (identical inventory) |
| Static site — plus tier | 46 | 2,407 (one additional onclick) |
| Static app view | 10 | 470 (310 a · 89 button · 17 input · 4 select · 1 textarea · 48 onclick · 1 role=button) |
| **Total element instances** | **148** | **7,689** |

- **Dead controls: 0.** Anchor-target crawl over all 148 customer pages: no missing internal `.html` target (the two apparent exceptions resolve — `app.html`'s `../app/departments.html` is the cross-surface link into the app view, which exists; `profile.html`'s `'+sl+'.html` is a JS-constructed cert link). The static tiers' `profile.html` "Sign in" now points at `#note-signin` (the note it reveals) — Round 2's href="#" is fixed on all three static tiers.
- **X6 footer census: 148/148 customer pages** carry the Mental Health Corner footer line. The one baked file without it is `views/index.html`, the bake's internal tier-picker — not a customer page.
- **Corner commerce census: 0** — baked `wellbeing.html`, `help-now.html`, `mh-resources.html` (all tiers) contain 0 "PLUS", 0 prices. Corner resources re-read on this bake: 988 · Crisis Text Line (HOME to 741741) · Veterans Crisis Line (988 then press 1) · Fire/EMS Helpline 1-888-731-FIRE (3473) · Safe Call Now · SAMHSA — all present on Help Now and the directory.
- **HazMat honesty census: PASS** — `hazmat-awareness.html` / `hazmat-operations.html` carry zero prices and no buy path (the single "buy" string hit is prose, not a control); NFPA 470 lineage stated on-page. The desks remain honestly in-development — C1's next-rung want is unchanged, and so is the honesty of its presentation.
- **Success-register census: PASS** — all seven Profession/Success pages (profession, success, hiring-road, interviews, resume, watch-outs, inspector-career) carry 0 prices and 0 CODE CHECK chips; the guide register stays distinct from packet pages.
- **Bank-growth census: PASS** — webapp bank data on this lineage: EMT **150** (130 single + **12 multi + 8 order**), FF-I **150**, FF-II/FI-I/FI-II/CFI-I 50 each. Printed counts match: "150-question bank" on the baked EMT and FF-I desks (×3 each) and home (×2); zero stale 90-/100-question or 440/390 count strings found on the baked visitor tier.
- **F-1 re-check: HOLDS on static + app.** `pd_run_<slug>` persistence + the "You left a sample run in progress" resume prompt present on the baked cert pages; the app demo carries `pd_app_diag` persistence. The webapp QuizEngine is the exception — see RR-L15-02.
- **License line at the buy decision (panel spot-check; L11-L owns the census):** present where a stranger decides — static `buy.html` renders "Packets are licensed to you alone: no downloads, no sharing" in the checkout flow and `products.html` carries the per-seat form; the webapp source carries the §(f) line verbatim on home, cert, products, kits, and the profile PLUS upsell.

**Census failures list (dead / misleading / confusing controls): 0 dead · 0 misleading · 1 confusing, named:**
1. App view `profile.html` "Sign in" — the last `href="#"` in the bake (1 instance). It is wired to an onclick that reveals the honest preview note ("this preview shows exactly how signup will work… nothing is saved"), so it is not dead and not dishonest — but its *appearance* still promises an account system the app preview doesn't have, and the static tiers fixed exactly this by pointing the link at its note. Persona impact: N4 (62, low jargon tolerance) remains the persona most likely to read it as a broken sign-in. → RR-L15-05 (S4).

## 3. What changed since Round 2 — walked fresh

### (a) TEI arrival — the panel's #1 want, two rounds running

**The arrival is real, and this lane verified it at the surface a candidate actually meets it — the webapp Exam System / practice engine (QuizEngine), not a press release:**

- **Multi-select walk (as C9/N2 meet it):** the question renders as a checkbox group (`role="group"`, aria-label "Select all that apply") with a live status line — *"N of M selected · Select all that apply. Scored all-or-nothing — the full correct set earns the point."* — announced via `aria-live="polite"`. There is no partial credit and the page says so before the candidate commits, in plain words. Review feedback names the selected set ("✓ Correct — you selected B, C, D: …" / the ✗ form spells out what was picked), so a miss teaches the set, not just the score.
- **Ordering walk:** rows can be dragged **or** moved with ↑ / ↓ buttons (the keyboard path exists — C5's test), with the instruction printed on the item: *"Put the steps in the correct order — drag a row, or use its ↑ ↓ buttons. Scored all-or-nothing — the exact sequence earns the point."* The order branch's status line now carries `aria-live="polite"`, matching the multi branch (Round 2's L12-02 is closed in this code).
- **Where TEI lives and where it doesn't — by design, and the design holds:** the 20 TEI items (emt-131…emt-150) serve **only** on full-bank surfaces. The free sample stays single-only (the webapp draw filters `questionType(q) === "single"`; the baked static sample contains 0 checkbox controls) and QOTD stays single-only (pool = 480 singles, TEI excluded on both implementations). A visitor therefore cannot trip over a format the free surface can't score — the boundary is honest.
- **The one gap the walk exposed — discoverability:** a stranger has **no way to learn TEI exists before buying**. This lane's censuses: "TEI" / "multi-select" / "multiple response" / "select all" / "ordering" = **0 hits** on the baked EMT desk, games page, and home, and **0 hits** in the webapp cert-page and products copy. The EMT desk sells "150-question bank" — true — and never says 20 of them are the real exam's newer formats. C9 finds TEI only after purchase, mid-run. → RR-L15-01 (S3).

**TEI-arrival verdict (the panel's, stated plainly):** *The thing we asked for twice is in the product, it is built the way the real exam behaves (all-or-nothing, stated up front, keyboard-workable, honestly fenced out of the free sample), and it changes verdicts — C9's evangelism condition is lifted and N2's retake prep now matches the format that will actually grade her. What did not arrive is any sign on the door that it's inside. TEI closes as a product finding; it re-opens as a one-line copy finding (RR-L15-01). The panel does not score the arrival as a failure — and does not pretend the door sign exists when it doesn't.*

### (b) Banks grew — EMT 150, FF-I 150

Verified in data and in print (§2 census). Persona effect is real but quiet: nobody's friction was "the bank is too small" anymore — C9's depth complaint is now entirely about formats (answered) and C1's FF-I walk reads 150 as "a real bank, not a taster." Domain bands on the composed EMT bank stand in band (Scene 17.3% · Primary 40.7% · Secondary 6.7% · Treatment 23.3% · Ops 12.0%, per the integration record). No persona found a stale count anywhere on the surfaces they walked — the 90/100 era is fully out of print.

### (c) The Fun question — scored honestly, not rounded up

**Fun mean: 7.4 — flat against Round 2's 7.4, and this lane will not round it up.** The personas' own reasons, in their words:

- The games shelf is **unchanged in kind** since Round 1: the baked games page inventories the same 13 surfaces (Mini-Exam, Flashcards, Lookup Racer, Spot the Violation, Crosswords № 1 + № 2, Word Search, five track Sprints/Challenges, PLUS Archive). Nothing new to *play* shipped in this bake.
- TEI is **depth, not fun** — C9 scores it under Sense/Trust ("graded like the real thing"), and it is invisible pre-purchase (RR-L15-01), so it cannot lift a stranger's first-session fun.
- The two trial-backed fun-bearers from Round 2 (MN-2 Ears On audio, GEN2-1 Gate Circuit) remain in the post-launch queue — survived, not shipped.
- Who holds Fun down is unchanged: C5 (6 — "fun is not the point for me"), N1 (5, role n/a), N4 (6 — jargon, not play, is his tax). Who holds it up is unchanged: C6 and C9 and C10 (9s) on instant marking, streak/Mission shape, and truck-cab fit.

Fun remains the soft spot and the growth number. The panel says so without dressing it: **Clean and Sense carry this product; Fun is carried by the Mission/streak loop and instant feedback, and it has not moved in three rounds because nothing whose job
...[truncated 14706 chars]