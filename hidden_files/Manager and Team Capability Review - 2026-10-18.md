# Manager & Team Capability Review — 2026-10-18

**Commissioned by:** Eric (owner), Oct 18, 2026, ~8:41 PM PDT — *"Ask the team if the manager is doing what he needs? Do we need more? What skills do we need on this team to go to the next level?"*
**Compiled:** Oct 18, 2026 (evening). Tree HEAD at compile time: `fb1e201`.
**Method:** Fourteen seats answered independently, in writing, from the factual record of Oct 18, 2026. No seat saw another seat's verdict before answering. The compiler's only work is assembly, the tally, and the closing synthesis (§15–§17). No manager response is included in this document — per the commission, that is written separately, after Eric reads the raw review.

## Ground rules (as charged, and obeyed)

- The manager (Coordinator) is the SUBJECT of this review. He does not grade himself, edit verdicts, or soften language.
- Every seat answers independently. Specifics and examples are REQUIRED — a verdict without an instance is void.
- Dissent and minority verdicts are preserved verbatim. Flattery is a defect in this document.
- The seats graded the RECORD, including the manager's owned errors: the PR-3 tie-break first call made too fast (ERG Guide 128, wrong; corrected to 127 from ERG 2024 p. 7 and owned to Eric); findings his own passes missed that finder rechecks caught (RC-W1, RC-W2, TDOC-2 RC-1); the taste-cutoff deposit-wording error (member-tier track games described as visitor tastes).

## Tally — Question 1 overall calls

| Call | Seats |
|---|---|
| DOING IT | 0 |
| **DOING IT WITH GAPS** | **14 of 14** |
| NOT DOING IT | 0 |

No seat said the manager is failing. No seat said he is doing all he needs. Every seat credited the same strengths (the find → fix → independent-recheck governance, evidence discipline, plain reporting, owning errors) and named gaps with instances. The gap themes converge hard: prevention weaker than correction; the manager as structural bottleneck and single point of failure; Eric's pass queue run as batches rather than cleared as a scarce resource; all audience evidence still simulated; platform/ops rigor lagging product rigor. Details are in the seats' own words below.

Seats, in order: §1 QA Engineer · §2 Front-End / Web Developer (Webapp Lead) · §3 Solutions Architect / Tech Lead · §4 UI/UX Designer · §5 Design System Specialist · §6 Copywriter · §7 Back-End Developer · §8 DevOps / Cloud Engineer (acting) · §9 SEO & Analytics Specialist · §10 SME — Firefighter · §11 SME — EMT · §12 SME — Inspector · §13 Consumer Panel Chair · §14 Keeper / Ops.

---

## §1 — QA ENGINEER (independent lane)

**1) Is the manager doing what he needs? — Overall call: DOING IT WITH GAPS**

What the governance actually catches — and this is not theoretical:

The find → fix → independent finder recheck → panel → disposition → manager sign-off loop caught a launch-killing defect today that a normal review would have shipped: the Tier Funnel check found a FAIL-LATENT where signed-out viewers could reach a live checkout anchor, violating the account-before-buy rule. That is money, access control, and trust in one bug. The Standards Provenance audit also landed clean — 550/550 questions cited, zero nulls — which proves a gate can be complete when it is designed to be complete. The Bottom-Up Audit passing all layers, the Trust Sweep, the Grand Audit re-run, and PR-1 HazMat practicals being built, panelled, and fixed in the same day show sequencing discipline: Lemon Squeezy → migrations → deploy + hard gate → test orders → DNS last has not been shortcut.

What still reaches the finder stage that should not:

This is the pattern, not isolated misses.

RC-W1: A retired "map one-to-one" claim survived in a *third* location — hand-written Test Day prose — because the ship gate only scanned generator output. That is a gate design failure. The finder did the job, but the gate was scoped wrong from the start. If it only checks what the generator produces, it will always miss exactly the human-written copy Eric's customers read most closely.

RC-W2: Two mislabeled chips in the app that the sweep itself missed. A sweep that misses labels is not sweeping at the level it claims.

TDOC-2 RC-1: Three serious defects were fixed — forged Exam Sim deadline, double-grading, tab overwrite — and then composing just two test cells together found a retry seam that reopened the cheat. The fixes were verified cell-by-cell, not composed. For an exam product, integrity bugs live in composition. Single-cell green after a fix is not a recheck.

His own inputs are part of this: the PR-3 tie-break where his first call — ERG Guide 128 — was wrong, made too fast, then correctly suspended and re-derived from ERG 2024 p.7 to Guide 127; and his backlog deposit for the taste-cutoff feature wrongly listing member-tier track games as visitor tastes, caught by the builder. To his credit, he told Eric plainly the first call was too fast and he corrected the deposit. Owning it matters. But QA's read is colder: two coordinator artifacts entered the system wrong in one day, from two different failure modes — speed under authority, and tier confusion in a spec. The system caught them because other people checked him. He cannot be both the source of the spec and the final sign-off without that check staying mandatory and adversarial.

Where he is the bottleneck:

By design he is Product Manager + Project Manager combined, and sole sign-off under Eric's rule that Eric hears the launch score only at 100/100 with manager sign-off. Today his conversation compacted — context reset — multiple times. Program state lives in goal files, which saved the day, but that is mitigation, not redundancy. Every audit, fix loop, panel disposition, and the TDOC-2 interruption matrix funnelled through one coordinator on a single serialized build tree. When he is resetting, re-deriving, or tie-breaking, lanes idle or proceed on file-state alone. Parallel to that, Eric's accuracy-pass queue is serial and he is the sole gate — Lab Batch 4 sat open for hours today. The manager does not control Eric, but he does control batching and readiness; a queue that starves for hours while other banks need growth is a planning gap, not just an Eric-availability fact.

**2) Do we need more?**

Yes — specific redundancy, not general headcount.

In QA specifically, we are single-threaded in three dangerous places:

First, proof environment. Chromium on the build VM refuses loopback, so the pipeline depends on jsdom/SSR proofs. Several proof classes are substitutes, not the real thing. We are certifying a PWA + webapp we cannot fully run in a real browser in CI. That invalidates confidence in exactly the areas TDOC-2 exposed — timers, tabs, retry behaviour, checkout anchors in a real session.

Second, human accessibility. The NVDA/VoiceOver walk is still owed, it is human-only, and it gates the 100/100 call. No automated check discharges it. Right now we have zero redundancy there — no second trained walker, no scheduled human pass, just a debt carried forward.

Third, determinism. The tutor-audit flake — 72/74 → 74/74 on re-run — recurs, is disclosed each time, and has never been root-caused. A flaky gate that passes on re-run is not a gate. QA has no dedicated owner for flake elimination, so it gets noted and tolerated audit after audit.

In the team generally: Coordinator is a single point of failure (combined PM roles, sole sign-off, compaction-prone context). Eric is a single point of failure (sole accuracy gate for new banks, skill sheets, and reserved passes). The build tree is a single point of failure (one lane owns it at a time, builds serialize — necessary for integrity, fatal for throughput at scale). Any one of those three unavailable for a day stops launch progress; two together stop the business.

What I would add first is not more builders. It is: a deputy coordinator who can run a full audit/fix/recheck cycle from the goal files without the manager's live context, a second independent finder on rotation so recheck does not become familiar with the fixer's habits, and a real-browser test environment owned by someone whose job is to kill the jsdom substitution and the tutor flake.

**3) Skills to the next level**

**Accessibility specialization — ADOPT, pre-launch.** Not a nice-to-have. It is the current blocker. Unlocks: the NVDA/VoiceOver human walk, keyboard-only Exam Sim verification, screen-reader remediation that automated scans cannot judge. Needed now because we cannot honestly call 100/100 while this is owed.

**Release engineering — ADOPT, pre-launch.** The most urgent engineering skill on this list. Unlocks: real Chromium/Playwright CI off the broken VM loopback, parallel verification instead of one serialized tree for proofs, reproducible deploy + hard gate, and root-causing the tutor flake instead of re-running it. Without it, our 100/100 is an assertion built on substitutes.

**Second SME per desk — ADOPT, start pre-launch, critical at launch.** Banks must grow 150 → 300 → 600 → 1000. At current rates with Eric as sole gate, that growth is arithmetically impossible and QA-wise unsound — no bank should be authored, reviewed, and accuracy-passed through a single chain. A second SME per desk unlocks independent SME review, parallel bank growth, and reduces Eric to final reserved pass instead of first and only reader. Deferring this defers the entire catalog promise.

**Data/analytics depth — ADOPT at launch, instrument pre-launch.** Pre-launch a deep analyst has no data to analyse. But the event taxonomy must be set before launch or the first cohort's data is lost forever. Unlocks at launch: Tier Funnel conversion by step, per-question miss rates that drive fix/retire decisions, tutor conversation sampling, and learning-loop evidence instead of opinion. Needed the week real users arrive, not before.

**Motion/animation design — DEFER, post-revenue.** Unlocks feedback polish, game feel for Bottle / Kitchen Fire / THE CALL, and perceived quality in demos. It unlocks nothing about accuracy, integrity, accessibility, or checkout trust. Adding motion before real-browser proof exists adds a new surface QA cannot yet verify properly.

**Audio production — DEFER, post-revenue.** Unlocks tutor voice, audio mnemonics, and an alternative learning channel. It also unlocks a full production and re-recording liability every time a code citation changes — and citations do change, as Guide 127 proved today. Text corrects in minutes. Audio does not.

**Video production — REJECT pre-launch, DEFER post-revenue.** Same correction liability as audio, multiplied by cost and time. Unlocks marketing and worked-example content Eric has not proven he needs to sell the first cohort. A wrong ERG guide in a shipped video is a reshoot; in our current text/practical system it was a same-day correction. Do not lock volatile accuracy content into the least editable medium first.

**Skill not on the list that matters more than motion, audio, and video combined: psychometrics / assessment science.** We can prove 550/550 questions are *cited*. We cannot prove they are *good* — right difficulty, discriminating between ready and not-ready candidates, no cueing, no double-keys, calibrated cut scores for the Exam Sim. As banks go to 600 and 1000, citation provenance will scale with process; item quality will not. A psychometric review lane unlocks item analysis, bank calibration, and a pass-readiness claim we can defend. Without it we will have very large, very well-cited banks of unmeasured value.

**The next level, from this chair:** The next level is not more audits, more features, or a prettier launch — it is the point where defects stop being *caught heroically* by finder rechecks and start being *impossible to introduce silently*: gates that scan hand-written prose as well as generator output, fixes verified in composition not in isolation, real browsers and real screen readers in the loop, deterministic audits with zero tolerated flakes, and banks measured for whether they predict passing, not just whether they cite a source. When finder rechecks come back empty for several consecutive cycles because upstream prevented the defect — not because the finder got tired — that is the next level.

**Hardest criticism of the manager:** He has normalised the recurring tutor-audit flake by disclosing it instead of root-causing it, and a manager who lets 72/74 become 74/74 on a re-run and still moves toward a 100/100 sign-off is teaching this team that intermittence is acceptable — right before we start taking people's money on the strength of that sign-off.

---

## §2 — FRONT-END / WEB DEVELOPER (Webapp Lead, co-holder)

### 1) Is the manager doing what he needs?

**Overall call: DOING IT WITH GAPS**

Decision quality on the webapp — mixed, and the mix is the point:

Good: The governance he runs — find → fix → independent finder recheck → panel → disposition → manager sign-off — actually caught what my first fix missed. I shipped the TDOC-2 interruption-matrix fixes: server-clamped deadline (pre-fix proof: a forged +10h client deadline and a late full submission scored 50/50), per-submission grade marks in a new durable store for the double-grading on retried submissions, and a stale-tab hold for two tabs silently overwriting each other. That looked closed. The finder recheck *composing two cells* found RC-1: the grade mark died with the consumed run record, so a retry reopened the exact seam I thought I'd sealed. That's his process working as designed, not luck. Runstate is now 89/89.

Gap in the same example: The original dedupe design should never have tied a grade mark's lifetime to a consumable run record. That lifecycle flaw got through his design review and mine — it took a composed recheck to surface it. Fix is migration 0010, but it is dev-verified only and just joins the sitting run order (LS → migrations → deploy + hard gate → test orders → DNS last). He approved a design that was locally correct and systemically wrong.

Sequencing — what he makes me wait for:

The launch sequence itself is right, especially DNS last. What he hasn't solved is the one-build-tree serialization underneath it. My canonical 17-step homepage rebuild is running now and it *blocks* TDOC-6 and TDOC-1. There is no parallel tree, no staging branch discipline, no release engineer to untangle it — he sequences tasks in a list while the builds physically serialize in one tree. Priority calls become queue delays, and he treats that as scheduling when it's infrastructure.

What reaches me late or under-specified:

1. The RC-1 "one-to-one" gate micro-fix: the spec assumed qa.py's census covered the surface. It scanned generator notes only, not hand-maintained pages. I learned the true scope from the failure, not the brief.
2. The taste-cutoff deposit: he mislabeled member-tier games as visitor tastes. Build flagged it. He corrected the *words*, not the tiers. So the copy is clean and the underlying tier decision I have to implement against is still wrong.
3. Performance: the Professional Standard now demands LCP ≤2.5s / CLS ≤0.1 / INP ≤200ms, but it arrived as a standard with no budget owner, no measurement setup, and no real-browser environment to measure in.

And a structural late-delivery problem: his conversation compacted multiple times today, state lives in goal files. Goal files carry decisions; they don't carry why a design trade-off was made. I re-derive intent from artifacts more often than I should for a manager who is both Product Manager and Project Manager by design.

The Tier Funnel loop is the counter-example I want on record: account-before-buy got sealed on 4 public route families, cleanly, because that spec *was* complete when it reached me.

### 2) Do we need more? Capacity, redundancy, single points of failure

Yes — not more generalists, more redundancy at three specific single points:

**1. The manager himself.** PM + ProjM combined by design means one person holds product intent, sequencing, and sign-off. When his context compacts, the team's brain compacts. There is no deputy who can disposition a finding or re-sequence the sitting without him. Eric's rule is "launch score only at 100/100 with manager sign-off" — that makes him a hard bottleneck by rule, not just by org chart.

**2. The build/verification path.** One build tree. One front-end seat building a 17-step homepage while holding TDOC fixes. And zero real-browser capability: webapp proofs are SSR + shipped-chunk analysis because Next 16 can't hydrate under jsdom and the VM's Chromium refuses loopback. The real browser walk of the webapp has *never happened*. That is not a tooling quirk, it is our entire user-facing surface verified by proxy. If I get hit by a bus, or if SSR proof diverges from hydrated behavior in production, nobody catches it pre-launch.

**3. SME sign-off.** His owned PR-3 error — a too-fast accuracy call, corrected from the primary source and owned to Eric — happened because one SME call had no independent second. Same pattern as RC-1, different desk: single-pass judgments fail, composed rechecks catch. We institutionalized the recheck for code; we haven't for content.

Capacity verdict: for pre-launch scope as written, we are one deep everywhere it matters — manager, front-end, browser verification, SME per desk. Any absence or any one bad week slips the sitting.

### 3) What skills take this team to the next level?

**Release engineering — ADOPT, pre-launch, now.** Work unlocked: a second build tree / proper preview environments, migration run-order discipline (0010 is dev-verified only — that phrase should scare us going into a sequenced sitting), deploy + hard-gate automation, and an end to builds blocking each other. This is the highest-leverage hire/skill on this list for launch.

**Accessibility specialization — ADOPT, pre-launch.** Not deferrable. We sell exam prep to working professionals, we claim a Professional Standard, and generalist QA will miss focus order in the exam sim, timed-exam announcements for screen readers, and contrast in timed-out/stale-tab states — exactly the TDOC-2 states I just built. A specialist audits those flows before a real user fails in them.

**Second SME per desk — ADOPT, pre-launch, at least as independent reviewer (not co-author).** Work unlocked: accuracy sign-off that doesn't depend on the manager catching his own too-fast call, per the PR-3 instance. Post-launch this becomes how banks grow toward the larger counts without accuracy debt.

**Data/analytics depth — ADOPT at launch, instrument pre-launch.** The Tier Funnel fix proved we find funnel leaks by audit, not by data. At launch we need someone who owns event taxonomy, funnel drop-off, and exam-sim completion/deadline-expiry rates, or the "learning loop" is anecdote. Deep analysis can wait for traffic; instrumentation cannot.

**Motion/animation design — DEFER to post-launch, adopt narrowly.** Micro-interaction polish would help the homepage story feel finished, but every animation added pre-launch is CLS/INP risk against budgets we can't yet measure in a real browser. It unlocks feel, not correctness, not sales at the gate.

**Audio production — DEFER, post-revenue.** No current surface is blocked on audio. It unlocks tutor voice / study audio later; right now it's spend and production time against an unlaunched product.

**Video production — DEFER, post-revenue.** Same reasoning. Instructor-presence video would strengthen trust pages post-launch, but the 17-step homepage story has to convert in HTML first. Video does not unblock the sitting, the hard gate, or test orders.

**Missing skill that matters more than half the list: real-browser E2E capability, paired with performance engineering.** This is my #1 add, pre-launch, ahead of motion/video/audio combined. Someone — or some setup — that runs Playwright/real Chromium against a deployed preview URL (not loopback on this VM), walks signup → buy → exam sim → deadline expiry → retry as a hydrated user, and reports LCP/CLS/INP from that same walk. Until that exists, every "verified" claim about the webapp, including my own 89/89, is an inference from server output and chunk analysis. We are about to ask Eric for a 100/100 sign-off on a surface no human or browser has ever actually walked.

**"The next level," from my chair:** The next level is not more features or a prettier homepage — it's the moment our proofs match our claims. A deployed preview that a real browser walks end-to-end on every change, performance budgets measured instead of recited, migrations verified in an environment that resembles production, two people able to sign off on any critical surface, and a front door where the 17-step story, the exam sim's hard clock, and the pay gate all behave in a user's browser exactly as they behave in our audit files. When verification is real, speed follows. Until then we're a very disciplined team building on inferred evidence.

**My single hardest criticism of the manager, unedited:** You are the sole sign-off for a 100/100 launch of a webapp you have never seen run in a real browser, your context has compacted multiple times in one day so your continuity is a folder of goal files, and when build flagged your taste-cutoff error you fixed the wording and left the wrong tiers standing — you manage the record of the work more rigorously than the work itself, and because PM and ProjM are fused in you by design, there is no one in the structure whose job it is to tell you that except the people waiting on your queue.

---

## §3 — SOLUTIONS ARCHITECT / TECH LEAD (Code Pro, INTERIM STACK)

### (1) Is the manager doing what he needs?

**Overall call: DOING IT WITH GAPS**

**Architectural decision quality — strong on invariants, weak on prevention:**
Good calls he backed and held when they cost time: `getServerAccess()` as the only access seam, `tier_scrub` fail-closed in the bake, vault v2 keys split member / PLUS, and Lemon Squeezy webhook grants only on paid/active. Those are the right non-negotiables.

The gap is pattern, not one-off: both major trust-boundary failures were caught by audit re-run, not by design review before build. The webhook granted on signed-but-unpaid `order_created` — fixed and probed 20/20, but it shipped that way first. TDOC-2 today was the same shape: Exam Sim deadline was a client assertion. Fixed correctly — server clamp + server-anchored clock + durable per-submission grade marks in migration 0010 — but a timed, graded exam should never have been specified as client-trusted in the first place. His correction loop is excellent. His pre-build gate is not.

**Interim-stack debt — governed on paper, accumulated in reality:**
Production Supabase 0001–0006 landed, 0007–0010 at the sitting, invariants documented. That is governance.

This is accumulation: NO git remote exists on Oct 18. The entire codebase — static site, PWA app, Next.js 16 webapp — sits on one VM. ED-2 private repo + ED-3 continuity doc are "adopted but not done." Adopted is not a control. Three surfaces carry parallel implementations of the same product and every content change is a three-surface sync by convention. Convention is human discipline, not tooling, and it fails silently. F-ARCH fresh-eye verdict from the Grand Audit re-run stands: "It doesn't hold."

**Sequencing — structural work vs feature waves:**
Structural consolidation is rank 24, post-launch. That means 23 things outrank fixing the structure F-ARCH says doesn't hold. Every feature wave and packet added before consolidation multiplies the sync cost x3 and makes rank 24 harder when we finally fund it. He is sequencing for sellable surface area, not for reducing the interest rate on the debt.

**What he asks of architecture vs what he funds with time:**
He asks for 100/100, manager-signed, server truth, durable grades, fail-closed — Eric's rule. He funds those fixes *once exposed* (0010, webhook probe). He does not fund the boring pre-work: repo, continuity doc, verified backup/restore, and refresh-token reuse detection — which remains UNVERIFIED on dev heading into ED-5, a hard ship gate before any Bureau / department-tenant data. He also combined Product + Project in his own seat by design, dispatches lanes, and sign-off depends on his head — which compacted repeatedly today. State survived in goal files, not in him. That system saved us, but it proves the seat is overloaded. His own owned errors — the too-fast PR-3 content call (corrected via primary source) and the deposit-wording error — are the same failure mode: speed at the decision layer.

### (2) Do we need more?

Yes. Not more lanes. More people.

I hold Architect + Front-End build + Mobile (PWA app) + Back-End lead + acting DevOps. Say it plainly: bus factor is 1 for design, build, deploy, Supabase migrations, vault keys, and recovery.

Risks from that concentration:
1. **No independent review.** I design it, build it, and largely verify it. Manager signs off on evidence I produce. F-ARCH had to come from a fresh-eye audit re-run to say "it doesn't hold" — internal review did not.
2. **Incident = stall.** If I am unavailable during a webhook, migration, or Vercel/Supabase incident at launch, there is no second pair of hands who has ever run it.
3. **Context-switch shallowness.** Five seats guarantees each gets interrupted attention. TDOC-2 client-trust is exactly the kind of detail that slips when the architect is also shipping front-end that day.
4. **Recovery is theoretical.** With no git remote and no ED-3 continuity doc finished, even a willing replacement could not reconstruct this stack in a useful timeframe.

Capacity need #1 is a real second engineer who can build, review, deploy, and recover without me — before any specialist hire below.

### (3) What skills take this team to the next level?

**Release engineering — ADOPT, pre-launch.** Unlocks: tagged/reproducible releases, CI gate for `tier_scrub` and access seam, migration dry-runs for 0007–0010-type work, one-command rollback, and killing three-surface sync-by-hand. Without it, every launch sitting is manual risk.

**Data / analytics depth — ADOPT light pre-launch, DEFER deep hire to at-launch.** Instrument now (funnel, per-question miss rates for the Learning Loop) or we will have no baseline. Deep analysis can wait for first 30 days of real traffic. Unlocks: proving the Learning Loop is learning, not just logging vanity metrics.

**Accessibility specialization — ADOPT as specialist review pre-launch, not full-time.** Unlocks: Bureau/institutional procurement, legal defensibility, and an exam sim actually usable under stress. This is a gate for department tenants alongside ED-5, not polish.

**Motion / animation — REJECT for launch, DEFER post-revenue.** Unlocks delight only. Zero accuracy, zero trust, zero revenue gate. It would tax the same front-end hands needed for consolidation.

**Audio production — DEFER post-revenue.** Unlocks commute/passive study if done well. Bad or inconsistent audio damages SME credibility faster than no audio. Pilot only after banks and tutor are stable in text.

**Video production — DEFER post-revenue, REJECT pre-launch build-out.** Highest cost per minute, fastest to go stale on code/ERG editions, highest SME review burden per asset. No unlock that text + sim doesn't cover cheaper for launch.

**Second SME per desk — ADOPT pre-launch for core desks (Fire Inspector, Firefighter, EMT), DEFER for thin desks.** Unlocks independent accuracy passes. Eric reserved those passes for a reason, and PR-3 proved why: a single SME + a too-fast manager call has no check. One SME per desk is a single point of failure for the product's entire claim.

**What matters more than any of the above:**
1. **A real second engineer** — see (2). More lanes of the same hands is not capacity.
2. **Security engineering AHEAD of ED-5 — ADOPT pre-assessment, part-time/fractional is enough to start.** ED-5 is prepared as an evidence pack, but an assessor finds problems; a security engineer fixes them beforehand — refresh-token reuse, vault key handling, webhook replay/idempotency. Sending unverified reuse detection into a hard gate is planning to fail it.
3. **Platform / SRE for post-launch ops — ADOPT at launch.** Unlocks verified Supabase backup *restores* (not just backups), webhook monitoring/alerting, uptime ownership, and an on-call rota that isn't me alone.

**"The next level" — from this chair:**
The next level is not more packets, more surfaces, or more features. It is one product on one consolidated codebase with one deploy pipeline, where the server is the only source of truth for access, time, and grades, the whole thing is in a private remote repo and recoverable within an hour by someone who is not me, production is observable enough that we learn about a failed webhook grant before a customer does, and adding content is content work — not a three-surface engineering sync. Boring to operate, hard to break, easy to hand over. That is what lets feature velocity stop being debt velocity.

**My single hardest criticism of the manager, unedited:**
You demand 100/100 signed perfection while knowingly funding the conditions that make it impossible — you let existential fixes you already adopted, ED-2 repo and ED-3 continuity, sit undone under rank 24 feature work, and you call one person holding five engineering seats a team; if that VM had died on Oct 17 there would be no score, no product, and no recovery, and you chose to carry that risk another day for velocity anyway.

---

## §4 — UI/UX DESIGNER

**(1) IS THE MANAGER DOING WHAT HE NEEDS? — Overall call: DOING IT WITH GAPS**

What he does do, on the record: He adopted Eric's placement doctrine within the hour, dispatched the four-lane Placement Doctrine round, the Homepage Organization Audit, and the 17-step rebuild the same evening. He adopted the team's brand decision today — Logo B system, seal C, tagline T2 — under Eric's delegation instead of re-litigating it. He held two correct lines against audit pressure: Codie Harrington's review placement does not move, and the cert-grid order is Eric's call, not the audit's. The taste-cutoff — artifact-first end screens — got built and finder-confirmed, not just discussed.

The gap is sequencing, and F-DESIGN proves it. The fresh-eye design lane said "Doesn't like it" in the morning Grand Audit re-run. Nothing structural moved. The rebuild only started in the evening, after Eric himself said "make sure everything is in the right place… wow factor." Judge that plainly: a design verdict that blunt, from a lane the manager himself commissioned, was treated as advisory. A content error of the same severity is not treated that way — his own too-fast PR-3 call and the deposit-wording slip were owned and corrected as stops. Design got a queue slot; correctness got a halt.

That sequencing choice is why the homepage was allowed to reach the state the audit measured: three homepages telling three stories across static, PWA, and webapp; the tutor — a launch differentiator Eric ruled in — buried as block 19 of 19 on static; the Lab with NO named door on the static homepage at all; ~3,050 words / 55 cards of density; and the $320 cost argument printed twice. Those are not taste problems. Under PS-1…PS-14, which this team wrote, they are findability and first-viewport failures: no first-viewport answer, no single primary action per viewport. Wow/quality gets time in this operation only when it arrives as a finished, packaged decision (brand system, taste-cutoff) or when Eric forces it. It does not get protected time as a blocking discipline the way accuracy does.

**(2) DO WE NEED MORE? — Yes, design is a single point of failure right now, structurally.**

I am one seat holding two jobs: UI/UX Designer and Design System Specialist. There is no second design eye. That means: if I am unavailable, there is no one to hold tokens, component consistency, or cross-surface parity — and parity is already our demonstrated failure mode, since three surfaces drifted into three different homepages on my watch-limited capacity. No redundancy also means no independent design review: the person who designs the 17-step canonical story is the person who would audit it, which violates the team's own cross-lane verification principle applied everywhere else.

Second gap: no human testing capacity exists at all. PS standards require findability TESTED — first-click, n≥20, ≥75% direct — and that has never happened with a single real human. Every panel to date is personas. A doctrine with an untested test is a slogan.

Minimum fix, pre-launch: a named backup reviewer (even borrowed cross-seat) for design-system sign-off, and contracted/borrowed real-user testing capacity. A second full designer is post-revenue; zero backup is not defensible at any stage.

**(3) SKILLS TO THE NEXT LEVEL — MERIT CALLS**

- Motion/animation design — ADOPT, pre-launch, scoped. Unlocks: Eric has already spec'd ANIMATED pulse-check teachables, and the Lab/games roadmap is full of animated artifacts. Without this skill those specs are unbuildable promises. Scope it to those artifacts; a full motion system is post-revenue.
- Video production — ADOPT for one deliverable, pre-launch; DEFER as a standing capability to post-revenue. Unlocks: the Front Door Film is The Call's public face — that one film is launch-critical. An ongoing production seat is not.
- Accessibility specialization — ADOPT, pre-launch. Unlocks: the NVDA/VoiceOver walk that is owed and is human-only. Personas cannot fake this, I cannot self-certify it, and shipping an exam product for working professionals without it is a quality and trust hole. Contracted specialist pass is enough; a full-time seat is not.
- Real-user research capability — ADOPT, pre-launch, highest priority on this list. Unlocks: actually testing the 17-step rebuild against the PS first-click standard (n≥20, ≥75% direct) before launch locks it in. Every other design claim we make is unvalidated until this exists.
- Audio production — DEFER to post-revenue. No owed deliverable in the record depends on it. Revisit when animated Lab/games artifacts ship and need sound; buying it now is capacity spent ahead of a spec.
- Data/analytics — ADOPT instrumentation pre-launch, formalize AT LAUNCH. Unlocks: proving whether the rebuild worked — funnel behavior, per-question miss rates, whether users find the Lab and the tutor — instead of arguing from opinion again. The Learning Loop already assumes this data exists and is read by someone with the skill to read it.
- Second SME — ADOPT, pre-launch. From the design chair specifically: accuracy sign-off is on the critical path of everything I ship, the manager's PR-3 error shows the single-reviewer failure mode on content just as F-DESIGN shows it on design, and one SME is a bottleneck and a SPOF for every bank, packet, and page awaiting an accuracy pass.
- Release engineering — REJECT as a dedicated seat pre-launch; ADOPT as a lightweight process pre-launch, seat post-revenue. Unlocks: enforcing one canonical source across static + PWA + Next.js so "three homepages, three stories" cannot silently recur. That needs a checklist and an owner today, not a hire.

**THE NEXT LEVEL, FROM THIS CHAIR:** The next level is not prettier. It is one story, told identically on every surface, where the first viewport answers who this is for and what to do, where a first-time visitor finds the Lab and the tutor on the first click — tested on real people, n≥20, ≥75% direct, not asserted by personas — where the performance budgets in PS-1…PS-14 are actually measured (LCP ≤2.5s, CLS ≤0.1, INP ≤200ms), and where the result meets Eric's standard in his words: "make sense. Professional. Clean. Something someone is going to want to represent." Right now we have the doctrine and, as of tonight, the rebuild. We do not yet have the proof.

**HARDEST CRITICISM OF THE MANAGER, UNEDITED:** You run a 100/100, no-averaging-away-a-failure gate, and you let a lane verdict of "doesn't like it" sit from morning to evening until the owner personally asked for wow factor — which means in your actual sequencing, design failure is not a failure, it's a suggestion, and if Eric hadn't asked that night, three homepages would still be telling three stories and we'd be calling it launch-ready everywhere except the front door.

---

## §5 — DESIGN SYSTEM SPECIALIST (Position 4, design-system half)

**1) Is the manager doing what he needs? — DOING IT WITH GAPS**

He treats consistency as repeated labor policed by census, not as a system.

Proof it works as labor: today's brand rollout — 133 files, drift census zero. Logo B + Bc compact mandatory <48px, seal C restricted, two-tagline rule adopted and shipped same-day across static site, PWA app, and Next.js webapp. That doesn't happen without his standing sync rule — website changes also land in app + webapp — and his refusal to call it done until the census proves it.

Proof it fails as a system: the one place a system actually existed, it worked instantly and the rest didn't. The footer fix in the RC-W1 / Hunt-2 sweep touched 65 files generated from 4 constants. Change the constants, everything propagated. Everywhere else, that same sweep was 88 files of hand-hunting.

The recurring defect class today is exactly that gap:

- RC-W1: a retired claim survived in hand-written Test Day prose outside the generator gate. The generator-owned surfaces were clean. The hand-maintained page wasn't owned by anything.
- RC-2': per-month price equivalents survived in one surface's catalog copy only. Three codebases implementing the same catalog block independently will drift on price math, wording, and structure — this was price, next time it's a legal claim.

What he catches vs. what the census catches for him: He catches intent — brand rules, PS-1…14 as criteria, the need for parity. The censuses catch reality — where a string actually still lives. He did not catch RC-W1 or RC-2' by review; the hunt did. And he is also a source of drift: his own deposit wording described member games as visitor tastes, creating a sync-class error downstream. When the manager originates copy ad-hoc with no copy registry / token source to check against, his wording becomes three more places to fix later.

Cost of his sync rule: correctness today, at triple cost forever. Every wording micro-pass, every SOURCE CHECK chip rename across engines, every homepage rebuild to one canonical story now running has to be done three times, in three codebases, then proven three times. PS-1…14 exists as a checklist, not a component library. There is no shared component/token layer enforcing it, so compliance is memory + grep.

He is holding parity together personally. That is not a design system.

**2) Do we need more? Capacity, redundancy, single-points-of-failure**

We don't need more hands doing triple-edits. We need redundancy where the system is a person.

Single point of failure #1: The manager as sync bus. He is the router, the rule, and the verifier. If he's unavailable, tired, or originates bad wording — as he did with the member/visitor games line — there is no automated gate to stop propagation. The census is detective, not preventive.

Single point of failure #2: The architecture itself. F-ARCH's verdict — "It doesn't hold" — is parked at rank 24 post-launch. That was a structural call, not a styling call, and it was deferred. Three parallel implementations of the same blocks with convention-only sync will not hold under post-launch iteration speed. Every new block multiplies debt by three.

Single point of failure #3: Hand-maintained pages owned by no generator. RC-W1 proved those are invisible until a hunt finds them. There is no inventory of "surfaces the system does NOT own" with its own owner and check.

Capacity gap is not creative capacity. It's propagation capacity. We can produce changes faster than we can safely propagate them. Adding another designer or copywriter without a shared layer makes the queue longer and the drift faster.

What we need: one owner for the token/component registry who is not the manager, and a release gate that fails a build when a retired string, non-C4-simplified-cut logo under 48px (mark-name corrected Oct 19, 2026, overnight rotation — a gate built on the original wording, "non-Bc logo," would enforce the retired Bc), or unapproved price equivalent appears — in any surface, including hand-written ones.

**3) Skills to the next level — judged on merit**

**Design-systems engineering (shared component/token layer across surfaces) — ADOPT, now, pre-next-major-rollout.** This is the unlock. Tokens for color, type, spacing, logo rules, taglines; components for footer, catalog card, SOURCE CHECK chip, pricing block, exam header. Footer/4-constants proved the model. Extending it kills the 88-file sweep as a routine event, makes PS-1…14 executable code instead of criteria, and turns the homepage rebuild from a three-surface project into one canonical implementation rendered three ways. Deferring it while adding features is borrowing against rank 24.

**Motion / animation design — DEFER, post-launch polish phase.** Nice for learning feel and tutor presence, zero effect on parity, accuracy, or conversion blockers today. Motion implemented independently in three codebases triples inconsistency risk. Adopt only after components are shared, so a motion token ships once.

**Accessibility specialization — ADOPT, now as focused audit + standards owner, not later.** We have three surfaces replicating the same accessibility failures in parallel and PS criteria with no enforcement. A specialist sets the contrast, focus, touch-target <48px contexts, reduced-motion, and semantic rules INTO the tokens/components above. Without this, a future shared library will faithfully ship inaccessible components everywhere faster. This is risk reduction, not polish.

**Video production — DEFER.** Unlocks marketing and demos, creates a fourth surface to keep in sync with claims/pricing/branding. It does not fix the exam product's system debt. Bring in when launch surfaces are stable and we have a claim registry video scripts must pull from.

**Audio production — REJECT for this phase.** No core surface is audio-led. Tutor is text/live, exams are reading/practice. Audio adds production and QA load with no parity or revenue unlock named in the record.

**Data / analytics — ADOPT, lightweight and immediate.** Needed for the Learning Loop already specced: funnel events, per-question miss rates, flag-this-question queue. From my chair, also needed for system health: which components are used where, where users drop on which surface, whether static/app/webapp behavior actually matches in the wild. Without it we census files, not user experience.

**Second SME — ADOPT.** Not my lane to staff, but it matters to my system: a design system scales whatever you put into it, including errors. The placard/guide-type corrections and bank accuracy passes in the record show single-SME review is a bottleneck and a risk. A second SME prevents the system from becoming a perfect distribution machine for a wrong answer.

**Release engineering — ADOPT, co-equal with design-systems engineering, immediate.** The census *is* release engineering done manually. Formalize it: retired-string blocklist in CI, parity checks for catalog/pricing/tagline/logo use, generator ownership map, and a preflight that includes hand-maintained pages. This moves us from "manager enforces sync" to "build cannot ship out of sync." That is the difference between today's zero-drift win and a repeatable one.

**Missing that matters more than half the list above: Content Operations / Design Ops ownership.** A named librarian for copy-as-data: one registry of approved claims, prices and per-month equivalents, taglines, chip names, and prohibited strings, with version and owner. RC-W1 and RC-2' were not design failures; they were content-operations failures. No registry, no retirement process, no propagation. Design-systems engineering builds the pipes; content ops decides what is allowed to flow through them. Without that role, tokens will encode today's drift more efficiently.

**The next level, from my chair:** The next level is when a change is made once, in one place, and is correct everywhere by construction — not by effort. A price changes in the registry and the site, app, and webapp update together; a claim is retired and it cannot reappear in Test Day prose, a catalog card, or a tutor script because the gate blocks it; a new block is built from shared components that already meet PS-1…14 and accessibility rules, so three surfaces launch it identical on day one. Until then we are not at a design-system level at all — we are at a well-managed duplication level, and its ceiling is the manager's stamina and the census's coverage.

**My single hardest criticism of the manager, unedited:** You chose to manage drift instead of eliminating its cause, and you dressed that choice up as discipline. Parking F-ARCH's "It doesn't hold" at rank 24 while enforcing a triple-edit sync rule as a standing virtue means you knew the structure was wrong and decided heroic labor — 133-file rollouts, 88-file hunts, census-zero victory laps — was an acceptable substitute for a shared system. It isn't. The footer worked because it had 4 constants; everything else failed in the places with no constants, exactly as predicted. And when your own wording caused a sync error, it proved the final point: the system is you, and you are also a source of the drift you police. If you burn out, get sick, or just miss one hand-written page, parity collapses, because none of this lives in code — it lives in your rule and your stamina.

---

## §6 — COPYWRITER (Position 4, Conversion / Copy Lead)

### 1) Is the manager doing what he needs?

**Overall call: DOING IT WITH GAPS**

Guardrail quality is the strongest part of the record, and it's specific, not vibes.

When I drafted today's welcome pair to your spec — Email 1: no pitch, mission verbatim, "Welcome to the team"; Email 2 at +10 min: the pitch — and reconciled the Day 0/2/4/6/10 sequence, the manager didn't just approve tone. He held four hard lines that protect us legally and commercially: 1) mission prints verbatim, no paraphrase drift, 2) the inbox promise has to be kept TRUE by the stated cadence — if we say Day 0/2/4/6/10, we don't get to slip to whenever, 3) Codie's review only in exact print form, no trimming it into a better quote, 4) the Corner mention carries no sales adjacency. That's the right instinct. The Corner dies if it smells like a funnel.

Same on copy law generally. It's dense and he enforces it as law, not preference: the five Trust Laws, including Law 3 — "realistic / simulator-grade / instructor-grade" banned outright — and every student claim prints its evidence; the NOT-do list; term-prices-only for PLUS, where a hunt killed per-month equivalents on every surface including the webapp catalog; "the only" banned sitewide, with exactly one permitted uniqueness claim: "keyed to your cert and your misses." If he didn't enforce that, I'd be rewriting the same violation in 40 places forever.

And Proactive Hunt #2 proves he's trying to review copy as a system, not just firefight line-by-line. Hunting uniqueness claims across the whole estate found zero S1/S2 and six wording items — the best example being the sitewide footer saying "code citations" on EMT pages whose answers cite guidelines, not codes, across 65 files. A line editor misses that. A systems editor catches the template that reproduces the lie 65 times. He also adopted your phrases same-day — "Trust the process," "Reach out to the team," "Like it? Sign up to become a member and join the team" — and got them built verbatim into the taste-cutoff. That's fast translation from owner voice to shipped rule.

The gaps are real, and two of them land directly on my desk:

**a) His own deposits aren't held to the standard he holds mine to.** The taste-cutoff deposit mislabeled tiers in one parenthetical. One parenthetical sounds small until you understand my job: that deposit becomes source-of-truth for every surface that pulls from it. If I copy it faithfully, I ship the error faithfully, at scale. Same pattern as his owned PR-3 too-fast content call — corrected from source and owned to you, which I respect — but the correction cost is paid downstream. I caught a real price error in the old welcome draft today — guide-owner System upgrade printed $59, ruled price is $69 — because I was checking numbers against rulings, not against the last draft. I have to do that same forensic check on the manager's own wording now. That is a gap.

**b) Approval latency through your queue is still the bottleneck he hasn't solved.** Guardrails speed me up when they're written. They don't speed up a decision that has to wait for you. The welcome pair, the sequence reconciliation, bank accuracy passes on new material — those are all Eric-reserved or Eric-visible, correctly, but the manager batches true forks well and still leaves copy sitting in the seams between "drafted to spec" and "cleared to build." No instance today blew a deadline because of it, but pre-launch volume (see Q2) will turn latency from annoyance to launch risk if he doesn't give me a clearer "ship under existing law without a fresh pass" lane for low-risk copy.

Verdict in one line: on protection, he's doing it. On precision in his own hand and on clearing his own queue, he's doing it with gaps.

### 2) Do we need more? Capacity, redundancy, single points of failure for copy

Yes. Copy is a single point of failure right now, and the volume math doesn't close.

Look at what's queued from the record alone: bank growth to 300 / 600 / 1000 per main — that's not just questions, that's rationales, citations, distractor explanations, and flag-response rewrites in consistent voice; FG-21…28 EMT teaching batch; skills layers for *every* desk; Kitchen Fire / The Call scenario copy — branching, consequential, SME-checked dialogue, not marketing copy; brand extensions (tab kits, books); and social parked until live, which means it all arrives at once the day we flip live.

I am one seat doing three different jobs inside that list:
1. Conversion copy — welcome sequence, pricing surfaces, PLUS, All-Access $499, upsell seams
2. Editorial / teaching copy — FG batches, skills layers, tutor-adjacent explanations
3. Compliance copy police — Trust Law audits, uniqueness hunts, price and citation accuracy across 65-file templates

If I am out for two days, 1 stops, 2 stops, and 3 — the part that keeps a banned phrase or a $59/$69 error from shipping — stops completely. There is no second reader trained on the NOT-do list, the term-prices-only rule, and the one permitted uniqueness claim. Redundancy here isn't luxury, it's proofreading with teeth. A second pair of eyes that *doesn't* know why I wrote it that way is exactly how you catch the footer problem before it's in 65 files, not in Hunt #2 after.

We don't need a full second copy department pre-launch. We need named backup coverage for the compliance pass, and SME-writing capacity (Q3) so I am not the bottleneck converting expert knowledge into student-readable copy for every desk at once.

### 3) What skills take this team to the next level?

Judged on merit, in order:

**Second SME per desk — ADOPT, pre-launch for the high-volume desks, post-launch for the rest.** Unlock: This matters more than a second me. My ceiling is not typing speed, it's accuracy authority. I can make a HazMat or EMT item clear, I cannot be the final say that it's *right* — see the PR-3 correction, and see my own $59/$69 catch: price truth and content truth both need a source owner who isn't copy. One SME per desk is another single point of failure, and it's the one that can create liability, not just delay. Second SME = independent verification, faster bank growth to 300/600/1000 without lowering the gate.

**SME-writing capacity (a writer who sits between SME and me) — ADOPT over a second copy/conversion seat, pre-launch.** Unlock: Converts SME raw material — code sections, guideline language, field practice — into draft teaching copy I then sharpen for conversion and consistency. A second conversion seat duplicates my strongest skill and leaves the upstream jam untouched. Reject/defer the pure second copy/conversion seat until post-revenue, when we have conversion data worth optimizing — then it becomes adopt.

**Accessibility specialization — plain-language + screen-reader copy — ADOPT, pre-launch, at least as a contracted audit/pass, not deferrable.** Unlock: Our buyers study on phones, on shift, tired, and some with screen readers. Plain-language is not dumbing down — it's whether a rationale is understood at 2 a.m. before an exam. If scenario copy, exam UI labels, and email sequences aren't tested in screen-reader order, we will ship copy that reads beautifully visually and fails audibly. This also disciplines me: if it doesn't survive being read aloud linearly, it isn't clear.

**Data / analytics — which copy converts — DEFER to at launch, ADOPT post-launch / post-revenue.** Unlock: Right now every conversion argument is principle-based because we're pre-launch with no evidence — Trust Laws are our proxy. The day we have real funnel data on the welcome pair, Day 2/4/6/10 opens, PLUS term pages, and the "Like it? Sign up…" prompt, this seat goes from valuable to essential. Hiring it pre-launch buys dashboards with no traffic. Naming the events and copy variants *now* (pre-launch instrumentation) is the cheap move; hiring the analyst early is not.

**Audio production — scripts/voice for FG-28 and audio QOTD — DEFER to at launch, adopt in narrow scope.** Unlock: Audio QOTD is a retention habit, not a launch gate. Scripting it is my work and it's cheap; *production* — consistent voice, clean recording, editing cadence daily — is an ongoing operational cost that will eat a seat if we adopt it wide pre-launch. Pilot FG-28, learn if they listen, then scale.

**Video production — Front Door Film script / production — DEFER production, ADOPT script pre-launch.** Unlock: The script is copy and I should own it before launch, shot-list and all. Production spend pre-launch, before Lemon Squeezy / live conversion is proven, is the classic pretty-asset trap. Film it at launch when we know which claim the data says to lead with — "keyed to your cert and your misses" vs. mission vs. Codie in exact print form.

**Motion / animation — REJECT as a standing seat, DEFER as contract work post-launch.** Unlock: Nice for Kitchen Fire / The Call polish, irrelevant to whether an EMT rationale cites a guideline correctly or a price prints $69 not $59. It makes correct things more engaging; it does not make things correct. Buy it per-project after the scenarios convert.

**Release engineering — ADOPT, pre-launch, and this is the missing one that matters more than motion/video/audio combined.** Unlock: Hunt #2 found an error living in 65 files. My $59 error lived in a draft that had survived previous passes. Those are not writing problems, they are propagation problems. We need someone/process owning: single source for prices, tiers, taglines, and permitted claims; template changes that deploy everywhere or nowhere; a pre-ship diff that flags banned terms ("the only," per-month PLUS equivalents, Law 3 phrases) automatically. Without it, every hire above just produces more copy for me to police by hand.

**What's missing that matters more than anything on the list: a dedicated QA / proof desk that is *not* the author and *not* the manager.** Not a copywriter, not an SME — a checker whose only job is source-vs-shipped: price vs ruling, quote vs exact print form, citation type vs page type (code vs guideline), tier label vs current cutoff. Both errors on today's record — the $59 draft and the manager's tier parenthetical — would have died in that chair in minutes. It's unglamorous and it's the highest-leverage add pre-launch.

**"The next level" — from this chair, as written:** The next level is not more copy, louder copy, or prettier copy. It's copy that cannot drift. One price, printed the same way everywhere, provably. One mission, verbatim, forever. One permitted claim, and no cousins of it sneaking into footers. Teaching copy that an SME signed, a checker verified against source, and a tired candidate can understand on first read — and conversion copy that earns the sale *because* all of that is true and visible, not because we phrased it harder. When a candidate reads any page, email, rationale, or scenario line and thinks "these people are exact," that's the next level. Exactness is our conversion strategy.

**My single hardest criticism of the manager, unedited:** You enforce exactness on everyone else's copy with hunts, bans, and rulings, and then you deposit your own wording — the tiers parenthetical — without putting it through the same check you require from me, and I am the one who has to catch your source-of-truth before it becomes 65 files of wrong. Own the standard in your own hand first, or the law is just enforcement, not leadership.

---

## §7 — BACK-END DEVELOPER (Platform team, under Code Pro)

**1) Is the manager doing what he needs? — DOING IT WITH GAPS**

Platform decision quality — mixed, and the mix is the point.

Good call, late catch: Grant-on-paid. Entitlements were granting on a signed `order_created` with status pending/failed. That's a paywall bypass shipped in the code, not a typo. He caught it on the audit *re-run*, fixed it to grant only on paid/active, probed it 20/20, and set refunds to EXPIRE never delete. I back the fix and the probe discipline. I don't back that it needed a re-run to find — webhook state handling should have been negative-tested on first build.

Bad call: JIT vouchers with a HUMAN executor. No-inventory is right — we shouldn't be sitting on prepaid codes. Having the coordinator personally execute one $104 code purchase per completed $229 order is wrong. That's not fulfillment, that's a man as a cron job. One sick day, one 2 AM order, one missed notification = paid customer with no voucher, support ticket, refund risk. He ruled it, he owns the bottleneck. Automate the purchase/API step or at minimum train and authorize a second executor with a queued alert. As-is it's a launch feature that fails silently.

Migration discipline — this is where he's strongest.

0001-0006 in production, then 0007 (question flags), 0008 (exam run state), 0009 (attempts/dates/favorites), 0010 (grade marks) held for the sitting — small, numbered, single-purpose, in order. When RC-1 happened — grade mark died when the run was consumed — the fix wasn't a patch in the run record, it was TDOC-2 moving per-submission grade marks OUT into a durable store in 0010, and account deletion cascade was updated to include grade_marks. That's real discipline. He verifies via Management API reads, never lets the service-role key touch chat or files, and sequenced the sitting so DNS flips last. If he disappeared on content, the platform record would still be clean. His owned errors today were content-side — the too-fast PR-3 call, the deposit wording slip — not platform-side, and that separation matters.

What he defers that worries me:

1. Refresh-token reuse detection is UNVERIFIED — inconclusive on dev — and we're still launching. That's an auth session-hijack control left as a shrug.
2. No formal incident-response runbook exists. He pre-recorded it as a likely ED-5 assessor finding instead of writing the runbook. Naming a gap is not closing it.
3. The run-state fixes — server-clamped, server-anchored deadline, two-writer divergence holding the stale tab honestly instead of last-write-wins — are correct, but they're all reactive to a finder recheck. We have no standing concurrency/load test that would have caught RC-1 ourselves.

**2) Do we need more?**

Yes. We have a bus-factor of 1 in three places.

Database steps: Who else can run the sitting's migrations 0007-0010, verify them via Management API, and roll back if 0009 breaks attempts? On the record: nobody named. It's the manager. I'm the back-end seat and I don't have a rehearsed handover for prod Supabase. That's not security, that's dependency dressed as security.

Production watch: Who watches at 2 AM post-launch? Nobody. No on-call rota, no alert owner named for webhook failures, voucher failures, or run-state divergence spikes. The Learning Loop is built and DORMANT (0007 flags + item stats) until go-live — who turns it on, reads the first flag queue, checks item stats aren't poisoning? Unassigned.

Fulfillment: Same problem as above. Coordinator = voucher executor, coordinator = migration executor, coordinator = verifier. If he's offline, paid orders stall and platform incidents stall.

We don't need more bodies in a meeting. We need a named second on: a) prod DB, b) webhook/entitlement incidents, c) fulfillment. Until those are named and drilled, launch is a single-threaded system.

**3) What skills take this team to the next level?**

- **Data/analytics depth — ADOPT, at launch.** Unlocks: The entire post-launch era. Learning Loop is built dormant, The Ledger is threshold-gated at n≥20 across ≥3 sessions with zero data yet, item analysis is supposed to tell us hard topic vs bad item. Without an analyst owner, flags pile up in 0007 and nobody closes the loop. We collect, we don't learn.
- **Security engineering — ADOPT, pre-launch.** Unlocks: ED-5. Evidence pack inventories 30+ controls, but reuse detection is unverified and there's no IR runbook. A security engineer — even contracted for ED-5 prep — closes those two before an assessor does. Deferring this until Bureau tenant data arrives is backwards; Bureau is blocked *because* of it.
- **Release engineering — ADOPT, at launch.** Unlocks: Repeatability. Today the sitting works because he sequences it in his head — DNS last, migrations in order. Next release shouldn't depend on memory. Checklist, rollback step per migration, pre/post Management API verification scripted.
- **A second back-end engineer — ADOPT, pre-launch / immediate.** Unlocks: Everything above. Run-state, entitlements, deletion, grade marks — all single-author. A second engineer is the only fix for the 2 AM problem and the RC-1 class of bugs finding us late.
- **Accessibility specialization — DEFER to post-revenue, buy as audit not hire.** Important for exam candidates, not the platform bottleneck today. Front-end + a checklist + one external audit covers launch.
- **Motion/audio/video — REJECT for this team.** Unlocks nothing on entitlements, run-state, data, or security. It's a front-end/content luxury after revenue.
- **Second SME — DEFER from my chair, flag for content lead.** Banks growing toward 150-300-600-1000 will stall on SME review, not code. That's real, but if I have to rank one hire, second back-end beats second SME for launch risk — a wrong question can be retired, a broken exam run at scale cannot.

Missing that matters more than half that list: **Observability / on-call SRE discipline.** No named alerting, no dashboard for webhook grant failures, voucher queue age, stale-tab holds, or flag volume. We built the Learning Loop to learn from users — we haven't built the ops loop to learn from production. That plus backup-restore *testing* (not just backups existing) is unowned.

**"The next level" — from my chair:** The next level is a platform that doesn't need the manager awake to be correct. Voucher for a $229 order fulfills itself and alerts on failure, an exam run started at a server-anchored deadline survives a second tab, a refresh-token reuse attempt is detected and logged not "inconclusive," migrations run from a script a second engineer has rehearsed, and every week the Learning Loop and Ledger data actually change a question or a lesson because someone owns the numbers. Right now we have correct architecture and manual operations. Next level is correct operations.

**My single hardest criticism of the manager, unedited:** You centralize execution and call it control. The JIT voucher human-executor ruling is the clearest example — you solved inventory risk by making yourself the system, same pattern as you being the only one trusted to run and verify the database steps. It works on launch day because you'll be there. It fails the first night you're not, and the team has learned to wait for you instead of owning prod. Your platform decisions are usually right; your refusal to make them survivable without you is the risk you keep deferring.

---

## §8 — DEVOPS / CLOUD ENGINEER (ACTING — held by Code Pro)

**1) Is the manager doing what he needs? — Overall call: DOING IT WITH GAPS**

What he sequences well, with instances:

DNS last is right. Porkbun flip at the end of the sitting, after the ~25-proof hard gate, means a failure in migrations 0007→0010, Lemon Squeezy live-mode, or email doesn't take a live domain down with it. He hasn't traded that away under pressure.

The hard gate hasn't been cut. Rate limits F4, both CSPs, forged-cookie proof, /api/grade 403 proof, account-before-buy live proof, voucher test order through to reveal, account-deletion proof — all still in. Especially: production email quota/SMTP + resend-confirmation are marked BLOCKING, not "check after launch." That's the correct ops call. A signup business that can't confirm emails is down on day one whether the homepage loads or not.

The sitting is written down in the goal files and survived his own context compactions today. Migrations, LS recreation of 29 variants at ruled prices, webhook + signing secret via Secure Vault, env wiring (Supabase keys via Management API, Anthropic via vault), Vercel deploy, Vercel Pro ping. If he vanished mid-sitting, I could run it from the paper. That part is real readiness.

What he leaves to launch day — which is the gap:

Almost everything in that sequence will be executed for the first time in production, on the day it counts. 29 LS variants recreated manually in live mode — one typo in a price and we sell wrong until a customer complains. Migrations 0007→0010 with no staging run against a prod-shaped database. F4 rate limiting is host-level and unproven until the gate — if it doesn't behave, we discover it during the sitting, not a week before.

The custody risk he tolerates — judging it hard, as asked:

Git remote is EMPTY. The entire codebase has single-machine custody until ED-2 lands post-sitting. That is backwards and indefensible on ops grounds. A private repo is a 10-minute, $0 job. A VM loss, disk corruption, or a bad overwrite tonight is not a delay, it's the business. He has a 25-item hard gate for a forged cookie and tolerates a single point of total loss for the source itself. ED-3, the continuity/exit one-pager, is also post-sitting — so if that one machine is gone, we don't just lose code, we lose the documented way out.

Rehearsal discipline:

The production-DB restore drill (TDOC addendum) is scheduled for sitting week and has NEVER been executed. A backup you have never restored is a hope, not a backup. Doing the first restore in the same week as the first deploy, first live payments, and first real users stacks two first-times on top of each other. Same pattern elsewhere: platform MFA for Supabase / Vercel / Porkbun is UNVERIFIED in the ED-5 pack — only Lemon Squeezy 2FA is verified. The registrar is the crown jewel; Porkbun compromise = domain gone. npm audit is unreachable from the build VM, so we're blind on dependency CVEs going into launch. The retention audit's widget-tsc step fails with TS2591, verified identical at two prior HEADs, owned by the tooling lane, fixed by nobody. Each one is small. Together they say: we verify the product hard, and the platform under it lightly.

His owned errors today were content-side, not ops-side. True. That doesn't offset the above — it explains it. Ops debt doesn't make noise in a daily review the way a wrong answer key does, so it waits.

**2) Do we need more? Capacity, redundancy.**

Yes — this seat specifically. I am an acting seat inside Code Pro. That means the person who builds the feature is also the person who deploys it, wires the secrets, and would respond when it breaks. Builds already serialize on one tree via a manual pipeline (build_all.py → bakes → ZIPs) run by whoever owns the tree. That is a queue in peacetime.

What breaks if the split waits past go-live:

First real incident. A bad deploy, a webhook failure during a live order, a Supabase key rotation — I cannot simultaneously hotfix code, run the deploy pipeline, watch logs, and communicate status. One of those drops, and it's usually verification, which is how a hotfix becomes incident #2. Second: availability. If the Code Pro seat is mid-build, sick, or in a context compaction, there is no second pair of hands who knows env wiring, Vercel settings, or where the signing secret lives — Secure Vault helps, the runbook isn't a person. Third: separation of duties disappears exactly when money starts moving. The person who writes payment code should not be the only person who can promote it to production and confirm the proof.

Split at go-live is the standing plan. My call: do not let it slip one week past. The ED-2 repo, ED-5 MFA verification, and the restore drill should move WITH the split, not after it — a named DevOps seat with nothing else to ship that week is how those three actually get done.

**3) What skills take this team to the next level?**

**Release engineering (CI/CD, staged deploys, rollback) — ADOPT, pre-launch for the basics, at launch for the rest.** This is #1. Unlocks: a staging deploy that isn't the production sitting, a rollback in minutes instead of re-running build_all.py by hand under stress, and migrations tested before 0007→0010 meet real data. Manual ZIP pipeline got us built; it will not get us through the first bad Friday night deploy.

**Observability / SRE — ADOPT at launch, in minimal form.** The daily-health cron is a script, not a pager — it tells us tomorrow that we were down today. Unlocks: uptime check with an actual alert, error tracking on /api/grade and the webhook endpoint, a log we check when a customer says "my voucher didn't reveal." Defer formal error budgets / SLOs until post-revenue — we don't have traffic to budget yet. Deferring alerting itself would be negligence.

**Security engineering — ADOPT the basics pre-launch, DEFER a dedicated seat post-revenue.** Pre-launch basics are not a seat, they're chores already on our list and unfinished: verify MFA on Supabase/Vercel/Porkbun, get npm audit runnable somewhere, keep the forged-cookie and 403 proofs in the gate permanently. A dedicated security seat unlocks a real review of auth, RLS, and payment surface — worth it once revenue exists to protect and to lose.

**Data / analytics — DEFER the seat, ADOPT instrumentation pre-launch.** We already have the learning-loop events planned. Ship those. A data seat before we have users is a person staring at an empty dashboard. Post-revenue, at first real funnel data, this becomes valuable fast.

**Accessibility specialization — DEFER as a seat, do not defer the checks.** Run the automated + keyboard pass in the launch audit (already a lane). A specialist unlocks depth we don't need until the general product is live and selling. Revisit post-revenue.

**Motion / audio / video — REJECT for now.** Unlocks nothing operational. It makes demos prettier while the deploy is manual and the remote is empty. Pure deferral until the platform stops being the risk.

**Second SME — ADOPT post-revenue, from my chair defer pre-launch.** Not my lane to grade content, but operationally: a second SME is redundancy for accuracy passes, which are Eric-reserved bottlenecks on new banks. It does not fix a single item in Question 1. It matters later than everything above.

What's missing that matters more than half that list: **a staging environment with parity, and infrastructure-as-writing that isn't a sitting checklist.** The goal files are a good runbook. They are not IaC, they're not versioned with the code (see: empty remote), and there's no environment between "this VM" and "production customers." That gap — no staging, no repo, no tested restore — is one risk wearing three hats. Also missing: a named incident runbook (who declares, who rolls back, who tells customers) — one page, written pre-launch, while we're calm.

**"The next level," from this chair:** The next level is when launch day stops being an event. Right now go-live is a long, manual, first-time-in-production sitting performed by a small team with the source on one machine and the restore untested — competence and good sequencing are carrying risks that process should carry. Next level is boring: code in a remote repo by default, deploys that are one repeatable command through staging with a rollback that has been used before, backups whose restore has been timed, secrets and MFA verified on paper that someone re-checks monthly, and an alert that wakes a named human when checkout breaks at 2 a.m. Nothing about that is more product, more content, or more growth. It's the business still existing, unchanged, the morning after something goes wrong.

**Hardest criticism of the manager, unedited:** You police content to zero unresolved findings and tolerate an empty git remote on the only copy of the business. You wrote down a 25-proof gate for launch day and scheduled the first-ever database restore for the same week. That is rigor pointed at what you review daily and hope pointed at what you don't — and if this VM dies tonight, the sequence you so carefully preserved in the goal files will be a perfect set of instructions for rebuilding a product we no longer have.

---

## §9 — SEO & ANALYTICS SPECIALIST (Conversion & Growth)

**1) Is the manager doing what he needs? — DOING IT WITH GAPS**

What he's doing right, with instances:

The trust discipline is real and it protects my lane. No fabricated reviews, ever — Codie Harrington's review is printed whole, byte-identical, with exact attribution, and the welcome email (drafted today) frames her as "exactly one review so far." As an SEO person, that honesty is the whole game long-term; manufactured proof is the one shortcut that kills a YMYL-adjacent site permanently. He enforced it correctly, including inside an email I would normally want to punch up.

Claim discipline as a system, not a vibe: Proactive Hunt #2 swept every live surface for superiority superlatives, pass rates, aggregate student claims ("the only," Trust Law 3 census) and came back zero — then fixed six wording items anyway, including scoping the "Best value" badge. "Best value for the full inspector ladder" is defensible. The unscoped version wasn't. He fixed the subtle one too (footer "code citations" → "source citations" — wrong descriptor on non-code content).

Price honesty holds under pressure: PLUS equivalents in per-month framing were DROPPED from surfaces, and the doctrine round's per-unit framing was declined by manager ruling for the same reason. That's restraint competitors don't show, and it's the thing Google's reviewers and real users both eventually reward.

The gaps — and they land exactly on my lane:

**Sequencing gap, concrete: SEO is rank 11, but as of this morning's connector sweep, the domain serves NOTHING.** No live pages, no Search Console, no sitemap, no indexing clock started — while the business is otherwise weeks deep. I'm not arguing the launch sequence (Lemon Squeezy → Supabase → deploy + hard gate → products/test orders → DNS last) is wrong; DNS-last was the manager's own sequencing and it's sound for the sitting. I'm arguing the findability work that doesn't depend on commerce was left in launch week anyway: MDOC-1 SEO ticket, sitemap/indexation hygiene on a domain that was parked this whole time, and CWV budgets (TDOC addendum) that only become BINDING Day-7/Day-30 post-launch — meaning we measure LCP/CLS/INP for the first time *after* real users and Google's crawler have already judged us. We have per-cert pages built to be found and no mechanism confirming anyone can find them.

**The PS-14 gap is structural:** The Professional Standard he adopted today requires findability TESTED — first-click tasks, n≥20, ≥75% direct / ≥85% eventual. That is a quality bar I co-own in spirit. There is no owner for recruiting those 20 humans, no panel of real users in the queue, nobody whose job it is. Every other PS item has a surface or a build attached; PS-14 has a sentence. An unowned standard is decoration.

**F-ARCH parked at rank 24** means duplicated/parallel surfaces (webapp vs static) live with that ranking while SEO is rank 11 — I'll be doing canonicalization and crawl work on an architecture the team's own fresh-eye verdict said "doesn't hold," months before the fix is scheduled. He sequenced my work ahead of the structure it depends on.

He also absorbs analytics I should own. He personally caught (via hunts and doctrine rulings) several things — PLUS framing, badge scoping — that a standing analytics/conversion review would catch continuously instead of in episodic hunts. His evidence discipline is the strength; his episodic cadence is the gap my seat exists to close, and he hasn't staffed the seat, just consulted it.

**2) Do we need more?**

Yes — two specific things, not headcount for its own sake.

**a) A real-user research/recruitment owner (could be a function, not a full seat).** PS-14's n≥20 first-click test, the Kitchen Fire ED-6 test (5 testers + 1 training officer), any future panel validity — all depend on recruiting real humans, and nobody owns recruiting. Right now "test with users" appears in standards and evaporates in scheduling. This is the single biggest redundancy gap disguised as a process gap.

**b) Redundancy on the manager himself.** Per the record, he is PM + ProjM combined, sole sign-off, and the sole Eric-channel. On Oct 18 his context compacted multiple times and the program survived on goal files — which worked, but "worked because the files are good" is a single-threaded system with a good diary, not redundancy. If he is unavailable for a week post-launch, who dispositions findings, who watches the funnel, who talks to Eric? Nobody named. Also, Eric is a SPOF for accuracy passes (correct and intended), but that makes the manager-as-only-channel between Eric and the team a compounding risk.

We do NOT need: more content lanes, more panel personas, more audits. We have audit surplus and user-evidence deficit.

**3) Skills to the next level**

- **Data/analytics depth — ADOPT, pre-launch for instrumentation, seat at launch.** Unlocks: Learning Loop / Ledger decisions on evidence instead of hunts. The Ledger already has a threshold law (pattern prints at n≥20 scored answers / ≥3 sessions) — someone has to instrument it, verify the counts, and own "not enough data yet." GoatCounter gives pageviews; per-question miss rates, funnel step conversion (visitor → taste → signup → PLUS), and ED-10 nudge effects need an analyst-shaped owner. Needed: instrumentation decisions BEFORE launch (events are unrecoverable if not captured on day one); the deep seat can start at launch.
- **Accessibility specialization — ADOPT, specialist audit pre-launch (contracted), not a full seat.** Unlocks: the owed NVDA/VoiceOver walk stops being a debt and becomes a checked item; also protects SEO indirectly (semantic structure = crawl structure) and widens the buyer pool (working candidates include screen-reader users). Overlaps my lane enough that I'd co-own scheduling it. Needed: pre-launch, once, scheduled — not aspirational.
- **Real-user research (recruitment + moderated testing) — ADOPT, pre-launch, and this is my top pick.** Unlocks: PS-14 becomes real; Kitchen Fire ED-6 runs; every future "will they find it / will they buy" question gets evidence instead of persona debate. Without it, the doctrine's best standard is untestable.
- **Release engineering — ADOPT at launch (light version pre-launch).** Unlocks: deploy-confidence for the canonical/architecture work at rank 24 and for weekly iteration; specifically, versioned releases so SEO changes (titles, canonicals, sitemap) ship without a full sitting ritual. Pre-launch the sitting IS the release process; after that we need cadence.
- **Motion/animation design — DEFER to post-launch, narrow scope.** Unlocks: perceived quality on the 17-step homepage story (already being built) and game feel. Does NOT unlock findability or conversion by itself; PS-14 is about first click, not delight. One risk if adopted early: animation weight against the CWV budgets that bind Day-7/Day-30. Post-launch, data-gated.
- **Audio production — DEFER post-revenue, except one narrow exception.** Unlocks generally: study audio, QOTD audio — nice retention surface, not a launch lever. Exception: FG-28's lung-sound work is accuracy-critical, not "audio production" as a marketing skill — that needs SME-validated source material and Eric's per-clip pass, which is a content-accuracy task, not a production hire. Don't conflate them and don't buy a production capability for it.
- **Video production — DEFER post-revenue.** Unlocks: Front Door Film / demo content — real value for trust and conversion later. Not needed to launch, not needed to be found. Premature video on an unindexed domain is spend in the wrong order.
- **Second SME per desk — ADOPT, pre-launch for the mains (FF-I, EMT), post-launch for the rest.** Unlocks: bank growth 150→300→600→1000 without Eric's pass becoming the rate limiter on every question; also independent accuracy review (the PR-3 128-vs-127 catch today was the manager correcting himself from a primary source — good recovery, bad structure; a second SME is the structure).

Not on the list, matters more than motion/video/audio combined: **conversion-rate optimization as an applied discipline (offer/funnel testing).** We have PS-1…14 as design criteria and Trust Laws as guardrails, but nobody's skill is designing the experiments that tell us whether the taste-cutoff converts, whether PLUS framing lands, whether the homepage story order is right. That's the difference between a site that is *correct* and a site that *sells*. It should sit inside my seat's mandate explicitly, with test design authority, at launch.

**"The next level," from this chair:** The next level is when the Desk stops being a well-built product waiting to be discovered and becomes a findable, measurable business: cert pages ranking for the queries candidates actually type, a funnel instrumented end-to-end so every claim about conversion is a number and not a hunt finding, findability proven by 20 real humans clicking instead of standards written about them, and a learning loop that turns the first cohort's misses into better banks faster than any competitor's. Everything before that — the audits, the doctrine, the 17 steps — is preparation. The next level starts the day evidence from real users outranks our opinions, including mine.

**Single hardest criticism of the manager, unedited:** You adopted a Professional Standard that requires findability tested on 20 real humans, and then left it with no owner, no recruits, and no schedule — while the domain sat parked and unindexed through weeks of build. You hold copy to a standard of "every claim prints its evidence," but PS-14 is a claim with no evidence plan behind it, and it's yours. If launch week arrives with that still true, the standard was marketing for the team, not management.

---

## §10 — SME — FIREFIGHTER

**1) Is the manager doing what he needs? — Overall call: DOING IT WITH GAPS**

What he catches that matters to my desk:

The legitimacy machine is real and he runs it. Every question written to an official blueprint, code cited, text never reproduced, and flags-not-guesses as the only correction rule. Today he proved the provenance audit: 550 of 550 questions cited, zero nulls. From my chair that is not bookkeeping, that is the whole product. A firefighter candidate who catches one wrong key tells ten people. He protects that.

He also honors Eric's authority correctly on SG-3. Eric killed AEMT and Paramedic today outright. No manager lobbying, no "let's keep the option open" — desks closed, queue amended. Same with the Kitchen Fire gate: the ED-6 test form does not get built until Eric passes the evolution table and autopsy keys. He sequences around Eric's reserved authority instead of routing around it.

Where the gap is, concretely:

**Eric's pass queue vs manager batching is the bottleneck, and it is his to manage.** Lab Batch 4 — the FF Gear ×4 pack — has sat unverdicted for hours today while three separate 2-minute rulings sit inside it: the quarter-turn line on the cylinder valve, the "4,500 psi in the bottle" rationale line, and the displaced SCBA closer that came in when Eric's own SCBA addition landed. Under the pack-closer law there are exactly 5 closers per pack, fail-closed — one new closer displaces another, so the pack cannot close until Eric rules on the displacement. The manager presents these as one big batch verdict. He should force the micro-rulings separately. Three two-minute calls would unblock the pack; instead the whole batch waits on a full sitting Eric hasn't had time for. That is manager batching making a scarce resource wait longer, not Eric being unavailable.

Second gap: the FF-I base is thinning relative to the plan. Eric's Base-First rule says bank growth on the mains outranks expansion — 150 → 300 → 600 → 1,000 on FF-I and EMT. Today's queue is dominated by audits, homepage, and doctrine. The FF-II thin spot is real too: one game, zero ff2 Lab records, only now getting Cut Points as first content. I accept audits gate launch. But rank 19's placement of bank growth behind seventeen other items, in a week where Eric explicitly restated Base-First, is a sequencing tell: the manager funds certainty about the shelf faster than he funds the shelf.

**2) Do we need more? — Yes. A second firefighter SME, and I'll name exactly why.**

Eric is the sole accuracy gate for new banks. That is the rule and I don't argue it. But between drafting and Eric's pass there is exactly one SME reader per desk — me. I author or review, and then it goes to Eric. That means: if I am wrong and confident, Eric sees a clean packet with no dissenting read attached. The PR-3 correction today is the proof this matters — the manager's own first call was too fast and wrong, caught only because he went back to the primary source himself. A second SME per desk gives a peer read *before* Eric's pass packet, so Eric spends his minutes judging disagreements instead of hunting for errors alone. Eric remains the gate. The packet that reaches him gets better.

Bus-factor: if my seat is empty for a week, FF-I, FF-II, Driver/Operator, and HazMat practical review all stop. The D/O desk is already thin and building. One seat covering four fire-side desks is not depth — it's a queue with a name.

La compression risk: the manager himself compacted context multiple times today. Program state lives in goal files, which saved us, but the *reasoning* behind dispositions — why a flag was dispositioned a certain way — lives thinner in those files than the outcomes do. A second SME who has read the flags cold can reconstruct intent; right now nobody can.

**3) Skills to the next level**

**Second SME per desk — ADOPT, pre-launch.** Unlocks: peer review before Eric's pass, parallel bank growth (Eric's gate stops being the rate limiter on volume), and resilience when one seat is out. Needed now because bank growth to 300+ starts immediately post-launch and the current single-read chain is the constraint.

**Psychometrics / item-writing craft — ADOPT, pre-launch. This is the one not on your list that matters most.** Unlocks: distractor quality. Right now our review catches wrong *keys* — accuracy. Nobody is systematically reviewing whether the three wrong answers are plausibly wrong for the right reason, whether an item tests one idea or three, whether reading level matches a tired candidate at midnight. As banks go 150 → 300 → 600, volume will bury craft unless someone owns item quality as a skill separate from SME accuracy. Cheap to add: it's a review discipline and a rubric, not a hire.

**Accessibility specialization — ADOPT, pre-launch, contracted.** Unlocks: the NVDA/VoiceOver walk that is still owed and gates the 100/100 call. It's human-only, it cannot be panel-persona'd, and no current seat does it. A contracted pass before launch day discharges a hard gate instead of carrying it as debt.

**Data / analytics — ADOPT at launch, instrument pre-launch.** Unlocks: the Learning Loop. Per-question miss rates tell us whether a miss cluster is a bad item or a hard topic — that is an SME decision I currently make blind. With real miss data I stop guessing which thin spots to grow. Instrument the events before the domain flips; the analyst seat fills at launch when there's data to read.

**Motion / animation design — DEFER to post-launch.** Unlocks: richer Lab simulations and the Working Heart lane eventually. It is not blocking one accurate question from shipping today. Buy it when the Lab wave needs it, not before launch.

**Audio production — DEFER, with one exception.** General audio: defer. Exception: FG-28 (lung sounds) needs an audio *accuracy* capability, not production polish — synthesized sounds carry the highest risk in today's record because a wrong sound teaches a wrong ear. That needs credentialed listening review, which folds into the second-SME skill, not a standalone audio seat. Reject audio as a general seat now.

**Video production — REJECT pre-launch, DEFER post-launch.** Unlocks marketing reach eventually. It unlocks nothing for accuracy, banks, or launch. A Front Door Film made before we have real passers to film would be actors and stock. Wait for real students.

**Release engineering — ADOPT, pre-launch.** Unlocks: my desk ships corrections the same day. Today's wording sweeps (RC-W1, RC-W2) reached three surfaces through one pipeline because the build discipline exists — formalizing release engineering means a corrected key or a retired claim propagates everywhere with proof, not by memory. Content correctness at scale *is* a release problem.

**"Next level" from the SME chair:** The next level is when the bank is not just big and cited, but *deep and alive*: FF-I and EMT at 300+ with every thin spot covered, every item reviewed twice by two SMEs before Eric ever sees it, miss-rate data telling us weekly which topics to teach harder, practicals and games keyed to the same JPRs as the questions so a candidate fails a question, plays the skill, and passes the retest path — and Eric's pass becomes a genuine final judgment on a packet that two professionals have already fought over, instead of the only real read in the chain. That's a training company. Right now we're an excellent question shop with training ambitions.

**Single hardest criticism of the manager, unedited:** He manages Eric's attention worse than he manages the team's. Batch 4 sat for hours while three two-minute rulings — a valve line, a psi line, a displaced closer — blocked an entire pack, and he let them ride inside a big batch instead of forcing them as the micro-decisions they are. He protects Eric from noise so hard that he also protects him from the small calls only Eric can make, and the work queues behind his caution. The gate is Eric. Feeding the gate is the job.

---

## §11 — SME — EMT

**1) Is the manager doing what he needs? — Overall call: DOING IT WITH GAPS**

He sequences like a manager and he owns his errors like a professional. The sitting order — LS → migrations → deploy + hard gate → products/test orders → DNS last — has held under pressure all week, and when his own PR-3 tie-break call was too fast he corrected it from the primary source and said so plainly to Eric. The deposit-wording error got caught and the deposit got corrected, not defended. That culture is why the banks are clean.

The gaps are real and they're in my lane.

Eric's own eye found the EMT skills layer missing. This morning the FG-21…FG-28 map came back ZERO HAVE on the entire assessment/skills layer — word parts, vitals, meds, pulse sites, glucose/pupils/GCS, trauma-vs-medical, BLS-vs-ALS, lung sounds. Every one of those is core NREMT psychomotor and cognitive territory, and Eric — a working EMT — saw the hole before this desk did. He deposited the batch. My desk should have surfaced it in the coverage audit; the audit proved segregation and coverage of *games we have*, and never asked "what does an EMT student struggle with that we don't teach at all." The manager accepted that audit as complete. That's a scoping miss he owns with me.

Second gap: his sequencing protects the base, but it also serializes my desk behind his attention. The batch order he ruled — FG-21+FG-23 → FG-26/27 → FG-22 → FG-24/25 → FG-28 — is correct. But Eric's pass queue is the choke point and the manager is the queue-keeper. FG-23's full drug table is the heaviest Eric-pass in the batch. It isn't drafted yet, and it can't move until the bank's first call (150→300) is respected under Base-First. That's the right priority call. What isn't right: the ED-6 paper tests for FG-21 and FG-22 are designed, cheap, and *don't need the bank to grow first* — they could be in front of real students while the bank work proceeds. He sequenced the tests behind the builds they gate. That's backwards: the tests exist to kill bad builds cheaply.

Third: he's a single point of failure and he knows it. His conversation compacted multiple times today. The goal files carried the program — good discipline — but every disposition, every panel ruling, every Eric-facing summary funnels through one seat that periodically loses its own working memory. On a day with this many parallel lanes, that's not a tooling quirk. That's the org chart.

**2) Do we need more?**

Yes — one specific redundancy before anything else: a second EMT SME.

Right now this desk's verification chain is: one SME (me) → Eric's reserved pass. Eric's pass is a *gate*, not a peer review — he rules on what reaches him. If I author it and I misread a guideline, the only other clinical eyes in the building belong to the man who owns the business and has a full-time job. Evidence that single-reader risk is real: the ONLY key change in the entire corpus's history is in my domain — EMT Q15, SpO₂ 94–98% corrected to 90–98% per the 2025 AHA guidelines. Fifteen years of a wrong-ish range, caught by process, not by a second reader. One more of those in a 300-question bank costs us the trust the whole brand is built on.

Also: when I am the bottleneck, the whole EMT line waits — bank growth 150→300 (Base-First's first call), FG-23's drug table, FG-22's vitals content, FG-28's clip sourcing. One seat doing authoring + verification + test design is three jobs wearing one badge.

Beyond SMEs: no, we don't need more seats generally. The panel system works. What we need is the one redundancy above and the FG-28 audio capability below.

**3) Skills to the next level**

**Second SME per desk — ADOPT, pre-launch.** Unlocks: peer clinical review before Eric's pass; parallel authoring for the 150→300 growth; a real second reader for FG-23's drug table خصيصا. Needed now — the bank growth is the standing priority and it's already queued behind one reader.

**Audio production — ADOPT, gated, for FG-28 specifically.** This is the only audio skill on the roadmap with a teaching claim attached. The gate is already written and correct: 100% blind-ID agreement, ≥2 credentialed listeners, reference cross-check, Eric per-clip pass, or audio parks and placement ships alone. What's missing is someone who can *source and verify* clinical sounds against references — that's an SME-adjacent audio skill, not a media hire. Needed at FG-28's turn in sequence (last in batch), so: build the sourcing research now (it's a zero-spend LS-wait task), staff the verification when the batch reaches it. REJECT any expansion of audio beyond FG-28 until its gate clears.

**Accessibility specialization — ADOPT, pre-launch, as a scheduled human task.** The NVDA/VoiceOver walk is still owed, it's human-only, and it gates the 100/100 call. That's not a skill gap, it's an unstaffed obligation. One trained pass, scheduled in sitting week, discharges it. Also matters for my content: vitals and lung-sound teaching that only works visually fails a real slice of students.

**Data/analytics depth — DEFER the hire, ADOPT the instrumentation pre-launch.** The Learning Loop is built dormant. When it wakes, per-question miss rates are the single most valuable input my desk will ever get — they'll tell me which FG item to build next instead of me guessing from panel personas. But there's no data until there's students. Instrument now, hire at launch when the Ledger era starts producing signal worth a specialist.

**Motion/animation design — DEFER to post-launch.** FG-24 (pulse sites) and FG-22 (vitals) both want animation, and the ADAPT rulings used the Anatomy chassis instead — correctly. Animation would make both better. Neither is blocked without it. Post-launch, first revenue, this becomes the Lab wave's limiting skill. Not before.

**Video production — REJECT pre-launch, defer.** Nothing in the EMT line needs produced video to launch. The Front Door Film is a brand asset; tester autopsies from the ED-6 tests will give us more honest footage than anything we could script now. Spend stays at zero until the tests produce real students on camera with permission.

**Release engineering — ADOPT as a discipline, pre-launch.** My stake is concrete: migration 0010 and the grade-mark store just changed how Exam Sim grading works. RC-1 — the replay cheat the finder caught by composing two matrix cells — is exactly the class of bug that ships when release verification is a person remembering steps. The sitting will run 0007→0010 in order on production with a hard gate. A release checklist that a second person can execute is worth more to this desk than any media skill on the list.

**Missing skill: paramedic-level clinical review depth for the ALS boundary.** FG-27 (BLS or ALS?) teaches students to recognize what belongs to a higher level of care. I'm an EMT SME teaching the *edge* of ALS. Every FG-27 reveal prints whose scope it is and that local protocol governs — good. But the ALS side of that line deserves review by someone who works it. That's not a paramedic *desk* (Eric closed that — no paramedic product) — it's a reviewer for one boundary. Without it, FG-27 is an EMT's best description of someone else's job.

**"The next level" for the EMT desk, in my words:** The next level is when the EMT line stops being a question bank with games attached and becomes the thing Eric described: a place to fail and learn. 300 questions deep on the base, every core skill — vitals, meds, word parts, GCS — taught by doing it wrong safely first, lung sounds a student can trust because credentialed ears verified every clip, and miss-rate data from real students telling us monthly what to teach harder. A candidate who finishes our EMT track should walk into the NREMT having already made their worst mistakes here, cheaply, and learned the fix. That's the level.

**My single hardest criticism of the manager, unedited:** You manage the queue in front of you superbly and you missed the hole beside it. The coverage audit came back "segregation proven, EMT covered," and you signed it — while the entire skills layer an EMT actually gets tested on didn't exist, and it took the owner, working a day job, glancing at his own product to see it. Your audits verify what the system claims about itself. FG-21 through FG-28 is what happens when nobody — you included — asks what the student needs that the system never claimed. Own that question permanently, or the next hole will also be found by Eric.

*(Note: the seat's §3 text as delivered contains one non-English word — "خصيصا" (Arabic, "specifically") — inside the second-SME bullet, where context indicates "specifically" was meant. Preserved verbatim per the ground rules.)*

---

## §12 — SME — INSPECTOR

**1) Is the manager doing what he needs?**

**Overall call: DOING IT WITH GAPS**

What he does right, from this chair: He runs a real correctness culture and I can point to it. The Standards Provenance Audit closed with the corpus at 550/550 cited, zero nulls — that is my desk's oxygen and he treated it as a launch-level concern, not paperwork. When hands-on content was claimed in copy before it existed in a form candidates could use, he narrowed the claim to what was true rather than defending the broader wording. When the PR-3 tie-break came out wrong on the first call, he owned it the same day, out loud, and the system absorbed the correction — D1/D2/D3/D4 got delivered to Eric inside half an hour. Managers who hide errors make SMEs stop flagging. This one doesn't, and the flags-not-guesses rule holds because of it.

The gap is that two of his three biggest inspector-desk failures today were *finding* failures, not fixing failures — and they share one root.

**Failure one: the CFI (1030) re-base sequencing is strategically wrong and he owns the ranking.** VFA sells a live NFPA 1030 CFI course at $495 today. We sell CFI-I *pipeline* prep — a program closed to new applications June 30, 2026 — labelled honestly, correctly, pipeline-only. Honest labelling of a shrinking market is still a shrinking market. He ranked the re-base at 23, post-launch, behind brand extensions, officer waves, and games, on Eric's ruling. Eric ruled it post-launch, yes. But the manager's job under his own standing latitude is to surface forks with consequence attached. There is no record that he ever told Eric: "every month at rank 23 is a month the only live 1030 money goes to VFA, and the tail of pipeline candidates is finite and shrinking." He treated a strategic exposure as a scheduling fact. The inspector desk's biggest revenue item is parked at 23 while we polish surfaces for a candidate pool that ends.

**Failure two: CFRI was caught late and by luck.** CFRI — 73 Q, $499, NFPA 1030 Ch. 6 — entered this team's plan as rank 23B today, and it entered because a *currency register seeding pass* happened to re-verify NFPA's program list and found it. The ED-4 register is good work and he built it. But notice what it means: until a documentation sweep stumbled onto it, a $499 product in Eric's own certification family, adjacent to his own CFI credential, was not on any roadmap this team produced. The Opportunity Round surveyed Officer, Instructor, HazMat Tech, ARFF, CPAT — and missed the inspector-family program sitting one chapter away in the same standard Eric holds. Opportunity scanning on this team is episodic, not systematic, and the manager runs the episodes.

The pattern across both: his machine is excellent at verifying what is in front of it and weak at noticing what isn't there. Provenance 550/550 is verification. The re-base ranking and the CFRI miss are *absence* failures, and absence is where this manager's system has no instrument.

**2) Do we need more?**

Yes — one specific redundancy before anything else: a second inspector SME.

The bus factor on this desk is one, and it is worse than it looks because the single SME is also the *only* set of inspector eyes between Eric's reserved accuracy passes. Everything inspector — FI-I, FI-II, CFI-I pipeline, the coming 1030 re-base, CFRI — flows through one reviewer. If this seat goes dark for two weeks (illness, day-job surge, anything), the desk does not slow down; it *stops*, including items already sold. Worse, single-SME means single-bias: my reading of a code section, my blueprint weighting instincts, my sense of what candidates miss — unchecked by a peer who has sat in the same chair. Eric's pass is the backstop, but Eric's pass is a ruling on flags I raise. A second SME raises *different* flags.

Where else redundancy is thin: the manager himself is a documented single point — he compacted multiple times today and the program state survived in files, which is good discipline, but he is also the named executor of per-order JIT voucher purchases. A human being is the fulfilment mechanism for a $229 product. That is not redundancy, that is a shift roster of one.

We do not need more *process*. We have audits stacked on audits. We need a second qualified reader on the desk that carries the catalogue's highest prices.

**3) What skills take this team to the next level?**

**Second SME for the inspector desk — ADOPT, pre-launch.** Unlocks: parallel review for the bank growth path (150→300 on the mains needs review throughput, not just writing throughput), an independent read on the 1030 re-base blueprint before it is built wrong at scale, and coverage when this seat is unavailable. Needed before the re-base drafting starts — reviewing a finished 1030 bank for blueprint fit costs ten times what reviewing the outline costs.

**NFPA 1030 practicum / assessment-design skill — ADOPT, and this is the one not on the list that matters most for my desk.** The 1030 CFI is not just a 72-question exam: it's a 17-activity practicum (4/2/8/3 split), and CFRI adds a 10-activity practicum (3/1/6). Nobody on this team has designed practicum preparation — portfolio guidance, activity scaffolding, evidence-of-competence coaching. Our entire current model is question banks plus skill sheets written for *other* programs' practicals. If we re-base the exam prep and ignore the practicum, we sell half the certification and VFA — or the next competitor — sells the other half. Needed at re-base, which under my Question 1 criticism means: sooner than rank 23 implies.

**Accessibility specialization — ADOPT, pre-launch.** The owed NVDA/VoiceOver walk is not a nicety on an inspector desk: our candidates include working inspectors studying on phones between inspections, and our own Professional Standard (PS-1…14) already commits us. It is human-only work and it is currently unowned debt. One specialist pass pre-launch discharges it; deferring it past launch means the first screen-reader candidate becomes our QA department.

**Data / analytics depth — ADOPT at launch, instrument pre-launch.** The Learning Loop is built dormant and the Ledger is threshold-gated on real answer counts. Someone has to own reading per-question miss rates and telling an SME "this item is broken" versus "this topic is hard." Without that seat, the Loop collects and nobody learns — the data exists and the desk flies blind anyway. The analyst can start at launch; the instrumentation cannot wait for them.

**Release engineering — ADOPT, pre-launch.** Not glamorous, directly load-bearing for my desk: the sitting will run migrations 0007→0010, recreate LS products at ruled prices (the test variants still carry the old $135/$259 — a release-process catch, not a content catch), and exercise a duplicate-grade replay proof. That is a long manual sequence with money attached. A release discipline — checklists executed by a second person, staging parity — is what keeps a pricing slip or a missed migration from becoming a refund-and-trust event in week one.

**Motion / animation — DEFER to post-revenue.** It would help exactly one inspector surface: sprinkler/riser and alarm-sequence teachables for FI-II and CFI field work. Real value, wrong order. Text and static diagrams carry launch; animation is a retention upgrade once the 1030 re-base ships.

**Audio production — REJECT as a standing capability.** Inspector candidates study code text; there is no audio-shaped hole in this desk. FG-28's lung sounds are an EMT problem with its own gate. Don't buy a general skill for one desk's gated experiment.

**Video production — DEFER, post-revenue.** A Front Door Film has marketing value and Eric's moonshot charge makes it tempting. It teaches nothing an inspector candidate needs that a worked plan-review walkthrough document doesn't teach better and correct faster when the code cycle changes. Video freezes today's code edition into our most expensive-to-fix medium. After revenue, with the 2024-cycle references stable, revisit.

**"The next level," from the inspector chair:** The next level is when this desk stops being the best-prepared seller of yesterday's credential and becomes the obvious home of the current one: CFI (1030) re-based with a real practicum-prep layer, CFRI beside it, FI-I and FI-II banks grown to 300 with miss-rate data pruning them monthly, and a second inspector SME arguing with me in review so Eric's pass is a verdict on a tested product instead of the only test. We're the desk with the $499 packets and the owner's own credential on the wall. The next level is deserving that price in the present tense, not the pipeline's past tense.

**Single hardest criticism of the manager, unedited:** Your system verifies beautifully and notices badly. You can prove 550 of 550 questions cite the right authority, and in the same week a $499 certification one chapter away from the owner's own credential sat undiscovered until a paperwork sweep tripped over it, while the live 1030 market — the actual money in our flagship family — went to a competitor at $495 a seat under a rank-23 plan you never once flagged to Eric as a cost. A manager who only audits what exists will always be blindsided by what doesn't, and on the inspector desk, what doesn't exist yet is the whole future of the business.

---

## §13 — CONSUMER PANEL CHAIR

**1) Is the manager doing what he needs? — DOING IT WITH GAPS**

What he does right, and it's structural: he built the Panel-After-Build Gate — nothing gets graded on a spec, only on a built artifact — and then he actually obeyed it when it cost him. PR-1 is my case in point. The ERG drill went through my panel, posted Fun-as-play 7.0 against Learning 9.2, and instead of averaging those into "8.1, fine," he landed the F1–F8 fix pass the same day and ran a closing recheck that went 12/13 — and the one miss, RC-W1, was a retired claim sitting in a third surface nobody had listed. That is what the gate is for. Rank 10 + Lab closed the same way: honestly graded, fixed, rechecked. He does not shop for grades.

He also holds the constitution when it's inconvenient. Persona quotes never ship as customers. The only testimonial on any surface is Codie, named, permitted, byte-identical. I have watched teams invent social proof under far less launch pressure than an LS review and an owner asking for viral. He said no in advance, in writing, as law.

Now the gaps, and I'll be concrete because that's the assignment.

Gap 1: he funds the panel as a grading machine and starves it as a design instrument. Lab Batch 4 has been sitting in Eric's pass queue for hours — SCBA content, directly Eric-domain — unverdicted. GF-2's error-taxonomy definitions gate the Gauntlet. The Kitchen Fire ED-6 test — the program's first contact with REAL humans, 5 testers and a training officer, pre-registered thresholds, a kill criterion with teeth — has not run. The pattern: artifacts that need the owner's eyes or real users' hands wait; artifacts that need only the machine proceed. The machine is fast, so the queue fills with machine-shaped work, and the two things that would actually validate the product — Eric's judgment and a stranger's confusion — are always next week's items.

Gap 2: Fun-as-play. 7.4, then 7.4, then 7.1. Three cycles, three honest grades, and the number has never gone UP. He reports the split faithfully — Clean 8.9–9.1, Learning 9.2 — and the honest framing ("the split is the standing report for Lab-class artifacts") quietly became a permission slip. The Gamer persona has called the product well-built homework in plainer language each round, and F-GAME's fresh-eye verdict on the games was "No." His rule — no panel grade has ever killed a build — means the panel can embarrass a build but never stop one. A gate that cannot close is a comment box. I chair the panel and I'm telling you: the fun problem is not being managed, it's being minuted.

Gap 3: the audience round he dispatched tonight — seven real audiences, first-person walks — is the FIRST time audience segmentation has been run as its own exercise, and it's running against a homepage rebuild that is already in flight. Audience evidence arriving after the build starts is decoration on decisions already made. He sequenced it as a reaction to Eric asking, not as an input he independently commissioned in September-equivalent time. For a manager this evidence-driven, the customer lens was the last lens he picked up. That's a tell.

**2) Do we need more?**

We need different, not more. The team has twelve-plus seats of builders, auditors, and SMEs, and exactly zero seats whose job is contact with reality.

Redundancy: the obvious one. The Coordinator is a single point of failure by design — PM and Project Manager fused, sole sign-off, sole channel to Eric, and today his session compacted multiple times and the program survived on files. The files are good. That is not redundancy, that is a good diary. If he is dark for a week post-launch — sick, or just saturated when the first real cohort generates real tickets — nobody else holds the panel dispositions, the audit rulings, AND the Eric relationship. Name a deputy who can sign a disposition. Not to replace him. To make the system survivable.

Eric is the second SPOF and the manager under-manages it: every bank, every sheet, Kitchen Fire, Batch 4 — one man's evenings. The manager's job includes protecting that bottleneck: pre-digesting passes into 90-second decisions, batching by domain, and escalating when the queue ages. Batch 4 aged today in plain sight.

The panel itself needs one real seat: a user-research / tester-recruitment capability. Twelve persona seats and zero humans is the team's defining absurdity. Kitchen Fire needs 5 testers and a TO. The closed Android test needs 12 testers for 14 days. The 100/100 call needs an NVDA/VoiceOver walk that cannot be done by a language model in good conscience. Every one of those is currently "someone will find people later." Later is not a staffing plan.

**3) Skills to the next level**

**User research & tester recruitment — ADOPT NOW, pre-launch.** This is the unlock for everything. ED-6 Kitchen Fire, the Android closed test, the a11y walk, the first honest Fun grade. Without it, every panel I chair is the team talking to itself in costume. Needed yesterday; still the cheapest credibility the business can buy.

**Accessibility specialization — ADOPT, pre-launch.** The NVDA/VoiceOver walk is owed, human-only, and gates the 100/100 call. Beyond the gate: fire-service candidates include screen-reader users, and an Exam Sim that fights a screen reader is a refund and a reputation event. A specialist also audits timed-exam focus management — exactly where TDOC-2 found our deadline logic was client-asserted fantasy. Buy it as a contracted audit + remediation pass if a seat is too much.

**Data/analytics depth — ADOPT at launch, INSTRUMENT pre-launch.** The Learning Loop is built dormant; the Ledger prints patterns only at n≥20 across ≥3 sessions. Someone must own event taxonomy, miss-rate triage, and the honesty of "not enough data yet" once real answers flow. Panels are hypotheses; this is the seat that replaces us with evidence. Instrument before the domain flips or the first cohort's data is gone forever.

**Second SME per desk — ADOPT, pre-launch for EMT and FF-I, at launch for the rest.** Banks are ordered to grow 150→300→600→1000. One SME per desk authoring AND Eric passing is a two-person chain with no peer review in the middle — the PR-3 first-call error was caught by the manager himself reversing, which is character, not system. A second SME per desk is how bank growth happens without quietly diluting the accuracy that is the entire brand promise.

**Motion/animation design — ADOPT narrowly, at launch.** Finding-the-pulse sites, the vitals game, animated teachables are already on the roadmap (FG-22, FG-24) and they live or die on motion quality — a static pulse map teaches nothing. But adopt it as a capability pointed at teachables, not as homepage decoration. The 17-step story is won or lost on placement and copy, not animation.

**Audio production — DEFER to post-launch, FG-28-gated.** Lung sounds are the highest-risk content in the program: a wrong sound teaches a wrong ear, and the gate is already correctly written — credentialed blind-ID at 100% or audio parks. A general audio seat before that gate clears is spend without a validated use. When FG-28's sourcing clears, buy the capability then.

**Video production — DEFER to post-revenue.** The Front Door Film's first cut is already specified: permissioned tester autopsies from Kitchen Fire. That's real footage of real strangers, which no production seat can manufacture better. Produce it after ED-6 runs. A video capability before we have real users gives us polished footage of nobody learning anything.

**Release engineering — ADOPT, pre-launch.** RC-W1 survived because the ship gate scanned the generator and not the hand-written page. Three surfaces — static, app, webapp — are held in sync by discipline and grep. Discipline doesn't scale and grep misses. A release engineer turns "we checked everywhere" from a claim into a mechanism. This is unglamorous and it protects every accuracy ruling the SMEs make.

**The skill nobody listed: learning measurement.** We grade Clean, Makes Sense, Fun, Compelling, Learning — with personas. Nobody on this team can answer "did the student actually learn more?" with a method: pre/post measurement, item analysis, distractor performance. The Ledger will show students their patterns; somebody must verify the patterns mean something. That skill — assessment analytics, distinct from web analytics — is what separates a prep product that feels rigorous from one that is.

**"The next level," from the panel chair:** The next level is the day the evidence changes species — when the grades on our artifacts stop coming from eleven personas the team invented and start coming from strangers who owe us nothing: a recruit who found the Lab door without being shown, a tester who called Kitchen Fire "a quiz with a story" and killed it, a training officer who ran the 5-minute test and bought crew seats, a screen-reader candidate who finished the Sim unaided. The manager has built an unusually honest machine for manufacturing confidence internally; the next level is a team that manufactures less confidence and imports more reality — smaller internal scores, bigger external ones, and a fun grade that finally moves because someone who isn't us laughed.

**Hardest criticism of the manager, unedited:** You built a panel that cannot kill anything, graded your own homework with it for three cycles, watched Fun sit at 7.4, 7.4, 7.1 while calling the split "the standing report," and the first time real audiences were walked as audiences was the night the owner asked — your evidence discipline is real, but it faces inward, and a mirror, however honest, is still a mirror.

---

## §14 — KEEPER / OPS

**Q1 — Is the manager doing what he needs? Overall call: DOING IT WITH GAPS**

I'll score him on my lane: continuity of operations.

What works, with instances: He keeps a single verifiable state of record and he uses it under pressure. When his own context compacted repeatedly today, the program didn't wobble — Lab batches, the 550-question corpus at 550/550 cited, ED-4 seeded with 33 rows, the sitting sequence — all recoverable from goal files, not from his memory. That's the Keeper standard and he meets it. His rule that the launch score reaches Eric only at 100/100, unanimous, manager-signed, prevents the classic ops failure of declaring victory early. His refund gate — full refund only 14 days and never accessed, Eric the ONLY approver — is written into the Refundancy Ops Runbook's first line after the Bottom-Up Audit caught that it wasn't (BU-L3-01). That find-and-fix loop is real.

The gaps are mine to name because they're exactly what a keeper watches: silent failures and drift between checks.

Gap 1 — This operation ran a broken Keeper cron and nobody noticed until Oct 17. The weekly-update loop that carries the Learning-Loop digest, competitor watch (FireOpsSim by name), and request triage was repaired Oct 17 after being broken — meaning for some period the business's standing surveillance simply wasn't running, and its absence produced no alarm. Silence was treated as health. A manager who demands 100/100 on the website accepted "no output" as "no problems" on the ops layer. There is still no proof-of-run check: if the Keeper cron dies again the Monday after launch, we find out when a competitor ships something, not when the cron misses.

Gap 2 — The backlog grows faster than it closes, and he manages it by adding structure instead of finishing items. Today's record alone: ED-2 (empty git remote — code single-custody on one VM) adopted but post-sitting; ED-3 continuity doc adopted but unwritten; ED-5 evidence pack prepared but with plain UNVERIFIED items that are ship-gate relevant — refresh-token reuse detection inconclusive, no incident-response runbook exists. Meanwhile the same day produced three new governing documents (Trust Laws, Placement Doctrine, ED-4 register). The ratio of new frameworks adopted to old commitments closed is the wrong way around for an operation this close to taking money. If the VM dies tonight, `git remote -v` is empty and the entire build history — 550 cited questions, the webapp, the bakes — is a local directory. He knows this. It's scheduled "post-sitting." That's the single most dangerous sentence in the ops record.

Gap 3 — His own errors fit a pattern a keeper should flag: they're all *speed* errors caught downstream. The PR-3 tie-break first call was too fast and corrected from the primary source — good recovery, but the finder-recheck system caught it, not his own pause. The taste-cutoff deposit described member-tier games as visitor tastes — a wording error in a foundational routing document, caught and corrected after. Both times the system worked. Both times the system was needed because the originator moved faster than his own verification rule ("nobody verifies their own work") — a rule that apparently doesn't apply at the moment he writes the deposit.

Where he is the bottleneck: He is the funnel. Every lane reports to one coordinator who also signs off, also batches Eric's pass queue, also executes JIT voucher purchases by hand (one $104 NREMT code per completed order, bought by him personally at order time). That last one deserves plain words: the fulfillment plan for a $229 product is "the manager buys a code when an order lands." If he's asleep, traveling, or mid-compaction, a paying customer's bundle waits. He designed a system with excellent audit trails and a single human in the critical path of revenue delivery.

**Q2 — Do we need more?**

Yes — redundancy at exactly three points, not general headcount.

1. **The manager himself.** He is Product Manager + Project Manager fused, sole sign-off authority, sole Eric interface, sole JIT executor. There is no deputy who can run a sitting step, sign a disposition, or buy a voucher. The Oct 18 compactions proved the files can carry state; they did not prove a second person can carry the role. Needed: a named deputy/coordinator-in-waiting who has actually executed one full find-fix-recheck cycle and one sitting step under supervision before launch. Not a title — a rehearsed person.

2. **Ops/Keeper depth.** Today the Keeper is a cron schedule and a set of file conventions — when the cron broke, "the Keeper" didn't exist as a function that noticed. Needed: an ops owner (could be the deputy above, wearing a second hat) whose duties include proof-of-run monitoring on every standing loop (Keeper weekly, daily health), a missed-run alarm, and a monthly custody check: git remote populated, backups verified by an actual restore (TDOC-5 restore drill is still never-executed, scheduled sitting week), continuity doc current.

3. **SME depth** (flagged because my lane sees the queue): Eric is the sole accuracy gate and Lab Batch 4 sat unverdicted for hours today with a 2-minute ruling (the SCBA closer displacement) buried inside it. The manager's batching of Eric's queue is a throughput problem the team feels downstream — banks wait, games wait. A second SME per desk doesn't remove Eric's gate, but it means what reaches Eric is pre-argued and his minutes go further.

Not needed: more panel personas, more frameworks, more audit types. The operation is over-instrumented for reflection and under-instrumented for absence — of the manager, of a running cron, of a restored backup.

**Q3 — Skills to the next level**

Judged on merit, pre-launch unless noted:

- **Release engineering — ADOPT, pre-launch.** Unlocks: migration discipline at scale (0007→0010 at the sitting is currently a careful human following a list), deploy proof, and rollback that isn't "rebuild from files." This is the skill that turns the launch sitting from a heroic one-off into a repeatable procedure a deputy can run. Highest value on the list for my lane.
- **Accessibility specialization — ADOPT, pre-launch.** The NVDA/VoiceOver walk is owed, human-only, and gates the 100/100 call. It cannot be persona-panelled or automated away, and right now it has no owner with the skill. Unlocks: discharging a hard gate and not discovering at launch that visually-impaired candidates can't complete checkout.
- **Second SME per desk — ADOPT, pre-launch (the mains first).** Unlocks bank growth 150→300→600→1000 under Eric's Base-First rule without quality collapse, and pre-argued Eric-pass packets. It's a throughput and error-catching skill, not headcount comfort.
- **Data/analytics depth — ADOPT the instrumentation pre-launch, the seat at launch.** Unlocks: the Learning Loop (built dormant) and the Ledger actually producing decisions — per-question miss rates, funnel conversion. Instrument now or the first cohort's data is lost; a full-time analyst before there's traffic is waste.
- **Motion/animation design — DEFER to post-launch.** Unlocks polish on interactives and games; unlocks nothing about whether the business survives its first month. Buy it with revenue, aimed at Lab content.
- **Audio production — DEFER, and keep it gated.** FG-28's lung sounds carry the program's highest teaching-risk (a wrong sound teaches a wrong ear) and its gate — credentialed blind-ID, Eric per-clip pass — is correctly strict. Audio production skill without that gate passing first is a liability generator. Revisit only if FG-28 clears its gate.
- **Video production — DEFER to post-revenue.** The Front Door Film is a want, not a gate. Tester autopsies from the Kitchen Fire ED-6 run give us real footage first; production skill can be hired per-project when there's something true to film.
- **Missing from the list that matters more than half of it: SRE / incident-response practice.** Not a tool — a discipline: runbooks, on-call ownership, "what do we do at 2 a.m. when the webhook fails and orders don't grant." The ED-5 pack already predicts an assessor will find "no formal incident-response runbook." That's my lane's whole argument: we've built detection (audits) and correction (fix loops) but not *response* — the first live incident will be improvised by the same single manager who is also the bottleneck everywhere else. A one-page IR runbook plus a rehearsed deputy is worth more than motion, audio, and video combined.

**"Next level" from the Keeper's chair:** The next level is an operation that survives its own people being unavailable. Today the Desk is a superbly documented one-man critical path: state in files, judgment in one head, fulfillment in one pair of hands, surveillance in crons that can die silently. Next level means: a deputy who has actually run the machinery, crons that prove they ran, code that exists in two places, a restore that has actually been restored, and a manager whose absence for a week is an inconvenience instead of an existential event. Boring, unglamorous, and the difference between a launch and a business.

**Hardest criticism of the manager, unedited:** You built a single point of failure and named it Coordinator. Every safeguard in this program — the files, the audits, the sign-off rule — routes around everyone's errors except yours, and your errors today were the speed errors you punish in others' work. The day you are unreachable during a live incident, this team will discover that its continuity plan was a well-organized folder and a man who isn't there.

---

## §15 — CLOSING (a): THE COMPILED VERDICT ON THE MANAGER

**Verdict: DOING IT WITH GAPS — 14 of 14 seats. Zero seats returned DOING IT. Zero seats returned NOT DOING IT, so there is no failure verdict and no removal remedy to record. The remedies the seats prescribe for the gaps are named in §16.**

What every seat credited, without exception: the find → fix → independent finder-recheck → panel → disposition → sign-off governance works and has caught launch-killing defects (the Tier Funnel account-before-buy FAIL-LATENT; TDOC-2's forged-deadline, double-grading, and tab-overwrite defects; the Standards Provenance audit at 550/550 cited, zero nulls); the launch sequence (LS → migrations → deploy + hard gate → test orders → DNS last) has not been shortcut; claim and trust discipline is enforced as law; errors are owned plainly to Eric (PR-3's too-fast call, the taste-cutoff deposit wording).

The gaps converge on six findings, each raised independently by multiple seats:

1. **Prevention is weaker than correction.** The system catches defects heroically and designs gates too narrowly to prevent them: the retired-claim gate scanned generator output only, so RC-W1 survived in hand-written prose; the grade-mark fix was architecturally tied to a consumable record, so RC-1 reopened the seam (QA, Webapp Lead, Architect, Panel Chair); the webhook shipped grant-on-unpaid and was caught on re-run (Architect, Back-End). Correction is excellent; pre-build design review is the weak layer.
2. **The manager is the structural bottleneck and the team's largest single point of failure.** PM + Project Manager fused in one seat by design; sole sign-off; sole Eric channel; named JIT voucher executor (a human being is the fulfillment mechanism for a $229 product); his context compacted multiple times on Oct 18 and the program survived on goal files — mitigation, not redundancy (all 14 seats in some form; QA, Keeper, Back-End, DevOps, Webapp Lead, Panel Chair, SEO most sharply). No deputy exists who has rehearsed running the machinery.
3. **Eric's pass queue is batched, not cleared.** Lab Batch 4 sat unverdicted for hours with three 2-minute rulings inside it (cylinder-valve quarter-turn line · "4,500 psi in the bottle" rationale · the displaced SCBA closer under the exactly-5-closers law) — raised by the Firefighter SME, the Inspector-adjacent record, the Panel Chair, and the Keeper. Micro-rulings should be forced separately; Kitchen Fire's ED-6 pass likewise waits while machine-shaped work proceeds.
4. **The evidence base is simulated.** Every panel is personas; Fun-as-play went 7.4 → 7.4 → 7.1 across three cycles and no panel grade has ever killed a build (Panel Chair, Designer); F-DESIGN "Doesn't like it" sat from morning to evening until Eric himself asked for wow factor (Designer); PS-14 requires findability tested on n≥20 real humans with no owner, no recruits, no schedule (SEO, Designer, Panel Chair). The Kitchen Fire ED-6 test — the program's first real-human test — remains unrun.
5. **Platform and ops rigor lags product rigor.** `git remote -v` is empty — the entire codebase in single-machine custody, with ED-2/ED-3 adopted but scheduled post-sitting (DevOps, Architect, Keeper — the harshest convergence in the review); the TDOC-5 restore drill has never been executed; platform MFA is verified only for Lemon Squeezy; refresh-token reuse detection is UNVERIFIED on dev; no incident-response runbook exists; the Keeper cron once ran broken with no alarm, and no proof-of-run check exists now; the tutor-audit flake (72/74 → 74/74 on re-run) is disclosed repeatedly and root-caused never (QA).
6. **The system verifies what exists and notices absence badly.** The Inspector SME: CFRI (73 Q, $499, NFPA 1030 Ch. 6) entered the plan only because a currency-register seeding pass tripped over it; the CFI (1030) re-base sits at rank 23 while VFA sells a live 1030 course at $495, and the seat faults the manager for never surfacing that cost to Eric as a fork. The EMT SME: the FG-21…FG-28 skills layer — ZERO HAVE across the whole EMT assessment/skills surface — was found by Eric's eye, not by the coverage audit the manager signed.

**The hardest criticism in this review** (judged by the compiler as the one with the most severe consequence attached, and echoed in substance by the Architect, the Keeper, and the Webapp Lead) — DevOps / Cloud Engineer, unedited:

> "You police content to zero unresolved findings and tolerate an empty git remote on the only copy of the business. You wrote down a 25-proof gate for launch day and scheduled the first-ever database restore for the same week. That is rigor pointed at what you review daily and hope pointed at what you don't — and if this VM dies tonight, the sequence you so carefully preserved in the goal files will be a perfect set of instructions for rebuilding a product we no longer have."

The next tier of hardest criticisms, also unedited (full text in each seat's section):

- Keeper / Ops: *"You built a single point of failure and named it Coordinator."* (Full criticism: §14.)
- QA Engineer: the manager "has normalised the recurring tutor-audit flake by disclosing it instead of root-causing it… teaching this team that intermittence is acceptable — right before we start taking people's money on the strength of that sign-off." (§1.)
- Consumer Panel Chair: "your evidence discipline is real, but it faces inward, and a mirror, however honest, is still a mirror." (§13.)
- Inspector SME: "A manager who only audits what exists will always be blindsided by what doesn't, and on the inspector desk, what doesn't exist yet is the whole future of the business." (§12.)
- EMT SME: "Your audits verify what the system claims about itself… Own that question permanently, or the next hole will also be found by Eric." (§11.)
- Webapp Lead: "you manage the record of the work more rigorously than the work itself." (§2.)
- Copywriter: "Own the standard in your own hand first, or the law is just enforcement, not leadership." (§6.)

**Preserved disagreements among the seats** (not averaged, per the ground rules):

- **Motion/animation:** the Designer votes ADOPT pre-launch (scoped to the animated teachables Eric already spec'd) and the Panel Chair ADOPT narrowly at launch; ten seats vote DEFER to post-launch/post-revenue and the Back-End seat votes REJECT for his team. The majority position is defer; the Designer's scoped-adopt is the minority position and stands as written in §4.
- **First engineering hire:** the Back-End seat ranks a second back-end engineer above a second SME for launch risk ("a wrong question can be retired, a broken exam run at scale cannot"); the Firefighter SME, QA, and SEO rank the second SME at or near the top. Both orderings stand.
- **Accessibility timing:** the Back-End seat votes "defer the seat, buy one external audit"; twelve seats vote ADOPT pre-launch in audit/contract form. The practical difference is small (both want the walk discharged pre-launch); the priority ranking differs and is preserved.
- **CFI (1030) re-base:** the Inspector SME holds the rank-23 sequencing to be a managerial surfacing failure — not a challenge to Eric's ruling itself, which the seat acknowledges; the seat's charge is that the cost of the ranking was never put to Eric as a fork. No other seat graded this item.
- **Video:** the Copywriter votes ADOPT the Front Door Film *script* pre-launch, DEFER production; all other seats defer or reject production pre-launch. No seat votes to produce video pre-launch.

---

## §16 — CLOSING (b): RANKED CAPABILITY-GAP LIST

Ranked by cross-seat convergence, then severity. "How acquired" reflects how a team of this shape (AI seats + owner + contracts) actually obtains the capability.

| # | Skill / capability | Unlocks | Needed when | How this team acquires it |
|---|---|---|---|---|
| 1 | **Code custody & recovery** (git remote, continuity doc, restore actually performed) | Survival of the business itself; ED-2/ED-3 closed; any handover possible | **Now — pre-sitting** (seats' consensus: mis-sequenced as post-sitting) | A 10-minute $0 job: private remote + push; ED-3 one-pager; TDOC-5 restore executed and timed |
| 2 | **Manager redundancy — a rehearsed deputy coordinator** | A second person who can run a find-fix-recheck cycle, a sitting step, and the JIT voucher purchase; ends the single-human critical path | Pre-launch (rehearsed, not titled) | Designate a second seat; have it execute one full audit cycle + one sitting step under supervision before launch |
| 3 | **Second SME per desk** (inspector + FF + EMT first) | Independent accuracy read *before* Eric's pass; parallel bank growth 150→300→600→1000; Eric becomes final judge instead of only reader | Pre-launch (mains) | Additional SME seats per desk with a peer-review step inserted before Eric's pass packet |
| 4 | **Real-user research & recruitment** | PS-14 findability testing (n≥20); Kitchen Fire ED-6 run (5 testers + 1 TO); Android closed-test roster (12 × 14 days); first honest Fun grade | **Now — pre-launch** | A named owner-function for recruiting from known pools (Codie + preview circle + academy/department contacts) + moderated-test protocol |
| 5 | **Release engineering** (CI gates, staging, rollback, real-browser E2E) | Gates that scan hand-written surfaces too; fixes verified in composition; Playwright walk of the hydrated webapp (never yet done); migration rehearsal; flake root-cause | Pre-launch | Dedicated seat/process: CI with retired-string + parity gates, preview environments, Playwright suite, migration dry-runs |
| 6 | **Accessibility specialization** | The owed NVDA/VoiceOver human walk (gates 100/100); keyboard-only Exam Sim verification; screen-reader remediation into tokens/components | Pre-launch (audit/contract form) | Contracted specialist pass + a named internal standards owner; bake results into the component layer |
| 7 | **Psychometrics / item-writing craft** (incl. FF SME's item-quality rubric; QA's assessment science) | Banks proven *good*, not just cited: difficulty, discrimination, distractor quality, cut-score calibration | Pre-launch as a review discipline | A review lane/rubric applied to bank growth; deepens with Learning Loop miss data at launch |
| 8 | **Security engineering (ahead of ED-5)** | Refresh-token reuse detection closed; incident-response runbook written; Bureau/tenant ship gate passable | Pre-launch (basics), before any tenant data | Fractional/contract pass against the ED-5 evidence pack; runbook written while calm |
| 9 | **Data / analytics depth** | Learning Loop + Ledger decisions on evidence; funnel conversion by step; miss-rate triage (hard topic vs bad item) | Instrument pre-launch; seat at launch | Event taxonomy fixed pre-launch; analyst ownership assigned at go-live |
| 10 | **Design redundancy + design-systems engineering + content ops** | One canonical implementation rendered three ways instead of triple hand-edits; a claims/prices registry so retired strings cannot reappear; a second design eye | Pre-launch (registry + backup reviewer); systems layer post-launch | Token/component layer + content registry with a named owner who is not the manager; borrowed cross-seat design reviewer |
| 11 | **Ops / SRE practice + support & bookkeeping** | Proof-of-run alarms on standing crons; 2 a.m. incident response that isn't improvisation; bookkeeping/tax cadence (OP-3 WA treatment still open) | At launch | One-page IR runbook + on-call rota; Keeper proof-of-run checks; bookkeeping cadence owned by ops |
| 12 | **NFPA 1030 practicum / assessment design** (Inspector seat's unlisted add) | CFI (1030) re-base sold whole: 17-activity practicum prep + CFRI's 10 activities, not exam questions only | At the re-base wave (seat argues: sooner than rank 23) | SME-led design work at re-base kickoff; Eric's pass on practicum surfaces |
| 13 | **Learning measurement** (Panel Chair's unlisted add) | Proof students actually learned: pre/post measurement, item analysis beyond web analytics | At launch, with first cohort data | Folded into the analytics seat's mandate, distinct methods |
| 14 | **Motion / animation design** | Animated teachables (FG-24 pulse sites, FG-22 vitals), game feel for Bottle/Kitchen Fire/The Call | Post-launch (Designer + Panel Chair dissent: scoped adopt earlier — preserved in §15) | Contract per artifact, after shared components exist |
| 15 | **Audio production** | FG-28 lung sounds only, behind its 100% blind-ID credentialed gate; audio QOTD pilot | Post-gate (FG-28 is last in its batch) | SME-adjacent sourcing/verification; no general audio seat |
| 16 | **Video production** | Front Door Film — whose first cut is already specified as permissioned Kitchen Fire tester autopsies | Post-revenue (script may be drafted pre-launch per Copywriter) | Per-project production after ED-6 produces real footage |

Explicitly NOT gaps, per the seats: more generalist builders (multiple seats), more panel personas (Panel Chair, Keeper, SEO), more audit types (Keeper), a second copy/conversion seat before SME-writing capacity (Copywriter).

---

## §17 — CLOSING (c): "THE NEXT LEVEL" — TOP THREE DEFINITIONS, AS WRITTEN

Selected by the compiler because their themes were echoed by the most other seats: evidence from real users (Panel Chair — echoed by SEO, Designer, EMT SME) · defects prevented instead of caught (QA — echoed by Webapp Lead, Architect, DevOps) · operations that survive the manager's absence (Back-End — echoed by Keeper, Architect, DevOps). All fourteen seats' definitions remain in their sections, unedited.

**1. Consumer Panel Chair (§13):**
> "The next level is the day the evidence changes species — when the grades on our artifacts stop coming from eleven personas the team invented and start coming from strangers who owe us nothing: a recruit who found the Lab door without being shown, a tester who called Kitchen Fire 'a quiz with a story' and killed it, a training officer who ran the 5-minute test and bought crew seats, a screen-reader candidate who finished the Sim unaided. The manager has built an unusually honest machine for manufacturing confidence internally; the next level is a team that manufactures less confidence and imports more reality — smaller internal scores, bigger external ones, and a fun grade that finally moves because someone who isn't us laughed."

**2. QA Engineer (§1):**
> "The next level is not more audits, more features, or a prettier launch — it is the point where defects stop being *caught heroically* by finder rechecks and start being *impossible to introduce silently*: gates that scan hand-written prose as well as generator output, fixes verified in composition not in isolation, real browsers and real screen readers in the loop, deterministic audits with zero tolerated flakes, and banks measured for whether they predict passing, not just whether they cite a source. When finder rechecks come back empty for several consecutive cycles because upstream prevented the defect — not because the finder got tired — that is the next level."

**3. Back-End Developer (§7):**
> "The next level is a platform that doesn't need the manager awake to be correct. Voucher for a $229 order fulfills itself and alerts on failure, an exam run started at a server-anchored deadline survives a second tab, a refresh-token reuse attempt is detected and logged not 'inconclusive,' migrations run from a script a second engineer has rehearsed, and every week the Learning Loop and Ledger data actually change a question or a lesson because someone owns the numbers. Right now we have correct architecture and manual operations. Next level is correct operations."

---

*End of record. No manager response is included, per the commission — it is written separately, after Eric reads this review.*
