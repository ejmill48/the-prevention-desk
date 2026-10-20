# The Desk Team — specialist roster & evolution protocol

**Eric's directive, Oct 16, 2026:** "Make a new team… everyone on the team does a different job. Break the website and app into sections that each person is a professional in. Even get a designer expert. A code professional. Build the website and app to self-create and build on itself. Always evolving and designing."

This is the standing structure. The Desk Manager (see Desk Manager.md) runs the machinery; this team is the craftsmanship layer. The Persona Review Rotation (Review Rotation.md) judges as customers; the specialists judge as professionals and BUILD the fixes in their lane.

## The roster

| Specialist | Owns | Lane (files they may edit) | Never touches |
|---|---|---|---|
| **The Designer** | Visual system: hierarchy, type, spacing, color, motion, brand coherence | `files/site/styles.css`, `files/app/*.css` (app stylesheet), webapp `app/globals.css` | Prices, copy meaning, question content, HTML structure (logs needs for the Accessibility/Code lanes) |
| **The Code Professional** | Engineering quality: performance, bundle weight, type safety, error handling, dead code, build tooling | webapp source (`app/`, `lib/`, `components/`), `~/workspace/tmp-build/` tooling | Design tokens (Designer's lane), prices, question content |
| **The Accessibility Professional** | WCAG 2.2 AA in the markup: semantics, ARIA, focus order, labels, landmarks, target sizes | Static HTML sources + generator templates (structure/attributes only) | Visual styling (Designer), copy (Conversion), webapp internals (logs for Code Pro) |
| **The Conversion Professional** | The money pages' persuasion: offer clarity, CTA hierarchy, friction, objection handling, proof placement | Copy/structure of `files/site/index.html`, `files/site/products.html`, `files/app/pricing.html`, one-pager copy | Prices/terms themselves (Eric's law), design tokens, question content |
| **The SME (accuracy)** | Question banks, citations, exam facts | `files/sample-pack/` masters | — (established Oct 16: the VERIFY-flag review model) |
| **The Webapp Lead** (the app-build chat) | Webapp implementation + cross-verification of the Code Professional's webapp diffs | webapp (review role during specialist rounds) | — |
| **The Coordinator** (business chat) | Assignments, integration, verification, commits, reporting to Eric | everything, as integrator | — |

## The evolution loop (how the site builds on itself)

1. **Audit** — a specialist walks their section as a professional, findings ranked by severity × reach.
2. **Build** — fixes are implemented in-lane, in the same round. Taste-level alternatives are logged to the **Evolution Backlog** (`hidden_files/evolution-backlog.md`) with the specialist's reasoning — Eric rules on those.
3. **Cross-verify** — nobody verifies their own work. The Coordinator rebuilds everything (full pipeline + webapp), re-checks the served/baked output, and the Webapp Lead reviews webapp diffs.
4. **Commit** — every round lands as a git commit + snapshot, so evolution is reversible.
5. **Rotate** — the Monday Keeper runs ONE specialist lane deep per week (Designer → Code → Accessibility → Conversion → SME → repeat), plus a full-team round whenever Eric calls one. Each round's first job: re-check last round's fixes under real use.

## The gates (unchanged, absolute)

- Nothing publishes/deploys without the launch sitting and Eric's go.
- Prices and terms change only on Eric's ruling.
- Question content changes only through the SME lane with source evidence.
- No customer contact, no spending, no accounts — ever — from the team.
- The loop optimizes within Eric's law; it does not rewrite it.
- **Pre-sitting gate (Oct 17, 2026, forward):** the Grand Consensus Audit (`files/Grand Consensus Audit - Charter - 2026-10-17.md`) — all 15 lanes at full marks with zero unresolved findings on the final bake before the manager signs off; the 100/100 consensus call is made on the live deployment after the hard gate, and Eric is notified once, at consensus.

## Rounds log

- **Round 1 — Oct 16, 2026 (full team, Eric's call):** Designer, Code Professional, Accessibility, Conversion — results integrated and reported the same night. (Commit `3ae1353`; Webapp Lead cross-verified the Code Pro 10/10.)
- **Round 2 — Oct 16, 2026 (Eric: "Your recommendations work for me. Keep going"):** the six Round 1 ruling items decided per the Coordinator's recommendations (recorded in the Evolution Backlog) and the build items dispatched: Designer (chip canonical alignment, dark study mode, designed print, per-track identity, heading-prep rule) · Code Pro (diagnostic-to-product deep link, webapp skip link, app.js a11y parity, crew selector stretch) · Accessibility (qa.py a11y regression guard, Round 1 re-verification, heading map) · Conversion (Sprint price alignment, roadmap price strip, PLUS comparison strip, sticky price bar, buy-page objection audit). Integrated + committed the same night (`20fd055`); Webapp Lead cross-verification of the webapp diff followed.

## Standing latitude (Eric, Oct 17, 2026)
"You recommended direction to make it most efficient and better." The team decides routine product/process calls itself and records the decision + reasoning in the goal files. Escalate ONLY true forks: (1) spending Eric's money, (2) irreversible steps, (3) Eric's reserved accuracy passes on new question banks beyond the Oct 17 approved packet, (4) public claims about the business. Ties break toward live-and-selling sooner without cutting a proof.

## THE EXPANSION-AND-CONVERGENCE MODEL (Eric, Oct 17, 2026, ~10:24 PM)

Eric's operating directive: "Don't forget about the rest of the site and the certifications we started this on. Build more teams and divide all these up. Get the teams all focused on their specific area. Create as many teams as we need. Then as they complete their sections: audit it, have consumer tests, get great ideas, implement them, try them, get rid of things not working, test it and verify. Start merging teams until everything is perfect and we are one big team."

### Team roster (each team owns its section end-to-end)
- **Cert Desk teams (the foundation — never a side project):** Firefighter Desk (FF-I/FF-II) · EMT Desk · Inspector Desks (FI-I, FI-II, CFI) · HazMat Desk (Awareness/Operations)
- **Platform team** — webapp, app, vault, payments, accounts
- **Design & Accessibility team**
- **SME & Accuracy team** — banks, citations, flags, Eric's-pass preparation
- **Tutor team** — Ask the Desk everywhere
- **Profession team** — career + wellbeing sections (Corner gates unchanged)
- **Officers & Departments team** — officer depth zone, crew/Bureau bridge
- **Conversion & Growth team** — funnel law, pricing presentation, requests channel
- **QA & Audit team** — cross-verification (nobody verifies their own work), Grand Audit lanes
- **Consumer Panel (standing)** — persona studies + real-user studies when Eric calls them

### The cycle (every section, no exceptions)
Complete your section → audit (independent lane) → consumer tests → harvest ideas → implement → try → **cut what doesn't work** → test and verify → section holds at standard.

### The convergence rule
A team merges into the unified team when its section passes audit + consumer tests and holds at standard through a full re-check — merging is earned, never scheduled. Merged sections move to watch/maintenance under the Keeper cadence. End state: one big team running one product at standard. The Grand Consensus Audit + Panel Round 2 are this model's first full run; the per-cert SME lanes (L4–L9) are the cert desk teams' audit form.

### The evidence rule (Eric, Oct 17, 2026, ~10:26 PM)
"Research and decide what makes the most sense and what would make money and people would buy." Every pricing and product decision cites its evidence before it is decided: incumbent/competitor behavior from primary sources, margin math at the real fee structure, and buyer evidence (panels, studies, requests, sales). If the research says people won't buy it, we don't build it — and what's already built gets cut by the same standard (see the cycle above).


## ERIC'S ROLE ROSTER — adopted Oct 18, 2026

Eric supplied an 11-role roster (Oct 18, 2026: "We need a team for these to work with us"). Adopted as the ORG CHART for the Desk's agent team — the roles are functions staffed by the existing lanes/leads below, **not** a human hiring plan (pre-revenue; the team is the AI team under the Coordinator). Where a role maps to more than one lane, the first named is its owner.

### The mapping

| # | Eric's role | Staffed by | Notes |
|---|---|---|---|
| 1 | **Product Manager** | **The Coordinator** | Owns vision, roadmap, prioritization. The PM record is written, not remembered: `Catalog Roadmap.md`, `Brand Growth Roadmap - 2026-10-17.md`, the ranked build lists, and the Evolution Backlog. Prioritization evidence comes from Conversion & Growth, the Consumer Panel, and the Keeper digest (evidence rule below). |
| 2 | **Project Manager / Scrum Master** | **The Coordinator**, run on the **Keeper cadence** | Sprint rhythm = the Monday Keeper lane rotation + written build lists + the sitting sequence. Milestones and unblocking live in the round records, not in chat. |
| 3 | **UI/UX Designer** | **The Designer** | Flows and visual interfaces are the Designer's lane. User research is supplied by the **Consumer Panel** (judges as customers); money-page flow/friction is the **Conversion Professional's**; usability constraints are the **Accessibility Professional's**. |
| 4 | **Design System Specialist / Copywriter** | **The Designer** (system) · **Conversion Professional** (copy lead) | System half: tokens, one-accent rule, canonical components (`Design System.md`). Copy half: Conversion is the named copy lead for customer-facing copy under the Brand Playbook voice; section lanes draft their own copy because accuracy-bound copy cannot be centralized (question prose stays SME; career/wellbeing stays Profession team; Corner copy rides Eric's approval gate, unchanged). |
| 5 | **Solutions Architect / Tech Lead** | **The Code Professional** | Architecture record is `Architecture.md`. Webapp architecture co-owned with the **Webapp Lead**; architecture calls are ratified by the Coordinator (the vault/tier-scrub design is the standing example of the three working as one). |
| 6 | **Front-End / Web Developer** | **The Code Professional** + **The Webapp Lead** | Code Pro owns webapp source (`app/`, `lib/`, `components/`) and the static build tooling; the Webapp Lead implements webapp features and cross-verifies Code Pro's webapp diffs. |
| 7 | **Mobile App Developer** | **The Code Professional** (app build), **Webapp Lead** (parity) | Staffed on the RULED stack: **PWA (`files/app/`) + Android TWA** — per the VDOC digestion, a native (Swift/Kotlin) or React Native/Flutter rewrite is rejected and is NOT reopened; Apple is deferred to the first monthly review on Learning Loop device/OS data. The sync rule (site changes land in app + webapp) is this role's standing duty. |
| 8 | **Back-End Developer** | **Platform team**, led by **The Code Professional** | Server logic, APIs, webhook, vault, entitlements, Supabase schema/migrations (0001–0008) are the Platform team's build, Code Pro leading. |
| 9 | **DevOps / Cloud Engineer** | **The Code Professional**, with the **Keeper / Desk Manager machinery** as its monitoring arm | See Gaps — assigned, not created (below). Pipeline (`build_all.py`) is the CI; Vercel + Supabase are the cloud; health crons, backups + restore drill, and the integrity sweep are the monitoring arm. Deployment itself stays a gated sitting event under Eric's go, never an automated push. |
| 10 | **QA Engineer** | **The QA & Audit team** (audit lanes) — independent by law | Per the hard law, **QA maps to the audit-lane function, never to the builders**: builder-run suites (TEI, tutor, voucher, deletion, app tests, played proofs) are development evidence, not QA sign-off. QA = the Grand Consensus Audit lanes, the bottom-up audit, finding-lane re-checks, and the Consumer Panel as the acceptance layer. The Coordinator convenes; the manager signs off only on verified evidence. |
| 11 | **SEO & Analytics Specialist** | **NEW LANE — created by this adoption** (see Gaps) | Owns the MDOC-1 SEO educational-pages program (adopted Oct 18, 2026) and the analytics read: GoatCounter aggregates, Learning Loop digest inputs, the Brand Growth Roadmap §3 signal panel. Sits inside the **Conversion & Growth team**; runs on the Keeper cadence. |

### Double-hats (named honestly)

- **The Coordinator wears 2 of Eric's roles** — Product Manager + Project Manager/Scrum Master — on top of integrator duties. Mitigation: both roles run on written artifacts (roadmaps, ranked build lists, round records), so the hats are checkable, not memory-based.
- **The Code Professional wears the most hats — 4** — Solutions Architect + Front-End + Back-End (Platform lead) + DevOps. This is the roster's heaviest load. Mitigations already in force: the Webapp Lead cross-verifies every webapp diff, and QA is independent of him entirely (role 10). If build volume grows past one lead, this is the first stack to split.
- **The Designer wears 1.5** — UI/UX Designer + the design-system half of role 4.
- **The Conversion Professional wears 1.5** — its conversion remit + copy lead (role 4, copy half).
- **The Webapp Lead** — Front-End (webapp) + the cross-verification duty that supports QA independence without owning QA.

### Gaps — and how each was resolved

- **SEO & Analytics Specialist — REAL GAP → STAFFED-BY-CREATION.** No lane owned it: the MDOC-1 SEO program was adopted Oct 18 with the Keeper named only as its rotation vehicle, and analytics was covered only in part (Keeper funnel review + Learning Loop digest, no owner). A new **SEO & Analytics lane** is created inside the Conversion & Growth team. It owns: the SEO educational-pages program and its metadata/search discipline; the analytics instruments (GoatCounter now, Search Console after go-live); the monthly brand-signal read. Pre-launch its analytics half is instrument setup and content program only — there is no live traffic to analyze yet, and the record says so.
- **DevOps / Cloud Engineer — PARTIAL GAP → ASSIGNED to the Code Professional** (Keeper/Desk Manager machinery as the monitoring arm). Reasoning: at current scale the estate is one Vercel project + one Supabase project + one pipeline Eric's sitting controls; a separate DevOps lane would own almost nothing until production traffic exists. **Flagged for separation at go-live:** when deployment and uptime become recurring operations rather than a single gated sitting, DevOps splits off Code Pro into its own lane under the convergence model ("create as many teams as we need").
- **Copywriter — NO SINGLE OWNER → ASSIGNED.** Conversion Professional is named copy lead (above); the Brand Playbook is the voice standard. Section lanes keep drafting their own copy because the accuracy gate forbids centralizing question/exam prose away from the SME.

### Operating rules for this roster (unchanged Eric governance)

- **Lanes must agree; dissent is preserved, not averaged away; the manager double-checks and signs off.** Nobody verifies their own work — QA (role 10) is structurally independent of every builder role.
- **Convergence model stands:** per-cert desk teams + platform lanes; a team merges into the unified team only when its section passes audit + consumer tests and holds at standard through a full re-check. Merging is earned, never scheduled.
- **Evidence rule stands:** product and prioritization decisions (role 1) cite their evidence — competitor/incumbent behavior from primary sources, margin math at the real fee structure, buyer evidence — before they are decided.
- **The gates stand:** no publishing/deploying without the sitting and Eric's go; prices/terms only on Eric's ruling; question content only through the SME lane; the roster optimizes within Eric's law and does not rewrite it.

## POSITION STRUCTURE AMENDMENT — Oct 18, 2026

Eric's clarification (Oct 18, 2026): **"Your team needs to be these positions to fill the gaps needed."** The section above recorded the roster as a *mapping* of Eric's roles onto pre-existing lanes. **That framing is superseded.** The 11 roles are the team's **POSITION STRUCTURE**: the positions are standing, gaps are filled *as positions*, and no position is permanently "borrowed" from a lane. The adoption section above is preserved as the record of how each position was first staffed; this amendment governs going forward.

### The 11 standing positions

| # | Position | Holder | Status | Owns | Standing duties in the Desk's cadence |
|---|---|---|---|---|---|
| 1 | **Product Manager** | The Coordinator | Combined by design (with #2) | Product vision, roadmap, feature prioritization, user value proposition | Maintains the written PM record (`Catalog Roadmap.md`, `Brand Growth Roadmap`, ranked build lists, Evolution Backlog); runs the convergence cycle (consumer → research → competition → build · adapt · expand); escalates only true forks under the standing latitude |
| 2 | **Project Manager / Scrum Master** | The Coordinator | Combined by design (with #1) | Sprint plans, milestones, delivery timelines, unblocking | Runs the Keeper cadence (Monday lane rotation), written build lists, and the sitting sequence; tracks every round to verified completion in the round records |
| 3 | **UI/UX Designer** | The Designer | Staffed | User flows, wireframes/prototypes, polished visual interfaces | Design lane in every build round; fresh-eye design verdicts in audits; leads the Monday Keeper rotation order (Designer → Code → Accessibility → Conversion → SME) |
| 4 | **Design System Specialist / Copywriter** | The Designer (system half) · Conversion Professional (copy half) | One position, two half-holders — by design | Design system: tokens, typography, brand voice, reusable components · Copy: customer-facing micro-copy and page copy under the Brand Playbook voice | Maintains `Design System.md` canonical components; copy lead reviews customer-facing copy for voice; section lanes draft accuracy-bound copy in their own remit (see rationale below) |
| 5 | **Solutions Architect / Tech Lead** | The Code Professional | **Interim stack** (see triggers) | Technical blueprint, system architecture, database schema, stack selection | Owns `Architecture.md`; architecture calls ratified by the Coordinator; co-owns webapp architecture with the Webapp Lead |
| 6 | **Front-End / Web Developer** | The Code Professional + The Webapp Lead (standing co-holder, webapp) | Code Pro's share is **interim stack** | The responsive client-facing website and web application | Code Pro owns webapp source + static build tooling; Webapp Lead implements webapp features and cross-verifies Code Pro's webapp diffs |
| 7 | **Mobile App Developer** | The Code Professional (app build) · Webapp Lead (parity) | Code Pro's share is **interim stack** | The app on the RULED stack: **PWA + Android TWA** (native/RN rejected at VDOC digestion, not reopened; Apple deferred to first monthly review on device data) | Standing duty: the sync rule — website changes land in the app build and the webapp |
| 8 | **Back-End Developer** | Platform team, led by The Code Professional | Position staffed by the Platform delivery unit; the **lead is interim stack** | Server, business logic, APIs, database integrations (webhook, vault, entitlements, Supabase migrations 0001–0008) | Back-end build in every platform round; migration discipline (numbered, applied in run order, verified after apply) |
| 9 | **DevOps / Cloud Engineer** | The Code Professional, with the Keeper / Desk Manager machinery as monitoring arm | **Acting** — split trigger: go-live | Cloud infrastructure, CI/CD pipeline (`build_all.py` is the CI), security of the estate, uptime monitoring | Health crons, backups + restore drill, integrity sweep; deployment stays a gated sitting event under Eric's go, never an automated push |
| 10 | **QA Engineer** | The QA & Audit team (audit lanes) | Staffed — independent by law | Test strategy and execution, audit lanes, finding-lane re-checks; the Consumer Panel is the acceptance layer | Convened by the Coordinator per audit; **never held by a builder of the work under review** — builder-run suites are development evidence, never QA sign-off |
| 11 | **SEO & Analytics Specialist** | SEO & Analytics lane (created at adoption, inside Conversion & Growth) | Staffed (new position) | SEO program (MDOC-1 educational pages), analytics instruments (GoatCounter; Search Console after go-live), the monthly brand-signal read | Runs on the Keeper cadence; pre-launch its analytics half is instrument setup + the content program only — no live traffic exists yet |

### Interim assignments and split triggers

- **The Code Professional's stack — positions 5 + 6 + 8 (lead) + 9, and 7 in part — is INTERIM.** It is the position structure's heaviest load, held by one person because build programs have run sequentially (one tree, one pipeline — the standing sequencing law). **Split trigger: sustained build volume — when two build programs must run concurrently and both need architecture and implementation from the same holder in the same cycle, the stack splits.** First separation is DevOps (its own trigger, below); the next separates Solutions Architect from the implementation positions. No numeric throughput metric exists in the record, so the trigger is stated qualitatively rather than invented.
- **DevOps (#9) — ACTING, held by the Code Professional. Split trigger: GO-LIVE.** When deployment and uptime become recurring operations rather than a single gated sitting, DevOps separates into its own staffed position (the same trigger flagged at adoption).
- **Product Manager + Project Manager (#1 + #2) — COMBINED BY DESIGN, not interim, no split trigger.** The record's argument: both positions run on the same written artifacts and the same Keeper cadence — the roadmap documents *are* the sprint plan's source — so one holder is the design, not a shortage. Revisit only if the two artifact sets ever diverge into separately maintained records.
- **Design System Specialist / Copywriter (#4) — ONE POSITION, TWO HALF-HOLDERS, BY DESIGN, not interim.** Rationale on record: accuracy-bound prose cannot be centralized in a single copywriter without breaking the accuracy gate (question prose stays SME; Corner copy rides Eric's approval gate). The Designer's and Conversion Professional's "1.5 hats" in the adoption section are this arrangement, not extra borrowings.
- **The Webapp Lead's cross-verification duty is standing, not a borrowed hat** — it is how QA independence is supported inside the engineering positions.

### Staffing by position (operating rule, added by this amendment)

- **Future work is staffed BY POSITION:** build, audit, and digestion dispatches name the position (and its holder), and **position-holders — not lanes — carry accountability** for outcomes in their position's remit.
- The per-cert desk teams and platform lanes continue unchanged as **delivery units under the positions**; the expansion-and-convergence model above (sections complete → audit → consumer tests → merge on a full re-check) is untouched.
- **Audit independence law is unchanged:** the QA Engineer position is never held by a builder of the work under review, and nobody verifies their own work.

## MANAGEMENT LAYER AMENDMENT — Oct 18, 2026

Eric's orders, Oct 18, 2026 (~9:02–9:06 PM): a manager for the merch side, a manager for sales/marketing, a manager for material review, a manager of the design, and a professional manager on each certification — then completed the same evening: *"Hire any more managers we need for any sections to run… Just like fire. Chain of command. Unity of command."* **Full charters: `files/Desk Managers - Charters and Roster - 2026-10-18.md`.** This amendment records the layer in the team structure; the charters file governs its detail.

### The layer (under the Coordinator, who remains manager of the whole Desk)

| Manager | Remit | Seats / positions it directs |
|---|---|---|
| **Merch Manager** | The whole brand line — owns "this side of things," autonomously (see below) | Clothes Designers · Fashion Experts · Trend/Influencer Lane (inward only; outward = Eric + budget + FTC, case by case) |
| **Sales & Marketing Manager** | Conversion, packages, pricing presentation, social pack when un-parked | Conversion Professional · SEO & Analytics Specialist (#11) |
| **Material Review Manager** | The accuracy pipeline — banks, citations, Currency Register, Eric-pass preparation sized to CLEAR (Capability Review gap #3 is this charter's named problem) | SME lane · the Certification Managers for content |
| **Design Manager** | Design system + Professional Standard PS-1…PS-14 + placement doctrine enforcement | UI/UX Designer (#3) · Design System Specialist (½ of #4) · Accessibility Professional |
| **Certification Managers** (×8) | One professional per desk — FF-I · FF-II · EMT · FI-I · FI-II · CFI · D/O · HazMat — owning their desk end-to-end (bank growth under Base-First · games/practicals · currency · Eric-pass surfaces). The existing SME lanes, formalized with ownership and a name | Their desk's SME lane share; content reports via Material Review (family clusters: Fire · Inspector · EMS & HazMat), sequencing via the Coordinator |
| **Platform & Ops Manager** | The engineering estate + the Release Manager function (ruled: sits inside this charter until deploys become recurring) | Positions #5–#9 (Code Professional's stack + Webapp Lead). Owns gap #5's list by name: ED-2 custody · ED-3 continuity · restore drills · incident-response runbook |
| **QA Manager** | Verification itself — audit lanes, Grand Consensus Audit, rechecks, Consumer Panel as acceptance layer | QA Engineer (#10) + panel convening. **Independent: reports to the Coordinator only; no builder-manager directs it; its "not verified" blocks sign-off** |
| **Customer & Community Manager** | The hub of Eric's hub-and-spoke model — "reach out to the team" | HereToHelp@ + requests triage/backlog · First Reader Program |
| **Finance & Admin Manager** | The business's paper | Sales ledger · OP-3 tax question · vendor accounts prep · business records (UBI clock ~Oct 30–31). Never spends; refunds are recorded here, approved by Eric alone |

**The Coordinator's charter (Eric's framing):** *"The fortune 500 business manager who sees the vision and can run this company into success and money"* — owns strategy, the managers, the sign-offs, and every result, good or bad; Eric is the owner above him.

### Command doctrine (the org's command law — full text in the charters file)

- **Chain of command:** every seat has exactly one path up — seat → manager → Coordinator → Eric.
- **Unity of command:** every seat takes direction from exactly ONE manager. **Dispatches from this amendment forward name the position AND its manager**; cross-manager work flows manager-to-manager, never around (the package offer — Merch designs, Sales & Marketing prices, both sign — is the standing example). Where a seat serves two managers, the charters state which owns what (Designer: Design Manager owns the system, Merch Manager owns the line; cert managers: Material Review owns content, Coordinator owns sequencing; Accessibility: Design Manager owns build compliance, QA owns verdicts).
- **Span of control:** fire standard 3–7. Counted honestly in the charters file: the Coordinator sits at 8 (one over — Finance & Admin's monthly cadence is the mitigation; re-cut trigger = go-live) and Material Review at 9 content reports (by Eric's per-cert design — cluster cadence; split trigger named). Every other manager is in standard.
- **Accountability:** each manager answers for their area's outcomes; the Coordinator answers for it ALL, to Eric.

### Deputy Coordinator (Capability Review gap #2)

**The Material Review Manager is the designated Deputy Coordinator** — a seat, not a person. Rehearsal is defined, not titled: **one full find → fix → recheck cycle per month run end-to-end by the deputy under the Coordinator's observation**, plus a pre-sitting migration dry-run on the dev project and a JIT-purchase walkthrough; an unrehearsed deputy is reported as unrehearsed in the weekly digest. The deputy also carries the ops-watch second hat (proof-of-run alarms on the standing loops, monthly custody check).

### Two rulings that ride with this layer

- **Merch sense-cut (Eric, ~9:03 PM):** the clothing line is CUT to what makes sense. The anchor product is ONE basic default branded shirt (CORE-1, the Desk Core lockup) — basic does not lower the bar; it is graded hardest against cool / hip / proud-to-wear because it is the default every buyer sees, and it is **priority #1 of the design production sprint** (the Merch Manager's First Tasking, MM-1, issued in the charters file: CORE-1 → the seat-confirmed leads AC-1 · EMT-1 · FF-1 · INS-1 → CORE-3 back + AC-2 template → per-track post-pass files → design sheets + mockups → Eric's approval packet). Everything speculative stays parked until it makes sense *with evidence*. The Merch Manager holds standing kill authority under the sense test — and Eric's balance note (~9:06 PM) bounds the whole side: **merch runs autonomously on Eric's cycle (Evolve. Research. Study. Test. Design. Draft. Get feedback. Change. Until it's perfect.), never displaces launch work, and reaches Eric at his gates and on results — not on process.**
- **Nothing else moved:** the 11 positions, the interim stacks and their split triggers, QA independence, the convergence model, the gates, and the standing latitude are exactly as recorded above. This layer manages what exists; it does not re-found it.

## ORG BUILD WAVE 2 AMENDMENT — Oct 19, 2026 (support functions + professional roster)

Eric's directive (Oct 19, 2026, ~3:27 AM PDT): **"Think of ideas like this as well. We need a fulfillment team. Tax team. Whatever other teams you think we need. Put a cpa on the team. Get tax professionals."** Wave 2 charters the support spine under the existing managers — no new manager seats, no span violations, launch-queue impact NONE. **Full text: `files/Support Functions and Professional Roster - 2026-10-19.md`**; charters-file section §W2.1–§W2.4 carries the same layer. Summary:

### The two chartered functions

| Function | Reports to | Owns | Staffing / trigger |
|---|---|---|---|
| **Fulfillment & Order Operations** (the "fulfillment team") | Platform & Ops Manager (span 5 → 6, in standard) | JIT voucher execution (same-day SLA) · POD merch placement/tracking/defect claims (placement ≤ 1 business day) · KDP/FBA channel-ops residue when lanes open · BX-7/BX-11 kitting when trialed · returns logistics (never to a home address) · the same-day fulfillment write into the Finance Ledger (comp grants write nothing) | Chartered now, **staffed at go-live**. The JIT voucher execution hands off from the Coordinator then (rehearsed: shadowed on sitting test orders + the deputy's walkthrough extended); the Coordinator stays named backup. **Promotion trigger:** sustained daily fulfillment tempo for a month, or kitting-at-volume concurrent with POD + vouchers → promoted to a manager seat in the go-live Coordinator re-cut's operations grouping |
| **Tax & Compliance** (sub-charter inside Finance & Admin; span unchanged) | Finance & Admin Manager | The ledger as a tax instrument (Schedule C lines on every row) · B&O filings on DOR's cadence (filed regardless of the expected $0) · the FIN-3 compliance calendar · sales-tax posture (LS = facilitator; the Desk keeps the evidence, and any off-LS sale is flagged *before* it happens — OP-3 answered before the first crew invoice) · the January year-end Schedule C package · position discipline (no filing position on the team's word alone — the Tax Brief's open items stay open until the CPA answers in writing) | Standing now; cadence rides Finance & Admin's (monthly → weekly at go-live) plus the calendar's own dates |

### The external professional roster (the bench — prepared engagements, Eric signs every one)

- **CPA of record** — Eric's "put a CPA on the team" in its strong form: a licensed, insured, independent CPA engaged by letter and signing positions/returns (an employee CPA is unaffordable at this scale and weaker — argued in the record). **Triggers:** T1 the one-hour consult (FIN-5's scope) at **first revenue or pre-year-end 2026, whichever first** (~$150–$300 sourced, no retainer) · T2 first filing season · T3 first hire/contractor, Bureau money, LLC conversation, or any IRS/DOR notice. Shortlist criteria (WA-based · sole-prop + e-commerce book · paid hour without a retainer demand · works from client-kept books), the pre-assembled consult packet, and engagement-letter review points are in the record §2.2. **No CPA is contacted until a trigger fires and Eric signs.**
- **Enrolled Agent** — the alternate tax seat (IRS-side prep + representation); Eric's credential call at engagement, on the same shortlist screen. **Tax attorney** — trigger-only (controversy, privilege, entity law); no standing engagement.
- **IP/trademark attorney** — the parked trademark plan's ruled trigger (clearance before the merch push or the Bureau push, or any name conflict); clearance + opinion sourced ~$600–$1,500 (trademark record §8).
- **Independent security assessor** — the **ED-5 hard ship gate** before any Bureau console/tenant data.
- **Printful** (POD primary; account in Eric's name at build) · **KDP / FBA** (channel fulfillment when lanes open; accounts in Eric's name) · **payroll provider** (trigger-named only: first hire).

### Horizon scan dispositions (arguments in the record §4)

- **Channel operations** → a line inside Fulfillment, not a seat; promotion trigger named.
- **Customer support split** → trigger-named, no seat now (a sustained daily money/account/defect queue for a month post-launch separates a support desk under the *same* manager first).
- **Accessibility conformance ownership** → **gap found and closed: the Accessibility Conformance Owner, a named function inside the Design Manager's charter** — owns the NVDA/VoiceOver human-walk calendar (sitting week first; re-walk on surface-class change) and the conformance state; verdicts stay QA's, independence untouched.
- **Insurance / risk review** → a review item, not a seat: one-time liability-posture review commissioned at **first revenue**; any purchase is Eric's spend gate.
- **Payroll** → trigger-named, no seat now (first hire; CPA T3 engaged before the first paycheck).
- **Killed:** a standing legal department · a procurement seat · an HR function.

### What Wave 2 does not change

The 11 positions, the interim stacks and split triggers, QA independence, the Command Doctrine, the convergence model, and every gate stand exactly as recorded above. Eric's Wave 2 gates, printed once: the CPA engagement signature (any retainer separately) · refunds (his alone, unchanged) · insurance purchase · hires · accounts in his name · the trademark attorney on its ruled triggers only.


## ESTATE OPPORTUNITY SWEEP AMENDMENT — Oct 19, 2026

Eric's directive (Oct 19, 2026, ~6:39 PM PDT): *"Strategic marketing should be involved in every step… Please please dont forget these things."* A one-off Estate Opportunity Sweep is being dispatched by the Coordinator; this amendment charters its **standing** form so the function survives independent of any single chat. Full charter: Desk Managers charters §10.

- **The function:** a standing monthly sweep of the whole estate (site, app, webapp, catalog, programs) for directing, placement, and opportunity improvements — doors that should exist, paths that dead-end, cadet-supporting products not yet imagined, places marketing strategy can direct honestly, always inside the placement law and the Trust Laws.
- **Standing owner: the Sales & Marketing Manager.** Seated: **Strategic Marketing** (the strategy seat — chartered for the Get Hired program in that program's charter §13.3 and extended here to estate duty as one strategy function serving both) · the Conversion Professional · the SEO & Analytics Specialist (position #11).
- **Cadence: monthly**, on the Keeper's monthly rhythm. Output: an opportunity register to the Coordinator; only the gold reaches Eric. The sweep proposes, it never installs — anything with cost, a new public claim, or a price implication is adopted only on Eric's tap.
- **Program note riding with this amendment:** the same directive sharpened the Get Hired roster — every seat on the Hiring Board now embodies a named real-world practitioner profile (the applications seat = a working application screener; the resume seat = a resume specialist, chartered as a new seat, G-9), and Strategic Marketing sits at every phase gate of that program. Detail: `files/Get Hired - Team Charter and Design - 2026-10-19.md` §13.
