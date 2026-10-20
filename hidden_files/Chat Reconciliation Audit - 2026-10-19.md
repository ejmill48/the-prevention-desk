# Chat Reconciliation Audit — "Nothing Eric Said Gets Forgotten"

**Date:** Monday, October 19, 2026
**Eric's order (Oct 19, 2026, 7:54 AM PDT):** "Go through this whole chat. Scan everything. Find missing information we have talked about. Get it to the teams. Make sure information and ideas are not getting forgotten about."
**Trigger:** Eric's preview review (Oct 19, ~7:34–7:54 AM) — the homepage presented as a basic cert catalog when he had repeatedly described the Station's front door: about us, the mission, everything offered, with doors to every corner of the Desk.

**Vocabulary note (Eric, Oct 19, 2026, 7:57 AM PDT):** the homepage frame is **the Station** — "Back to the Station." Eric: "I dont know what house you are talking about." The Station/House collision is resolved by Eric in Station's favor. "House" survives only inside the adopted section name N-8 "What's in the House" (his tap, Oct 19) — recorded here as a naming exception, not a defect in either direction.

---

## 1. Method and coverage

- **Business chat** (id 86ec4472-29c7-4858-9e6e-7f7a07dc9e66): every Eric message read in full, Oct 15 12:54 PM → Oct 19 7:54 AM PDT (143 user messages, paged through the local message store; the chat-reading tool named in the brief was not available to this agent, so the chats were read through the local DB — coverage is complete, not sampled).
- **Main chat** (id 1a885935-83c5-4bc8-956f-50bb3988d7f3): business turns swept by keyword and targeted reads — confirmed captured there: Oct 15 origin ("Find a side business you can run" · "The prevention desk.") · Oct 16 BYOB ask · Oct 17 tutor turns ("Do people pay for the tutor?" · "Let's do the tutor account. Do we need it?" · "I want the live tutor") · Oct 17 ~3:19 PM packet adoption ("Do what you recommend") · Oct 17 ~3:21 PM standing latitude.
- **Records reconciled against:** the goal's `files/` + `hidden_files/` (decisions, designs, backlogs, digestions, registers), `~/MEMORY.md` + `~/memory/2026-10-15…19.md`, and the built estate at HEAD (`files/site` · `files/app` · `webapp`), verified by direct grep/read of the homepage sources on all three surfaces.
- **Unit of count:** one distinct Eric idea / directive / preference / ruling. A single message often carries several; each is classified on its own.

## 2. Counts by class

| Class | Count | Meaning |
|---|---|---|
| **BUILT** | 20 | In the estate — location named in §5 |
| **HELD** | 18 | In a record/backlog with a named gate or wave — named in §5 |
| **MISSING** | **2** | Said by Eric, in NO team record, NOT built — §3, deposited today |
| **DIRECTIVE-IN-FLIGHT** | 4 | Eric's Oct 19 preview directives — owned by the post-preview fix pass, not missing |

**The headline: 2 items were genuinely forgotten.** Both are recovered below with Eric's verbatim words and same-day deposits. The homepage failure that triggered this audit is a different species — not forgotten words, but a built page nobody ever checked against his described composition (§4, §6).

## 3. The MISSING list (complete) — with deposits

### FR-1 — Live support: "I can be available for live support when needed for the page"
- **Eric's words (verbatim):** "I can be available for live support when needed for the page"
- **Said:** Business chat, Oct 18, 2026, 11:31 AM PDT.
- **Where it was found:** ONLY in the daily memory log (`~/memory/2026-10-18.md`), where it was interpreted as availability at the launch sitting and any live-launch moment. In **no** goal record, **no** team charter, **no** Launch Sitting Checklist — and no live-support surface exists or is planned in any record. The teams running the sitting and go-live never had it in front of them.
- **Deposit:** `hidden_files/evolution-backlog.md`, FORGOTTEN-RECOVERED section, item **FR-1** — Customer & Community owns what "live support" means at launch; the Launch Sitting Checklist gains a line registering the availability. Committed with this record.

### FR-2 — "Interactive training videos" (the officer-area clause that never landed)
- **Eric's words (verbatim):** "In there coukd be interactive training videos, 360 size up, short reports."
- **Said:** Business chat, Oct 17, 2026, ~10:30 PM PDT, about the officer page.
- **What landed from the same sentence:** the 360 size-up and short reports — held as **LAB-6 Size-Up Studio** in the evolution backlog (`proposed`, PLUS flagship, Eric-pass per archetype) and designed in `files/Interactive Training Lab - Concept Design - 2026-10-17.md`. The officer area itself is built (Officer Development line).
- **What didn't:** the first clause. No Desk record names training videos — interactive or otherwise — as a Desk feature or even an open design question. The only video mentions in team records are MDOC-2's short social-repurposing clips (a different thing, at social unpark) and competitor video research in the Officer Area design (market context, not a commitment).
- **Deposit:** `hidden_files/evolution-backlog.md`, FORGOTTEN-RECOVERED section, item **FR-2** — the Officer Development / Lab lane owns the design question (what "interactive training videos" means as a Desk surface) in a design note before any build. Committed with this record.

### Also recovered into the open (not MISSING, but surfaced by the sweep)
- **"Tell me when we are ready to start implementing more"** (Eric, Oct 18, 2026) — a comms rule held only in the daily memory log, never in a team record. It has been honored in practice (consolidation records, single-ping discipline); recorded here so the teams hold it too: one ping when an audit lands and the next implementation round is ready — not status drips.

## 4. Homepage verification — item by item, all three surfaces

Verified by direct read of `files/site/index.html`, `files/app/index.html`, and `webapp/app/page.tsx` at HEAD. Grades: **Doored** (named door on the homepage) · **Buried** (exists, but no homepage door / below the depth Eric described) · **Absent**.

| # | Eric's item | Static site | App (PWA) | Webapp | Evidence |
|---|---|---|---|---|---|
| 1 | **The mission, in his words** | Buried (full text) | Buried | Buried | His welcome line ("Welcome to The Prevention Desk. We are here to train, advance, and learn — because training never stops.") IS on all three homepages. The full M1 mission statement verbatim appears **only on About** (static `about.html`, 1 hit; `index.html`, 0 hits). |
| 2 | **Who we are — professionals** | Doored | Doored | Doored | Hero lede on all three: built by fire-service professionals, NFPA/ICC certified inspectors and instructors. |
| 3 | **An outline of EVERYTHING offered, with doors** | Buried | Buried | Buried | No single "everything we offer" outline exists on any homepage. The pieces are scattered across sections (What's in the House covers member contents only). A first-time visitor cannot see the whole house from the front door — Eric's core complaint, confirmed. |
| 4 | **The tracks as compact buttons at the top** — "Just. FIREFIGHTER. EMT. HAZMAT. FIRE INSPECTOR." (Oct 19) | Absent as specified | Absent as specified | Absent as specified | What exists: a five-bar certbar stack (~260–340px of a ~570–650px pre-H1 stack, FE-8) plus a "Pick your track" grid. **The grid's first card is Firefighter II** on both static and webapp — the grid holds only the four non-main desks (FF-II, FI-I, FI-II, CFI) because FF-I and EMT were pulled up into "The two front doors," and nothing labels the grid as the remainder. Eric's screenshot question — "Why does pick your track start with firefighter 2?" — is literally accurate at source. |
| 5 | **Kids Corner door** ("Visit the kids corner for this.") | Absent | Absent | Absent | Zero "kids"/"junior" mentions on all three homepages. The Corner is HELD as design (BCJ: Basic Certs + Junior Firefighter + Fire Prevention; safety-copy pass in Eric's queue) — but Eric's described homepage doors to it, and today there is not even a named placeholder. Largest expectation-vs-estate gap after the track grid. |
| 6 | **Training Lab + games** ("Get bored with reading books? Try our fun way of learning.") | Doored | Doored | Doored | "Play & Practice" section on static + webapp links the Lab, Spot the Violation, Lookup Racer, track games; app carries the Lab door (`demo.html#lab`). The section copy ("Exams aren't won by reading — they're won by reps") carries his framing in spirit. (Known fix-queue item: the Lab is still missing from the five inspector/HazMat cert pages — off-homepage.) |
| 7 | **New to the career — what it takes** ("Interested in becoming a ff and what it takes? Visit here.") | Doored | Doored | Doored | "Start where you are" doors The Profession and The Road In ("how hiring actually works") on static + webapp; app home links /profession. |
| 8 | **Profile — track your career + certs** ("Make your own profile to start tracking your career, your certs") | Doored | Doored | Doored | Profile door + Join-free CTAs on all three. Depth note: the career-record framing (P2 Professional Record) is HELD post-launch by design; today's profile carries target certs + exam dates. |
| 9 | **Resume help** ("get help with your resume") | Buried | Absent | Buried | `resume.html` exists and is linked from hiring-road, inspector-career, interviews, success, watch-outs — **zero links from the homepage** (grep: 0). No resume surface in the app at all. Webapp: under /profession/success, no landing door. |
| 10 | **Application help** ("Need help filling out applications?") | Doored (road-in) / Buried (interviews) | Absent as own surface | Doored (road-in) | The Road In is doored from "Start where you are" on static + webapp; `interviews.html` rides with resume, un-doored from any homepage. |
| 11 | **PLUS** | Doored | Doored | Doored | Membership/Pricing doors on all three (members.html · pricing.html · /products). |
| 12 | **The Corner (Mental Health)** | Doored | Doored | Doored | Static home links wellbeing.html with the full label "First responder mental health resources — Mental Health Corner →"; Help Now is one tap in every footer on all surfaces. |
| 13 | **Departments** | Absent | Doored | Absent | The Departments free-resource directory exists **only in the app** (`departments.html`, linked from app home). The static site has no departments page at all; the webapp landing links no departments route. |
| 14 | **Station framing** (ruled Oct 19) | Present | Present | Present | Framing line A under the H1 ("This is the Station — the Desk's home page…") + "Back to the Station" returns, built Oct 19 (`dee3096`). Note per §0: "What's in the House" (N-8) remains a section name by Eric's adoption — the one "House" that stays. |

**Scoreboard:** of 14 items — Doored on all three surfaces: 6 (professionals, Lab+games, new-to-career, profile, PLUS, Corner). Buried or partial on at least one surface: 5 (mission full text, everything-outline, resume, applications/interviews, profile depth). Absent where Eric expects a door: Kids Corner (all three), Departments (two of three), track buttons as specified (all three).

## 5. Classification ledger — every distinct Eric item swept

### BUILT (20) — in the estate
1. The business itself, brand delegated and built (Oct 15) — the whole estate.
2. Refund rule — "Only give refund of they purchase and not use it" (Oct 15) — Refund Ops Runbook + legal page, all surfaces.
3. The name "The Prevention Desk" (Oct 15).
4. A daily question (Oct 15) — **The Daily Size-Up**, all three surfaces, QOTD law (N=480 · STEP=89).
5. Brand colors red/white/black that "pop" (Oct 15–16) — Ember/Ink/Paper palette, brand kit + estate.
6. "Dont use Eric Miller. I want it to be built by professionals for professionals." (Oct 16) — name census 0 customer-facing; professionals lede everywhere.
7. Welcome copy, verbatim (Oct 16) — site index + profile, app index, webapp landing + signup.
8. "Make your own profile" (Oct 16) — Supabase profiles; profile pages on all three surfaces.
9. Four-tab lineup ruling — Firefighter · Fire Inspector (CFI first) · NREMT/EMT · HazMat (Oct 17) — cert desks/tabs on all surfaces.
10. Free samples = 15 questions (ruling) — 15-Q sample packs on cert pages + First-Due Samples.
11. "I want the live tutor" (Oct 17) — Ask the Desk built, in the app, credentialed, live at launch per the sitting wiring.
12. "Do people pay for the tutor?" (Oct 17) — answered in the built tiering (visitor demo · member 5/day · owner 25/day · PLUS 150/day).
13. Products page carries the samples (Oct 17 note) — 3 sample-pack doors on `products.html`.
14. The officer page (Oct 17 ask) — `officers.html` / `/officers` built.
15. Edition tab — "2021 edition and 2024 edition for what they are studying for" (Oct 19) — FI-I [2021|2024] tab on all surfaces, migration 0011.
16. Naming directive — "titles and tab names [as] clever references to the field" (Oct 19) — all 10 adopted names built (`573d78d`).
17. GOLD-8 Guardian wording, primary (Oct 19) — built byte-identical ×3 surfaces (`b7061a0`).
18. Station Voice directive + framing line A (Oct 19) — built (`dee3096`), incl. SV-1 Home item in the static bottom nav.
19. "Make sure i have a full account to train on this thing!" (Oct 19) — owner grant built (`20f031d`), executes at the sitting; password law held.
20. EMT-062 re-key ruling (Oct 19) — cured, recheck-confirmed, STD-07 closed.

### HELD (18) — in a record, with a named gate or wave
1. 360 size-up + short reports (Oct 17) — LAB-6 Size-Up Studio, evolution backlog `proposed`, PLUS flagship, Eric-pass per archetype.
2. Kids Corner / Junior Firefighter + Basic Certifications + Fire Prevention for the public (Oct 18) — BCJ design complete; Junior safety-copy pass in Eric's pass queue (U-1 is his call); post-launch build.
3. "Set Yourself Up for Success" (Oct 19, adopted name) — house-only program design held; pieces ride the P1→P3 profile sequence.
4. Officer Development pricing (Oct 17–18 line) — UNRULED; Option B recommended; Eric's decision open.
5. Driver/Operator bank DO-2 — demoted until the GM-5 basis paper is settled in writing and Eric-signed.
6. CFI (1030) re-base + CFRI as rank 23B — post-launch wave; GF-5 Bridge page claims pass is Eric's.
7. 2024 FI-I variant bank — first post-launch wave, on its printed trigger (≥15% declared-2024 share or 60 days of ET-1 pulls).
8. Profile P2 Professional Record → P3 Ingestion — post-launch sequence; shareable form deferred to Eric's gate; Phase B amounts his later yes/no.
9. Resume tailoring pick (Oct 19, 1:39 AM ask) — open decision, widget out (Boeing AFM / external FI-Marshal / general polish).
10. Merch line — Eric's §7 gates (11 designs · sample spend · sticker · cap); "Dont get lost in the clothing."
11. Bureau Plan — post-launch; ED-5 independent security assessment is a hard ship gate; Bridge Package built as the launch condition.
12. Games bank FG-1…FG-55 + the EMT teaching-games batch Eric named (word parts, vitals, meds…) — designed and panel-graded; his ruling gates the builds; Bottle is game #1.
13. Live / classroom games idea (Oct 18) — FG register + digestions held for the games waves.
14. Trademark — PARKED by Eric's ruling ("Keep it in on the mind for later"); staged plan on file, ™ at launch prep.
15. AI scenarios recommendation — panel recommendation on file; Eric's decision outstanding (widget untapped).
16. HazMat desk growth (HAZ-W blueprint decision + Awareness bank wave 1) — Growth Map rank 5, gated on the blueprint decision.
17. Class Pass + crew/Bureau pricing mechanics — ruled; builds post-launch (counted redemption is a hard ship-gate for Class Pass).
18. "Tell me when we are ready to start implementing more" (Oct 18) — comms rule held in memory, honored via consolidation discipline; surfaced to the teams in §3 of this record.

### MISSING (2)
FR-1 live support · FR-2 interactive training videos — §3, deposited today in `hidden_files/evolution-backlog.md` (FORGOTTEN-RECOVERED).

### DIRECTIVE-IN-FLIGHT (4) — Eric's Oct 19 preview verdict, owned by the post-preview fix pass
1. Tracks as compact buttons at the top of home: FIREFIGHTER · EMT · HAZMAT · FIRE INSPECTOR, each button to its track/about page.
2. Certifications redesigned — smaller, better designed ("Too basic. It needs to be smaller.").
3. Homepage = the Station's about/mission/everything outline with doors to every corner (the §4 table is the checklist).
4. A Kids Corner door on the homepage ("Visit the kids corner for this.") — to be answered by the fix pass against the BCJ build state (a door to a "coming" note vs. waiting for the build is the Coordinator's call, in the open).

## 6. Process finding — where capture failed, and the smallest fix

**Per MISSING item:**
- **FR-1 (live support):** capture existed, routing didn't. The line was written into the daily memory log the same day — and stopped there. No step in the pipeline moves an Eric availability/preference from the memory log into the owning team's record, so the people running the sitting and go-live never saw it. *Failure class: memory-to-team handoff missing.*
- **FR-2 (training videos):** a three-clause sentence inside a larger multi-topic message. The two clauses that matched an existing lane (360 → Lab, reports → Lab) were absorbed; the clause with no existing lane (videos) had nothing to catch it and silently dropped. *Failure class: partial-match absorption in multi-topic bursts — the matched parts create the feeling the whole message landed.*

**The homepage failure is neither of those.** Eric's composition expectation was recorded — Placement Doctrine, the Set Yourself Up for Success design, the homepage gate chain all exist. What never happened: a verification pass that compares the *built* homepage against *his described outline*, item by item. Audits graded the story that was built (17 steps, rechecked clean); nobody laid his Oct 19 list — which he had been describing since Oct 16 — next to the page and asked "is each of these a door?" The certbar + front-doors + remainder-grid composition accreted from individually sound rulings, and the assembled whole was never re-read against his words. *Failure class: build-state verified, composition never verified.*

**Smallest standing mechanism (proposed — the Coordinator rules, this audit does not enact):**
1. **Eric-said sweep as a closing step.** Before any consolidation record closes, one pass over that period's Eric messages hunting *unmatched clauses* — not topics, clauses — with same-day FORGOTTEN-RECOVERED deposits as the normal habit, not an annual event. Cost: one pass per consolidation; it would have caught both FR-1 (log-to-record check) and FR-2 (clause check).
2. **A one-page Homepage Composition Checklist** — §4's table, in Eric's words — pinned in the Design record. Any homepage change, on any surface, closes with an item-by-item check of the built page against it, the way batteries check code. Cost: one page, one habit; it closes the exact hole Eric found.

## 7. What this audit did NOT change
No customer-facing copy, price, or build state changed as a result of this audit. The two deposits are backlog records routed through the normal gates. The four in-flight directives belong to the post-preview fix pass already chartered by the Coordinator.

---
*Method note: chat reads were performed through the local message store (`agent.context_items`) because the chat-reading tool named in the brief was unavailable to this agent; all 143 of Eric's business-chat messages were paged and read, and main-chat business turns were swept by keyword plus targeted reads. Estate claims above are grep/read-verified against the files named.*
