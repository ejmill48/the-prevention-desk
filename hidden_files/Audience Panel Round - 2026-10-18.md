# Audience Panel Round — 2026-10-18

**INTERNAL QA ONLY.** Panel personas are simulations. Their words steer the build; they are **never** published as customer voices, quoted in marketing, or presented as real feedback (Reviews law). Ordered by Eric, Oct 18, 2026, ~8:37 PM PDT: the real audiences walk the site and app and give their feedback.

**Surfaces walked:** the current baked views (`tmp-build/views/visitor` for cold landings, member/app bakes for signed-in beats) + the app bake. **State of the surfaces, plainly:** the homepage is mid-rebuild — the Homepage Organization Audit's canonical 17-step story is being built in the tree right now. These seats walked what exists **today**. Homepage-specific findings are marked ⟳ and **must be re-walked when the build lands**; the fix routing below credits the build only where its spec actually covers the finding.

**Method:** each seat is a specific person in a specific situation, walking the same path: land cold → find their cert → take the taste → hit the join/buy decision → hunt one awesome thing (Lab / tutor / games / practicals — did they find it, or stumble on it?) → the Corner / officer door where the seat's life touches it. Grades use the standing scales (Clean · Makes Sense · Fun · Compelling, /10). Roll-ups are **by segment, never averaged into one number** — a chief's 9 and a 16-year-old's 5 are not a 7.

---

## Seat 1 — The Academy-Bound Recruit

**Marcus, 24.** Starts a regional academy in three weeks. EMT certified last spring, working a warehouse job until the academy starts. Phone only — an Android with a cracked corner. A guy from his EMT class sent him the link with "this is the one I used."

**The walk.** He lands on the homepage and the H1 — "Pass the exam." — is the first thing that lands: he *has* an exam-shaped fear, the academy skills tests. His thumb goes to Question of the Day first (it's the second block, it looks like a game, it costs nothing), answers it, gets the citation-backed explanation, and nods once: *"Okay, it's real questions, not flashcards somebody typed up."* The $320 cost-of-failing math two blocks later doesn't move him — he's not paying an exam fee; IFSAC testing runs through the academy — but the "Train like it's exam day" block does. He finds Firefighter I in "The two front doors" (the FF-I card is one of the two), plays the 15-question sample on the cert page start to finish, no interruption, gets his readout, then the invitation. He creates the free account — partly for the readout, mostly because the sample told him his size-up knowledge is thinner than he thought.

On the cert page he finds the 🎮 Size-Up Challenge card and the 🧰 Practicals block on the homepage — practicals are exactly what he's scared of, and seeing "the hands-on half" named on the home page is the moment he decides this site is *for him*. Then he goes hunting for the Training Lab he'd heard about from his EMT classmate. **He never finds it.** `lab.html` is linked from the homepage **zero times** (verified in the baked file). He finds games.html, plays what's offered to a member, assumes the Lab is a PLUS thing, and stops looking.

**Eyes vs intent.** We wanted: hook → taste → practicals → join. He did hook → QOTD (a detour we didn't script but should keep) → taste → practicals → join, with the Lab as a dead end at the end. The join asks (profile.html ×8 on the homepage) didn't annoy him — they read as "the door is right there when I want it."

**Buy / never buy.** He'd buy the FF-I Guide ($59) this week — *"cheaper than the textbook I already regret"* — and the System after his first academy skills eval, not before. Never: PLUS right now. *"I don't know what I don't know yet. Selling me the archive before I've failed at anything is early."* (The homepage's own copy half-agrees with him: "Exam in the next few weeks? Skip PLUS — go straight to the System or Track" printed on the home page earned his trust more than any feature list.)

**Eric's three questions.** *Want to see:* "What the academy actually tests, week by week — like, what do they fail people on." *Come back:* "The daily question. It's one tap and it tells me if I'm as ready as I think." *Helps you learn:* "Being wrong and immediately seeing why, with the book page right there. That's the whole thing."

**The sting.** *"You built a whole training lab and then hid it like it's embarrassing. The practicals are why I'm here."*

**Grades:** Clean 8.6 · Makes Sense 8.8 · Fun 7.2 · Compelling 8.9

---

## Seat 2 — The High School Kid (the stumble-on visitor)

**Jayden, 16, junior year.** Wants to be a firefighter since a station tour in September. No cert, no money of his own, a school Chromebook and a phone. Found the page searching "how to become a firefighter" — landed on the homepage, not a cert page.

**The walk.** Ten seconds: "Pass the exam." He doesn't have an exam. He almost leaves — what saves him is the Question of the Day, which he treats as a trivia game and gets wrong, cheerfully. He scrolls. The catalogue — front doors, track grid, pricing, PLUS — is a wall of products for tests he's never heard of (he reads "ICC" as a typo). What he's actually looking for exists on this site and is genuinely good: the Profession hub ("Set Yourself Up for Success") and the Hiring Road page ("Lists, exams, and application waves… The long middle"). **Neither is linked from the homepage's body.** In the baked homepage's link census, profession.html and hiring-road.html do not appear at all; he would have to already know they exist. He never finds them. He finds games.html, plays the visitor games, has a good time, answers QOTD, and leaves with the impression that the site is "for people already in fire school."

Mechanically, the page never defeats him — samples play, buttons work, nothing dead-ends (the audit verified no dead links). He *can* operate everything he finds. What fails is the doorway: the site's first sentence assumes a test he doesn't have, and the content written for exactly his stage of life sits behind no door he can see. **Per the governing instruction, this is an S-level finding — severity S2** (the page is operable; the audience path fails). It is the round's headline finding.

**Eyes vs intent.** We wanted the front door to sort visitors by cert. Jayden doesn't have a cert to sort by — he sorts by *dream*, and the page offers him no dream-shaped handle until the very bottom.

**Buy / never buy.** Buys nothing — he has no money and nothing here is priced for him, which is fine and he knows it. He *would* make the free account if the invitation had appeared after something he cared about; after the games it nearly did. Never buy, in his words about the whole frame: *"It's all 'pass your exam.' I don't have an exam. I have a dream and like six years."*

**Eric's three questions.** *Want to see:* "What a firefighter's actual day is. What the academy is like. Whether I'm even the kind of person who can do it." *Come back:* "The daily question — it's the only thing here that's mine right now." *Helps you learn:* "Stuff that starts where I am. The game taught me more than the price page."

**The sting.** *"You have a whole page about the road to getting hired and it's not on the front door. That's the only page I actually needed."*

**Grades:** Clean 7.4 · Makes Sense 6.6 · Fun 7.8 · Compelling 6.2

---

## Seat 3 — The Fire Chief

**Chief Alvarez, 52, 28 years in, chief of a 40-person combination department.** Burned twice by training vendors (a LMS his crews never logged into; a "compliance suite" that double-billed). He reads trust signals before features, and he reads them the way he reads a fire report: what's missing matters more than what's claimed. Sent the link by his training officer with no comment.

**The walk.** He does not touch the sample. He goes: About → the refund policy → the officers page → back to About to check who built it. What he finds, in order of weight: (1) The Bureau Plan is labeled "in development" on the officers page and **is not sold to him** — the single strongest trust signal on the site, in his words below. (2) Crew pricing printed plainly — 5 seats $345 ($69.00/seat), 10 seats $589 ($58.90/seat), seats as named individuals, no "contact sales" fog. (3) The one real review, named, labeled "preview tester," exactly one — he believes it *because* it's one. (4) The Mental Health Corner exists, sells nothing, and is one tap away — he checks, because his department lost a firefighter in 2023 and he has no patience for vendors who monetize that.

His frictions are institutional, not visual. There is no human to call — the brand is professionals-plural by Eric's law, and to a candidate that's a feature; to a chief signing for other people's training, "HereToHelp@" with no name, no phone, and no invoice conversation reads as *unaccountable*. He also finds the crew-pack purchase path runs through the general products page (#crew anchor) rather than a department-shaped door, and he notes seats activate on cleared payment with no PO route — normal for a $345 card purchase, a wall for a municipal PO process (the Bridge/invoice path exists in the business design; from the page in front of him, he can't see it clearly).

**Buy / never buy.** He'd buy one 10-seat crew pack this quarter for his incoming class — on his own card if he has to, because the price is under his discretionary line and the honesty earned it. Never: anything labeled "in development," and he'd resign the purchase if he found a fake review. *"I found one review and it's labeled a preview. Fine. If I find a second one that's fake, we're done forever."*

**Eric's three questions.** *Want to see:* "Proof my people used it and got better — not that they logged in. When the roster side is real, show me completions, not dashboards." *Come back:* "I don't come back. My training officer lives here; I come when there's a decision." *Helps you learn:* (about his people) "Short, honest, tied to the standard. My crews can smell a sales course in four seconds."

**The sting.** *"You didn't try to sell me the thing that isn't built. That's why I'm buying the thing that is."*

**Grades:** Clean 8.8 · Makes Sense 9.0 · Fun 5.5 (not his axis — scored as "would my crews tolerate the tone": yes) · Compelling 8.4

---

## Seat 4 — The Training Officer

**Lt. Chen, 38, training division, runs a 14-recruit academy class and a shift-training calendar.** Her lens is ED-9's: find → configure/print → ready in five minutes, or it doesn't exist. She was handed the site by her chief (Seat 3's Alvarez — same department, different week).

**The walk.** She goes straight to the officers page. "The rooms" and the Officer Development Library being **free** stops her mid-skepticism — Tailboard Talks and Company Drills are the shape of her Tuesday problem. She opens a drill looking for the printable: she wants a one-page sheet she can hand a company officer, and finding it takes her longer than five minutes the first time (the resources are organized as a library to browse, not as a "print tonight's drill" chute). By minute nine she has what she needs and judges the library genuinely useful — but the ED-9 clock is the standard, and the first-run print path misses it: **S3.**

Crew Readiness is the page she'll actually live on if it works — and the honest label stops her cold in the good way: the roster/reporting side is the Bureau Plan, "in development," not sold. She reads the crew-pack print (named seats, activation on cleared payment) and immediately asks the question the page must answer better: *after I buy seats, what exactly do I do next, and what do I get to see?* The seat-assignment surface exists on the webapp; from the static officers page, the path products → #crew → buy doesn't narrate the after. She can see herself emailing support before buying — friction a department buyer shouldn't need.

**Buy / never buy.** She'd take the free library today and put a Tailboard Talk in next week's rotation. She'd recommend the 10-seat pack for the recruit class *after* one recruit reports back that the sample felt like the real test. Never: a second platform login for her officers — if the free tools ever grow an account wall, she walks (ED-9's no-console rule is, to her, the whole ballgame).

**Eric's three questions.** *Want to see:* "A 'tonight's drill' button. One page, printable, standards cited, done." *Come back:* "A reason every Monday — a fresh drill, a fresh talk, something I didn't have to invent at 6 a.m." *Helps you learn:* (her recruits) "The autopsy after a miss. Recruits don't learn from scores; they learn from seeing the exact minute they went wrong."

**The sting.** *"The free library is the best pitch on the site and it's three clicks deep on the officers page like you're embarrassed to give things away."*

**Grades:** Clean 8.2 · Makes Sense 8.6 · Fun 6.4 · Compelling 8.6

---

## Seat 5 — The Working EMT

**Priya, 26, EMT-B for three years, full-time on a busy ALS-assist rig.** Recert is next year; longer-term she wants fire/EMT combo or the instructor track. She studies in fragments — eleven minutes in the bay, twenty in a parking lot — on her phone, often on bad signal. A coworker (a preview tester for this site, she mentions) told her "the EMT stuff is actually good."

**The walk.** She lands directly on emt.html from her coworker's link — the strongest cert page experience in this round. Sample first: 15 questions, played in the bay, instant feedback, citations she recognizes as real (AHA, the test plan — not "codes," a distinction she notices and approves of). Patient Call is the moment: *"That's my actual job. The radio report part — nobody drills the radio report."* She takes the taste-cutoff invitation and makes the free account in the parking lot.

Then the frictions, all fragment-shaped. Everything deep assumes a sitting: full runs, long reads, the archive behind PLUS. QOTD is the only surface built for her eleven minutes, and she wants *"ten of those"* — short complete sessions she can finish between calls. She goes looking for the meds — aspirin, epi, nitro, glucose, oxygen, the five she gives and gets tested on — as a drill. **It doesn't exist.** (It is now designed — FG-23 The Med Kit, from Eric's own batch an hour before this walk — but Priya can't see designs; she sees its absence.) Same for vitals ranges under pressure and word-parts; the glossary is a page to read, not a game to play. Recert: she finds nothing addressed to her — the EMT page speaks to first-time candidates; the recert desk is a planned post-launch test-first item, and from her seat there isn't even a signpost that says so. She is, she notes, exactly the customer most likely to pay yearly — and the page talks to her like a stranger taking the test for the first time.

**Buy / never buy.** She'd buy the Voucher Bundle's logic in reverse — she doesn't need the voucher — she'd buy the EMT System ($99) before her next protocol test and PLUS ($39/3mo) *if* the short-session problem gets solved, because fair-use chat at 25/day plus the archive is priced like two coffees. Never: the All-Access — *"I will never inspect a building. Stop showing me the whole store when I live in one room of it."* (Cert-segregated shelves — LAB-13 — are law on content; her complaint is that the *storefront* still shows her the whole building.)

**Eric's three questions.** *Want to see:* "Meds. Five drugs, drilled until I can't get them wrong. And vitals that lie to you — the shock patient whose pressure looks fine." *Come back:* "Ten-minute anything. If I can finish it in the bay, I'll open it every shift." *Helps you learn:* "The miss autopsy. Getting it wrong and being shown my own pattern — that's worth money. Another hundred questions is not."

**The sting.** *"I have eleven minutes between calls. Everything here wants me to sit down for an hour."*

**Grades:** Clean 8.9 · Makes Sense 9.1 · Fun 7.9 · Compelling 8.7

---

## Seat 6 — The Working Firefighter

**Dan, 31, FF-I six years, career department, 24/48 schedule.** Testing for FF-II this cycle; D/O is the promotion after. Studies at the kitchen table after his kids are down, and in the bunk room on shift nights. Skeptical of "test prep" as a genre — burned by a question app in his FF-I year that taught him wrong answers.

**The walk.** ff2.html first. The bank is 50 questions and the page says so — he respects the honesty and immediately does the math that hurts: FF-I gets 150 questions, a game (Size-Up Challenge), Lab packs, practicals sheets. FF-II gets 50 questions and, per the games coverage record, one unique game. At price parity ($59/$99, same as FF-I) the thinness is visible *at the point of price*, and it reads as "second-class desk" whether or not that's fair (Base-First says the base grows mains-first; Dan is not the mains). He plays the FF-II sample, finds the questions better than the app that burned him ("these are written by somebody who's stood in a hallway"), and softens — but the buy decision stalls on value, not quality.

D/O next: the desk exists, honestly labeled, priced at nothing because there's nothing to sell yet — Lab-K packs behind PLUS are the only hands-on D/O content, and Charge the Line doesn't exist (FG-2, proposed). He finds the practicals sheets for FF-II (19-sheet bank design) more compelling than the question bank — *"the written test I can grind; the skills sheets are what my evaluator will actually watch."*

**Buy / never buy.** He buys the FF-II System ($99) anyway — grudgingly, for the timed runs and weak-spot report, because the sample's quality beat his value objection by a nose. He would NOT buy PLUS for D/O content that isn't there, and he notices nobody asked him to — the D/O page's honesty (no prices printed) kept the sale that FF-II's thinness almost lost. Never: *"A subscription. The day this place goes monthly is the day I tell the whole station it's just like the others."*

**Eric's three questions.** *Want to see:* "FF-II treated like a real desk — its own game, its own depth, not FF-I's leftovers." *Come back:* "New questions that aren't the ones I already memorized. When the bank grows, I grow." *Helps you learn:* "Timed runs that feel like the real clock, and the report that says 'your ventilation answers are a coin flip.' That sentence is worth the $99."

**The sting.** *"FF-I gets 150 questions and a parade. FF-II gets 50 and a 'trust us.' I bought it anyway — don't make that a business model."*

**Grades:** Clean 8.4 · Makes Sense 8.7 · Fun 6.9 · Compelling 7.6

---

## Seat 7 — The College Kid

**Sofia, 19, second year of a fire-science AS program, works part-time at a gym.** EMT class next semester (her program sequences it late). Wants a career firefighter job at graduation; her advisor keeps saying "the list is competitive." She found the site from a classmate's story post — landed on the app home, on her phone.

**The walk.** The app home speaks to her better than the static home speaks to Jayden: "🚑 EMT class coming up?" is block two, and it's *her*. She taps through, finds the EMT page, plays the sample a semester early and does badly — and the readout is kind instead of shaming (domain split, what to work on), which is the exact moment she decides to come back in January. She finds the Question of the Day and starts a streak she describes as " Duolingo but for the job I actually want."

What she hunts for and can't find as one thing: **the whole ladder.** EMT → academy → probation → FF-II → officer — the pathway exists in pieces (hiring-road's "long middle," the profession hub, cert pages), but no single surface draws the whole map, and from the app home the profession/hiring content is as doorless as it is on static (the Career Ladder Map is content inside a queued item, GF-4, not a live surface). She assembles the ladder herself from four pages and resents the assembly: *"I know the rungs. I want to see them connected, with what each one costs and takes."*

**Buy / never buy.** Buys nothing today — deliberately; her money event is January (EMT Guide at $59 vs her textbook list, and the Pocket Prep comparison math on the EMT page — "$15.99 a month, every month" vs once — is written in her dialect). She makes the free account now for the streak and the plan. Never: anything that smells like a guarantee — *"my advisor says anyone who promises you'll get hired is lying; the site never promises, that's why I stayed."*

**Eric's three questions.** *Want to see:* "The whole ladder on one page — every rung, what it costs, how long it takes, what to do while you wait for the next one." *Come back:* "The streak, and the plan that knows my exam date is in May." *Helps you learn:* "Failing cheap. I got half the sample wrong and it showed me exactly which half of the subject I'm missing. My classes don't do that until the midterm."

**The sting.** *"Show me the whole ladder. I can see one rung at a time and I'm supposed to trust there's a top."*

**Grades:** Clean 8.5 · Makes Sense 8.4 · Fun 7.6 · Compelling 8.3

---

## Roll-up — by segment (never averaged)

| Segment | Seats | Clean | Makes Sense | Fun | Compelling | The one-line verdict |
|---|---|---|---|---|---|---|
| **Pre-cert dreamers** | Jayden (HS), Sofia (college) | 8.0 | 7.5 | 7.7 | 7.3 | The dream has no door on the static home; the app home's persona rows half-fix it. Weakest segment — and it's the top of the funnel. |
| **Pipeline candidates** | Marcus (academy-bound) | 8.6 | 8.8 | 7.2 | 8.9 | The product is built for him and he can feel it; the Lab's missing door is the only self-inflicted wound. |
| **Practicing professionals** | Priya (EMT), Dan (FF) | 8.7 | 8.9 | 7.4 | 8.2 | Highest trust, sharpest specific complaints: fragment-time (Priya) and thin-desk depth at price parity (Dan). Both bought anyway — both said don't rely on it. |
| **Buyers for others** | Chief Alvarez, Lt. Chen | 8.5 | 8.8 | 6.0 | 8.5 | Honesty is the sales force: the unsold "in development" Bureau Plan and the single labeled review closed more than any feature. Print-path speed and the after-purchase narrative are the gaps. |

**Cross-segment constants:** (1) Every seat found and praised the taste working whole with the readout before the ask — the Taste-Cutoff pattern is invisible as a mechanism and visible as respect. (2) Every seat that looked for the Lab failed to find it from the homepage (0 links in the baked file) — the round's most unanimous finding. (3) Nobody — not one seat — reported a dead link, a wrong price, or a claim they disbelieved. The trust floor held under seven different kinds of skepticism, including a chief actively hunting for fraud. (4) Fun grades cluster 6.0–7.9 while Compelling runs 7.3–8.9 — the standing split (fun-as-play is not this product's axis; compelling-as-training is) reproduces in audience seats exactly as in the Lab/PR-1 panels.

---

## The fix list the panel demands

### Already covered by the homepage build in flight ⟳ (re-walk on landing; do not duplicate)
- **Tutor's missing door** (Seats 1, 5 never found it from home; last block on static + app) → build spec puts the tutor at step 9 with a named door. ⟳
- **Lab has zero homepage links** (Seats 1, 5, 6) → the build's named Play & Practice block doors the Lab (plus games/flashcards/calculators) from every homepage. ⟳ — *this is the single highest-value item in the build, per this panel.*
- **Duplicate catalogue / repeated $320 math / 16 buy links** (background friction for Seats 1, 3) → build cuts duplicates only, ~13 sections, ~8 buy links. ⟳
- **Crew card in the app hero** (Seat 3's segment, flagged in the audit) → build removes it from the visitor hero; officer door keeps its own step. ⟳
- **App QOTD depth** (Seats 5, 7 live on it) → build raises QOTD on the app. ⟳
- **Today's Mission rendering for static visitors** → build gates it to member state. ⟳

### New items for the manager's queue (not covered by the build)
| # | Item | Severity | Seats | Note |
|---|---|---|---|---|
| N1 | **The pre-cert door.** Profession hub + Hiring Road have no presence on the static homepage at all; the front door assumes a cert. A "Not there yet? Start with the road" rung — in the 17-step story's terms, a door for the dream, before the catalogue. | **S2** | 2, 7 | The 18-year-old test failure of this round. Placement, not content — both pages exist and are good. If the build's 17 steps cannot absorb a rung without breaking the story, it lands as the first post-build homepage amendment — but it must not fall off the list. |
| N2 | **Fragment sessions.** QOTD is the only ≤10-minute complete experience; working professionals study in fragments and every deep surface assumes a sitting. A named short-session entry on cert pages (assembled from existing pieces — miss-deck due cards, a 10-question sprint, the daily) is a queue item for the manager to spec. | S3 | 5 (1, 6 echo) | Demand signal for ED-10's shelf design and the retention slate; Priya priced it herself ("worth money"). |
| N3 | **Depth honesty at the point of price — perception gap on thin desks.** FF-II's 50-vs-150 at price parity reads as second-class at the buy moment despite honest counts. The counts already print (Desk law); what's missing is the growth story at that spot ("bank growing — 150→300 roadmap" framing exists for the mains). Route: pricing-surface framing item for the manager; no numbers change. | S3 | 6 | Base-First already sequences the growth; this is about the moment of decision, not the roadmap. |
| N4 | **Officer print path (ED-9).** First-run find→print of a usable drill sheet took ~9 minutes against the 5-minute standard. A "tonight's drill" one-tap print chute on the officers page. | S3 | 4 | ED-9 acceptance failure, first-run only; library itself graded strong. |
| N5 | **The after-purchase narrative for crew buyers.** Officers page sells seats without narrating what happens next (assign → invite → what the TO sees). The seat-assignment surface exists (webapp); the officers page doesn't tell its story. | S3 | 3, 4 | Copy/surface item — new copy routes through normal gates; no new claims needed, the machinery exists. |
| N6 | **Recert signpost for working EMTs.** The EMT page speaks only to first-time candidates; working EMTs (recert + next-cert) find no signpost — not even "recert support is coming, here's the interest line." One honest signpost, copy through Eric's gate. | S4 | 5 | The recert desk itself is a ruled post-launch test-first item; this is only the signpost. |
| N7 | **Institutional accountability surface.** Chief-grade buyers read name-less contact as risk. This is the standing name-removal law's known trade-off — recorded, **not** relitigated: the lawful cure is the Bridge path (named contact at the department conversation), which exists in the business design. No action; flag for the Bridge build's checklist. | S4 | 3 | Recorded so the Bureau/Bridge wave designs its first-contact step with this seat in the room. |

### What the Placement Doctrine round's standard must absorb
1. **Doors are per-audience, not per-product.** The Nothing-Buried standard currently counts assets (Lab, tutor, games…). This panel adds: every *audience* — including the pre-cert dreamer who owns nothing and buys nothing today — needs a named door within the first screenful of intent. A product can have a door while a person doesn't (Jayden), and that fails the standard.
2. **The dream precedes the catalogue for pre-cert visitors.** Eye-path order (Doctrine article 3) must include a rung for "I don't have a cert yet" ahead of the track grid on the front door — or formally accept the app home's persona-row pattern ("EMT class coming up?") as the standard's answer and port it to static. Sofia's walk proves the persona-row pattern works; Jayden's proves its absence fails.
3. **Fragment-time is a placement property.** A ≤10-minute complete experience must be findable from every cert page (N2) — the doctrine's "≤2 taps to a flagship" test needs a time dimension: ≤2 taps *and finishable between calls*.
4. **Honesty placements are conversion placements.** The two highest-Compelling moments in this round were an *absence* — the Bureau Plan not sold (Seat 3) and PLUS talked *down* on the homepage (Seat 1). The doctrine standard should grade trust-close placements (what we refuse to sell, where the refusal sits) as first-class layout decisions, not copy details.
5. **Depth-at-price rule.** Where a desk is thin, the growth story sits at the price, not in a roadmap document (N3) — "what shows results" for a skeptical professional buyer is the trajectory, printed where the money is asked.

---

## Re-walk obligation

Homepage-dependent findings (tutor door, Lab door, duplicates, app hero, app QOTD, N1's static-home door) are **provisional until the 17-step build lands** and are re-walked by fresh seats — Seats 2, 3, and 7's walks are explicitly queued for re-run against the new homepage, because their findings are door-dependent. Cert-page, officers-page, and app-interior findings stand as walked today.

*Panel closed. Dissent preserved in-seat (notably: Seat 2's S2 door finding against the manager's standing recommendation that the grid/catalogue order is a pathway display — the seat's answer stands in the record: a pathway he can't enter isn't a pathway). Nobody verified their own work: these seats walked baked artifacts, and every load-bearing claim above (0 lab links, link census, crew price print, "in development" label) was checked against the baked files, not the build records.*
