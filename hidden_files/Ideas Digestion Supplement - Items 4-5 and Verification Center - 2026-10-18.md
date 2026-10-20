# Ideas Digestion Supplement — Insist Items 4–5, Verification Center, Priority Combination, and Interests-Driven Pathways — 2026-10-18

**Input:** Eric's completion of the five-point ownership insist list on Oct 18, 2026 — item 4 (independent security verification before departments join) and item 5 (value proof before expensive features) — plus three additions routed by the manager: item 6, the proposed **Training Content Verification Center**; item 7, Eric's priority combination (excellent content, fast and beautiful UX, trustworthy references, and exceptionally easy instructor tools over the largest feature list); and item 8, **interests-driven feeding + pathway nudges** (manager steering, Oct 18, ~3:28 PM PDT).

**Relation to the first digestion:** this supplement continues `Ideas Digestion - Eric Forward - 2026-10-18.md`. Eric repeated insist item 3 at the head of the later message; item 3 was already verdicted **HAVE** in §B3 of the first digestion (the question bank as a business asset) and is not re-litigated here. New deposits continue at **ED-5** and are listed **PENDING** in Part 5. No backlog, product, code, or queue file was edited by this digestion.

**Method:** the standing digestion method — **HAVE / ADOPT / ADAPT / DEFER / REJECT**, evidence cited to records or to code/schema read during this pass, dissent preserved rather than averaged. Eric's idea-intake rule governs: an idea is adopted only where it fits or improves the Desk's standing law; where it collides, the collision is named. **Analysis only.**

---

## Part 1 — Verdicts in brief

| # | Item | Lead verdict | One-line disposition |
|---|---|---|---|
| 4 | Independent security verification before departments join | **ADAPT** | The principle is adopted and the internal security posture is real — but internal audits are not independent verification. Scope an external assessment as a ship gate for department-admin/tenant onboarding and the Bureau console; prepare the evidence pack now; Eric approves the spend when a trigger fires. → **ED-5** |
| 5 | Prove value on simpler versions before expensive 3D / sophisticated AI | **ADOPT** | Formalize the Desk's existing evidence discipline as a named **Value Gate**. The Desk already killed VR/headset simulation and AI-scored pass/fail, chose 2D layered illustration for Size-Up Studio, and pre-wrote kill verdicts for its trial slate — the gate makes that discipline binding on future major features. → **ED-6** |
| 6 | Training Content Verification Center | **ADAPT** | Build it as **ED-4's internal admin face**, not a second system and never a department-facing dashboard. The ingredients exist (BANK_REVIEWS, gate record, flag queue, ED-4 register); the Center is the view + issue workflow over them. Department-facing form = a dated verification *state* in sales materials. **Metadata only — never stems, keys, or rationales, to anyone.** → **ED-7** |
| 7 | Priority combination over largest feature list | **ADOPT** (rule) / tension preserved | Adopt as a queue-weighting rule with hard gates above it. It confirms most of the current ranking and gives instructor ease explicit weight. The tension with Eric's brand-extensions breadth ruling is resolved only in part — by channel (sale items ≠ software features) — and preserved in part: finite team attention is the real constraint, and capacity sequencing is the control. → **ED-8 + ED-9** |
| 8 | Interests-driven feeding + pathway nudges | **ADAPT** (split) | The deterministic core is buildable now: declared interests kept semantically separate from active targets, interest-driven ordering/copy over existing catalog data, and success-triggered nudges computed from the published Desk Check standard — never flattery. **An interest changes recommendations, ordering, and copy only — never entitlements:** the nudge target is the standing taste everyone already gets (the cert page + its standard 15-question sample/diagnostic under normal tier gates), with no interest-based unlocks or bonus content. The adaptive half (observed pace, inferred interests, threshold tuning) genuinely needs post-launch Learning Loop data and folds into **ED-1**. → **ED-10** |

**Headline:** none of the five items asks the Desk to become something else. Items 4–6 each name a place where the Desk's own machinery is one step short of the claim Eric wants to be able to make — *independently* verified, *value-proven before the expensive form*, *verification visible as a system* — and in each case the honest move is to name the missing step precisely rather than round the current state up. Item 7 mostly ratifies the queue the Desk already runs, with one real tension kept open on purpose. Item 8 is the only genuinely new product surface in the batch, and it splits cleanly: declared-interest plumbing now, learned personalization later.

---

## Part 2 — Item 4: Independent security verification before departments join — **ADAPT**

### 2.1 What we have — and what it is not

The internal security record is strong, current, and unusually specific:

- **Bottom-Up Audit L0 (foundation + security) — PASS** (Oct 18): fail-closed webhook signature verification with the paid-status gate running *before* any grant work, re-probed 20/20 (held/failed/pending events write nothing; refund/dispute expires entitlements); `getServerAccess` as the single server-side entitlement seam; F1/F3 bake guards and `tier_scrub` censuses clean (677 canaries, zero leaks); account-deletion, voucher, TEI, tutor, and retention batteries green.
- **Trust Sweep Lane 2 (security) — PASS, 0 findings** (Oct 18): timing-safe HMAC comparison, fail-closed behavior when the webhook secret is unset, every API route behind the access seam with 401s for signed-out callers, tutor caps consumed atomically before any provider call, run-state persistence scoped by session user with an allow-list sanitizer (answers + seed only — no question text or keys can enter stored state).
- **TDOC-3 adopted:** an OWASP ASVS-mapped security lane (SQLi, XSS, CSRF, SSRF, IDOR, unsafe redirects, rate-limit bypass, API abuse) for the live re-confirmation round — a framework pass over the same ground, several items provable only against the live deployment.
- **TDOC agreements already on file:** department-admin **MFA** and **explicit tenant-isolation tests** are recorded ship-gate conditions of the future Bureau console (§C-5 / T-34 of the Technical Digestion); platform-account MFA verification is a sitting-week checklist item (TDOC-11).

**What none of that is: independent.** Every audit above was run by the Desk's own team, inside the Desk's own process, under the Desk's own governance rule (nobody verifies their own work — but the *finder* is still our finder). An internal audit, however rigorous, cannot produce the artifact Eric's item actually asks for: an assessment by a qualified professional with no stake in the build, whose findings the Desk can show a department without asking the department to trust the Desk's word about itself. No internal PASS — L0, Trust Sweep, or the coming ASVS lane — may ever be described to a department as "independent security verification." That sentence is reserved for ED-5's deliverable.

### 2.2 The upload surface, honestly

Eric's item names "insecure document uploads" as a test area. The Desk's current state is exclusion, verified two ways:

- The Technical Digestion rows T-29 / T-41 / T-45 record it: **no upload surface exists anywhere in the product** — no avatars, no document intake, no SOP hosting (rejected in the Vision digestion), no skills video (Practicals F-1: private self-critique only — no uploads, no video, no peer/instructor review), and the tutor ingests no documents (its corpus is our own reviewed content, built offline).
- A code sweep for this digestion over the webapp (`app/`, `components/`, `lib/`, excluding build artifacts) found **no** file-input, multipart/FormData upload, storage-upload, or signed-upload code paths.

So the assessor's upload task today is **confirmation of absence**: inventory every route and input, verify no undocumented endpoint accepts files, and confirm the exclusion holds in the deployed configuration. The standing rule that follows: **any future upload feature — of any kind — inherits a pre-release assessment task** (type allow-list, malware scanning, private storage with signed access, no public bucket, tenant-scoped paths) before it ships. An upload surface added without that task would silently void this section's cleanest finding.

### 2.3 The scoped candidate (ED-5)

**Scope of the external assessment** (production-representative staging for tenant tests; production configuration for the rest):

1. **Application + API:** authentication and session handling (login, reset, token lifecycle, enumeration resistance — the Trust Sweep exercised these on dev; the assessor re-tests independently), authorization/IDOR across every API route, the access seam, input handling per the ASVS list.
2. **Data layer:** Supabase configuration, RLS posture (including the zero-policy service-role tables), key custody, account-deletion completeness.
3. **Payments path:** webhook signature + paid-status gate, entitlement grant/revoke behavior, refund/dispute handling.
4. **Cross-account isolation (testable now):** one member can never read or affect another member's profile, attempts, run state, favorites, dates, flags, or entitlements.
5. **Cross-department isolation (testable when the thing exists):** there are no tenants today — no department records, rosters, SOPs, or evaluations exist in the system to isolate, and attempts are not tagged by entitlement source. A cross-department test run today would be theater. The assessable work now is (a) review of the console's tenant design and consent build against the Bridge whitelist, and (b) a **seeded staging-tenant test at console build time**: two fixture departments, attempts to cross every boundary (roster, rollup, member data, admin role), plus department-admin MFA enforcement. Both are ship-gate conditions of the console, joining the two already recorded (T-34, §C-5).
6. **Platform posture:** MFA state on the business accounts (Supabase, Vercel, Porkbun; Lemon Squeezy 2FA already active), host rate limiting, headers/CSP as deployed, dependency posture.
7. **Upload exclusion confirmation** per §2.2.

**Timing — tied to the Bureau flip triggers, not to the consumer launch:**

- The assessment is **not** a launch blocker for the candidate store. The launch hard gate already carries the live security proofs (webhook re-probe, auth proofs, rate limits, deletion proof), and delaying first revenue for an assessment of a department surface that does not exist would spend the scarcest resource — time — on the wrong risk.
- It **is** a hard ship gate for: the Bureau console, any department-admin account, any roster/reporting workspace, and any onboarding that creates department-scoped data. When a flip trigger fires (3rd crew-pack department · Day-90 review · a named department committing money conditional on roster/reporting · 2–3 qualified TO conversations stalling on monitoring · any consent incident), the sequence is: scope → quotes → **Eric's approval of the spend** → assessment against the feature-complete console in staging → remediate critical/high findings → retest → ship.
- **Early triggers:** a named department conditioning a purchase on independent verification, or any sales conversation that wants to *use* independent verification as a reason to buy. Until ED-5 lands, sales materials may describe the internal posture accurately ("audited internally; payment and access gates probed") and may **not** claim independent assessment.

**What can be prepared now, for free (internal effort S–M):** an assessment-ready evidence pack — architecture + data-flow summary, account/role matrix, route inventory, RLS/table posture list, auth-flow notes, the L0 + Trust Sweep records, the ASVS checklist pre-mapped to evidence, dependency inventory, incident and refund runbooks, the tenant-fixture test spec, and a known-limitations page written as plainly as this section. The pack's purpose is to cut assessor hours (the expensive input) and to make the eventual engagement a verification of evidence rather than a discovery expedition.

**Cost class:** a real professional-services engagement — **material cash, Eric's approval gate**, budgeted as a contracted assessment + retest, not a subscription line and not a scanner fee. An automated scan is not a substitute and must not be sold internally as one. Exact figures come from 2–3 fixed-scope quotes at trigger time; this report deliberately carries no invented quote.

### 2.4 Dissent, preserved

- **The strict reading (Security lane):** a department "joins" at its first crew-pack sale, not at console launch — so the assessment should precede the first crew sale. **Answer recorded, not adopted:** crew seats are individual member accounts under the manual Bridge (whitelist rollup, written disclosure, no department account, no department data workspace); the assessment's highest-value targets don't exist until the console does. But the strict reading wins one point outright: if any crew-sale conversation leans on security assurance, ED-5's early trigger fires for that deal. The manager should treat the definition of "join" as settled *operationally* by this section and re-open it if Eric reads his own item more strictly.

---

## Part 3 — Item 5: Value proof before expensive features — the **Value Gate** — **ADOPT**

### 3.1 The Desk already behaves this way; the item asks us to name it

- **Pre-written kill gates are standing machinery.** The Moonshot (MN-1…MN-7) and Generation-2 (GEN2-1…GEN2-8) slates each carried a kill verdict written *before* the trial, and the L15 panel trials applied them exactly as written: 11 survived, 4 were killed — MN-4 by Eric's parked gate, MN-6 and GEN2-8 by **data gates** (the concept required real attempt/request data that does not exist pre-launch, and printing the artifact without the data would have been fabrication), MN-7 because its honest output was "it depends" in the majority of lines.
- **The expensive forms were already refused on evidence.** The Lab design (§3.3) **killed VR/headset 360 simulation** (phone-first buyers; department-hardware incumbents at department prices; build cost dwarfing the rest of the Lab; *no candidate-side willingness-to-pay evidence*) and **killed AI-scored pass/fail** (no shipped model can certify a size-up; replaced by deterministic coverage rubric + model comparison + officer judgment). The Technical Digestion rejected 3D simulation as the form for interactive models; 3D equipment *exploration* alone remains DEFER.
- **The cheap form was already chosen where it exists.** Size-Up Studio (LAB-6) is the expensive-idea-made-cheap: layered **generated illustrations** (archetype × fire location × smoke preset), four side views + drag-pan instead of a 3D world, a structured report + coverage rubric instead of an AI judge — hundreds of scenarios from ~20 base renders. Its own build order already stages the evidence: report layer first (LAB-E Radio Reports, text-only, no scene art), student player with fixed scenarios next, TO configurator last.
- **Spend gates already exist in miniature:** MN-5 (Text the Desk) survived its trial *with its Eric spend ruling standing as a precondition*; the tutor — the one sophisticated-AI feature Eric ruled *into* launch — ships with tier caps, a $50/mo ceiling with auto-reload off, and a 74-test grounding/refusal battery, i.e., it was value- and risk-proven in the only ways available pre-launch.

What has been missing is the general rule, stated once, that a future expensive proposal must pass *before* it reaches a build slot — so the discipline doesn't depend on whoever happens to be in the room.

### 3.2 The Value Gate, formalized (ED-6)

**Applies to any "major feature":** effort class L/XL, new infrastructure, a recurring vendor or AI cost, a new category of user data, or an expensive media form (3D, video, generated-media pipelines, sophisticated AI). It does **not** apply to fixes, to content packs on an already-proven engine, or to small UI work — the gate guards expensive commitments, not ordinary building, and the cheap experiment itself never needs the gate's permission.

**Before an expensive form is approved, the proposal files a one-page evidence packet:**

1. **The job + the cheap form.** What user job, stated in one line — and the simplest version that performs it: spec walk, paper/print artifact, text/2D version, manual ops behind the curtain, or a pack on an existing engine.
2. **Real-use evidence on the cheap form.** A trial with pre-written kill criteria (the MN/GEN2 pattern): named personas or real users complete the actual task; completion, repeat intent, and failure modes recorded. Simulated panel evidence is hypothesis-grade pre-launch and is labeled as such; post-launch, Learning Loop behavior outranks panels.
3. **Panel verdicts, split where the Desk has learned to split them.** For training/game forms: *fun as play* and *compelling as training* reported as two answers (the A2 lesson). For instructor forms: the cold-TO task test (see ED-9).
4. **A willingness-to-pay signal, honestly graded.** In descending strength: actual purchase / paid pilot / deposit → signed conditional commitment (the Bureau money-conditional trigger is this class) → a quote or demo request against a shown price → a waitlist joined with the price visible → stated intent → panel praise. **Only the top three classes can authorize an expensive build on commercial grounds**; praise and intent can authorize a *cheaper test*, never the expensive form.
5. **Cost truth:** build effort, SME/Eric-pass hours, recurring cost per active user, and the kill/pivot threshold written down *before* the test runs.
6. **Form-specific riders.** *Sophisticated AI:* a task-level evaluation set, grounding/refusal behavior, cost per successful task, and a non-AI fallback; never an AI pass/fail or certification claim (Lab §3.3 stands). *3D/immersive:* the 2D form must be shown to fail a named learning task that only the 3D form performs, plus device-performance evidence on the phones buyers actually carry.

**What the gate would have changed, and what it governs next:**

- **VR / AI-scored pass-fail / 3D simulation:** unchanged outcomes — the gate ratifies the kills; they stay killed unless new evidence (not new enthusiasm) reopens them.
- **Size-Up Studio:** confirms the staged order (report layer → fixed-scenario player → configurator). The configurator's full build is the expensive half; the player's usage is its evidence.
- **GEN2-7 Command Post** (the slate's most expensive concept, L): survived its trial on learning quality — cost was explicitly *not* a kill limb. Under the Value Gate it stays T4-tail until Gate Circuit / Radio Reports usage and FF-II owner demand supply the WTP class its cost requires.
- **MN-5 Text the Desk:** the vendor-spend precondition becomes a Value Gate packet (small real cohort on the cheap form before any messaging contract).
- **Future 3D equipment exploration:** remains DEFER; its un-defer evidence is now specified (a named task 2D fails + WTP signal), replacing a vibes-based revisit.
- **The tutor is not reopened.** It is the ruled exception that proves the gate's shape: Eric's explicit ruling + caps + eval battery + cost ceiling. New AI features get no inheritance from it.

### 3.3 Dissent, preserved

- **Innovation lane:** a strict WTP ladder can starve the flagship differentiator — nobody could have pre-sold the Lab before the Lab existed. **Answer:** the gate never blocks the cheap form, and the Lab is itself the proof the ladder works — engine first (M, once), packs cheap thereafter, flagship staged behind its own report layer. The gate's target is the *expensive form bought on praise alone* — Command Post at L with zero usage evidence is the shape it exists to catch.

---

## Part 4 — Item 6: Training Content Verification Center — **ADAPT**

### 4.1 What exists, piece by piece

| Ingredient | State | Limit |
|---|---|---|
| **VDOC-4 / `webapp/lib/reviewed.ts` (BANK_REVIEWS)** | Built at rank 8. Each of the six banks carries a last-reviewed date **only** where a real review event stands behind it, with the event and its record named (e.g., EMT/FF-I: Eric's Oct 17 accuracy pass; FI-II: Oct 18 SME citation review). No entry → no date, by design. | Bank-level only, deliberately: guide prose, Lab packs, and glossary carry no per-resource review record today, so they print no date — printing one would be false. |
| **Gate record (`gate_record.json` → `reviewStatus`)** | Every bank question carries `pending / verified / retired`, derived from the gate record with its basis written out (Eric's accuracy process, cluster resolutions, dates); unlisted banks default to `pending`. Teasers carry a matching reviewed entry. | **Batch-level** truth. It answers "what review stands behind this bank," not "who reviewed question #n on what date" — because that is not how the reviews happened. |
| **`FlagQuestion` + `POST /api/questions/flag` → `question_flags` (migration 0007)** | Built and proven: signed-in members only (401 otherwise), question ID validated against the shipped banks (400 otherwise), note capped at 500 chars, RLS enabled with **zero policies** — service-role write/read only, no member-facing read of the queue. Learning Loop law: every flag gets a human decision. | Capture only: the table holds reporter, question ID, note, timestamp. **No lifecycle fields exist** — no status, severity, ruling, reviewer, or resolution date. The workflow today lives in the weekly digest + human process, not in the schema. |
| **"Found an error?" lane (contact page)** | Live: *"A wrong citation reported by a reader gets fixed and credited — that's the Accuracy Promise."* Legal page routes corrections the same way. | Email-shaped, unstructured — right for prose/reference reports, but it does not land in the flag queue or any register by itself. |
| **ED-4 Currency Register (ADOPTED, first digestion)** | One internal register for every customer-facing factual family: family · source · owner · last verified · cadence · next due · status; overdue high-risk families hold the affected claim/surface until SME revalidation; public dates extend only after a real verification. | Pending deposit — the register's seed and operation are ED-4's scope. It is the Center's natural spine. |

### 4.2 Verdict on the shape: one build, two names

**The Verification Center is ED-4's admin face — not a separate artifact.** A second system would fork the truth (two places claiming to know when something was last reviewed is worse than one). The Center is:

- **A generated internal view** over the sources of truth — ED-4 register rows + BANK_REVIEWS + gate record + flag queue + build/pass records — not a new hand-maintained database of content facts. V1 can be a Keeper-generated internal report; a UI is justified only when the report's use proves it.
- **Granularity-honest:** banks and factual families at the level their reviews actually happened (batch/family), items at item level only where an item-level event exists (a flag, a fix, an individual pass). The Center must never manufacture per-item reviewer/date precision the process didn't produce — that would be the decorative-date failure VDOC-4 was built to refuse.
- **Internal only.** No department login, no customer dashboard, no shared link. Operating it is a Keeper/Coordinator function (Part 4.4).

**The hard boundary — metadata only.** The Center carries counts, dates, reviewer identities (internal), review states, source authorities, and issue counts/status. It never carries question stems, answer keys, or rationales — **to anyone, including departments, including in exports or screenshots-for-sales**. The SME queue's existing use of question *IDs* stays inside the team's own secure tooling, exactly as migration 0007 already scopes it; IDs and reporter notes never appear in any department-facing material.

**The department-facing form is verification *state*, not access.** What a training officer gets is a dated snapshot inside the Bridge package / officer one-pager, in words like: how many questions across how many banks; every bank carrying a recorded review event with its date; the review cadence by risk family; how reader reports enter the SME queue and what happens to a confirmed error. Aggregate issue statistics (received → triaged → confirmed → fixed, as counts over a stated period) may be included when they are true and current. That snapshot — signed, dated, and boring — is a stronger sales artifact than a dashboard login, and it keeps the license law and the consent firewall intact.

### 4.3 The accuracy-issue workflow (the Center's moving part)

1. **Report** — two doors, one queue: `FlagQuestion` for bank items (signed-in, structured); the "Found an error?" contact lane for prose, citations, and references (Keeper logs it into the same issue register, keyed to the ED-4 family it touches).
2. **Triage** — Keeper/Coordinator, on the Learning Loop cadence (daily watcher for arrivals, weekly digest for the queue): severity assigned (answer-key/citation error and safety-relevant content highest; exam-fact errors next; prose/clarity lowest), duplicates merged, reporter ID kept internal.
3. **SME ruling** — confirmed / not an error / needs source check. Rulings cite the governing source (the Standards Provenance rule: the authority that governs the cert governs the answer).
4. **Fix** — at the source (bank, prose, record), through the standing accuracy gates: Eric's pass where the change is bank content or a reserved accuracy surface; regression + claims census on the fix; finder re-checks, per governance.
5. **Reviewer/date update** — in the *same* change: gate record / BANK_REVIEWS / ED-4 row updated with reviewer + date + record link, so the Center can never show a fix the provenance doesn't carry.
6. **Close the loop** — status closed with resolution; reporter credited per the Accuracy Promise where the report led to a fix.

Build note for ED-7: the lifecycle (status · severity · ruling · reviewer · resolved-at · record link) needs a home — an issue register keyed to flag/contact intake IDs — rather than overloading `question_flags.note`. That is a small schema addition at build time, not a redesign.

### 4.4 Who operates it

Keeper/Coordinator (intake, register, snapshot) · SME lane (rulings) · Eric (reserved accuracy approvals — unchanged) · QA (fix verification). No new position; the Center is a view over jobs that already exist, which is precisely why it should be ED-4's face and not a new program.

### 4.5 Dissent, preserved

- **Sales lane:** a live dashboard *is* the differentiator — officers buy visibility. **Answer:** what officers may lawfully see about *their own people* is the Bureau console's consent-gated question, already sequenced; what they want from a *Verification Center* is confidence in the content, and a dated, signed verification state gives that without handing out credentials into the Desk's accuracy machinery. If a named department ever conditions money on more, that is a Value Gate packet (ED-6) and an Eric decision — not a quiet scope creep of ED-7.

---

## Part 5 — Item 7: The priority combination as a queue-weighting rule — **ADOPT**, with the tension preserved

### 5.1 Where it confirms the current ranking

Eric's combination — *excellent training content · fast and beautiful user experience · trustworthy technical references · exceptionally easy instructor tools, over the largest possible feature list* — is close to a description of the queue as built:

- **Excellent content first** is already the binding constraint: originality law, blueprint-keyed banks, Eric's reserved accuracy pass, per-batch SME hours driving wave sizes (bank growth and the CFI re-base are ranked by content value, not feature novelty).
- **Trustworthy references** is the Desk's thesis in operational form: cite-the-standard law, Standards Provenance, the claims censuses, ED-4's currency discipline, and now ED-7's verification state.
- **Fast + beautiful** is real but the least *proven* of the four: brand system rolled out, panel Clean/Professional 8.9 against a fresh-eye designer's structural dissent (A1), and TDOC-7's Web-Vitals budgets adopted with **field readings due Day-7/Day-30** — i.e., "fast" is currently a budget, not yet a measurement. Item 7 raises the cost of letting that stay unmeasured.
- **Instructor tools** exist in ruled form: Bridge package (Next Cycle rank 1, the launch condition for department selling), GEN2-5 Drill Brief (rank 12), Officer waves O-1→O-3 (rank 20) — under the "free library, paid console" model.

### 5.2 The rule (ED-8)

Hard gates always outrank scoring (accuracy, security, payments, license law, consent, Eric's reserved approvals — a high score never washes a gate). Beneath the gates, queue candidates are weighed:

| Weight | Test |
|---|---|
| 30 | **Accuracy / trust impact** — does it make content more correct, references more checkable, or a trust claim more provable? |
| 25 | **Core learning impact** — does it measurably improve how the candidate learns the material they came for? |
| 20 | **Speed / UX quality** — does it make a core task faster, clearer, or better-looking on the buyer's phone? |
| 15 | **Instructor ease** — does it save a training officer real minutes or remove a real friction? |
| 10 | **Evidence** — demand / willingness-to-pay class under the Value Gate (ED-6). |
| **0** | **Feature count / novelty** — "we would have more features" earns nothing, ever. That zero *is* item 7. |

### 5.3 What changes for instructor tools (ED-9)

Item 7 does not drag the Bureau console forward (its gates are consent + security, and ED-5 now adds independent assessment) and does not move Officer waves wholesale above candidate revenue work. What it changes is the **acceptance standard** on instructor-facing builds that already exist in the queue:

- Every instructor asset must pass a **cold-TO ease test**: a training officer who has never seen it can find it, configure or print it, and be ready to run it in **≤ 5 minutes** — the standard GEN2-5's trial already proved is achievable (usable brief inside five minutes, cold).
- One-tap / one-page output; works phone-first and in print; **no account or console dependency** for free-library tools; prep time is a measured pilot metric (MDOC-7 already puts instructor preparation time + satisfaction + willingness to continue into the Bridge measurement set — ED-9 makes them acceptance criteria, not just observations).
- An Officer wave batch is not cycle-complete on content quality alone: the Panel-After-Build walk for officer material includes the ease task, and an ease failure queues a fix ahead of *more* officer content. Ease is a property of the tools we have, tested before breadth.

### 5.4 The tension — resolved in part, preserved in part

Eric's brand-extensions breadth ruling (Oct 18) says the opposite of a cap in its own domain: **"We can have as many items and sale items"** — no catalog cap, sequencing by audience, with per-item gates (accuracy pass, license law, quality bar, Eric-approved batch capital) that do not dilute with breadth.

- **Resolved — the channel distinction.** Item 7's "feature list" is about *product capabilities*: software features competing for build slots. The breadth ruling is about *sale items*: SKUs (tab kits, shirts, print) competing for audience and per-item capital. A catalog can be wide while a feature queue stays disciplined; neither ruling, read in its own channel, contradicts the other.
- **Preserved — the attention constraint is real.** Both channels draw on the same finite resources: SME/Eric pass hours, Coordinator ops, QA. A wide extension catalog *can* starve the core's currency, support, and accuracy work even when every item individually passes its gates. The control is therefore **capacity sequencing, not a cap**: extension waves draw capacity only while core service levels are green (ED-4 register current, flag/issue queue inside its cadence, CWV fix commitments met, bank/accuracy pipeline moving). And an extension that is itself instructional content or a software feature re-enters item 7's rule in full — breadth ruling or not, it passes the accuracy gate and, if major, the Value Gate.

### 5.5 Dissent, preserved

- **Candidate-first lane:** instructor ease at 15 still risks pulling oxygen from EMT/FF bank growth, which is what candidates pay for. **TO lane, in reply:** instructor ease is a distribution channel — the officer who finds the tools effortless is the crew sale and the Class Pass cohort. Both readings stay on the record; the weights above are the manager's proposed settlement, and the Day-90 evidence (Bridge pilot measures) is where they get re-argued with data.

---

## Part 6 — Item 8: Interests-driven feeding + pathway nudges — **ADAPT** (deterministic core now; adaptive half post-launch)

*Eric's substance: profiles capture interests beyond the member's active cert (working FF-I, interested in EMT); the Desk feeds content matched to those interests; when the member is doing great in the current cert, it nudges them to start the next interest's skill — across all their interests. Exploration first; purchases follow created desire — "sell because it's worth it — they want it."*

**Manager Steering 2 (Eric, Oct 18, ~3:35 PM PDT) — hard constraint on this whole section:** nudges give away **nothing extra** — *"the very bare minimum to get them to buy. Not a bunch of free content."* An interest therefore changes **recommendations, ordering, and copy only — never entitlements**. The nudge target is the standing taste that already exists for everyone (the interest cert's page + its standard 15-question sample/diagnostic, under normal tier gates). No interest-based unlocks, no bonus decks/games/material, and no extra freebie sequence before the purchase ask, which follows the taste directly. The desire engine is the member's own measured progress + the quality of the pathway they are already on — not content giveaways. Where the earlier steering phrase "free exploration precedes the purchase path" appears in this section, it carries this narrower reading throughout: **exploration = the bare-minimum standing sample, nothing more.**

### 6.1 State check — what the profile actually holds today

- **`target_certs[]`** (column in migration 0001; the signup trigger that populates it was completed in migration 0003) is an editable multi-pick of certs the member is *"working toward."* Signup asks for every cert being worked toward; the profile's countdown plan keys to the **first** target + the single `exam_date`. Its semantics are *active commitment* — plan, pacing, and tutor context all read it that way.
- **`interest`** exists only as signup demand-capture for the two in-development HazMat desks: a comma-joined metadata string, pre-checked when arriving from a HazMat page (`/signup?interest=hazmat-awareness|hazmat-operations`). It is **not** a general interests system: it covers no live cert, the Supabase profile mapping does not surface it as an editable profile field, and the profile page offers no interest editor. It proves members will declare interest when asked — nothing more.
- **Pathway machinery is public and static:** "Next on your pathway" blocks on every cert desk (static + webapp `PathwayNext`) already encode the relation graph — FF-I → FF-II with HazMat Awareness/Operations + EMT as the recruit stack; FF-II → Driver/Operator, with FI-I opening beside it; EMT → FI-I (prevention) or the firefighter stack; FI-I → FI-II, with CFI standing *beside* the ladder as a separate credential; FI-II → CFI. Rank 8's library catalog (`lib/library.ts`) already models every door as data (cert, type, access shape, terms) — the substrate an interest feed ranks.
- **Signals are real and published:** per-cert Desk Check (`readinessForCert`): verdict from ≥3 measured runs, last-3 average ≥75%, every domain ≥60% → "On pass pace." Domain Leveled marks: ≥75% across ≥10 answered in a (cert, domain). Attempt records carry per-domain scores and honest measured duration (migration 0009). Rank 10 finished the countdown plan + score-interpretation block; COMP2-4 half 2 (Guided Path) remains `proposed`, never-lock-an-owner-out law attached. **ED-1** already holds the personalization residual: observed-pace adaptation + Guided Path, gated on post-launch data.

**The gap in one line:** the Desk knows what a member is *working on* and can already judge — from published standards — how that work is going; it has no declared-*interest* object to feed, and no lawful trigger that turns "doing great here" into "start exploring there."

### 6.2 Half (a) — the deterministic build, specifiable now (ED-10)

**1 · Field semantics — do not overload `target_certs`.**

- `target_certs[]` keeps its meaning: **working on now.** Array order stays meaningful (first = primary for the single-date countdown). Existing rows are never reinterpreted — a member who picked two targets has two active goals, not a goal and an interest.
- New field **`interest_slugs[]`** (profile-level, member-declared, editable on the profile and optionally at signup): **curious about / maybe next.** Its namespace is wider than `CertSlug` — live certs *plus* in-development desks (HazMat Awareness/Operations today; Driver/Operator and CFI (1030) as their desks open), because interest is exactly where not-yet-sellable desks belong — the HazMat signup capture folds into this field with no data loss.
- UI keeps the two questions visibly separate — *"Working on now"* vs *"Also interested in"* — and a cert that is an active target never also renders as a mere interest. **Promotion is an explicit member act** ("Make this my next target"); clicks, browsing, favorites, or a good sample score never promote silently. Interests are private profile data: never in the Bridge whitelist, never visible to any officer or department, included in the member's own data export like the rest of their profile.
- **Interests are not an access input.** The field must never be read by `getServerAccess`, entitlement resolution, tier scrubbing, or any content gate. Declaring EMT as an interest changes what is recommended, in what order, and with what copy — it does not make the member own, unlock, sample beyond the standing taste, or receive anything that a non-interested member at the same tier cannot already reach.

**2 · Interest-ordered shelves — deterministic ranking/copy over the existing catalog, with no new giveaway.**

- On `/library` and the profile: an **"Explore your interests"** shelf after the active-cert material. For each declared interest, *in the member's own declared order*, exactly one primary card. Its target is the **standing taste**: the cert's existing page + its standard **15-question sample/diagnostic**, reached under the same tier rules that apply to everyone. There is no secondary interest door and no additional "explore" activity invented for this feature.
- Card selection changes ordering and explanatory copy only. It is a pure function of (declared interests · active targets · content availability) for *ranking*; access remains a separate pure function of the member's existing tier/entitlements, exactly as if no interest had been declared. Live cert → cert page + standard sample/diagnostic; in-development desk → its desk/pathway page with its honest in-development state and Desk List status — **no sample, count, or buy path may be implied for content that doesn't exist**. If the member already owns the interest cert's products, their ordinary library doors remain available because they own them — the interest neither adds to nor is needed for that access, and the nudge itself (as opposed to the member's normal library) still points to the standing taste.
- **No interest-based content package exists.** Declaring an interest creates no bonus deck, game, Lab pack, guide excerpt, extended sample, archive access, tutor allowance, or material of any kind. The shelf must render the same standing catalog items a member could already find without declaring an interest; it merely puts the relevant one first and explains why it is there.
- **Cert segregation is absolute** (the Games Coverage rule): interest content is cert-matched only. No generic mixed-cert card is served as "EMT interest content"; a pathway *link* may be labeled as pathway context, but the recommended standing taste belongs to the interest's own cert.
- Today's Mission stays active-cert only — interests never dilute due work, the countdown, or the Miss Deck. The interest shelf is a passive ordering surface on profile/library — never a competing mission segment, never a notification, never an extra session the Desk manufactures to give content away.

**3 · "Doing great," defined from data — the success trigger.**

A cross-cert nudge may fire only on a computed standing, stated in numbers in the nudge itself. Per active cert, using `readinessForCert` (never the cross-cert aggregate):

- **Standing trigger:** Desk Check verdict **"On pass pace"** for that cert — ≥3 measured runs, last-3 average ≥75%, every domain ≥60%, with every blueprint domain represented in the evidence.
- **Coverage trigger:** every blueprint domain for the cert is **Domain Leveled** (≥75% across ≥10 answered) *and* a full measured run has completed since the last domain crossed. The copy for this trigger claims **coverage**, not standing ("You've leveled every FF-I domain…") — the two claims are never blurred.
- **Member-confirmed trigger:** the member marks the current cert passed/done (a new explicit profile control). The Desk never infers a pass from scores or from an exam date slipping by.

**Guards (all deterministic, all testable):** suppress inside **14 days** of the active cert's exam date (focus beats exploration; the Interests shelf itself stays open to a member who seeks it); suppress while the active cert has due Miss Deck work or any domain under the 60% floor; at most **one** nudge at a time, across all interests, in declared order (pathway relation — parallel recruit-stack rung before lateral move — breaks ties only when the member gave no order); nudge state per interest (unseen → shown → explored / dismissed / snoozed / promoted) with a **30-day cooldown** after dismissal and no re-fire after the interest's sample is completed unless the member promotes it or asks; in-product surfaces only (profile, library, run end screens) — no email or push in v1.

**Copy law:** the nudge quotes its own evidence and points at the standing taste — the same taste available to every visitor/member, not a reward unlocked by progress or by declaring the interest. Shape: *"Your last three FF-I measured runs average 82%, with every domain at or above the 60% floor. You marked EMT as an interest — start with the standard 15-question EMT sample."* No "you're ready to pass," no probability, no praise the numbers didn't earn (pace-never-prediction law applies to nudges in full).

**4 · End screens, the purchase ask + Guided Path.** The nudge module carries **no buy button and no checkout link**, ever; its only door is the interest cert's page/standard sample. On a current-cert run end screen it appears only when a trigger has fired, below the interpretation block + autopsy, and it never adds a second paid pointer. **The purchase ask follows the taste directly:** once the member takes the standard sample/diagnostic, that sample's own normal end screen may present the purchase path as its designated paid pointer — no intermediate bonus content, extended trial, unlock, or giveaway sequence is inserted between taste and ask. COMP2-4 half 2's Guided Path is where a *promoted* interest later gets its sequence — optional, sequenced by the same Desk Marks thresholds, working only within content the member already owns or can ordinarily reach, and never locking an owner out of anything purchased. ED-10 builds the ordering/copy + trigger; it does not build Guided Path.

### 6.3 Funnel-law compliance (hard constraints, as steered)

- **Directing ≠ pressuring.** One nudge, factual copy, dismiss/snooze controls that work permanently per interest, no countdown timers, no streak-loss framing, no repeated surfacing after dismissal inside cooldown. Suppression near the exam is part of the law, not a growth hack.
- **"Free exploration" means the bare minimum, and nothing more (narrow reading required by Manager Steering 2).** The earlier steering phrase "free exploration precedes the purchase path" must not be read as a new free-content layer. Exploration is exactly the standing taste that already exists for everyone: for a live cert, the standard **15-question sample/diagnostic** (whose per-domain scores save to the member's own record under the sample's existing rules); for an in-development interest, the existing desk/pathway page + Desk List state. No bonus questions beyond the standard sample, no interest-only deck/game/material, no extended trial, and no unlock for declaring or acting on an interest. The purchase ask follows that taste **directly** on the sample's normal end screen, as its designated paid pointer — never stacked beside the nudge itself.
- **The Corner is excluded absolutely.** No interest data, nudge, shelf, or pathway logic touches Mental Health Corner surfaces; no interest is ever inferred from Corner use; Corner content is never fed as "interest content." The exclusion is structural (Corner excluded from the feed's surface list), not a filter someone can forget.

### 6.4 Half (b) — what genuinely needs post-launch Learning Loop data

None of this can be built honestly today, and ED-10's acceptance must not claim it:

- **Observed-pace adaptation** (ED-1's core): reshaping the countdown plan around the member's *actual* session cadence, dwell, and completion patterns. The published-pace plan is the honest pre-launch form.
- **Trigger calibration:** whether "On pass pace" is the right moment — too early (distracts), too late (misses the desire window) — can only be tuned against aggregate outcomes: exploration starts/completions after nudges, promotion rates, and whether current-cert activity dips after a nudge fires. First tuning review after the first monthly Learning Loop cycle with meaningful volume (the MN-6 threshold discipline); thresholds change on data, with the change recorded.
- **Inferred interests:** after real behavior exists, the Desk may *suggest* — "You keep returning to EMT material — add it to your interests?" — only after repeated voluntary engagement across separate days, and only as a question the member confirms. Silent inference into the profile is rejected in advance.
- **Interest ordering + Guided Path sequencing across certs:** which interest to surface first when behavior and declared order disagree, and how a promoted interest's sequence should interleave with a still-active cert — both need the engagement evidence ED-1 already waits on. Even when tuned, this remains ordering/sequencing **within the member's existing entitlements**; the adaptive half inherits Steering 2 in full and cannot introduce interest-based unlocks or giveaways without a new Eric ruling.
- **No ML is required for any of this.** Deterministic rules, tuned by aggregate Learning Loop evidence (aggregate only — never sold, never ad profiling, per the Learning Loop's own gates).

### 6.5 Verdict, effort, queue placement

- **Verdict: ADAPT** — the deterministic core is ADOPT-shaped and specified above; the adaptive half DEFERs into ED-1 on named evidence. The proposal's one wrong assumption is that `target_certs` could carry interests; §6.2.1 corrects it without losing the idea.
- **Effort: M** for ED-10 (field + profile/signup editors + shelf ranking + trigger/state + audits + Panel-After-Build). The adaptive half is S–M of analysis/instrumentation on machinery that mostly exists, spent later under ED-1.
- **Proposed queue placement:** first post-launch Profile/Library wave — **tentatively rank 12A**: after rank 10's Panel-After-Build disposition and the committed rank 12 (GEN2-5 Drill Brief), ahead of the new-content waves at ranks 13–16, and ahead of VDOC-3 (Custom Exam Builder) and COMP2-4 half 2, both of which consume the declared-interest input ED-10 creates. It does not displace the sitting, the launch hard gate, or rank 11's Keeper-run SEO program. As a material profile/funnel change, ED-10 is **cycle-complete only after its Panel-After-Build gate** (§6.1 of the first digestion), with the Retester and Night-Shift seats specifically walking the near-exam suppression and the dismiss controls.

### 6.6 Dissent, preserved

- **Retester seat:** any cross-cert invitation before the exam is a distraction wearing a compliment; she accepts the design only because of the 14-day suppression + one-nudge cap, and would set the window at 30 days. Recorded for the calibration review (§6.4) to settle with data.
- **Dispatcher-Crossover seat (supporting, with a correction):** careers are not ladders — dispatch → EMT is a lateral move, and recruits carry the FF/HazMat/EMT stack *concurrently*, not in sequence. The pathway-relation typing in §6.2 (next-rung vs parallel-stack vs lateral) exists because of this seat; nudge copy must say "alongside" for parallel rungs and never imply a prerequisite the pathway doesn't have (the CFI-beside-the-ladder honesty rule is the template).
- **Spouse/family seat:** interests are career intentions; a member's chief, spouse, or department must never see them. The consent answer is structural (never in Bridge, never shared), recorded here so a future "helpful" sharing feature has to argue against it explicitly.

---

## Part 7 — Deposits (PENDING — for the Coordinator to land in `evolution-backlog.md`)

| ID | Deposit | Class | Effort / gate |
|---|---|---|---|
| ED-5 | **Independent Security Assessment + Evidence Pack** — evidence pack prepared internally now; external qualified assessment scoped per §2.3 (app/API, data layer, payments path, cross-account isolation; cross-tenant isolation + department-admin MFA tested on seeded staging tenants at console build) as a **hard ship gate** before the Bureau console / any department-admin or tenant-data onboarding. Early triggers: a department conditioning purchase on it, or security used as a sales claim. | ADAPT | Pack: S–M internal, no spend. Assessment: paid engagement, **Eric's approval at trigger**; tied to Bureau flip triggers |
| ED-6 | **The Value Gate** — named pre-build evidence gate for major features (L/XL, new infrastructure, recurring AI/vendor cost, new data category, expensive media form): cheap-form real-use test with pre-written kill criteria, split panel verdicts, graded willingness-to-pay signal (only purchase/commitment classes authorize the expensive form), cost truth, AI + 3D riders. | ADOPT | S (process) + S–M evidence work per feature · Product + QA + Margin |
| ED-7 | **Verification Center — ED-4's admin face** — generated internal view over ED-4 register + BANK_REVIEWS + gate record + flag/contact issue queue; accuracy-issue lifecycle (report → triage → SME ruling → fix → reviewer/date update in the same change); department-facing form = dated verification-state snapshot in Bridge/one-pager only. **Metadata only — never stems/keys/rationales to anyone.** | ADAPT | M (view + issue register) + standing Keeper ops · Coordinator/Keeper + SME + QA |
| ED-8 | **Priority-combination queue weighting** — hard gates first; then accuracy/trust 30 · core learning 25 · speed/UX 20 · instructor ease 15 · evidence 10 · feature count/novelty **0**. Brand-extensions breadth governed by capacity sequencing (core service levels green before extension waves draw SME/ops capacity); no catalog cap imposed, none removed. | ADOPT | S (process) · Product Manager |
| ED-9 | **Instructor-ease acceptance standard** — every instructor-facing build passes a cold-TO ≤5-minute find→configure/print→ready test; one-tap/one-page output; no console dependency for free tools; MDOC-7 prep-time/satisfaction measures become acceptance criteria in Panel-After-Build for officer material (applies to ranks 12 + 20 and their successors). | ADAPT | S–M (test design + fixes vary) · QA + Officer lane |
| ED-10 | **Interests & Pathway Nudges (deterministic core)** — `interest_slugs[]` distinct from `target_certs[]` (HazMat capture folded in); interests change **recommendations, ordering, and copy only — never entitlements**; shelves rank the existing catalog (cert-segregated, Corner excluded structurally) and the nudge target is the standing taste (cert page + standard 15-question sample/diagnostic under normal tier gates), with **no interest-based unlocks, bonus content, or extra freebie sequence** and the purchase ask following the taste directly; success nudges from per-cert Desk Check standing / domain coverage / member-confirmed completion, with 14-day exam suppression, due-work suppression, one-at-a-time, 30-day dismissal cooldown, zero paid pointers in the nudge. Adaptive half folds into **ED-1** on Learning Loop evidence. | ADAPT | M · T2 post-launch, proposed rank 12A · Panel-After-Build required · Product + Webapp + QA |

---

## Part 8 — Manager routing summary

| Item | Goes to | For what |
|---|---|---|
| 4 / ED-5 | Code Professional (evidence pack) + Coordinator (trigger watch) | Pack readiness now; procurement + Eric spend approval when a flip/early trigger fires |
| 5 / ED-6 | Product Manager + QA | Value Gate adopted into the build-intake path; first applications: Command Post scale-up, MN-5 vendor question, any future 3D/AI proposal |
| 6 / ED-7 | Keeper/Coordinator + SME + QA | Build as ED-4's face when ED-4 is seeded; sales snapshot wording through the public-claims gate before any department sees it |
| 7 / ED-8 + ED-9 | Product Manager (weights) + QA/Officer lane (ease tests) | Weights applied at the next queue review; ease acceptance wired into ranks 12/20 panel gates |
| 8 / ED-10 | Product + Webapp Lead + QA | Deterministic core at proposed rank 12A; adaptive half held under ED-1 until Learning Loop evidence exists |

**What this supplement deliberately does not do:** move the launch sitting, reopen the tutor ruling, un-kill VR/AI-scoring/3D-simulation, create a department login of any kind, or place a single backlog edit. Six deposits, all pending, each with its gate named.
