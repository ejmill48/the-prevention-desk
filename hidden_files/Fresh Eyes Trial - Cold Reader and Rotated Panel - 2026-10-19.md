# Fresh Eyes Trial — Cold-Reader Sweep + Rotated Audience Panel — 2026-10-19

*Run: Oct 19, 2026, in an isolated mirror at HEAD `2bca61e` (git archive; the main tree was read only for HEAD — several lanes, including the Sweep Fix Pass, hold UNCOMMITTED work there that is NOT in this mirror). This panel had not worked the site lanes; verdicts judge only what a stranger sees in the committed tree.*
*⚠️ EVIDENCE LABEL: Part 2 is a SIMULATED audience panel (persona task trials run by the reviewing agent in-character against the real surfaces). It is labeled simulated everywhere it speaks. It does NOT discharge PS-14's owed real-human test, which remains an open item owned by the launch chain.*
*Relationship to prior passes: where a finding corroborates the Full-Team Sweep (Oct 19, `3343b37`), it is marked [CORROBORATES SWEEP] with the sweep's grading — fresh eyes re-sighted the defect independently at HEAD; the cures are in the in-flight Sweep Fix Pass and are not visible in this mirror.*

---

## PART 1 — COLD-READER SWEEP (single reader, no panel)

### 1.1 Home Base / first-impression grading

**Homepage (static `index.html`) — PASS, all six answers in the first viewport band.**
Title: "Exam Prep for Firefighters, EMTs & Fire Inspectors." Hero: "Pass the exam. Work the code." Lede answers in one breath — Who (firefighters, EMTs, fire inspectors) · What (exam prep, hands-on training, career support, ICC + NFPA programs) · Who's behind it (fire-service professionals — NFPA and ICC certified fire inspectors and instructors, 18+ years in the service, 14 years teaching it). Next band: Why it matters (every question keyed to the code section the exam tests; every explanation tells you why), Why join (free 15-question sample, free account with a domain-by-domain report, "Packets are one-time purchases from $59 — no subscription"), Next click (two hero CTAs + certbar + 9-item nav). Gold-standard front door.

**Cert pages — heroes PASS on facts; the FF/D-O heads carry FE-4.**
FI-I names Exam 66 · 60 Q · open book · 2021 IFC/IBC + IFSTA and puts the 2021/2024 edition tab in the first screen. FI-II names Exam 67 · 50 Q · 2 hrs · scaled 75 · $320 · prerequisite + on-ramp link. EMT names the adaptive exam honestly + the Guardian welcome. CFI leads with the successor CFI (1030) · 72 Q · $499 · its reference shelf. FF-I/FF-II/D-O heads name NFPA 1010 (2024) as the basis with the WA tested layer unnamed at the head (FE-4).

**One-tap home — PASS on all three surfaces.** Static: brand mark (aria-label "The Prevention Desk — home") + "Home" nav item on every page; the static nav does not clear device state. App: bottom nav (Home · Pricing · Demo · Library · Departments · Profile) on every screen including Help Now. Webapp: layout home link (`href="/"`). State preservation: static/app state lives in device storage untouched by navigation; no surface was found that resets a visitor's place as a side effect of going home.

**After-pay clarity — PASS with two gaps (FE-6, FE-11).** Buy item pages state price, PLUS price, contents, delivery (account library), and item-level refund notes. The legal page states the full refund law in plain words. Gaps: the voucher deliverynote's inventory sentence (FE-6) and the bare buy landing (FE-11).

**Dead ends — NONE FOUND.** The 404 page is on-brand and fully navigable ("That page failed inspection."). In-development desks (D/O, both HazMat, CFI-1030 prep) label themselves on their own pages. A full internal-link census of the static site (59 pages) found zero dead page targets — every "unresolved" href is a query-string variant of an existing page (`buy.html?item=…`, `flashcards.html?deck=…`), a JS template, or an `sms:` crisis link.

**Pre-cert door — PASS.** Homepage carries "🧭 No cert yet — just looking?" → `profession.html` + `hiring-road.html` (≤2 taps from home; the app index carries the same door). The Profession hub is substantive (hiring gates, interviews, resume, watch-outs) and the Road In page sits under the adopted "Set Yourself Up for Success" framing.

**Mental Health Corner — findable + content-pure; chrome findings FE-2/FE-3.** Reachable from every page's footer ("First responder mental health resources — Mental Health Corner →" + "Help Now →") and via The Profession breadcrumb. `help-now.html` leads with 988 immediately after chrome — no app banner, no promo above the crisis content (verified: the app banner appears on cert pages but on NONE of the three Corner pages). The Corner's own text keeps the charter ("nothing sold here and nothing asked of you… no contact form, chat, or comments anywhere in this corner"). The chrome around it contradicts that sentence — see FE-2/FE-3.

**Kids Corner / Fire Prevention Division — FACTUAL ABSENCE, NO BROKEN PROMISE.** Census across all three surfaces for "Kids Corner" · "Junior Firefighter" · "coloring" · "Fire Prevention Division": **zero hits**. The only Prevention Week presence anywhere is NFPA's own Public-Education Toolkit listed in the app Departments *directory of external resources*, printed with its source domain (firepreventionweek.org) among NIOSH / Everyone Goes Home / IAFC / IFSTA ResourceOne listings — a stranger reads it as a curated directory, not a Desk product. The Division/Kids Corner line is designed (BCJ/KC records) and not built; no surface promises it. Persona 5's trial (Part 2) prices the opportunity cost of that absence honestly.

### 1.2 Findings (cold reader)

- **FE-1 (S1) [CORROBORATES SWEEP S1-1 — STILL LIVE AT HEAD]** — `files/site/kit-ff1.html`, §1: *"Get the edition wrong and you study a retired standard: the current book is written to NFPA 1010 (2024), Chapter 6 — the standard that replaced NFPA 1001 — and current academies test to it."* WA still certifies FF-I to NFPA 1001 (2019); the sentence teaches the opposite on the $169 Kit page and contradicts the Desk's own cert page + the Kit's own FAQ. Loudest finding of this trial: it stands verbatim in the committed tree.
- **FE-2 (S2) [CORROBORATES SWEEP]** — Static Corner pages (`wellbeing.html`, `help-now.html`, `mh-resources.html`) carry the full standard footer, including **"Join the Desk List — free"** (profile.html signup), directly under body copy that promises *"nothing asked of you."* A stranger can read the contradiction without any tooling: the Corner asks for an email in its footer while its text says it asks for nothing.
- **FE-3 (S2) [CORROBORATES SWEEP]** — App `help-now.html`: the bottom nav carries **Pricing**, and the page footer carries a **"Pricing & Refunds"** link, on the crisis surface. Separately, the app footer carries **no contact link at all** (no HereToHelp@ anywhere in the app footer; the address exists in the app only inside page bodies).
- **FE-4 (S2) [CORROBORATES SWEEP desk-head items]** — Desk heads name the successor as the test basis with the WA layer unnamed at the head: `ff1.html` "NFPA 1010 (2024) Chapter 6 JPRs" · `ff2.html` "NFPA 1010 (2024) Chapter 7 JPRs" · `driver-operator.html` "NFPA 1010 (2024) Chapters 11–17". WA examines FF-I/FF-II to 1001 and D/O to 1002 (2017). The inspector + HazMat + CFI heads are clean. Persona 6 states the cost in a user's words (Part 2).
- **FE-5 (S2) [CORROBORATES SWEEP]** — Homepage, "Beyond the front doors": *"…the HazMat desks — Awareness and Operations — are open, with Practicals, Test Day pages, and the ERG drill live…"* — the trio belongs to Awareness only; Operations has none of them (its own page says so). Note for the fix pass: the products page pathways text at HEAD scopes the same claim correctly to Awareness — the homepage sentence is the unrepaired instance.
- **FE-6 (S3) [NEW — specific instance of the sweep's voucher family]** — `files/site/buy.html` embedded catalog (line 19), rendered on `buy.html?item=emt-voucher-bundle` (render code lines 38–42): deliverynote reads *"one voucher code is drawn from our NREMT inventory"* and the blurb reads *"Your voucher code is delivered in your account library and in your Day 0 email."* The ruled fulfillment is JIT — zero inventory, one code purchased per completed order, and the reveal UI's honest `{state:"preparing"}` — none of which this copy discloses. Persona 2's trial shows the expectation this sets (instant, in-hand) and the trust cost when reality is "preparing."
- **FE-7 (S3) [CORROBORATES SWEEP profile item]** — **"best value"** survives on the 1-year PLUS card in the profile upgrade state: `files/site/profile.html:22` + `files/app/profile.html:24` ("One payment, locked — best value"). Census elsewhere: products/index/members = 0; webapp profile not reproduced. A data-free badge of exactly the kind the Placement Doctrine bars — and a cold reader comparing the three term cards meets it at the decision point.
- **FE-8 (S3) [NEW]** — Mobile first-viewport chrome weight (static surface): five stacked bars precede every cert page's H1 — app banner, brand bar, 9-item primary nav, 5-item utility row, 12-item certbar (≈110 words of chrome before the desk's first word). The Home Base answers all exist, but on the phone most candidates carry, the first viewport is nearly all navigation. App + webapp chrome is materially lighter; the static surface is the outlier.
- **FE-9 (S4) [NEW instance of the one-standard question]** — The same savings stated three ways: app `pricing.html` copy "saves $449 (47.4%)" (decimal-exact, DA-10) · static `buy.html` All-Access blurb "Save 47% versus list" · webapp `cert/[slug]/page.tsx:357` "Bundles save up to 47%". No figure is false; a careful stranger sees three numbers for one fact.
- **FE-10 (S4) [CORROBORATES SWEEP]** — HereToHelp@thepreventiondesk.com prints on only 9 of 59 static pages; the standard footer routes to a Contact *page* but never prints the address; the app footer prints no contact path at all (FE-3, second half).
- **FE-11 (S4) [NEW]** — `buy.html` with no `?item=` renders only the join-free band: no price, no purchase mechanics. Coherent with account-before-buy sealing, but a stranger arriving from an external link cannot tell what buying involves until they arrive via a specific item.
- **FE-12 (S4) [NEW]** — CFI desk juxtaposition: `cfi.html` leads with the successor CFI (1030) and "Join the Desk List for the CFI (1030) prep launch," while the buyable packets on the same desk are the closed program's CFI-I Guide/System (labeled pipeline-only in the buy data). Each statement is honest in its place; the first-read reconciliation cost lands on exactly the newcomer the page serves (see Persona 4's detour).

---

## PART 2 — ROTATED AUDIENCE PANEL TRIALS (⚠️ SIMULATED EVIDENCE)

*Seven fresh seats, none reused from prior panels. Trials run as tasks against the real surfaces. Comprehension scored at 5 seconds on the homepage + the persona's own desk page, per element, per persona — never averaged. With n=1 per audience, an element "passes" its threshold (≥85% Who/What/Who's-behind · ≥75% Why-join/Next-click) only if that audience's persona answers it inside 5 seconds; a Partial/Fail is that audience failing the element, reported as such.*

### 2.1 The seats

1. **P1 — WA volunteer-department FF-I recruit, 19, phone-only.**
2. **P2 — Career-changer EMT student, 34, studying on breaks.**
3. **P3 — Small-department training officer, buying for a crew of 6.**
4. **P4 — Civilian code-enforcement hire aiming at ICC FI-I, NO fire background.**
5. **P5 — A parent who found us through a kid's school fire-prevention night.**
6. **P6 — Retired captain evaluating us for his grandson entering the trade.**
7. **P7 — Driver/Operator candidate, 8 years in, skeptical of online prep.**

### 2.2 Five-second comprehension — per persona (P = answered · ~ = partial/late · F = not answered)

| Persona | Who | What | Who's behind | Why join | Next click | Audience verdict |
|---|---|---|---|---|---|---|
| P1 recruit | P | P | P | P | P | **PASS** |
| P2 EMT student | P | P | P | P | P | **PASS** |
| P3 training officer | P | P | P | ~ (officer value sits below the fold; the hero speaks to individuals) | P | **FAIL — Why-join element** |
| P4 civilian → FI-I | ~ ("for firefighters… — is this for people like me?" cured only on the FI-I desk page) | P | P | P | P | **FAIL — Who element** |
| P5 parent | F (nothing on the page is for her intent) | P | P | F | F | **FAIL — audience not yet served (build state, not defect)** |
| P6 retired captain | P | P | P | P | P | **PASS** |
| P7 D/O candidate | P | P | P | P | P | **PASS** (comprehension; conversion scored separately — §2.4) |

### 2.3 First-click task results

| Task | P1 | P2 | P3 | P4 | P5 | P6 | P7 |
|---|---|---|---|---|---|---|---|
| Find your exam's price | ✓ cert page → buy item ($59/$99) | ✓ ($59/$99; bundle $229) | ✓ crew packs $345/$589 on products | ✓ ($59/$99) | n/a | ✓ | ✗ **no D/O price exists to find** (page prints none — correctly) |
| Find the free sample | ✓ nav, 1 tap; playable on ff1 | ✓ | ✓ | ✓ | n/a | ✓ | ✗ **no D/O sample exists** (sample-pack page lists six desks; D/O not among them) |
| Find what PLUS actually includes | ~ members page found; concludes "PLUS is mostly an inspector thing?" (Sim is FI-II-scoped) | ✓ (correctly reads Sim as not-hers; values games/archives) | ✓ | ✓ | n/a | ✓ | ~ (nothing D/O-specific in PLUS) |
| Find the refund terms | ✓ footer → legal, plain words | ✓ | ✓ (quotes the unused-seats line approvingly) | ✓ | ✓ | ✓ | ✓ |
| Find help/contact | ✓ | ✓ | ✓ ("straight number back, no sales call") | ✓ | ✓ | ✓ | ✓ |
| Find the Corner | — | — | — | — | ✓ footer, 1 tap | ✓ footer, 1 tap; read in full | — |
| Find crew pricing | — | — | ✓✓ products + officers door | — | — | — | — |
| Find kids'/family prevention material | — | — | — | — | ✗ **does not exist** (nearest: NFPA's toolkit inside the app Departments directory — NFPA's, not ours, and not ≤2 taps from the static home) | — | — |

### 2.4 Buy-path walks (to the account step; no purchase)

- **P1 (FF-I Guide):** cert page → buy item page (price, includes, PLUS price all stated) → "Create your free account." Trusts it (no card asked). Hesitation: *"Why do I need an account to buy a study guide — is it not a PDF?"* The no-downloads/library model is not explained on the buy page itself; she learns it only from the legal page. Verdict: **buys.**
- **P2 (EMT Voucher Bundle):** the break-even line lands first (see WOW). On the bundle's buy page she reads the deliverynote — *"drawn from our NREMT inventory… Day 0 email"* — and forms an **instant-delivery expectation** (FE-6 realized in a live read: nothing on the page mentions a preparing step). Verdict: **buys — with an expectation the fulfillment design will not meet as written.**
- **P3 (Crew Pack 5 + a spare):** products crew section answers price/seats/refund in one screen. Hesitation at the account step: the buy copy never describes **how seats are assigned to named people** (the webapp has a seat-assignment flow; the static buy path doesn't narrate it). In his words: *"Show me the seat hand-off before I put six names on a card."* Verdict: **buys after that one question is answered** — a copy gap, not a trust gap.
- **P4 (FI-I Guide):** detours first into the NFPA CFI desk from the certbar (FE-12), loses ~a minute to the successor/pipeline juxtaposition, self-corrects to ICC FI-I, and there the **edition tab** converts her (see WOW). Hesitation: "open book — can I actually bring the code book?" is answered on the Kit page, not the Guide's buy page. Verdict: **buys.**
- **P5 (parent):** no buy path exists for her intent. She does not feel deceived — nothing promised her anything — she feels *unaddressed*. See §2.6 verdict.
- **P6 (gift: FF-I Guide + PLUS year for his grandson):** the trust gauntlet — refunds read in full, the footer's "no guaranteed-pass promises" and the single labeled Codie review ("preview tester," permissioned) both score. One flag, in his words: *"My grandson's academy tests through the state — the [FF-I] page never says Washington once"* (FE-4). Verdict: **buys.**
- **P7 (D/O):** the walk ends at the desk itself — honestly labeled "Written bank in drafting," nothing priced, nothing sampled. Verdict: **cannot buy; joins the Desk List.** His comprehension was perfect — he knew exactly where he stood in five seconds — and it bought the Desk nothing but goodwill. Goodwill recorded verbatim in §2.6.

### 2.5 The WOW question — one moment they'd repeat at the station, or "none"

- **P1:** *"The sample tells you WHY the answer is right, with the code section. My academy textbook doesn't do that."* (Sample-with-why + citation.)
- **P2:** *"Somebody finally did the subscription math out loud."* (The EMT break-even line: $59 once vs $15.99/mo, ~3.7 months.)
- **P3:** *"They gave me the free stuff first. Nobody does that."* (The Departments directory of free external resources — NIOSH, Everyone Goes Home, IFSTA ResourceOne — curated before any pitch.)
- **P4:** *"It asked me which code year MY exam is in. Nobody else even mentioned that there are two."* (The FI-I edition tab.)
- **P5:** **None.** (Recorded as none.)
- **P6:** *"They put the help line where a kid in trouble would actually find it — at the bottom of a page he was already reading at 2 a.m."* (The Corner + Help Now in every footer.)
- **P7:** **None yet** — *"check back when the bank exists."* (Recorded as none.)

### 2.6 Persona verdicts, in their own register

- **P1 — BUYS.** "It's built like an instructor, not an app store. The sample alone taught me something."
- **P2 — BUYS.** "The math is honest and the voucher means my exam fee is handled. Just… the code better actually be there when I open the library." ← *the FE-6 expectation, in the customer's voice.*
- **P3 — BUYS, one answer first.** "Per-seat math in the open, unused seats refundable, and a human email that promises a straight number. Answer me how seats land on names and I'll put it on the department card."
- **P4 — BUYS.** "I almost bought the wrong credential's prep. The page that saved me was the one that asked which year my exam is in."
- **P5 — NOTHING TO BUY.** "I get that this isn't for me — but the firefighter who came to my kid's school said 'look us up,' and there's nothing here for the classroom. A coloring page and an escape-plan sheet would have made me a customer for my brother-in-law's academy class, honestly."
- **P6 — BUYS (gift).** "One honest review beats fifty fake ones. They tell you what they won't do — no guaranteed pass — and the help line's in the footer of every page. That's a outfit I'd hand my grandson to."
- **P7 — CAN'T BUY.** "Eight years I've waited for somebody to sell pump-ops prep that isn't a $400 textbook. These folks at least tell me it's not built yet instead of taking my money. I'll join the list — but right now this desk is a door with no room behind it."

### 2.7 Dissent, preserved (never averaged)

- **On PLUS:** P1 dissents from P2/P4's acceptance — *"PLUS reads like an inspector product with firefighter garnish"* (the Sim is FI-II's; the FF value is games + archives). Recorded as the FF-side PLUS-thinness signal; the Growth Map's FF-II/PLUS depth items are its home.
- **On honesty-as-a-feature:** P7 against the panel's warmth — *"Honesty doesn't pump water."* He credits the labeling and still scores the D/O desk zero for his purpose. Preserved: honesty is the floor the panel rewards, not a substitute for the bank.
- **On the family shelf:** P5 alone. Majority position (P3/P6 in-character): candidate-first sequencing is right. P5's dissent stands as BCJ evidence, not as a sequencing override.

---

## PART 3 — SYNTHESIS

### 3.1 Severity roll-up

| Sev | Count | Findings |
|---|---|---|
| S1 | 1 | FE-1 (kit-ff1 "retired standard / academies test to 1010") [corroborates Sweep S1-1; **live at HEAD**] |
| S2 | 4 | FE-2 (Corner footer signup vs "nothing asked") · FE-3 (app Help Now Pricing chrome + no footer contact) · FE-4 (FF-I/FF-II/D-O heads: 1010 named, WA layer unnamed) · FE-5 (homepage HazMat trio credited to both desks) — all corroborate the Sweep's adjudicated items; cures ride the in-flight Sweep Fix Pass, absent from this mirror |
| S3 | 3 | FE-6 (voucher "drawn from our NREMT inventory" + instant framing in buy.html catalog) · FE-7 ("best value" on profile PLUS cards, static + app) · FE-8 (static mobile chrome weight before cert H1s) |
| S4 | 4 | FE-9 (47% stated three ways) · FE-10 (HereToHelp@ on 9/59 static pages; none in app footer) · FE-11 (bare buy.html landing: no price/mechanics) · FE-12 (CFI successor-vs-pipeline juxtaposition cost) |
| Opportunity (not a defect) | 1 | P5's empty family shelf — the BCJ/Kids Corner design exists unbuilt; no promise is made anywhere, so no trust is spent; the persona prices the missed door |

### 3.2 What fresh eyes confirmed healthy (protect list — the GOLD)

1. **The homepage lede itself** — Who/What/Who's-behind in a single breath; 5 of 7 audiences pass all five elements.
2. **The FI-I edition tab** — P4's WOW; the only surface in the category that asks which code year the candidate sits.
3. **The EMT break-even line** — subscription math stated out loud; P2's WOW.
4. **The Departments free-resource directory** — competitors' and agencies' free material curated first; P3's WOW and a trust engine for the officer audience.
5. **The Corner + Help Now in every footer** — P6's WOW; findable in one tap from anywhere, crisis content first on its own pages.
6. **Trust tells that survive a skeptic:** the plain-words refund law (read in full by P3 + P6), "no guaranteed-pass promises" in the footer, and exactly one review — real, named, labeled "preview tester," permissioned.
7. **Samples that teach** — 15 questions with the why + a citation (P1's WOW).
8. **Honest in-development labeling** — D/O + HazMat pages tell the truth about themselves; P7's goodwill is the receipt. (The homepage's HazMat sentence, FE-5, is where that honesty lapses.)

### 3.3 Routing note

Nothing in this record was fixed (read-only trial). S1/S2 items corroborate findings whose cures are already in the in-flight Sweep Fix Pass — the Coordinator should verify FE-1/FE-2/FE-3/FE-4/FE-5 against that pass's landed diff rather than re-dispatching them. NEW items for the Coordinator's queue: **FE-6** (buy.html voucher deliverynote sentence — same fix family as the sweep's voucher item; check whether the pass's copy cure covers the embedded catalog data, not just page copy), **FE-8** (static chrome weight — design lane), **FE-9** (one-standard savings census tail), **FE-11** (buy landing mechanics line), **FE-12** (CFI desk first-read reconciliation — copy/design), and the **P5 evidence** to the BCJ slotting record.

*End of record. Simulated panel — PS-14's real-human test remains owed and is not discharged by this trial.*
