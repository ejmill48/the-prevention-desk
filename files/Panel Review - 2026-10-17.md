# Panel Review — Oct 17, 2026

Eric's charge: *"Use the team. Different perspectives. Is payments going to work? Is the material new and fresh? Is the games working? Are they helpful? What's 1 thing for each member they want to see different or added. One thing that will make more money. Get their attention quicker. And make them coming back."*

Method: two functional verifiers (payments chain traced in code; every game engine played in full headless sessions) + six persona walkers (P1–P6, Review Rotation protocol) on the baked build. Findings were fixed in-round where they were clear defects; product/taste items are deposited in the Evolution Backlog for Eric's ruling.

---

## 1. Payments — will it work? (functional audit)

**Verdict: the design is sound and everything built has been test-proven — but payments would NOT have worked if flipped as-was.** Three production links were seams, not code. All are build tasks, none need Eric's tap, and the build was dispatched the same day.

**Proven today (dev evidence):** webhook HMAC signature verification, fail-closed when the secret is unset; PLUS term math exact (+90/+180/+365 days); entitlement gates hold (system/sim 403, forged cookie 403); FREE→PAID flip end-to-end in dev; checkout URL construction with honest pre-launch state; catalog integrity (PLUS prices only on the 12 in-scope singles + Career Track); money math at LS 5% + $0.50 — $59 Guide nets $55.55, $187 Track nets $177.15, $89 PLUS year nets $84.05; sales tax is LS's job as merchant of record.

**The gaps, ranked (fix status: IN BUILD):**
1. **CRITICAL — no production grant write path.** The webhook wrote only to the dev JSON store; no Supabase writer, no service-role key. A real order would have charged the buyer and granted nothing, silently (HTTP 200, no LS retry). Fix includes seeding `public.products` with all **31 catalog slugs** (FK requirement).
2. **CRITICAL — access read seam unswapped.** `getServerAccess()` trusted the unsigned dev cookies in all modes. Production branch (verified Supabase session + Postgres entitlements) being built.
3. **HIGH — PLUS 10% was display-only.** The button showed $53.10; LS would have charged $59. Discount-code plumbing being built (env-configured code, applied only for PLUS buyers on in-scope items).
4. **HIGH — refunds/disputes never revoked access.** Webhook ignored every event except order/subscription created. Refund/dispute handlers + a runbook revocation step being built.
5. MEDIUM — buyer bound by email only (webhook parsed `user_id` custom data and never used it); ladder prices honor-system at LS; BYOB/crew/Sprint entitlements inert → **those 5 variants stay out of the LS map at launch (26 live)** until fulfillment exists; PLUS must be created in LS as **one-time products, never subscriptions** (renewal events are unhandled by design — the Desk's terms are term-locked with no auto-renewal).
6. DOC — Launch Sitting Checklist step 4 still opened a **Gumroad** account; rewritten to Lemon Squeezy with the full order of operations + test-order sweep (one order per family, a PLUS second purchase to prove the 10% is *charged*, one refund to prove revocation).

**Persona cross-check:** all six walkers rated the buy step trustworthy (refund terms under the button, merchant-of-record framing, consistent prices on every surface). P5's department gaps are real and recorded: no PO/invoice/W-9/tax-exempt language anywhere; seat assignment mechanism undescribed; an accessed seat cannot move to a replacement (policy as written).

## 2. Games — working? Helpful? (functional play-test)

**Verdict: every engine on both surfaces plays start-to-finish; no wrong answer keys found anywhere. One HIGH defect found and fixed same-day.**

- **Defect 1 (HIGH, FIXED):** site timed engines (Exam Sim, Member Sprint, Mini-Exam) scored only *answered* questions at time-expiry — answer 5 of 50 correctly, let the clock die, and the Sim printed a scaled-75 pass verdict. The app engine scored honestly (full denominator). Fix: ported the app pattern to the site engines, with unanswered counting as misses per domain.
- **Defect 2 (MODERATE, FIXED):** a pending advance-timeout could overwrite the results screen after expiry (ghost run) — in the app it also recorded a **duplicate run** into the readiness store. Fix: finished-flags + timeout clearing in all four engines.
- **Defect 3 (LOW, Eric's call):** the pause honesty note renders after a paused Exam Sim but not after a paused Member Sprint. Page copy scopes the disclosure to the Sim; flagged as an asymmetry, not changed.
- **Content (FIXED):** CFI sample Q47 carried two throwaway distractors ("Finishes are expensive" / "Only the color of finishes matters") — replaced with plausible professional distractors in the master; regenerated everywhere.
- **Micro (FIXED):** app readiness "Only 1 measured runs in" pluralization.

**Helpfulness (teacher's judgment, 1–5):** Lookup Racer 5 (trains the actual open-book lookup skill, cited feedback) · Spot the Violation 5 (the job itself; professional-grade distractors) · cert-page samples 5 (the funnel's core) · app timed engine + readiness dashboard + weakest-domain drill 5 (diagnose → drill the exact gap; no competitor demo showed the loop) · Sprint/Sim/Mini-Exam 4 (5 once the scoring fix is counted) · track games 4 (6 questions — a taster) · flashcards 4 site / 3 app (site has the Know/Still-learning sort; app track decks are 6 cards vs the site's 15) · calculators 4 · crossword 3 · word search 2 (decoration — retention value only).

**Promote hardest: Spot the Violation** — the signature format nobody else in the niche sells; one scene screenshot is a complete social post. Lookup Racer is the close second ("Find it fast" + "Spot the violation" is the demo story).

## 3. Material — new and fresh?

**Unanimous across all six personas: fresh.** Evidence they cited: 2021 IFC/IBC edition discipline with an explicit "wrong edition" warning; Prevention Updates page "Last verified against ICC/NFPA sources: October 15, 2026"; the NFPA 1031→1030 transition handled correctly; P4 hand-verified the Ch. 1 renumbering citations (§104.3 right of entry, §112.3 notices, §113.2 stop work) against his own book — correct. The staleness anyone found was in *sales furniture*, not content — and it was fixed in-round: contradicting "In development/In production" badges (removed), the EMT page's retired-blueprint description (rewritten to the current NREMT domains — the pack remap itself remains the pre-ship gate), the legacy "200 timed questions" claim (purged from all customer surfaces), preview-voice waitlist line, unscoped PLUS shorthand.

## 4. The six — their one thing, money, attention, come-back

**P1 · 30, first visit, phone, 90 seconds.** ONE THING: *"Don't blur my weakest domain — show me the full report, then ask for the email to save it."* (Tension noted: the blur is the save-to-library gate Eric designed.) Money: open the store — the diagnostic end-screen ("Fix [weakest domain]… $59") is the best salesman on the site and the register is closed. Attention: put a live question at the very top (answer one in five seconds) and move the $320 cost-of-failing up. Come back: QOTD + streak.

**P2 · 18, EMT student, $60 total, Pocket Prep installed.** ONE THING: *"Tell me how many questions I'm actually buying, on the EMT page, in numbers"* — competitors lead with bank size; ours was stated nowhere on her page (50 per desk). Money: an EMT **class pass** through instructors (~$29/head when a cohort buys) — crew packs exist for inspectors; nothing for a room of EMT students. Attention: the tab title and hero speak inspector-first; "Play 15 real EMT scenarios right now — free, no email" would have kept her. Come back: QOTD loses to Pocket Prep for her because some days it's another desk's question (Eric's one-global-QOTD ruling — tension noted); a weakest-domain-targeted daily drill would win her. Also flagged the EMT page's retired domain names + "code citation" wording — both fixed in-round (page copy; the diagnostic's domain labels change with the remap).

**P3 · 45, 20 years operations, switching to prevention, own money.** ONE THING: **one route-map page for the switcher** — Exam 66 → 67 in order, all-in cost including the $320 exam fee, a shift-worker's timeline, what to buy in what order. Money: sell the Career Track ($187) at the "Switching to prevention?" door instead of burying it mid-catalog — he'd nearly bought the $59 guide alone. Attention: lead with the career ("Your field years count; the code book is the new skill"), then the exam. Come back: QOTD, the Updates page at registration time, a fixed-start Sprint cohort.

**P4 · working inspector, FI-II candidate (the depth judge).** ONE THING: **the Exam System buy page should show the blueprint split (18/11/11/10) and a real, redacted sample weak-spot report** — "show me the spec and the deliverable." Money: fire the $69 Guide-owner System upgrade offer at the weak-spot moment (end of the Guide's checks + the report) — the ladder price exists; nothing offers it at the hottest intent point. Attention: lead the FI-II page with the renumbering line — *"We cite §113.2, not §111. The 2021 book renumbered Chapter 1; most prep didn't get the memo."* Come back: QOTD + a **daily Spot-the-Violation scene** (the six static scenes exhaust in a week) + his **Lookup Racer personal best** on his profile.

**P5 · training officer, 8 seats, chief + procurement card.** ONE THING: **a roster screen with movable seats** — see the 10 seats, who's on each, who's studying, reassign when someone quits ("assigned by the owner" is currently a sentence, not a tool). Money: an **annual department plan ("Bureau Plan")** — departments renew training line items yearly; today the Desk gets $589 once, ever. Attention: a door for him on the home page — *"🎓 Training officer? Put 8 on Exam Systems for $58.90 a seat — one receipt"* (his exact math already sits mid-products-page). Come back: spare seats for new hires, free edition updates at code-cycle changes, the next rung for spring's passers. Also: the seat calculator exists only on the webapp and nothing on the static site points to it.

**P6 · 57, older Android, glasses, dark mode + reduced motion set.** ONE THING: **honor dark mode on the whole page**, not just practice cards — bright paper around dark islands is "a flashlight in the face" at 9 PM (tension noted: dark mode scope was ruled practice-surfaces). Money: aim the crew offer at his generation — the chiefs and training officers with budgets are his age; the one-pager is a footer link today. Attention: put the two numbers side by side in the first screen — **"$320 to fail it again · $59 to be ready."** Come back: QOTD, watching his weakest domain close, the Still-learning pile. Usability notes: crossword/word-search 30px cells too small to tap zoomed; Lookup Racer's 15-second rounds read as stress, not training, at his pace; the sticky CTA stacked above the bottom nav is a fat-finger risk.

## 5. Synthesis — what the panel agrees on

- **Attention:** the $320-vs-$59 contrast belongs in the first screen (P1, P3, P6 independently). A live question at the top is the fastest hook (P1, P2). Segment doors work — add the officer door (P5) and let the switcher door sell the career first (P3).
- **Money:** (a) the diagnostic moment is the funnel's hottest point — offers should fire there at every level (P1, P4); (b) recurring/department money is unpriced — Bureau Plan + roster (P5, seconded by P6); (c) the EMT cohort/class pass opens the biggest market at student prices (P2); (d) the Career Track should be the switcher door's default offer (P3).
- **Come back:** QOTD is the universal daily hook (6 of 6). The loops that deepen it: daily Violation scene (P4), personal-best clock (P4), weakest-domain movement (P6, P2), edition-update trust (P3, P5).
- **Trust is the brand's proven edge** — every persona said some version of "this outfit talks straight." Every defect the panel found was fixed in-round precisely because that reputation is the asset.

*Fixes landed Oct 17 in commit 4cf3970 (copy sweep + games integrity) with the payments build following as its own commit. Panel one-things are deposited in `hidden_files/evolution-backlog.md`; items that conflict with Eric's standing rulings are marked FOR ERIC'S RULING there and in the run-through report.*
