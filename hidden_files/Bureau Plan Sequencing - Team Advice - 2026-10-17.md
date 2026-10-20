# Bureau Plan Sequencing — Team Advice — 2026-10-17

**The fork:** The Bureau Plan (organization accounts: chief/training-officer roster, member invites, seat assignment, TO monitoring dashboard — per-member Desk Check status, runs completed, weakest domain, last activity — usage reporting, all-titles access) was ruled Oct 17 as **post-launch** (Brand Roadmap Arc D: crew packs at launch → EMT Class Pass → Bureau Plan). Eric asked (Oct 17, ~10:07 PM): pull a basic v1 into the launch window, or keep it post-launch? "You decide. Run the business. Get the teams advice. All the teams."

**Method:** five lanes advised in parallel, read-only — Code/Architecture, Conversion/Department Channel, SME/Training-Officer Reality, Margin/Business, Risk/Trust. Each gave a verdict, its strongest reason, and the biggest risk of its own position.

## Verdict summary

| Lane | Verdict |
|---|---|
| Code / Architecture | KEEP POST-LAUNCH |
| Conversion / Department Channel | KEEP POST-LAUNCH (conditional on the concierge bridge shipping with the launch offer) |
| SME / Training-Officer Reality | KEEP the console POST-LAUNCH; pull forward only the non-UI minimum (seat ledger, activation confirmation, rollup report) |
| Margin / Business | KEEP POST-LAUNCH (conditional on a dated build trigger) |
| Risk / Trust | KEEP POST-LAUNCH (conditional on consent prerequisites + a capped, consented pilot) |

**5/5 keep. No lane voted to pull the console forward.** Four of five independently specified the same bridge: crew packs sold high-touch at launch, with team-run seat assignment, a structured seat record, and a bounded, consented progress report — and a dated/triggered commitment to build the console as the first post-launch institutional wave.

---

## §1 — Lane positions

### Code / Architecture — KEEP
- **Costed the build:** a BASIC v1 (migration 0007 orgs/memberships/roles + RLS rework, access-seam and webhook changes — today's grant model is one buyer → entitlements, an org grant breaks it — invite/accept flow, seat ledger, TO dashboard, consent surface, a new cross-org leak battery + independent cross-verification, copy/runbooks) ≈ **10.5 build-days (range 9–12)**, plus **2–3 audit-days** (8 of 15 Grand Audit lanes reopen at least in part) plus one expected first-pass fix cycle ≈ **12–15 days added to the critical path**, day-for-day (tree-sequencing law: nothing parallelizes). The Lemon Squeezy wait is not usable slack — the audit signs a specific bake; later code re-bakes and restarts lanes (Charter §4.1/§4.4). 0007 would also land unproven in a sitting whose hard gate already carries the vault-key, live-tutor, and account-deletion production proofs.
- **A THIN v1 exists** (~4.25 build-days): don't widen RLS at all — one server route verifies officer membership and returns rollup fields only via the service role; ops grants by email (as today); seats = counted memberships with materialized entitlements; one read-only roster table. Code's judgment: this architecture should be the full build's foundation — but even thin displaces the hub + audit by ~a week, and it **cannot be sold as the Bureau Plan** (no self-serve roster, no movable seats, no reporting product) without overclaiming. Consent is not cuttable in any version (~0.5d).
- **Unpriced blocker:** Bureau has no ruled price ("priced at build" from crew anchors) — an annual price is an Eric fork forced mid-critical-path.
- **Strongest reason:** nothing about launch revenue is blocked by the missing org layer — individuals buy today and crew seats already fulfill safely (per-email, per-account admin grants can only ever land on one named account) — while everything about launch is delayed by adding it.
- **Risk of its own position:** the first real department is the highest-value transaction in the store; losing one to an institutional incumbent is possible, and building 0007 later *under sales pressure* is how RLS mistakes happen. Mitigations: a structured ops grant log from the first crew sale (order, buyer email, member email, product, date) so the later backfill is data entry, not archaeology; Bureau/F-10 as the **first** post-launch build wave; a named re-rule trigger (one department committing money for roster/reporting reopens the fork immediately).

### Conversion / Department Channel — KEEP, with the bridge as a launch condition
- **The sale splits in two:** the FIRST purchase is won on justification, and we already pass it — panel C11 (training officer, crew of 8, must justify in one paragraph to a chief): Pay Yes · Trust Yes · Justification PASS, from the one-pager alone (prices, crew math $69/$58.90 a seat, one itemized receipt, refund terms incl. unused seats). A $345–$589 one-time, partially refundable card purchase does not need a dashboard to be approved. The dashboard is a **management and renewal** condition — P5's "roster with movable seats" pain starts *after* purchase, and his annual-plan ask is about the renewal cycle (Roadmap: "the first renewal or second cohort is the brand signal, not the first sale").
- **Exposure math:** reachable pipeline in days 1–60 is hand-sold (no ads, social parked until live, outreach Eric-approved): plausibly single-digit qualified TO conversations, 0–3 closed crew packs; the subset that refuses without live monitoring ≈ **0–1 sales, $345–$589 at risk** — against delaying the 100/100 gate for a channel with proven intent (Round 1: Pay 10/11, Trust 11/11).
- **The real loss mechanism is deferral, not refusal:** "monitoring in development, join the list" invites a TO to wait; a pilot posture converts now. Also honest-fulfillment note: crew packs are on the LS deferred list (manual fulfillment) — manual is a liability if hidden, a feature if named.
- **Cheaper earlier blockers than the dashboard** (from P5's own record): no PO / invoice / W-9 / tax-exempt language anywhere; seat-assignment mechanism undescribed (CP-6); accessed seats can't move under current policy.
- **Strongest reason:** build the console when the first crew sale starts the renewal clock — with a real TO to design it with.
- **Risk of its own position:** if Eric's network produces *that* TO whose chief demands ongoing oversight, "report on request" reads as the sentence-not-a-tool problem in nicer words; departments buy on annual budget windows — miss the window, lose a year, not 60 days. **Tripwire:** if the first 2–3 qualified TO conversations stall specifically on monitoring, or one named department commits conditional on it, pull a basic read-only v1 forward immediately post-launch as Arc D's first build.

### SME / Training-Officer Reality — KEEP the console; pull forward the non-UI minimum
- **Day-1 reality:** a small-department TO is a collateral-duty officer, not an LMS admin. Week 1 jobs: a defensible receipt, naming the seats (title-per-seat matters), handing out access without a workaround, and giving one order in person ("be at On pass pace by your test date"). **A TO would open a monitoring dashboard 2–4 times in month 1** — an activation check, a who's-on-pace check near a test date, and when the chief asks. ResourceOne envy is real but is about *legitimacy at purchase*; actual LMS use in small orgs is episodic and deadline-driven. A launch dashboard would open onto empty states (**No runs yet**, **Early days**) for exactly the buyers it was built to impress. The dashboard's moment is month 3: training-file outcomes, cohort domain drill, seat moves, the renewal decision.
- **The usefulness line:** show only what a TO can fairly act on — seat holder + title, activated Y/N, last activity date, measured runs count, Desk Check verdict, weakest domain (member + cohort aggregate). Never: minutes/time-on-page, logins, per-question forensics, cross-member rankings (already house law — and ranking would corrupt the Desk Check data itself), streak policing.
- **The bridge report, specced:** the rollup data already exists server-side (Desk Check verdicts from measured runs). The report must carry: filing header (org, period, generated/as-of dates, seats purchased vs. assigned vs. activated), one row per member (name, desk, activated, runs, last activity, verdict in exact house wording, weakest domain — actionable rows first), the cohort rollup block on top (the part the TO forwards to the chief), and a definitions footnote ("pace, not a promise" + what a measured run is). Stated cadence (monthly + on request with a business-days turnaround). It must **never** claim: real-time data, pass probability, course completion / CE / training-hours equivalence, completeness beyond Desk-recorded runs in the window, or that non-use equals non-compliance.
- **Strongest reason:** monitoring value is back-loaded by nature; in month 1 there is almost nothing to monitor, while the console's build cost is L-scale and lands on the window the store, payments, and banks still need.
- **Risk of its own position:** the bridge is also the risk concentrated — one late, wrong, or unfair "No runs yet" report in month 1 does more damage than no report. If the team can't produce the rollup reliably from a clean seat ledger, narrow the crew-pack promises rather than improvise per buyer.

### Margin / Business — KEEP, with a date on it
- **Crew today (net of LS 5% + $0.50):** Crew 5 nets **$327.25**, Crew 10 nets **$559.05**. Months 1–3 scenarios: floor $0–$559 net (procurement stalls on missing PO/W-9 language); central ≈ 2× Crew 5 + 1× Crew 10 = **$1,214 net, once, ever**; stretch ≈ $2,101.
- **Bureau v1, if it existed:** all-titles + movable seats + reporting can't credibly sit at one-time per-seat prices; plausible **$99–$149/seat/year** or ~$999/yr flat to 10 seats → a 10-seat department is $990–$1,490/yr recurring vs. $589 once (**+70% to +150% lifetime revenue per department by end of Year 2**). Anchor warning: institutional comparables (Fisdap/Platinum) are **claims on file, not verified prices** — direction only. **But in months 1–3 a v1 would be admired, not bought:** a new annual price restarts the TO's approval memo, procurement paperwork doesn't exist yet, and proof (First Readers, reviews) is only being generated in that window. Realistic incremental M1–3 revenue from pulling forward: **~$0–$1,000, expected value near the bottom.**
- **Opportunity cost:** a 1–2 week launch slip defers *all* individual revenue (the volume engine behind the modeled $400–$1,200/mo by month 6) plus the proof chain (reviews → TO confidence → Bureau close). The trade is not individual revenue for department revenue; it's earlier everything for the same department revenue, worse-proven.
- **Wrong-console risk:** we hold exactly one TO data point (P5, a persona). Unknown: which reports get opened, seat-move frequency, real cohort sizes (3-person bureau vs. 25-person academy break both roster design and tier pricing), enrollment workflow, actual buying blockers (likely paperwork). Building now locks the org/seat data model, the LS annual structure (note: the webhook deliberately does not handle renewal events today; PLUS is one-time by design), printed privacy promises, and a Bureau price that becomes an anchor. Crew packs are the **paid discovery instrument** for F-10.
- **Strongest reason:** timing mismatch — the Bureau Plan's value is renewal, which materializes in Year 2 and only after departments have used and trusted the product.
- **Risk of its own position:** "post-launch" becomes "never" once post-launch waves compete. **Mitigation is not optional: date the build** — first 3 crew departments or the Day-90 review, whichever first — and capture intent at launch with a Bureau founding-interest list (the lane also floats a written crew→Bureau credit promise at launch; see §6 — that's a public claim and needs Eric's approval before any copy carries it).

### Risk / Trust — KEEP; the consent design is not settled enough to build fast
- **Only two sentences of the privacy design exist:** the TO sees progress, never tutor chats; the invite states what the TO sees before a member accepts. Everything that determines the schema is undecided, and the non-negotiables are: (1) an **enumerated field whitelist** shown at invite-acceptance (fields named individually, with the TO's name/org — anything not listed is not visible; tutor content on an explicit never-list, enforced in the query, not just hidden in the UI); (2) a **member-visible mirror** — the member can open the exact view their TO sees of them; (3) **revocable, non-coerced consent** (declining can't cost the member their personal account or purchases; self-serve Leave; stated rules for separation/reassignment); (4) a **personal-entitlement firewall**: visibility must key to the org-granted seat/cert, never to `user_id` globally.
- **The firewall is currently impossible:** attempts are not tagged by entitlement source. A member studying FF-I on the department seat and FI-II on a personal $99 purchase cannot be shown one without exposing the other; same-cert overlap has no ruled answer. This alone forces a migration + attempt-tagging + a ruling — a design pass, not a sprint task.
- **Audit surface:** org monitoring is the product's **first cross-user data flow**; every proven protection (own-only RLS, server seam, tutor owner-checks) assumes the opposite. The classic failures are cross-tenant: TO in Dept A reading Dept B's roster, stale membership surviving a seat move, role check missing on one route. Under Charter unanimity, one such finding is an unsigned lane and a re-bake. Note also License Gap 1: even *individual* credential-sharing has zero technical deterrent today — we'd add a second, larger sharing surface (invite links, shared rosters) on top of an undeterred first one.
- **Strongest reason:** the highest-consequence privacy surface we will ever build would get the least design time and land inside a unanimity audit it can single-handedly block.
- **Risk of its own position:** if a chief's procurement requires a dashboard (Fisdap/Platinum trained that expectation), post-launch + manual pilot loses to a live console; and manual reports can become unscalable ops debt that trains us to share member data by spreadsheet — the worst of both worlds. Mitigations: cap the pilot (first 1–2 departments), put the Bureau design pass on a named post-launch date in the goal file the week we launch, treat the first asking department as a design partner under a signed pilot letter.

---

## §2 — Where the lanes agree, and where they differ

**Unanimous (all five):**
1. The console does **not** belong in the launch window. Cost estimates converge: basic v1 ≈ 12–15 days on a single-tree critical path that currently runs Fix Loop C → hub build → final bake → unanimous audit → a sitting already carrying three production proofs — for ~$0–$1,000 of expected months 1–3 revenue and 0–1 plausibly at-risk sales.
2. The dashboard is a **renewal** instrument, not a first-purchase gate. The first sale is won on the one-paragraph justification (already proven on paper by C11); monitoring wins the second cohort and the annual renewal.
3. Crew packs at launch must **not** ship as a bare product with a waitlist line. A bridge is a launch condition, and the bridge is ops work, not code: team-run named-cohort setup, a structured seat record from the first sale, and a bounded, consented progress report.
4. **Consent is a design pass, not a feature line** — and it is the true long pole, ahead of any code: field whitelist, member mirror, leave/revocation rules, and the personal-entitlement firewall (which today's schema cannot express).
5. "Post-launch" must carry a **date or a trigger**, or it drifts to never while other waves compete for the same cycles.

**Differences of emphasis (no lane contradicts another; the synthesis orders them):**
- **How much to pull forward:** SME specifies the launch-window minimum precisely (seat ledger + activation confirmation + monthly/on-request rollup). Code's grant log is the same ledger seen from the data side. Conversion makes the same bridge a *condition of selling crew packs at all*. Risk caps it (first 1–2 departments, consented, named as a pilot). These compose into one bridge package (§3) — the cap governs scale, not whether it exists.
- **Thin v1:** Code proved a ~4.25-day thin build exists and still voted keep — it can't carry the Bureau name honestly, and it spends the audit's scarcest resource (a frozen bake) on a pilot. No other lane wanted it in the window. It survives in the recommendation as the console's *architecture* (server-side rollups, own-only RLS untouched), not as a launch item.
- **The flip trigger:** Conversion's tripwire is qualitative (TO conversations stalling on monitoring); Margin's is calendared (first 3 crew departments or Day-90). Code's is transactional (one department committing money). §4 takes the union — whichever fires first.
- **The credit promise:** Margin floats a written crew→Bureau credit promise at launch (captures P5's intent for zero build days). Conversion cautions that no price or credit promise has been ruled, and the Roadmap's honesty law governs. The synthesis carries it as a recommendation *to Eric*, not as copy (§6).

## §3 — Recommended call

**KEEP POST-LAUNCH — with the Bridge Package, a dated trigger, and the console as the first post-launch institutional build.** Specifically:

1. **Launch window (no new UI, no migration):** ship the department offer as ruled — crew packs (manual fulfillment, named as team-run), the "For Departments & Training Officers" page and one-pager carrying the §5 promise set, and these ops commitments from the first crew sale:
   - a **structured seat ledger** kept by the team (order, buyer, member name/email, title/seat, activation date) — this is simultaneously the fulfillment record, the report source, and the Bureau backfill;
   - an **activation confirmation** to the buyer when the cohort is live;
   - a **rollup report** per the SME spec (§1): monthly for active crew cohorts + on request with a stated business-days turnaround, delivered only under the disclosure in (2).
2. **Disclosure before data:** before the first report on any cohort, each member is told — in writing, at seat setup — exactly which fields the TO receives (the whitelist: seat/title, activation, measured runs count, last activity date, Desk Check verdict, weakest domain; tutor content never), that the report is a dated snapshot of Desk-recorded runs, and that they may ask what was sent. This is the launch-window subset of the Risk lane's consent non-negotiables, operable by ops without code. The full consent build (in-product whitelist acceptance, member mirror, leave flow, attempt-tagging firewall) is specced in the post-launch design pass and is a **gate on the console**, not on the bridge — the bridge stays inside what the disclosure covers, per-member, or the member is reported in aggregate only.
3. **Post-launch order:** Bureau Plan / F-10 is the **first institutional build wave** (ahead of pure-composition waves), in this sequence: (a) consent + firewall design pass (field whitelist, member mirror, leave/separation rules, attempts tagged by entitlement source, same-cert overlap ruling) → (b) console on Code's thin architecture (server-side rollup route, own-only RLS untouched; materialized seat entitlements) → (c) self-serve roster, invites, movable Bureau seats, exports layered on. EMT Class Pass sequencing inside Arc D is unaffected.
4. **Price nothing now.** Bureau annual pricing ($99–$149/seat/year is the lanes' plausible band, unvalidated against any verified institutional price) is set at build, from crew anchors and real TO evidence — not in the launch window, and never printed before it exists.

## §4 — Trigger conditions that flip the decision

The build starts at the **first** of these, without a new fork:

1. **Third crew-pack department** closes (three live cohorts = the renewal problem is real and near).
2. **Day-90 post-launch review** arrives, whichever comes first against (1).
3. **One named department commits money conditional on roster/reporting** (a signed pilot letter or PO conditioned on it) — Code's re-rule trigger; at that point a buyer, not speculation, justifies the ~10.5 build-days.
4. **The first 2–3 qualified TO conversations stall specifically on monitoring** (Conversion's tripwire — stalling on price, paperwork, or seats does not count) → pull a **basic read-only v1** (Code's thin architecture: roster, activation, runs, last activity, weakest domain; no movable-after-access seats, no annual plan) forward as Arc D's first build, ahead of the full console.
5. Any **privacy or consent incident** in the manual bridge (a report sent beyond its disclosure, a member surprised by a report) → the bridge pauses, the design pass accelerates, and no further per-member reporting until it lands.

## §5 — What the department page may honestly promise under this recommendation

**May promise (all cashable at launch):**
- Crew packs today: 5 seats $345 ($69/seat) / 10 seats $589 ($58.90/seat), Exam System, any title; one itemized receipt; refund terms at the decision point, unused seats refundable on the standard terms.
- **Every seat is one person's own account and library** — no shared logins, ever; seats are assigned to named individuals by the team (say how: buyer sends the roster → team assigns → buyer gets an activation confirmation when the cohort is live). Name manual fulfillment as team-run setup, not as a delay.
- Each member gets the full individual product: their own diagnostic, weakest domain named, and their standing in **Desk Check** language — a published readiness standard the officer can set as the cohort's target ("On pass pace by test day").
- **A cohort progress report, monthly and on request** (stated turnaround), described exactly as it is: a dated snapshot — who activated, runs completed, last activity, Desk Check verdicts, weakest domains, cohort rollup — with members told at setup that the officer receives it. No "dashboard," no "real-time," no date for either.
- The Bureau Plan, honestly framed: *"Founding departments start on crew packs today — cohort setup and progress reports are done by the team until the Bureau Plan (department roster, movable seats, training-officer reporting) ships, and founding departments get first access."* No price, no credit, no date.
- A procurement contact path (HereToHelp@) for invoice/W-9/PO questions — listing only documents the team can actually produce at the sitting.

**May never promise (until the build that cashes them exists):** a live dashboard or any monitoring date · movable seats after access (current policy: unactivated seats are assignable; an accessed seat is that person's) · an annual Bureau price or renewal terms · real-time or per-member data beyond the disclosed report · free code-cycle edition updates · course completion, CE credit, or training-hours equivalence for prep work.

## §6 — Reserved for Eric (not needed tonight; scheduled with the design pass)

1. **Consent sign-off:** the field whitelist and the personal-entitlement firewall rule are a public claim about members' privacy — Eric approves the field list and the same-cert-overlap ruling at the post-launch design pass, before the console build starts.
2. **Crew→Bureau credit promise:** Margin's proposal (crew-pack spend credited toward a future Bureau Plan) captures real intent for zero build days, but it is a public claim about the business — it ships only on Eric's explicit approval, and no department copy carries it before then.
3. **Bureau annual price:** set at build from crew anchors + TO evidence (Eric's spend/price fork class), informed by the bridge cohorts' actual usage.

*Advice prepared for the Coordinator's decision. Lane positions are preserved in substance above; the decision and its record belong to the Coordinator in the business chat.*

---

## COORDINATOR DECISION — recorded Oct 17, 2026 (~10:12 PM PDT)

Eric delegated this call to the Coordinator ("You decide. Run the business. Get the teams advice. All the teams."). The advice was UNANIMOUS 5/5 — KEEP POST-LAUNCH — and the evidence supports it on every lane.

**DECISION: The Bureau Plan stays post-launch. The Bridge Package is adopted as a LAUNCH condition of the department offer.**

Reasoning, in order of weight:
1. **Cost vs return.** A basic v1 costs ~12–15 days on the launch critical path for an unpriced product and ≈$0–$1,000 incremental revenue in months 1–3, while delaying ALL individual revenue and the proof chain. Crew packs ($345/$589, net $327.25/$559.05) sell from day one without it.
2. **The dashboard is a renewal condition, not a first-sale condition.** The first department sale is won on the one-paragraph justification (already proven: the C11 training officer passed it on the one-pager alone). A launch console opens onto empty states for exactly the buyers it should impress; monitoring value is month-3.
3. **The privacy firewall does not exist yet.** Attempts are not tagged by entitlement source, so a rushed console could expose a member's PERSONAL purchases to their chief. The consent build (field whitelist, in-product acceptance, member mirror, leave flow, attempt-tagging) is a design pass, not a sprint — it gates the console, permanently.
4. **The bridge captures the real value now.** Team-kept structured seat ledger from the first crew sale + activation confirmation + bounded rollup reports (SME spec: filing header, whitelist fields only, cohort rollup, definitions footnote; never real-time, never pass predictions, never completion/CE claims) + the member field-whitelist disclosure IN WRITING at seat setup, before any report ever runs.

**Sequencing:** Bureau/F-10 = first post-launch institutional wave: design pass (consent build + attempt-tagging firewall) → console on the thin architecture → self-serve roster/invites/movable seats. Priced at build from crew anchors; nothing priced now.

**Flip triggers (first one wins; no new decision fork needed):** third crew-pack department closes · Day-90 post-launch review · one named department commits money conditional on roster/reporting · first 2–3 qualified TO conversations stall specifically on monitoring (basic read-only v1 jumps the queue) · any consent incident in the manual bridge (bridge pauses, design pass accelerates).

**Reserved to Eric (batched to the design pass, not tonight):** consent field-list sign-off · the crew→Bureau credit promise (a public claim about the business — no copy carries it without his approval) · the Bureau annual price at build.

**Department page (hub build):** promises per memo §5 only. The incumbent build study (ICC/NFPA/IFSTA) feeds the v1 spec when it lands.
