# Profile–Library Consolidation + Achievements Exploration — 2026-10-18

**Eric's idea, verbatim (Oct 18, 2026, ~9:35 PM):** the library should live inside the profile — clean up the tabs; when a member goes to their profile, their saved information is there: purchase history and purchased material. Plus badges for completed work / achievement awards; achievements or "moving up in rank" rewarded — maybe a discount? "Its an idea. Let's come up with more."

**Process:** Eric's pipeline law — lanes discuss, **vote per proposal**, dissent preserved, escalation packet on top. Six lanes sat: **Design & Organizing** (Design Manager's lane — UI/UX Designer · Design System Specialist · Accessibility Professional) · **QA & Trust** (QA Manager's independent lane) · **Sales & Marketing** (Conversion · SEO & Analytics, under the Sales & Marketing Manager) · **Certification Managers** (the eight desks, through the Material Review Manager) · **Platform & Ops** (Platform & Ops Manager, who is also Release Manager) · **Customer & Community** (Customer & Community Manager's lane). Docs only — nothing built, nothing re-slotted silently.

---

## §0 — ESCALATION PACKET (the chain's top)

**The headline the lanes send up:** Eric's idea is **two-thirds built**. The static profile's own heading already reads *"📚 Your library lives here"*; the app profile is likewise a consolidated member home. The **webapp — the surface where purchases actually happen — is the split one**: a summary card on `/profile`, the real library behind a separate `/library` tab. And the one piece Eric named that exists **nowhere** is the **purchase history** (what you bought, when, its status). The consolidation is right. It is also **post-launch work** — nothing in this packet touches the sitting, the hard gate, or the launch queue.

| Proposal | Votes (6 lanes) | Verdict | Slots |
|---|---|---|---|
| **P1** Library-in-profile consolidation + purchase history | ADOPT 2 · ADAPT 4 · REJECT 0 | **ADAPTED** | First post-launch wave; PS-13 test is the ship gate |
| **P2** Badges / achievements | ADOPT 1 · ADAPT 5 · REJECT 0 | **ADAPTED** — extension of the shipped Desk Marks, not a new system | Post-launch; rides P1's wave or the next |
| **P2-sub** "Moving up in rank" language | REJECT 6 · ADOPT 0 | **REJECTED, unanimous** | Never |
| **P2-sub** Share-a-badge artifacts | REJECT 5 · ADOPT 1 | **REJECTED** (dissent recorded, §4) | Never |
| **P3** Achievement → discount rewards | ADOPT 0 · ADAPT 2 · REJECT 4 | **REJECTED by the lanes** — collides with Eric's own standing rulings (priced below) | Only Eric can overrule his own law |
| **P4** Originated ideas (6) | per idea, §6 | 3 fold into P1's build · 2 deposited · 1 gated | As noted per idea |

**Law conflicts named:**
- **P3 collides head-on with two of Eric's own prior rulings.** The Retention Slate's rejected list — adopted into the Vision digestion (§13) — rejects *"Points/XP currency redeemable for discounts or content unlocks"* **outright**: "Rewards evidence mastery; there is no points economy." The Marketing digestion (R-5) rejected referral/achievement reward menus again: **"Desk Marks are competence marks, never currency."** Under the idea-intake rule the lanes cannot adopt P3; they priced the overrule instead (§5). The lawful feed the lanes adopted in its place: **achievement and pass moments become delivery surfaces for the ruled referral program** (10%-off friend code + $10 credit, Arc E trigger, GEN2-3 already rules the pass moment) — achievements feed referral as *timing*, never as currency.
- **P2's "rank" framing collides with Trust Law 3** (a model never wears a uniform it didn't earn). Rank in the fire service is earned through promotional processes; a study product printing "Rank: Captain" for quiz completion would read as a credential claim. The lawful vocabulary already ships: the marks live under **"🛡️ Your service record at the Desk"** — a training record, not a rank ladder.
- **P1 collides with nothing**, but is fenced by the Placement Doctrine both ways: Nothing Buried forbids hiding the library inside a long profile page just as it forbids the split that strands it behind a second tab. PS-13 (findability is *tested*: tree + first-click, n≥20, ≥75% direct / ≥85% eventual per task) is the ship gate for the nav change.

**Eric's decisions:** one, and only if he wants it — **overrule his own Retention Slate + MDOC rulings to make marks redeemable** (the lanes recommend he does not; §5 prices it). Everything else is slotting, recorded here: P1 + purchase-history Phase A proceed as a first-wave post-launch build on the Coordinator's sequencing; amounts in purchase history (Phase B) are a later yes/no he can take whenever — the data reason is in §1.

---

## §1 — CENSUS: what exists today (verified from the trees, Oct 18, 2026)

### Webapp (the money surface)
- **Header tabs (7):** Products · The Profession · The Lab · QOTD · Get the App · **Library** · **Profile** — plus the cert tab-bar beneath (FF-I · FF-II · Driver/Operator | CFI · FI-I · FI-II | EMT | HazMat Awareness · HazMat Operations). Library and Profile are **two separate member tabs**.
- **`/library`** (standalone route, rank 8): everything the account holds — owned packets, the free member shelf, PLUS — searchable by title/cert/type and bank-domain terms; cert chips; type filter; favorites-only; per-account favorites (`/api/member/favorites`); access badges incl. *"Yours via \<bundle\>"*; "Question bank last reviewed \<date\>" on bank-backed items only, every date sourced from a real review record.
- **`/profile`** (591 lines): identity head with a **computed status label** (PLUS Member / Paid Member / Free Member — a label, not a rank) · exam countdown + CountdownPlan · editable profile card (display name, target certs, exam date) · **Library card** — owned entitlements as a list with study doors, "Owned — never expires" / "Active through \<date\>", PLUS shelf links, and doors to `/library` and the catalog · VoucherCard (voucher-bundle owners) · Free shelf card · **Diagnostics card** (Desk Check history, weakest domain, practice time from graded dwell — webapp only, because only webapp runs carry dwell) · **Desk Marks strip** · My dates (renewal/training dates, ≤30-day flag) · Export my data (TDOC-9) · Upgrade card · Delete account.
- **So on the webapp the profile already *summarizes* the library; the library itself lives one tab over.**

### Static site
- **Header tabs (5):** Products · The Profession · QOTD · Get the App · **My Profile**. **No Library tab exists** — there is nothing to clean up; the profile is the member home.
- **`profile.html`** sections: *"📚 Your library lives here"* · 📚 My Library · 🎯 Today's Mission · 🛡️ Your service record at the Desk · 📅 My dates · ⬇ Export my data · PLUS card. Device-local, per the static architecture.
- One split remains on static: **glossary favorites live on the glossary page** (★ + toolbar inside the member-locked region); the profile does not surface a favorites count or door.

### App (PWA)
- Separate `library.html` and `profile.html`; home links library ×4, profile ×2.
- **`library.html`** is catalog-form: cert shelves (FF-I · EMT · FF-II · FI-I · FI-II · CFI) + *"Sample packs — in your library"* + BYOB and Exam Room Kit doors + ★ favorites with search/cert-filter/favorites-only toolbar (rank 8).
- **`profile.html`** is the consolidated home: What you have · 📚 My Library · 📊 My diagnostics · 🩺 My run autopsies · 🛡️ Your service record at the Desk · 📅 My dates · ⬇ Export my data · Always yours · With your PLUS term · Packets you own · PLUS card.

### The gap Eric named — purchase history
**No surface renders a purchase history.** A full-text search for purchase-date / order-history / receipt / amount-paid rendering across the webapp profile, the library client, and the data export returns **zero**. What the data layer actually holds (migration 0001): each entitlement carries `created_at` (grant date), `starts_at`, `expires_at`, `source` (purchase / admin / promo), and `order_id` (written by the webhook only). **It does not hold the amount paid** — Lemon Squeezy is merchant of record and holds amounts; the Desk's records can honestly show *item · granted date · status/expiry · how it was granted*; they cannot print a price-paid figure they never stored. Refunds **expire** entitlements, never delete them — so an honest history can show "ended" states instead of silently vanishing rows.

### What already exists as "achievements" — Desk Marks (shipped, all three surfaces)
`lib/retention.ts` MARK_DEFS + the component's own design law, quoted because it governs P2: *"Marks are computed from real evidence only… no points, no totals, nothing comparative, nothing shown to anyone else."* Earned marks are **permanent** (first-earned date kept, never un-earned); unearned marks show as outline teasers with the honest requirement.
- **First Rep** — first graded run · **100 Questions Answered** · **500-Question Club** · **7-Day Streak** (QOTD) · **Full Sim Finished** (PLUS; complete 50-Q Exam Sim, any score) · **Deck Cleared** (full flashcard deck sorted to Know) · **Domain Leveled — \<domain\>** per (cert, domain): **≥75% across ≥10 answered** in that domain.
- They render on the profile under **"🛡️ Your service record at the Desk"** (static + app headings; webapp Desk Marks strip).

---

## §2 — THE LAW ON THE TABLE (cited, not paraphrased into softness)

| Law / ruling | Source | What it binds here |
|---|---|---|
| No public leaderboards, no peer competition, no XP | Vision digestion (peer challenge / leaderboards / XP rows, all REJECT); Lab design §3.3 (public drill leaderboards KILLED) | P2: recognition stays private and self-referenced — competition is against the Desk Check standard and your past self |
| **"Points/XP currency redeemable for discounts or content unlocks" — REJECTED outright** | Retention Slate rejected list, via Vision digestion §13 ("Learning XP") | P3 as floated is this exact mechanic with marks in place of points |
| "Desk Marks are competence marks, never currency" | Marketing digestion R-5 (achievement reward menus rejected) | P3 again; also P2's share mechanics |
| Referral economics ruled: **10%-off friend code + $10 referrer credit**, ships on the **Arc E trigger** (grant/revoke proven on real orders), delivered at the pass moment (GEN2-3) | Marketing digestion D-11; catalog record (roadmap, NOT shipped) | P3's lawful neighbor: the only ruled reward channel, and it is not live yet |
| Trust Law 3 — a model never wears a uniform it didn't earn ("realistic / simulator-grade / instructor-grade" banned) | Brand Trust Dissection, Oct 18 | P2: no badge may read as a credential, qualification, or **rank** |
| Nothing Buried + PS-13 (findability tested, n≥20, ≥75% direct / ≥85% eventual per task, filed by task; a nav/door change ships only after the test) | Placement Doctrine, PS-13; UX lane criteria (primary doors ≤2 taps) | P1 both ways: the split strands the library; a bad fold buries it |
| PLUS10 scope = 10% off **exactly 13 products** (Guides, Systems, Career Track only); owner ladder prices never stack with bundles; BYOB guardrails assume ruled prices | Catalog record | P3 margin/stacking math |
| Mental Health Corner sells nothing, counts nothing, is structurally excluded from inference mechanics | Corner charter; ED-10 | P2/P3: no mark, streak, or reward may touch the Corner — nothing there is earned or counted |
| Migrations 0007–0010 run at the sitting, in order; the tree is in hard-gate posture | Sitting record | P1 timing: a route/nav change now re-opens baked censuses and gate proofs for zero launch benefit |

---

## §3 — P1: LIBRARY-IN-PROFILE CONSOLIDATION (+ PURCHASE HISTORY)

**Lead lane: Design & Organizing.** The lane's opening position: Eric is describing the static and app profiles back to us — the webapp is the outlier, and the fix is to make the webapp profile the canonical member home at **full depth**, not to shrink the library into a card.

**The build shape the lanes converged on (ADAPT form):**
1. **`/profile` becomes the member home at full depth.** The Library card grows into the complete library *section*: the full catalog of what the account holds, with the search, cert chips, type filter, favorites, access badges, and reviewed-dates that today live only at `/library` — rendered as a named, anchored section of the profile (`/profile#library`), with a jump door at the profile head ("Your library — N items ↓"). Section order on the page: identity/status → countdown → **library** → purchases (below) → diagnostics → service record (marks) → dates → export → account. The library sits **above** the trophies: Nothing Buried cuts against burying a member's purchases under their badges.
2. **The header loses the Library tab** (7 → 6 tabs on webapp). `/library` **301-redirects to `/profile#library`** — bookmarks, the footer link, and the welcome sequence's doors never 404. The route is retired as a *page*, not as an address.
3. **Purchase history rides the same build — Phase A only.** A "Your purchases" section under the library, rendered entirely from records the Desk already holds: **item · granted date · status** ("Owned — never expires" / "Active through \<date\>" / "Ended \<date\>" for expired/refunded rows, shown, never vanished) · **how granted** where it isn't a purchase (manual/Bridge grants labeled honestly). **No amounts** — the Desk never stored them (§1); the section footer names where the money record lives in the member's own email receipts, in vendor-neutral words. **Phase B (amounts)** would need the webhook to capture amount-at-grant plus a new column — a post-launch migration of its own; it cannot backfill honestly for orders placed before it exists, which is every order there will ever be at launch. The lanes' recommendation: Phase A ships; Phase B is Eric's later yes/no with this paragraph as the brief.
4. **Static + app: alignment, not rebuild.** Both profiles already consolidate. The wave carries only: static profile surfaces a favorites count + door to the glossary favorites (closing the one split found in the census), and naming alignment so all three member homes use the same section vocabulary ("Your library · Your purchases · Your service record · My dates · Export my data").
5. **The gate:** PS-13 tree + first-click test on the new tab set before it ships — tasks in member words: *"Find the packet you bought"* · *"Find what you saved"* · *"Find when your PLUS ends"* — ≥75% direct / ≥85% eventual per task, filed by task. A fail renames doors; it does not add a tour.

**Timing — the honest part.** This is **not** pre-launch and **not** at-sitting work. The sitting sequence is gated on Lemon Squeezy approval and the tree is in hard-gate posture; a nav/route change now re-opens the baked a11y census, the route proofs in the hard gate, and the finder rechecks — real risk bought for a change no launch customer can see before launch anyway. **It slots as a first-wave post-launch build.** It does not displace MN-1 (ranked build-first post-launch); the two touch different surfaces and sequence in either order at the Coordinator's call. **Interim state, stated honestly:** what exists today works — the profile summarizes the library and doors to it in one tap; nobody's purchases are hidden, merely one tap from their home. The consolidation removes a seam, not a defect.

**Cost shape:** no new migration (Phase A reads existing entitlement fields) · one route retired with a redirect · nav census + gate-proof updates · PS-13 test as the only human-hours-heavy item.

**Votes — P1:** ADOPT — Certification Managers ("students think in desks, not in 'library vs profile'; their saved stuff should sit inside the one room they're already in") · Customer & Community (ADOPT — ""where is my stuff?" is the member question this job exists to answer; one home means one answer: *it's in your profile*"). ADAPT — Design & Organizing (the shape above; a fold without the anchored section and the jump door is a burial, and the lane will not sign a burial) · QA & Trust (conditions: refunded rows render as ended, never deleted from the member's own view — Trust Law 2 is evidence, and a history that edits itself is not evidence · the PS-13 regression test is a ship gate, not a follow-up) · Platform & Ops (post-launch or nothing: "I am the Release Manager for one launch. A tab change in sitting posture is how a clean gate gets a self-inflicted wound") · Sales & Marketing (ADAPT with dissent-in-part below). REJECT — none.

> **Sales & Marketing dissent-in-part (preserved):** "The standalone Library tab does quiet funnel work today: an owner browsing their shelf is one glance from 'Browse the catalog.' Fold the library into the profile and that adjacency dies unless the consolidated section keeps a catalog door at its foot, in the same visual weight it has now. We vote ADAPT on the condition that door survives the fold — adjacency inside the member's own room is the lawful version of the upsell: present, named, never pressure."


---

## §4 — P2: BADGES / ACHIEVEMENTS

**Lead lane: QA & Trust (the law check).** The lane's threshold finding: **the lawful form of this idea already ships.** Desk Marks are private, evidence-only, points-free, total-free, non-comparative, permanent, and shown to no one else — every property the standing rejections (leaderboards · XP · peer competition) were protecting. P2 is therefore an **extension** question — which new marks, honestly defined — plus two framing questions that fail on law.

**Sub-vote 1 — "moving up in rank": REJECTED 6–0.** Every lane, same ground stated six ways, QA's wording adopted: *rank is not a metaphor a study product may borrow.* Fire-service rank is earned through promotional examination, appointment, and service — a member who finishes our FF-I bank has done real work and has earned a **record** of it; print "Rank: Captain" over that record and the Desk is wearing a uniform it didn't earn (Trust Law 3) and implying a qualification it cannot confer. The shipped vocabulary is the answer: **service record** — the same framing a training file carries at a real department. The profile's computed status labels (PLUS Member / Paid Member / Free Member) are membership facts, not ranks, and stay.

**Sub-vote 2 — share-a-badge artifacts: REJECTED 5–1.** A mark that can be exported as an image stops being private by design and becomes social proof and comparison fuel — the two things the marks system was built to never be. The Desk's shareable pass artifact already exists in ruled form (the Pass Card, GEN2-3) and it celebrates the **real exam**, which is the achievement that matters.

> **Dissent (Sales & Marketing, preserved):** "A member screenshotting their own service record is their own speech about their own work, and a designed share card would travel further than a screenshot. We record the dissent and accept the lane ruling — the day marks become marketing is the day members start performing them instead of earning them. That trade isn't ours to make against design law written into shipped code."

**What "completed work" honestly means — Certification Managers' definitions (adopted as the extension spec).** A mark may certify only what the Desk measured:
- **Coverage is a fact; mastery is a threshold; attendance is neither.** "Answered every question in the current bank at least once" (coverage) is printable. "Completed the practicals" is **not** — the Desk cannot verify hands. Practicals recognition, if it exists, is labeled **"Practicals Reviewed — \<desk\>"** (studied), never "performed" or "completed."
- Bank-version honesty: coverage counts against the bank as it stands; if the bank grows, the mark's caption carries the bank size it was earned against ("Bank Covered — FF-I · 150-question bank"). Earned marks never un-earn (standing design law), so the dated caption is the truth-teller.
- New marks proposed and voted into the extension set:
  - **Bank Covered — \<cert\>** (every question in the cert's current bank answered ≥1×)
  - **Full Circuit — \<cert\>** (every domain of one cert at Domain Leveled)
  - **Returned and Re-Leveled** (a domain that fell below the line on later evidence, brought back to ≥75% — a correction mark; it fits the team's culture law: *we fall down, we get up, and the record shows both*)
  - **Final Week Reps** (≥50 graded answers in the 7 days before the member's own entered exam date — a behavior fact about the member's own date, labeled as such)
  - **Practicals Reviewed — \<desk\>** (all of a desk's skill sheets opened and marked studied — captioned "reviewed," full stop)
- **Corner exclusion, restated for the build:** no mark is earned from, displayed in, or counted via the Mental Health Corner; no recognition surface links into it or out of it. Nothing there is counted.

**Design condition (adopted):** marks stay **below** the library in the profile's section order (§3). A trophy wall that pushes a member's own purchases down their own home page fails Nothing Buried in the other direction.

**Votes — P2 (extension in the ADAPT form above):** ADOPT — Customer & Community ("members already ask what the shields mean; a fuller record answers the question they're actually asking: *is my work adding up to something?*"). ADAPT — QA & Trust (law conditions above; every new mark's caption is a claim and goes through the same census discipline as any printed claim) · Design & Organizing (placement condition) · Certification Managers (definitions above are the spec; no desk signs a mark it can't define from its own measurements) · Sales & Marketing (recognition beside the ladder's next door is honest adjacency; the mark never carries the price or the pitch) · Platform & Ops (device/store computation already exists in `pd_marks_v1` + attempts; extension is incremental, post-launch, no migration expected — stated as an estimate for the build pass to confirm, not a promise). REJECT — none.

---

## §5 — P3: REWARDS — SHOULD ACHIEVEMENTS PAY?

**Lead lane: Sales & Marketing.** The lane ran the mechanic Eric floated — achievements or "moving up" rewarded, maybe a discount — against the catalog law and the ruled record. Its report is a rejection with the arithmetic shown, because the collision is not a matter of taste:

1. **The mechanic is already ruled on — twice.** Retention Slate rejected list: *"Points/XP currency redeemable for discounts or content unlocks"* — rejected outright, with the reason printed: *"Rewards evidence mastery; there is no points economy."* Marketing digestion R-5, rejecting achievement rewards as a referral reward menu: *"Desk Marks are competence marks, never currency."* Swapping "points" for "marks" does not change the mechanic; it changes the label on the same economy.
2. **The stacking math breaks the price book.** PLUS10 already takes 10% off exactly 13 products. An achievement 10% either **stacks** (19% effective, colliding with the never-stackable ladder discipline and the bundle guardrails that assume ruled prices — BYOB-4 at $219 only points at Career Track $187 while both prices are the ruled ones) or **collides** (two 10% codes, member confusion, a support queue explaining which discount they're "allowed" — a conversation the Desk's price identity exists to never have).
3. **The evidence cost is the deepest one.** The moment a mark buys something, members optimize for the mark. The count marks (100 / 500 Questions Answered) become grind targets; answer-farming follows; and the miss-rate data those answers feed — the Learning Loop's item analysis, the SME lanes' hard-topic-vs-bad-item signal — is poisoned at the source. The Desk would be paying a discount to corrupt its own measurement. Desk Marks are valuable *because* they are worthless as currency: the only reason to earn one is the work it records.

**What the lanes adopted instead (the lawful feed):** achievements **feed the ruled reward channel as timing**. The one reward economy Eric has ruled — referral, 10%-off friend code + $10 referrer credit — ships on the Arc E trigger, and GEN2-3 already rules that the code is delivered **at the pass moment**. The lanes extend that delivery logic: pass moments and Bank Covered moments are where a member is most likely to hand the Desk to a classmate — the referral ask belongs there, as a gift the member gives, never a wage the Desk pays. **And the loyalty gesture Eric is reaching for already exists in ruled form:** the owner ladder ($39 guide-owner upgrades, $69 guide→System) *is* the standing thank-you for prior purchase — real money off, printed, honest arithmetic.

**Votes — P3 (discount-for-achievements):** REJECT — QA & Trust (standing law; also the evidence-corruption argument) · Certification Managers ("we read the miss data. Do not pay people to fake it") · Design & Organizing (a discount-for-achievement surface cannot be presented without pressure mechanics — progress-toward-a-discount is a countdown wearing a friendlier shirt, and countdowns are rejected by name) · Platform & Ops (per-user earned-coupon machinery is a new discount surface to build, audit, and police for abuse — self-referral's uglier cousin). ADAPT — Sales & Marketing (the referral-timing feed above) · Customer & Community (below). ADOPT — none.

> **Customer & Community (ADAPT, preserved):** "Members *will* ask 'do I get anything for finishing all this?' The honest answer deserves to be printed where the marks live, not improvised in a support reply: the marks are the record, the ladder prices are the standing thank-you for owners, and the referral credit is the one reward — earned by bringing a person, not by farming a counter. Print that once, kindly, in the service record section, and the question answers itself forever."

**The overrule, priced for Eric (the only decision in this packet that is his):** adopting P3 means Eric knowingly overrules his own Retention Slate rejection and MDOC R-5 — his law to change, the lanes' job to price. Cost of the change, in full: a points economy in fact (marks become currency whatever they're called) · a second discount surface beside PLUS10 with stacking rules to write, test, and police · bundle-guardrail arithmetic re-derived at un-ruled prices · measurable degradation of the answer data every accuracy lane downstream depends on · and the sentence the brand can never say again — *"never currency"* — replaced by a rewards program like every competitor's. The lanes' unanimous recommendation, including both ADAPT lanes: **do not overrule.**

---

## §6 — P4: ORIGINATE MORE (Eric: "Let's come up with more")

Each lane brought one adjacent idea in the same spirit — the profile as the member's home base; recognition that helps learning rather than vanity. Voted the same way.

1. **"Continue" rail at the profile head** — *Design & Organizing.* The home opens with where you left off: last run's state, miss-deck due count, today's mission — resumption before records. A home base you *continue from*, not a filing cabinet you visit. **Vote: ADOPT 6–0** — folds into the P1 build as its head section (it is what "home base" means, made literal; every element already exists as a component or a state).
2. **Purchase history as a trust artifact** — *QA & Trust.* The "Your purchases" section carries one printed line at its foot: the refund rule itself ("14 days, never accessed — here's how refunds work"), terms at the decision point applied *after* the purchase, when the member is checking what they actually hold. **Vote: ADOPT 6–0** — folds into P1 Phase A scope.
3. **"Next rung" card in the library section** — *Sales & Marketing.* When a member owns a cert's System, their library section shows the ladder's next desk at its ruled owner price (the $39/$69 ladder where it applies) — adjacency inside the member's own room, no new prices, no pressure mechanics, PS-5 terms-at-the-decision applies in full. **Vote: ADAPT 5–1** (QA & Trust adapting on the terms condition; Platform & Ops dissenting on scope-creep grounds — "the library section's job is what you *have*; the ladder's door already exists on the profile card and the catalog — record the dissent; if the card ships, it ships small"). Folds into P1 as an optional element, Coordinator's call at build.
4. **Per-desk coverage map in the library** — *Certification Managers.* For each owned cert: domains × answered/leveled state, so the library shows not just what you own but what you've *covered*. **Vote: ADAPT 4–2, gated** — this is the Ledger's (MS-2) student-facing surface arriving early if un-gated: pattern claims print only at the Ledger thresholds (n ≥ 20 scored answers in family, ≥ 3 sessions; below that, "not enough data yet"). The lanes deposit it **behind the Ledger's own gate** — it does not jump the Trust sequence (Bottle → Kitchen Fire → Ledger → Gauntlet). Design + Customer & Community dissented from the gate ("coverage counts are counts, not patterns") and are recorded; QA's threshold ruling stands, because a 3-answer domain bar *is* a pattern claim wearing a count's clothes.
5. **Export parity** — *Platform & Ops.* TDOC-9's export should carry the member's complete own record: when purchase history Phase A exists, its rows join the export on every surface (webapp's server export and the device-local static/app exports each within their architectures). **Vote: ADOPT 6–0** — folds into P1 scope as a checklist line.
6. **Welcome-back state** — *Customer & Community.* A member returning after 30+ days meets a profile head that acknowledges the return and points at the two things that restart a rhythm — miss-deck due state and Today's Mission — extending Due at the Desk's return logic into the home itself. No guilt mechanics, no streak-loss framing (streaks here freeze rather than break, by shipped design). **Vote: ADAPT 5–1** — deposited to the backlog (post-consolidation; the Continue rail may absorb it — Design owns the merge call). Platform & Ops dissented on clock-source honesty for device-local surfaces and is recorded.

---

## §7 — BUILD SHAPE & SLOTTING (the record the build pass will work from)

- **One build, first post-launch wave:** webapp profile consolidation (library section at full depth + anchored jump door + header 7→6 tabs + `/library` 301 → `/profile#library`) · purchase history Phase A (items · grant dates · honest status incl. ended rows · granted-how labels · refund-rule line) · export parity rows · Continue rail at the profile head · static favorites door/count on profile · cross-surface section-naming alignment. Next-rung card optional per §6.3. **Ship gate: PS-13 tree + first-click test, filed by task.** No new migration. Does not displace MN-1; does not touch the sitting, the hard gate, or the launch queue.
- **Second build (same wave or next):** Desk Marks extension set (§4 definitions) under the existing marks law, captions carrying bank sizes and dates; the "what the marks mean" line printed in the service record (§5, Customer & Community's wording task). Corner untouched.
- **Deposited:** welcome-back state (backlog, Design merge call) · coverage map (behind the Ledger gate) · purchase-history Phase B (Eric's later yes/no; webhook amount capture + column, no honest backfill).
- **Referral feed:** no build here — when Arc E fires, GEN2-3's pass-moment delivery is joined by Bank Covered moments as delivery surfaces. Recorded so the Arc E build brief inherits it.

**Closing note from the lanes, for the packet:** Eric asked whether the library belongs in the profile. The census answer is that on two of three surfaces he already built it that way — the static profile's heading is his own product saying *"your library lives here."* What this exploration adds is the webapp fold, the purchase history he named that exists nowhere yet, a marks extension that stays inside the law that makes marks worth anything, and a priced refusal on the one mechanic his own rulings already answered. Training never stops; the record of it should live in one room, be honest about what it can prove, and never be for sale.
