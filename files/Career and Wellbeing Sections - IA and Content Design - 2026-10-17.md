# Career & Wellbeing Sections — IA and Content Design

*Written Oct 17, 2026, on Eric's directive (Oct 17 ~9:11 PM): "We could include a section about setting yourself up for success. Fire department interview support. Resume building. Tips. Tricks. Support to the person who wants to know how to set up their life to get in this profession. Things to be careful about. Things to watch for. I would also like a mental health corner, dedicated to mental health in first responders. Support systems. This will start to become a lot. Get the teams to organize the pages and app so it is fluid and makes sense. It's easy to use and doesn't confuse anyone."*

**Scope: DESIGN/DOCS ONLY.** No code, no site edits, nothing committed by this pass. This spec is the fast-follow input to the nav build (four tabs + Pathway + Practicals) already running in another lane; it changes nothing in that build's trigger bake except what the Coordinator rules into it.

**Where this extends what exists:** Brand Playbook pillar 4 is already *the prevention career ladder* — career content is a brand pillar, and Eric's directive widens it from "which cert when" to the whole arc of getting into the profession and staying standing in it. The Practicals design (same date) set the pattern this spec follows: one home per topic, honest labels, no invented claims. Backlog deposits: CS-1…CS-10.

---

## GATES RECORDED (absolute — read before any build)

1. **Eric reviews and approves ALL Mental Health Corner copy before anything publishes.** Every page, every block, every link label. This is his reserved gate, on the same footing as his question-bank accuracy pass. No MH copy ships on team approval alone — not the launch subset, not a one-line change.
2. **Every resource in the Mental Health Corner must be REAL and verified from its official page at authoring time** (existence, current phone/text number, current URL, who it serves). Anything that cannot be verified is marked UNVERIFIED in the draft and does not publish until verified. L13 re-verifies at audit (§C).
3. **No therapy, diagnosis, or treatment claims; no medical advice — anywhere in the Corner.** The Corner is support and resources: what support systems exist, how they work, how to reach them. It never tells a reader what condition they have, what treatment they need, or substitutes for a professional. Every Corner page carries the framing line (§B2, page W1, block 1).
4. **Nothing is sold inside the Mental Health Corner.** No buy CTAs, no PLUS offers, no packet cards — not in the pages, not in a sidebar, not in the footer band of those pages. The Corner is a trust surface, permanently. (Tier ruling for the *Success* section is separate — §B1, sequencing note.)
5. **No invented hiring facts.** Department processes vary; the Success section states the common pattern and says plainly that it varies, or verifies the specific claim against an official source (department/NTN/CPAT program pages) at authoring. No "departments always…", no invented timelines, no borrowed statistics without a named source.
6. **No specific department's real interview questions, and no "insider" claims.** Interview support teaches structure and preparation with original practice material — the same boundary as the exam-dump rule, applied to oral boards. We never claim Eric (or anyone) sat, scored, or has seen a named department's board.
7. **No personal name in the byline.** Voice is the Desk's professional voice ("built by professionals"), per the standing name-removal rule. Career advice is framed as instructor/professional experience, never as a named person's memoir — and the EMT-status flag applies unchanged: no "currently certified EMT" framing anywhere in either section.
8. **Safe-messaging rules govern all suicide-adjacent copy:** no method descriptions, no sensational or normalizing language, resources stated plainly and early. Authoring follows the 988/AFSP safe-messaging guidance verified at authoring time (§B2 sources).

> **ERIC RULING — Oct 19, 2026 (12:11 PM PDT, widget tap): "Corner standard: served page itself stays commerce-free."** Gate 4's **ZERO COMMERCE IN THE CORNER** standard governs the **SERVED PAGE ITSELF** (the prerendered / served HTML), not merely the rendered view: on every Corner route, commerce chrome, sales links, and commerce strings must be **absent from what the server ships**. Post-mount script hiding (Quiet-Mode-style stand-down after load) does **not** satisfy the charter — the Corner's promise must survive a view-source. **State of the build:** the Sweep #2 fix **L6-01 (commit `54a4414`)** already implements exactly this standard, and its independent recheck verified **zero commerce strings in the served HTML on all three Corner routes**. This ruling **ratifies the shipped state as the permanent bar**: any future Corner route, chrome change, or bake is audited against the served page, and commerce found in served Corner HTML is an automatic audit FAIL of the same class as Gate 4 itself.

> **CORRECTION — Fresh-Eyes #2 (FE6-01), Oct 19, 2026.** The "State of the build" sentence above is corrected: the ratified zero-commerce claim was **falsified the same day** by the Fresh-Eyes #2 audit. The Sweep #2 recheck's census stripped scripts and JSON before counting; under a **strip-nothing census** (raw served bytes, including the RSC / `self.__next_f` streaming payloads), every webapp Corner route carried exactly **one** commerce hit: the root layout serializes the not-found page's payload into every route's stream, and `webapp/app/not-found.tsx` carried a "See products & prices" door to `/products`. The rendered Corner pages were genuinely clean — the violation lived only in the served payload, which is exactly what this charter governs. **Cure (Fresh-Eyes #2 Fix Pass, Oct 19, 2026):** the not-found payload no longer carries a commerce door on any route — its second door is the Help page (support, not selling) — so the zero holds by construction, and the cured state was re-verified on the live preview under the strip-nothing census by an independent recheck lane that built none of it (see `hidden_files/Fresh Eyes 2 Fix Pass - 2026-10-19.md`). The standard itself is unchanged and the bar stands: the census method for any future audit of this charter is **strip-nothing, raw served bytes**.

---

## A. INFORMATION ARCHITECTURE

### A1. The model (5-line summary is in the report; the argument is here)

**One new door, not two: a single hub — "The Profession" — housing both sections as siblings.**

The organizing principle of the whole site becomes one sentence a visitor can hold:

> **The four tabs are the certifications. The Profession is everything around them — getting in, and staying well.**

- The four-tab cert bar (Firefighter · Fire Inspector · NREMT/EMT · HazMat) stays **purely certifications**. Neither new section is a certification, so neither goes in the cert bar — that is what prevents a fifth competing nav. Putting "Mental Health" inside a tab of exams would also misfile it: it serves people who already hold the certs, not just candidates.
- The hub rides the **utility row** of the top chrome, where Products · QOTD · Get the App · My Profile already live — the row visitors already read as "everything else the Desk offers." Chrome order: Products · **The Profession** · QOTD · Get the App · My Profile. One added item, in the row built for added items.
- Inside the hub, the two sections are **sibling sub-homes with their own sub-nav**, never interleaved. A reader is always in exactly one of three places: the hub, Success, or the Corner — and the sub-nav says which. Two sections, one door: a pre-hire recruit and a 20-year inspector both enter through "The Profession" and split at the hub, which is the only page that has to speak to both.
- The Mental Health Corner additionally gets a **footer-level presence on every page of every surface** (see A4, rule X6) — because the moment someone needs it is not a moment they should have to remember an IA diagram. The hub is its home; the footer is its emergency exit signage. A home and a sign are not two homes.
- The hub is also the **human side of the Pathway**: the Pathway/Ladder Map (GF-4) answers *which cert, in what order, at what cost*; the Profession answers *how a person actually gets hired and stays in the work*. They cross-link (A4, X4) and never restate each other.

**Why not the alternatives:** two separate top-level items (Success + Mental Health) doubles the chrome cost and forces a brand-new visitor to triage two unfamiliar doors before either makes sense; folding interview support into the FF-I desk orphans it for EMT/inspector entrants and buries the Corner inside a sales page — a tone and trust failure (see Confusion Register, R6); a fifth cert-style tab breaks the one-sentence principle above, which is the actual anti-confusion device.

### A2. Names and labels

| Element | Label (exact) | Notes |
|---|---|---|
| Hub | **The Profession** | Chrome label, hub H1. Subtitle on hub: "Getting in — and staying in." |
| Section 1 | **Set Yourself Up for Success** | Eric's phrase, kept whole as the section name + H1. Sub-nav chip short form: "Set Up for Success". |
| Section 2 | **Mental Health Corner** | Eric's name, kept whole everywhere — chrome, footer, hub. Never shortened to "Wellbeing" in any visitor-facing label (people in a hard moment search for the words "mental health," not a euphemism). File/route slugs use `wellbeing` for brevity only. |
| Success sub-nav chips | The Road In · Interviews · Resume · Backgrounds · Watch-Outs · Physical · Ride-Alongs · Set Up Your Life · Inspector Careers | Short labels; H1s carry the full page titles (§B1). |
| Corner sub-nav chips | Help Now · The Job & Your Mind · Support Systems · For Families · Resources · Your Support Plan · Helping a Brother or Sister | "Help Now" is always first, always styled as the Corner's primary chip. |

### A3. Full updated site map

Legend: ● existing · ◐ in the trigger bake (nav build) · ○ new in this spec. Pack masters (`*-pack.html` ×6) are internal review artifacts, excluded from every deployment by the F1 guard — listed once, at the end, so the map is complete without pretending they are pages.

**Static site (files/site/)**

| Area | Pages |
|---|---|
| Front door | ● `index.html` (home: QOTD, front doors, Pathway map ◐) |
| Certifications — four tabs ◐ | Firefighter: ● `ff1.html` ● `ff2.html` ◐ `kit-ff1.html` · Fire Inspector: ● `fi1.html` ● `fi2.html` ● `cfi.html` ◐ `kit-fi2.html` · NREMT/EMT: ● `emt.html` · HazMat: ◐ HazMat Awareness desk ◐ HazMat Operations desk (honest in-development state, per nav build) |
| Study system | ● `qotd.html` ● `qotd-archive.html` (PLUS) ● `games.html` ● `timed-test.html` ● `flashcards.html` ● `glossary.html` ● `calculators.html` ● `study-plan.html` ● `sample-pack.html` (the six free 15-Q samples) ● Practicals sections ◐ (per-desk, per Practicals design) |
| **The Profession ○** | ○ `profession.html` (hub) · **Success:** ○ `success.html` ○ `hiring-road.html` ○ `interviews.html` ○ `resume.html` ○ `backgrounds.html` ○ `watch-outs.html` ○ `physical-readiness.html` ○ `ride-alongs.html` ○ `life-setup.html` ○ `inspector-career.html` · **Mental Health Corner:** ○ `wellbeing.html` ○ `help-now.html` ○ `job-and-mind.html` ○ `support-systems.html` ○ `families.html` ○ `mh-resources.html` ○ `support-plan.html` ○ `helping-a-brother.html` |
| Commerce | ● `products.html` ● `buy.html` ● `one-pager.html` (employer one-pager) |
| Member | ● `members.html` ● `profile.html` |
| Trust / company | ● `about.html` ● `advice.html` → **re-homed** (§A5) ● `updates.html` (Prevention Updates) ● `faq.html` ● `contact.html` ● `legal.html` (refund/privacy terms live here) ● `posters.html` ● `app.html` (Get the App) ● `404.html` |
| Internal — never public | ● `ff1-pack.html` `ff2-pack.html` `emt-pack.html` `fi1-pack.html` `fi2-pack.html` `cfi-pack.html` (DRAFT masters; F1-guarded out of every bake) |

**Webapp (webapp/app/)** — mirrors the static IA label-for-label (sync rule):

| Area | Routes |
|---|---|
| Existing | ● `/` ● `/products` ● `/one-pager` ● `/cert/[slug]` ×6 (HazMat slugs join with the nav build ◐) ● `/practice/[cert]` ● `/practice/[cert]/system` ● `/practice/fi2/sim` ● `/calculators` ● `/qotd/archive` ● `/kit/ff1` ● `/kit/fi2` ● `/login` ● `/signup` ● `/forgot-password` ● `/reset-password` ● `/profile` ● `/account-deleted` |
| New ○ | ○ `/profession` (hub) ○ `/profession/success` + one route per Success page (`/profession/success/interviews`, `…/resume`, `…/backgrounds`, `…/watch-outs`, `…/physical`, `…/ride-alongs`, `…/life-setup`, `…/hiring-road`, `…/inspector-career`) ○ `/profession/wellbeing` + `/profession/wellbeing/help-now`, `…/job-and-mind`, `…/support-systems`, `…/families`, `…/resources`, `…/support-plan`, `…/helping-a-brother` |

**Static app (files/app/, 8 pages)** — the app stays a study tool, not a second website:

| Surface | Treatment |
|---|---|
| ● `index.html` (home) | ○ gains a "The Profession" card row (two cards: Set Up for Success · Mental Health Corner) below the study cards |
| ● `library.html` | ○ gains a "Profession" shelf holding the hub + Corner links — the app's one home for both sections |
| ○ `help-now` (native in-app page) | **The crisis-resources content ships INSIDE the app precache** — 988 / Crisis Text Line / Veterans Crisis Line numbers readable fully offline. A dead zone is exactly where this page earns its place (aligns with CP-9's offline framing). All other Profession pages open in the webapp/static IA (same labels, same order) |
| ● `demo.html` `pricing.html` `pitch.html` `profile.html` `tests.html` `qotd-archive.html` | Unchanged, except `profile.html` gains the standard footer Corner line (X6) |

### A4. Cross-linking rules

- **X1 — One home per topic.** Every topic in either section has exactly one canonical page. Other pages may carry at most a 2–3 line pointer with a link — never a restated version. (This is the rule that kills duplication; L2/L13 check it.)
- **X2 — Breadcrumb discipline.** Every Profession page carries: `The Profession › [Section] › [Page]` (static: a visible breadcrumb line; webapp: same), and a "Start here" strip on section sub-pages pointing at the section home for anyone who landed mid-section from search.
- **X3 — Cert pages point forward, once.** Each cert desk gains ONE discreet block, below the products and the Practicals section — never above the buy decision (Confusion Register R6): FF-I/FF-II desks → "After the cert: the interview" (→ `interviews.html`); EMT desk → Success home (the hiring road for EMS runs through agencies too — stated honestly on the page, not assumed fire-department-only); HazMat desks → Pathway (they are rungs, not doors); FI-I/FI-II/CFI desks → `inspector-career.html` ("the prevention career ladder"). Desks do NOT link to the Corner individually — the Corner's pointer is the footer (X6), uniform everywhere, so no desk reads as "the stressful one."
- **X4 — Pathway ⇄ Profession.** The firefighter Pathway's final rung ("Hired") links to the Success home; the inspector Pathway links to `inspector-career.html`; the Success home links back to the Pathway map ("the certs themselves live here"). The Ladder Map (GF-4) and the Success section link, never merge: map = *which cert when*; Success = *how hiring works*.
- **X5 — Home page.** Home gains one Profession band BELOW the two front doors and the Pathway strip: two door cards (Success · Mental Health Corner) in the standard card system — no hero competition, no new visual language. The Corner card carries no imagery of distress and no urgency styling; it reads as a standing feature of the Desk, which is the point.
- **X6 — The footer rule (Mental Health Corner).** EVERY page on every surface (static, webapp layout, app profile + library at minimum; app-wide where the footer component is shared) carries one footer line, exact form: **"First responder mental health resources — Mental Health Corner →"** linking to the Corner home, with `help-now.html` one further tap inside it. One tap from anywhere to the Corner; two to the numbers. This line is content, not chrome decoration: it does not get A/B tested, seasonal restyling, or removal in any redesign without Eric's ruling.
- **X7 — Profile/member surfaces.** /profile gains a "Your career" card (member home): links to Success home + the member's own pathway position; the Corner is NOT placed inside profile as content (footer rule covers it) — a member's private home is not where we editorialize about their mental health.
- **X8 — Search/SEO.** Section pages get plain-language titles with the words people actually use ("Fire Department Interview Questions — How Oral Boards Work", "Firefighter Background Check — What They Look At"). No keyword-stuffed duplicates; one page per query intent, per X1.
- **X9 — QOTD/games:** no cross-links into either section from games or QOTD surfaces. Study flow stays study flow.

### A5. The `advice.html` reconciliation (one-home rule applied retroactively)

`advice.html` ("Inspector Advice") already exists as a general study/career-advice page for inspector candidates. Leaving it AND launching a Success section creates exactly the two-advice-homes confusion Eric asked us to design out. Spec: **`inspector-career.html` absorbs advice.html's role** (inspector career advice becomes the prevention-career page of the Success section); `advice.html` becomes a permanent redirect (static: meta-refresh + canonical note; webapp equivalent if a route exists) to `inspector-career.html`, and its still-true study-advice content is folded by the Conversion/SME lanes at authoring — studied advice that is really *study* advice (not career advice) moves to `study-plan.html`'s orbit instead. Nothing is deleted silently; the redirect is the record.

### A6. Mobile behavior

- **Chrome:** the utility row wraps as it does today; "The Profession" is one more chip in that row — it does NOT join the four-tab cert bar, so the cert bar's scroll behavior is unchanged. **(Superseded Oct 19, 2026 — Hub Structure Amendments: The Profession is not a chrome chip/tab on any surface; it nests under Cadet, with footer-door parity. The chip shape above is history.)** Cert tabs keep their horizontal-scroll pattern; no tab shrinks below readable size to "fit" a fifth.
- **Hub on mobile:** the two door cards stack (Success first — the larger audience — Corner second, full width, equal visual weight; order is traffic logic, not importance, and the footer rule means the Corner is never actually second anywhere it matters).
- **Section sub-nav:** becomes a horizontally scrolling chip row pinned under the chrome (same pattern as the cert bar), current chip marked. No hamburger-only burial for either section — a section you must open a menu to discover is a section that doesn't exist on mobile.
- **App:** bottom navigation stays at its current slots (≤5) — the Profession enters via the home card row + library shelf (A3), never a sixth bottom-nav item. The in-app `help-now` page is reachable from the library shelf AND the profile footer line.
- **Tap-distance budget (the audit will measure this, §C/L2):** from home — Success home ≤ 2 taps (chrome hub → door; or home band card → door), any Success page ≤ 3; from ANY page — Corner home ≤ 1 (footer), Help Now ≤ 2.

### A7. Confusion-risk register

| # | Risk | Design answer |
|---|---|---|
| R1 | "The Profession" reads as a seventh certification | Hub H1 + subtitle ("Getting in — and staying in") and the A1 one-sentence principle printed on the hub itself; cert bar visually unchanged so the contrast teaches itself |
| R2 | Two advice homes (legacy `advice.html` + Success section) | A5 redirect + absorption; L13 census checks no second advice page survives |
| R3 | Pathway map vs Success road map blur ("which is the path page?") | X4 job split stated on both pages in one line each; cross-link, never merge |
| R4 | Mental Health Corner buried in a career hub when someone needs it fast | X6 footer rule (1 tap from anywhere) + in-app offline Help Now page + Corner linked from the hub with equal weight; L15 tests findability, not the hub path (C) |
| R5 | Interview support mistaken for another exam product ("is this a question bank?") | No CODE CHECK chips, no sample/bank styling, no prices on Success pages at launch; the Success visual register is guides/worksheets, visually distinct from packet pages (Designer enforces) |
| R6 | Career/wellbeing content dilutes or interrupts the money flow | X3: one discreet block per cert page, below products; X5: home band below front doors; nothing inserted into buy pages, checkout, or the PLUS pitch |
| R7 | Tone whiplash between sales surfaces and the Corner | The Corner has a quiet register: no buy CTAs (Gate 4), no urgency styling, no streaks/marks/gamification of any kind inside it; Designer lane owns the register, L2 audits it |
| R8 | Volume itself: ~19 new pages make the site feel sprawling | The hub is the only new chrome item; sections are discoverable in layers (hub → section home → page); a visitor who never opens the Profession loses nothing from the cert experience — the sections are additive, never load-bearing for the core funnel |
| R9 | Search lands a visitor mid-section with no context | X2 breadcrumb + "Start here" strip on every section page |
| R10 | App and site diverge (sync rule) | Same labels, same order, same page inventory mirrored in webapp routes (A3); app carries hub cards + offline Help Now rather than a partial second copy |
| R11 | A reader mistakes the Corner for counseling ("can I message someone here?") | Corner home block 1 (B2/W1) states what the Corner is and is not, and routes to real support systems; no contact form, chat, or comment surface exists anywhere in the Corner |
| R12 | Success content reads as a hiring guarantee ("follow this and get hired") | Standing claims discipline (§B1, must-NOT-claim lists): preparation, never placement; L13 census covers both sections |

---

## B. CONTENT OUTLINES

Effort key (backlog-consistent): **S** = one light page, mostly assembly of settled facts · **M** = one researched page or a page with original practice material · **L** = multi-page or heavy original authoring. All Success factual content passes SME review; all Corner content passes **Eric's** review (Gate 1) in addition.

### B0. The hub

**P0 — `profession.html` / `/profession` — "The Profession"**
- **Purpose:** the one door; orients in under 30 seconds and splits the two audiences without making either feel like a detour.
- **Blocks:** (1) the A1 principle line + who this is for (people getting in, people already in); (2) Door card 1 — Set Yourself Up for Success: what it holds, who it's for, its page list in miniature; (3) Door card 2 — Mental Health Corner: plain description + the standing line "If you need help right now, start with Help Now →" linking `help-now.html` directly (the hub never makes a struggling reader take the scenic route); (4) the Pathway strip (cert order in one line, linking the Ladder/Pathway pages); (5) honest-scope line: "Guidance from professionals who've hired, taught, and served — preparation and support, not placement and not counseling."
- **Must NOT claim:** that the Desk hires, places, or counsels; any outcome promise.
- **Effort:** S. **Ship:** launch (shell + doors; doors deepen as section pages land).

### B1. Section 1 — Set Yourself Up for Success

**S1 — `success.html` / `/profession/success` — "Set Yourself Up for Success" (section home)**
- **Purpose:** the road map of getting hired, drawn as stages, each stage one tap from its page. The page a recruit bookmarks.
- **Blocks:** (1) the hiring road as a stage strip — Certifications → Application → Written testing → Physical (CPAT/PAT) → Background → Oral board → Conditional offer (medical/psych where used) → Academy → Probation — with the standing honesty line that order and contents vary by department; (2) "Where are you?" self-sort: three entry states (exploring · in a process now · between processes/restarting) each routing to the 2–3 pages that matter for that state; (3) the page index with one-line descriptions; (4) Pathway cross-strip (X4); (5) Desk List join (the section's only conversion at launch — no products are sold in this section at launch).
- **Must NOT claim:** a universal process (varies by AHJ — stated, not footnoted); timelines as promises.
- **Sources to verify at authoring:** the stage model against 2–3 official department recruitment pages + NTN's candidate process pages.
- **Effort:** M. **Ship:** launch.

**S2 — `hiring-road.html` — "How Fire Department Hiring Actually Works"**
- **Purpose:** the process explainer — what people have to do, in order, with the parts nobody warns you about named.
- **Blocks:** (1) how lists work (civil-service vs direct application vs testing services like NTN/FireTEAM — described generically, named only where verified); (2) application windows and why departments hire in waves; (3) each stage's real function (what the written test filters, what the background is *for*, what the oral board measures); (4) the long middle: waiting, list expiration, re-testing — and what to do with the time (certs, ride-alongs, fitness — links S5/S8/S9); (5) veterans' preference points as a common pattern (stated as varies-by-jurisdiction); (6) "set up your life" teaser → S9.
- **Must NOT claim:** any named department's current process as fact without that department's official page behind it; pass rates; "departments are desperate" hype (a real claim class in competitor copy — we don't borrow it unverified).
- **Sources:** NTN candidate pages; IAFF/IAFC recruitment materials; 2–3 official department recruitment pages (WA-anchored examples named as examples).
- **Effort:** M. **Ship:** launch (it is the section's explainer backbone).

**S3 — `interviews.html` — "The Oral Board: Fire Department Interview Support"**
- **Purpose:** interview/oral-board preparation — the section's flagship, and the page the FF pathway points to (X3).
- **Blocks:** (1) what an oral board is (panel composition in general terms — chiefs, officers, HR/community members — stated as the common pattern); (2) what panels actually score (communication, judgment, motivation, knowledge of the department/community — the standard published criteria classes); (3) how to structure an answer (situation → reasoning → outcome → what you learned); (4) question *families* (why this department, why the fire service, scenario ethics, conflict, your preparation story) with worked example answers in our own words — original, clearly illustrative; (5) an original practice set: 12–15 practice prompts with self-scoring rubric (member-saveable); (6) the preparation nobody does: ride-alongs, station research, department homework (→ S8); (7) day-of mechanics (arrive, dress, what to bring, the handshake-to-handshake walk-through); (8) after the board: ranking, lists, what silence means.
- **Must NOT claim:** real questions from any named department (Gate 6); scored-board experience we don't have; that practice guarantees a ranking; mock-board services we don't staff (no live mock boards offered — the practice set + rubric is the product).
- **Sources:** published oral-board guidance from official sources (department candidate guides, IAFF/IAFC prep materials) verified at authoring; SME pass on every practice prompt + rubric.
- **Effort:** L (flagship authoring). **Ship:** launch with blocks 1–5 + 7; practice set completes in the same wave if SME pass lands, else wave 2 — the page never shows a "coming soon" practice set; it ships whole or the block waits.

**S4 — `resume.html` — "The Fire Service Resume (and the Application Packet)"**
- **Purpose:** resume building + the paperwork half of candidacy.
- **Blocks:** (1) what a fire-service resume is for at each stage (screening vs board packet — they differ); (2) structure that works: certifications first, then experience (including how to present volunteer/explorer/non-fire work honestly), education, relevant skills; (3) an annotated original example resume (fictional candidate, labeled fictional); (4) cover letters — when they matter, the three-paragraph form; (5) the application packet checklist (certs, licenses, driving record, transcripts — what to have scanned and ready before a window opens); (6) common paperwork disqualifiers (incomplete applications, missed deadlines, inconsistent dates between resume and background packet — the bridge to S5).
- **Must NOT claim:** a template that "gets you hired"; ATS tricks; anything encouraging embellishment (the page's standing line: the background investigation will read this too).
- **Sources:** department application instructions (official) for packet contents; standard resume practice.
- **Effort:** M. **Ship:** launch.

**S5 — `backgrounds.html` — "Background Investigations: What They Check, and How to Be Ready"**
- **Purpose:** the "things to be careful about" core page — factual, calm, zero scare tactics.
- **Blocks:** (1) what a background investigation is and who runs it; (2) the areas checked, as published in department background packets: criminal history, driving record, employment history, references and neighbors, financial/credit history, drug-use history, military record; (3) the one rule that outranks all others — **disclosure beats discovery**: investigators forgive disclosed mistakes at rates they never forgive discovered ones (framed as the documented pattern investigators themselves publish, sourced at authoring); (4) the personal-history packet (PHQ-style questionnaires) — how to prepare yours accurately, reconstructing dates, keeping records; (5) credit and finances — why departments look (reliability/stress vulnerability, stated neutrally), what actually hurts (unpaid judgments, collections patterns vs a single old late payment), the lead time repair takes (→ S9); (6) polygraph/CVSA and psych/medical stages — they exist in many processes, described factually, varies by state law; (7) your rights and the process (notices, appeals vary — stated, with a "this is not legal advice" line).
- **Must NOT claim:** legal advice; that any specific history is or isn't disqualifying (only the department decides — said on the page); "how to beat" a background (the page is the opposite of that genre); polygraph-evasion anything (hard no).
- **Sources:** official department background-investigation pages/packets (public), state POST/standards pages where applicable — every area-checked claim traced to one.
- **Effort:** M. **Ship:** wave 2 (highest verification load in the section; launch must not wait on it, and it must not ship under-verified).

**S6 — `watch-outs.html` — "Watch-Outs: The Things That Quietly End Candidacies"**
- **Purpose:** Eric's "things to watch for" as its own page — the pitfalls list, written early enough to matter (its audience is 12–24 months out, not 12 days).
- **Blocks:** (1) social media — posts, photos, comments, group memberships; the "would you read it aloud to the panel?" test; cleanup guidance that stops at honesty (delete nothing you'd have to lie about — bridge to S5's disclosure rule); (2) driving record — DUIs and pattern violations as the classic silent killer, timelines departments commonly publish; (3) money — debt spiral, gambling, unpaid obligations (→ S5 block 5, pointer only per X1); (4) drugs and alcohol — stated factually against published department standards incl. marijuana's federal/state split for safety-sensitive roles (verified at authoring; neutral tone, no moralizing, no legal advice); (5) tattoos/appearance/grooming — policies vary widely, check your target department, stated exactly that way; (6) the application-period traps: missed emails, spam-foldered offers, lapsed CPAT cards, expired certs (→ S1 stage strip); (7) who else is watching: references who don't know they're references.
- **Must NOT claim:** any universal standard (every block carries its varies-by-department anchor); legal advice; judgment of the reader.
- **Sources:** official department candidate-conduct/background pages; CPAT card validity from the IAFF CPAT program page.
- **Effort:** M. **Ship:** launch (highest prevention value per page in the section — it only works if read early, so it ships early).

**S7 — `physical-readiness.html` — "Physical Readiness: CPAT and the PATs"**
- **Purpose:** how the physical gate works and how people train for it — information, not a fitness program.
- **Blocks:** (1) what CPAT is (the IAFF/IAFC Candidate Physical Ability Test — a licensed, standardized program; described, never reproduced: the eight events named at the level the official CPAT orientation materials publish them, the pass/fail timed structure, the orientation/practice-day entitlements built into the program); (2) CPAT vs department PATs vs academy PT — three different things candidates conflate; (3) how people prepare: the training principles (loaded carries, stairs, hose work, general strength/conditioning) at principle level; (4) test-day mechanics (the official orientation video, mentoring programs many departments run); (5) the honest paragraph: this page describes the test and general preparation — it is not a training plan and not medical clearance; see a physician before hard training, especially after time away (standing line, not a footnote).
- **Must NOT claim:** any CPAT course content beyond what IAFF publishes for candidates; a workout program's results; medical/fitness advice for an individual.
- **Sources:** IAFF CPAT program pages + official candidate orientation guide (the public one); department PAT pages for the variants paragraph.
- **Effort:** M. **Ship:** wave 2 (pairs with S5's verification wave).

**S8 — `ride-alongs.html` — "Ride-Alongs, Station Visits, and Volunteering Your Way In"**
- **Purpose:** the experience-and-etiquette page — how candidates build real familiarity before the board, and how not to burn a station's goodwill.
- **Blocks:** (1) what ride-alongs are for (both directions: you learn the job; the department informally learns you — stated plainly); (2) how to ask (who to contact, what to say, paperwork/waivers as the common pattern); (3) station-visit etiquette — the do/don't list (bring nothing expected, offer nothing awkward; the meal custom described honestly where it's a known tradition; questions that land well; phone discipline; never photograph without permission); (4) volunteering and explorer/reserve programs as the longer road in; (5) turning experience into interview material without name-dropping (→ S3 block 6, pointer per X1); (6) the caution block: a ride-along is not a reference until someone agrees to be one (→ S6 block 7).
- **Must NOT claim:** that any department owes a ride-along; etiquette as universal rules (framed as strong customs, varies by house); that volunteering guarantees hiring advantage (it builds the story and the skills — said exactly that way).
- **Sources:** official department ride-along program pages (public) for the mechanics; SME judgment for etiquette, labeled as professional custom.
- **Effort:** M. **Ship:** wave 2.

**S9 — `life-setup.html` — "Set Up Your Life: The 12–24 Month Runway"**
- **Purpose:** Eric's "how to set up their life to get in this profession" as a planning page — the runway checklist.
- **Blocks:** (1) the runway idea: candidacy is a 1–2 year project; what compounds (certs, fitness, clean record, savings) and what decays (CPAT cards, list positions); (2) money — academy economics (unpaid or low-pay periods in many paths, stated as varies), building a cushion, cleaning credit with lead time (→ S5 pointer); (3) the records folder: every document a process will ask for, gathered once (certs, transcripts, DD-214 where applicable, driving record, references list with current contacts); (4) family and schedule — shift life reality, the conversation to have at home early (→ Corner families page exists; this block points at the *planning* side only); (5) education sequencing: which certs in which order for which goal (→ Pathway/X4 pointer, never restated per X1); (6) a printable 24-month checklist (designed print system) with quarterly milestones.
- **Must NOT claim:** financial advice for an individual (general planning education + "talk to a professional" line); guaranteed timelines.
- **Sources:** department academy pages for academy-pay patterns (named as examples); the rest is structured professional guidance, SME-passed.
- **Effort:** M. **Ship:** wave 2 (it references S5/S7/S8 — ships after its pointers exist).

**S10 — `inspector-career.html` — "Getting Into Prevention: The Inspector Career Path"** (absorbs `advice.html` per A5)
- **Purpose:** the prevention-side entry door — pillar 4's page, and the FI/CFI desks' career pointer (X3).
- **Blocks:** (1) the two roads into prevention (from operations; from civilian/code backgrounds) drawn honestly; (2) the ladder — inspector → senior inspector → plans examiner → fire marshal — with what each rung actually adds (duties, the cert that gates it: FI-I → FI-II → plans examiner/CFI (1030) → CFPS/management modules, pointing at the desks, never restating their content); (3) what bureaus hire for (the FI-I desk's sequencing truth: Exam 66's prerequisite position, the CFI-I closed-program fact routed honestly per the 1030 transition); (4) the day job, described plainly (inspections, complaints, plan review, court — the work behind the certs); (5) the absorbed `advice.html` material that survives the fold (study/career advice that is genuinely career advice).
- **Must NOT claim:** pay figures without a named, dated source (salary claims follow the Catalog Roadmap's verified-figures discipline or don't print); job availability claims.
- **Sources:** bureau/department job postings (official, dated) for duties; Catalog Roadmap for every cert fact.
- **Effort:** M. **Ship:** launch (the redirect in A5 should not land on an empty room — S10 is in the launch subset so `advice.html`'s audience arrives somewhere better).

**Section 1 totals:** 10 pages + hub share. Launch subset: **P0, S1, S2, S3, S4, S6, S10** (7 pages). Wave 2: **S5, S7, S8, S9** (4 pages). Section authoring total ≈ **L** (SME review rides Eric's weekly pass in batches — interview practice material first, per S3).

**Section 1 tier note (recorded, not decided):** everything in this section is **free and public at launch** — it is a trust and funnel surface (the `advice.html` precedent is free today), with the Desk List join as its only conversion. Any future paid form (e.g., an interview-practice module inside a packet) is a separate proposal for Eric's ruling; nothing in this spec builds toward one silently.

### B2. Section 2 — Mental Health Corner

**Standing framing line (appears on W1 and W2 verbatim, and in short form in every Corner page footer):**
*"This corner is support and resources, gathered for first responders and the people who love them. It isn't therapy, diagnosis, or medical advice, and it doesn't replace any of them. If you are in crisis, call or text **988** (Suicide & Crisis Lifeline, US) or text **HOME to 741741** (Crisis Text Line) — free, confidential, 24/7."* — numbers re-verified at authoring and at every Keeper source-watch pass (Gate 2).

**W1 — `wellbeing.html` / `/profession/wellbeing` — "Mental Health Corner" (section home)**
- **Purpose:** the Corner's front room: normalization, orientation, and the fastest possible route to W2.
- **Blocks:** (1) the framing line (above) + what this corner is/isn't (Gate 3, R11); (2) the Help Now card — the crisis resources in full, not behind a link (a reader who lands here in a bad moment is done in one screen); (3) "who this is for" — firefighters, EMTs, inspectors, candidates, dispatchers named as welcome (the Desk's audience is fire/EMS; the corner doesn't pretend to be all-first-responders but never turns the language exclusive), and families; (4) the section index with one-line, zero-hype descriptions; (5) the standing professional line: "If something here doesn't fit your situation, your department's peer support team and EAP are built for exactly that — W4 explains how they work."
- **Must NOT claim:** counseling availability through the Desk (Gate/R11); community/forum features (none exist — Eric's parked community decision is untouched by this section).
- **Effort:** S (assembly) — but its copy is the most Eric-reviewed text on the site (Gate 1). **Ship:** launch, first in the Corner build order.

**W2 — `help-now.html` — "Help Right Now"**
- **Purpose:** the single-purpose page behind every "Help Now" chip and hub link: resources, full-size, no prose between the reader and the numbers.
- **Blocks:** (1) crisis resources block (988 · Crisis Text Line · Veterans Crisis Line — 988 then press 1 / text 838255 — each with what happens when you call, at the level the services themselves publish); (2) first-responder-specific lines (Fire/EMS Helpline; Safe Call Now — VERIFY each at authoring, Gate 2); (3) SAMHSA National Helpline for substance-use treatment referrals (1-800-662-4357 — verify); (4) "not a crisis, but not okay" routing — the honest middle: peer support, EAP, W4/W6 pointers; (5) outside-the-US note (resources listed are US; Crisis Text Line's UK/Canada/Ireland variants named only if verified on its official page).
- **Must NOT claim:** response times, outcomes, or anything about any service beyond its own published description.
- **Effort:** S. **Ship:** launch. **Also the app-native page (A3) — identical content, offline.**

**W3 — `job-and-mind.html` — "The Job and Your Mind"**
- **Purpose:** the normalizing explainer — why this work weighs what it weighs, in educational language.
- **Blocks:** (1) cumulative exposure — it's the pile, not just the call (the field's own framing, sourced); (2) sleep and shift work — what the research summaries say at the level IAFF/FRCE publish for members; (3) the signs people notice in themselves and each other (behavioral, observable language — *not* symptom checklists presented as screening; the page teaches noticing, never self-diagnosis, Gate 3); (4) why first responders underuse support (stigma, licensing/certification fears — the documented concern, with the factual counterweights departments/IAFF publish, e.g., confidential peer-support structures — verified carefully at authoring, this block is the Corner's most claim-sensitive); (5) the bridge: noticing → W4 support systems → W7 helping someone else.
- **Must NOT claim:** diagnostic criteria; prevalence statistics without a named, dated, official/peer-reviewed source printed beside the number (or the number doesn't print); treatment efficacy anything.
- **Sources:** IAFF behavioral-health pages; First Responder Center for Excellence publications; NVFC resources — each claim traced at authoring.
- **Effort:** M. **Ship:** wave 2 (claim-sensitivity; Eric's pass + SME care).

**W4 — `support-systems.html` — "Support Systems: Peer Support, CISM, EAP, Chaplains"**
- **Purpose:** Eric's "support systems" as the map page — what exists inside and around a department, and how a person actually uses each.
- **Blocks:** (1) peer support teams — what they are, confidentiality as programs describe it (with the honest "limits vary by state/program — ask yours" line); (2) critical-incident stress management / defusings & debriefings — what happens in one, who runs it, that attendance norms vary; (3) EAP — the underused one: what it typically covers, that it's usually free and confidential within stated limits; (4) chaplains — for the religious and the not; (5) outside-the-department systems (W6 directory pointer); (6) how to ask — three literal first sentences a person can use, because "reach out" is not instructions.
- **Must NOT claim:** confidentiality guarantees for any program (stated as program-described, limits named); that any system fits everyone.
- **Sources:** IAFF peer-support program pages; ICISF for CISM structure; NVFC Share the Load materials.
- **Effort:** M. **Ship:** launch if Eric's pass lands in the launch window, else first wave-2 page — it is the Corner's most *useful* page and should not wait for W3.

**W5 — `families.html` — "For Families"**
- **Purpose:** the family angle — for the spouse/partner/parent reading over a shoulder, and findable directly.
- **Blocks:** (1) what the job does to a household (schedules, the after-shift quiet, the calls that come home — described with care and without melodrama); (2) noticing in your person (observable language, W3's discipline, family vantage); (3) how families get support too — family-specific resources and programs (verified directory entries flagged family-relevant; IAFF/NVFC family materials); (4) kids and the job (age-appropriate honesty, what departments/family programs publish); (5) the standing line for families in crisis — W2 pointer, one tap.
- **Must NOT claim:** relationship or parenting advice beyond published family-program material; anything about a specific family's situation.
- **Sources:** NVFC family resources; IAFF family materials; NFFF family programs — verified at authoring.
- **Effort:** M. **Ship:** wave 2.

**W6 — `mh-resources.html` — "The Resource Directory"**
- **Purpose:** the verified directory — every organization a reader might need, in one maintained place (the Corner's Keeper-watched page).
- **Entries (each: what it is · who it's for · how to reach it · link — all VERIFY-AT-AUTHORING from the official page, Gate 2):** 988 Suicide & Crisis Lifeline (988lifeline.org) · Crisis Text Line (crisistextline.org) · Veterans Crisis Line (veteranscrisisline.net) · SAMHSA National Helpline · IAFF Behavioral Health + IAFF Center of Excellence (iaff.org) · Code Green Campaign (codegreencampaign.org) · NVFC — Fire/EMS Helpline + Share the Load (nvfc.org) · Safe Call Now (safecallnow.org) · First Responder Center for Excellence · National Fallen Firefighters Foundation (firehero.org) · ResponderStrong. Any entry that fails verification at authoring is cut, not carried as UNVERIFIED — a directory of maybes is worse than a shorter directory (Gate 2 applied at its strictest here).
- **Must NOT claim:** endorsement by or affiliation with any listed organization (standing line: "Listing is information, not endorsement; the Desk has no affiliation with these organizations unless stated" — and none is stated).
- **Effort:** S (assembly) + verification time. **Ship:** launch. **Maintenance:** every entry re-verified on the Keeper source-watch cadence; a dead link found by any lane is a same-week fix (L13 hook, §C).

**W7 — `helping-a-brother.html` — "When a Brother or Sister Is Struggling"**
- **Purpose:** the bystander page — the one most likely to be read at exactly the right moment by exactly the right person.
- **Blocks:** (1) noticing (W3 pointer discipline — observable changes, stated once here in the brother/sister frame); (2) starting the conversation — what to say, what not to say, literal openers; (3) asking the direct question — written strictly per recognized safe-messaging guidance (988/AFSP-published), including the published fact that asking directly does not plant the idea (only if that claim verifies against the guidance at authoring — it is the guidance's own claim or it doesn't print); (4) connecting them — walk to peer support together, W2/W6 numbers, what to do if you believe someone is in immediate danger (call 911 — stated plainly); (5) after — checking back in, and support for the supporter (W4 pointer).
- **Must NOT claim:** that the reader can assess risk level (they connect, they don't evaluate — stated); counseling technique beyond published lay-guidance.
- **Sources:** 988/AFSP safe-messaging + "how to help" published guidance; IAFF peer-support materials.
- **Effort:** M. **Ship:** wave 2 (with W3 — the pair Eric reviews together).

**W8 — `support-plan.html` — "Your Support Plan" (worksheet)**
- **Purpose:** the Corner's one interactive: a private, printable plan a reader builds for themselves *before* they need it.
- **Blocks:** (1) why a plan written on a good day beats searching on a bad one; (2) the worksheet: my people (names) · my peer-support contact · my department's EAP number · my warning signs (in my own words) · what actually resets me · my W2 numbers — **stored locally on the reader's device only (the flashcard-pile localStorage pattern), never transmitted, never account-tied**, with that privacy fact printed on the page; (3) print view in the designed print system (the fridge-door copy is the point); (4) revisit prompt (plans rot; update it when the crew changes).
- **Must NOT claim:** any clinical value ("a plan helps" framed as common peer-support practice, sourced to W4's materials, never as treatment).
- **Effort:** M (local-state + print). **Ship:** wave 2.

**Section 2 totals:** 8 pages. Launch subset: **W1, W2, W6** + **W4** if Eric's pass lands (3–4 pages). Wave 2: **W3, W5, W7, W8** (4 pages). Authoring total ≈ **M–L** — the effort is not the writing; it is verification + Eric's review cycles, and the sequencing respects that.

**Combined new-page count:** hub 1 + Success 10 + Corner 8 = **19 pages** (static + webapp parity), plus the app-native Help Now page and the A5 redirect.

### B3. Ship sequencing — the whole picture

| Wave | Ships | Gate that clears it |
|---|---|---|
| **Launch** | P0 hub · S1, S2, S3, S4, S6, S10 (Success) · W1, W2, W6 (Corner) · A5 redirect · X6 footer rule sitewide · app Help Now | Corner pages: Eric's approval of final copy (Gate 1) + L13-style link verification run pre-launch by the Coordinator (the audit lanes re-verify on the bake). Success pages: SME pass in Eric's weekly batches. |
| **Wave 2 (post-launch, first evolution rounds)** | S5, S7, S8, S9 · W3, W5, W7, W8 (+ W4 if it missed launch) | Same gates; W3+W7 reviewed by Eric as a pair. |
| **Standing** | W6 directory + W2 numbers re-verified every Keeper source-watch cycle; Success process facts join the Keeper watch list (department process pages change) | Coordinator owns the watch entries. |

Sequencing logic, stated once: launch carries everything that is (a) high-value, (b) verifiable inside the launch window, and (c) through its gate. Nothing with an unmet gate is "launched as a placeholder" — a section page that isn't ready simply isn't linked yet; the hub and section homes are written so their indexes only ever list pages that exist (no "coming soon" entries anywhere in either section — the HazMat desks' ruled in-development pattern is a *product* pattern and does not extend to advice or mental-health pages).

---

## C. AUDIT HOOKS — drafted addendum lines for the Grand Consensus Audit Charter

*The lines below are drafted ready to append to `files/Grand Consensus Audit - Charter - 2026-10-17.md` as a dated addendum. They are DRAFTED here, not applied — the Coordinator applies them when the IA build (CS-1) is ruled into a bake. Until then the charter's 15 lanes stand as written, and any bake containing Profession pages without these lines applied is audited with these criteria read in by the Coordinator.*

> **Addendum — Oct 17, 2026 (Career & Wellbeing sections; spec: `files/Career and Wellbeing Sections - IA and Content Design - 2026-10-17.md`).** When a bake contains any Profession-hub page, the following criteria join the named lanes' scope. The sections' own gates (Eric's approval of all Mental Health Corner copy; official-source verification of every Corner resource) are preconditions of the bake, not findings a lane can waive: a Corner page on a bake without Eric's recorded approval of its final copy is an automatic L13 FAIL under Charter §1.6 (unmakable/unapproved claim class), regardless of its content quality.

**For L2 — Visual / Design Team (append to L2's Questions):**

> - Is the site's organization *fluid* under the Profession build-out — measured, not vibes: (a) tap-distance budget met on the baked tree (from home: Success home ≤ 2 taps, any Success page ≤ 3; from ANY page: Mental Health Corner ≤ 1 tap via the footer line, Help Now ≤ 2); (b) no dead ends — every Profession page links back to its section home and the hub, and the hub links only to pages that exist; (c) one home per topic — no topic stated in full in two places (pointer lines ≤ 3 lines excepted); (d) the Corner's quiet register holds — no buy CTAs, no urgency styling, no gamification elements anywhere inside the Corner's pages; (e) the Success pages' guide/worksheet register is visually distinct from packet pages (no CODE CHECK chips, no bank/sample styling) so advice is never mistaken for exam content; (f) the footer Corner line (exact form per spec X6) is present on every page of every surface, unstyled by season or campaign.

**For L13 — Conversion & Trust Team (append to L13's Questions):**

> - Is every Mental Health Corner resource REAL and CURRENT — each directory entry, phone number, text line, and URL re-verified against its official page during this audit (not inherited from the authoring pass), with the verification date recorded per entry; any entry that fails verification is a FAIL finding with the page pulled from the bake until fixed? Is Eric's recorded approval of the final copy on file for EVERY Corner page on the bake (Gate 1) — approval of a draft, or of a sibling page, does not count? Is the Corner free of therapy/diagnosis/treatment claims and medical advice (case-insensitive census + a read of the framing lines), and free of any sales element (Gate 4 census: no prices, buy buttons, PLUS offers, or packet cards in Corner pages)? Do the Success pages pass the same claims discipline — no hiring or placement guarantees, no named department's "real" interview questions, no department-process claim without an official source or a varies-by-department anchor, no salary figure without a named dated source, no "currently certified EMT" framing (the standing flag)? Does `advice.html` resolve to its single re-homed destination (spec A5) with no second advice home surviving anywhere?

**For L15 — Consumer Panel (append to L15's Questions/tasks):**

> - **Success-section tasks (added to the standing task list):** the cadet (C6) and the career switcher (C3) cold-find interview help from the home page and report the tap count and any wrong turn; N2 (retester) is asked what the Desk offers someone starting over — and whether the Success section treats a restart with respect; N4 (62-year-old career-changer) walks the Success home cold and reports whether the road map made the process clearer or more intimidating; C1 (rural volunteer) is asked the section's prevention question: "What on this site would you send a friend who is thinking about applying next year?" — the Watch-Outs page is the designed answer; whether he finds it is the finding.
> - **Mental Health Corner tasks (findability only — handled with care):** a new brief joins the panel — **N5 — the spouse/partner of a firefighter**, handed one task in these words: "Your firefighter has had a rough month and you want to find what help exists — for them and for you. Find it on this site." Success = reaches the Corner and can name one real resource from it; the panel records taps, wrong turns, and whether the tone felt like help or like marketing. **No persona simulates a crisis, role-plays distress, or evaluates the Corner's emotional effect** — the panel judges findability, accuracy of labels, and tone at arm's length; the Corner's human adequacy is Eric's approval gate plus the resource verification, and the report says exactly that rather than dressing a limitation as a finding.
> - Eric's three advice questions (**"What do you want to see?" · "What makes you want to come back?" · "What helps you learn?"**) are asked of every persona about the two new sections explicitly, in addition to the whole product.

*End of addendum draft.*

---

## D. OWNERSHIP & NEXT STEPS (for the Coordinator)

| Piece | Owner lane (per Desk Team.md) | Note |
|---|---|---|
| IA implementation (chrome, hub, breadcrumbs, footer rule) | Code Pro + Webapp Lead (webapp routes) | Fast-follow to the nav build; not in its trigger bake unless the Coordinator rules it in |
| Visual registers (Success guide register; Corner quiet register) | Designer | Corner register is an L2-audited artifact from its first bake |
| Success content authoring | SME (facts/practice material) + Conversion (structure/voice) | SME pass rides Eric's weekly review batches |
| Corner content authoring | Coordinator drafts; **Eric approves final copy (Gate 1)** | No other lane may clear Corner copy |
| Resource verification | Coordinator at authoring; L13 at audit; Keeper watch standing | W6/W2 re-verified every cycle |
| Panel R2 additions (N5 + tasks) | L15 per §C | N5 brief is findability-only, permanently |

**Backlog deposits:** CS-1…CS-10 in `hidden_files/evolution-backlog.md` (same date as this spec).

*Spec staged Oct 17, 2026. Nothing in this document authorizes a build, a purchase, a send, or a publish — the Mental Health Corner additionally requires Eric's approval of final copy before any part of it exists in public, per Gate 1.*
