# Homepage Organization Audit — "Everything in the Right Place"

**Charge:** Eric, Oct 18, 2026, ~8:09 PM — "Make sure everything is in the right place. The main page is solid. Best landing page out there. Wow factor. The whole page is organized, fluent, makes sense. Easily navigating it but a lot of info, test help, quizzes, tests, exams, flash cards, fun games, interactive learning, interactive games, tutor."

**Method:** READ-ONLY audit of the three homepage sources as they stand in the tree (static `files/site/index.html` · webapp `webapp/app/page.tsx` · app `files/app/index.html`), plus link-target and anchor verification against the shipped file trees and the webapp route tree, and the Grand Audit re-run record (`hidden_files/Grand Consensus Audit - Results - 2026-10-17.md`, F-DESIGN lane). No code was touched. Persona verdicts in §5 are internal panel seats rendered for this audit — simulations for design judgment, never customer voices, never quotable as demand or proof.

**Headline verdict:** The raw material for Eric's page is all here — every item on his census exists in the product, and most of it is on at least one homepage. What is NOT yet true is "everything in the right place": the three homepages tell three different stories in three different orders, the tutor is the last block on two of three surfaces, the Interactive Training Lab has no named door on any homepage body, the webapp homepage names games it never links to, and the static homepage still carries the density F-DESIGN measured (19 sections · 55 cards · ~3,050 visible words) with the same catalogue printed twice. The fix is organization, not content — §6 is a build-ready spec that reorders, merges duplicates, and adds missing doors using only copy and content that already exist and are already approved.

---

## 1. Block inventory — render order, all three surfaces

### 1a. Static — `files/site/index.html` (19 sections in `<main>`, ~3,050 visible words, 55 cards, 60 price tokens, 16 buy.html links)

| # | Block | What it does |
|---|-------|--------------|
| — | **App promo banner** (above header) | "NEW — THE PREVENTION DESK APP" + Download link. The first thing a first-time visitor sees is an ad for the second surface. |
| — | Header + primary nav (9 links) + quick-tabs row (5) + certbar (4 groups, ruling order, CFI first in Inspector) | Three chrome rows before content; four on mobile with the banner. |
| 1 | **Hero** — "Pass the exam. Work the code." (T2 in wordmark), professionals lede, CTA = free sample pack, secondary = products & prices, "Join free" text link | Hook + taste offer. Strong. |
| 2 | Trust strip (18+ yrs · NFPA CFI · 14 yrs teaching · 100% original) + HazMat/D-O in-development note | Trust, early. Good. |
| 3 | **Question of the Day** — playable on the page | First real taste, high on the page. Good. |
| 4 | Today's Mission (member-composed; visitor sees the explainer + taste pointer) | Retention surface shown to visitors. |
| 5 | **"The math, and the proof — up front"** — cost-contrast card ($320 FI-II retake) · Desk Check sample report card · preview-question figure · **Codie review, full six paragraphs** | Proof block. Carries the page's only testimonial — as a six-paragraph wall at block 5. |
| 6 | "Built for the prevention side" (anti-dump positioning) | Why-us narrative. |
| 7 | Welcome line (missionline, standalone tight section) | Eric's welcome copy, mid-page. |
| 8 | "Start where you are" — 3 persona cards (academy / EMT class / switching to prevention) | Candidate doors. |
| 9 | "Failing is the expensive option" card | **Repeats block 5's $320 argument nearly verbatim** + first full Desk Check definition. |
| 10 | **"Train like it's exam day"** — games block (Spot the Violation, Lookup Racer, track games, crossword, mini-exams; free vs PLUS cards; games.html door) | Eric's games census lives here — block 10 of 19. |
| 11 | **"The two front doors"** — FF-I + EMT × (free sample / Guide $59 / System $99) = 6 product cards + Pocket Prep break-even line + crew card | Catalogue, first printing. |
| 12 | Join band — "New here? Start free." | Join ask #3 (hero link and Mission pointer precede it). |
| 13 | Refund line + **Pathways** (`#pathways`) — two ladders | Career story. |
| 14 | **The Profession** — Success / Mental Health Corner / Officers cards + Help Now line | Corner present mid-page; officer door in its own block. Correct shape. |
| 15 | **Practicals** — 3 cards | Hands-on half. |
| 16 | **"Pick your track"** (`#tracks`) — 6 track cards, each with prices and TWO buy buttons | **Catalogue, second printing** — FF-I and EMT appear here again in full; CFI card last. |
| 17 | "Pricing, plainly" — Packets / Bundles / PLUS cards | Pricing, third presentation of the same numbers. |
| 18 | "What members get" — Visitors / Free members / PLUS cards | Tier story — arrives after three price presentations. |
| 19 | "Start free. Upgrade when you're ready." final CTA card | Join ask, final. |
| 20* | "Get the app" (`#app`) — iPhone/Android install cards | *Section 18 of 19 by element count; listed by position. |
| 21* | **"Ask the Desk" — the tutor** | **The LAST block on the page.** One card, no demo, after everything. |

### 1b. Webapp — `webapp/app/page.tsx` (14 sections + hero/CTA band, ~2,050 words)

| # | Block | What it does |
|---|-------|--------------|
| 1 | **Hero** — eyebrow "ICC · NFPA · NREMT exam prep", same H1, professionals lede, CTA = "Start free — pick your certification" (scrolls to `#start`), secondary = products. Right rail: **Desk Check standard card** (the pace definition + 550 / 6 / 100% stats) | The only surface that defines Desk Check above the fold. |
| 2 | Trust strip (18+ yrs · inspector/investigator · every answer cited · "No dumps. No guaranteed-pass promises.") | Trust, early. |
| 3 | HazMat/D-O in-development note | Honest labeling. |
| 4 | Welcome line | Eric's welcome copy, high. |
| 5 | **Question of the Day** (`#qotd`) — playable + **TutorQotd** (tutor taste attached to the QOTD) + PLUS archive link + **JoinFreeBand** + **MissionSlot** | Taste + tutor taste + join ask, one section. The best-organized taste block on any surface. |
| 6 | "Start where you are" (`#start`) — 3 persona cards | Candidate doors. |
| 7 | **"The two front doors"** — same 6 cards (BuyButtons) + crew card + Pocket Prep line + single-user license note | Catalogue. Buy buttons first appear here — after a playable taste (block 5). |
| 8 | "How it works" — T2 as the H2, 3 steps (diagnostic → report → train) | The mechanism story — arrives AFTER the catalogue it explains. |
| 9 | "Pick your track" (`#tracks`) — 6 cert cards (CERT_ORDER: ff1, emt, ff2, fi1, fi2, cfi) | Catalogue again, lighter form (facts + doors, no prices) — less duplicative than static's version. |
| 10 | Pathways — "Two ladders, one Desk" | Career story. |
| 11 | The Profession — "More than the exam" (Success / Corner / Officers + Help Now line) | Correct shape. |
| 12 | "Built different, on purpose" — citation / Tab & Find / **code calculators** / Practicals features | Calculators' only homepage door lives here, as a feature card. |
| 13 | **TutorDemo** — the tutor, full demo section | Tutor as a headline block — the only surface that treats it as one. Still block 13 of ~17. |
| 14 | "What members get" — 3-tier grid (Visitors / Desk List / PLUS featured, BuyButton) | Tier story. First place games are named ("limited games: track games, Spot the Violation, Mini-Exam", "Lookup Racer, crossword + word search") — **named here, linked nowhere** (see §3). |
| 15 | "Pricing, plainly" — Career Track (best-value badge) / BYOB / All-Access with BuyButtons | Pricing. |
| 16 | "Who builds this" — founder card + **M1 mission verbatim** | Mission's full statement sits at block 16. |
| 17 | **"First review" — Codie**, full text | The only testimonial — **after** tiers and pricing. The page asks for money twice (blocks 7, 15) before its single piece of social proof appears. |
| 18 | "Before you ask" — FAQ ×4 (real questions / free / refunds / expiry) | Objection handling, late but present. Static and app have no equivalent block. |
| 19 | CTA band (`#app`) — "Start free. Upgrade when you're ready." + home-screen line | Join close. Note: the layout's "Get the App" tab anchors here (`/#app`) — the band does mention adding to home screen, so the anchor lands on app-adjacent copy, not install instructions. Minor. |
| — | Sticky mobile CTA (Try the free sample → `#tracks` · Join free) | Thumb-reach asks. |

### 1c. App — `files/app/index.html` (11 sections + hero card rows, ~1,900 words)

| # | Block | What it does |
|---|-------|--------------|
| — | Appbar ("THE PREVENTION DESK APP" + Download button) + header nav (Home/Pricing/Demo/Library/Profile/Departments) | App chrome. No cert navigation in the header. |
| 1 | **Hero** — same H1 + lede + welcome line inside the hero + "Try the free demo" CTA + **4 persona cards** (academy / EMT / prevention / **"Buying for a crew?"**) + 3 more cards (The Profession / **For departments & training officers** / Help Now) | Candidate doors and the officer door share the hero row — see §4. |
| 2 | Trust strip + in-development note | Trust, early. |
| 3 | **Pathways** — the four tabs printed by name in ruling order ("Firefighter · Fire Inspector · NREMT / EMT · HazMat") + two ladder cards (absolute links to webapp cert pages) | The only homepage that states the four-tab lineup in words. |
| 4 | **"The math, and the proof"** — cost contrast + sample report + preview figure + **Codie, full text** | Proof block, same as static. |
| 5 | Your Desk Check (returning-user card, hidden until data) | Returning value. |
| 6 | Streak card (hidden until data) | Returning value. |
| 7 | Today's Mission | Returning value. |
| 8 | "The app — the whole Desk, in your pocket" — demo layers explained (free demo / member / PLUS), progress card, install card | First explicit naming of **games + flashcards as layers** ("the Play & Practice games, and the flashcard decks"). |
| 9 | "Built for the prevention side" | Why-us. |
| 10 | **Question of the Day** | The daily hook sits at block 10 of 13 — deep for the product's daily ritual (mitigated: bottom nav Demo is one tap; streak/mission sit above it for returners). |
| 11 | **Practicals** | Hands-on half. |
| 12 | "The product line" (first 3 products, JS-rendered) + pricing door | Catalogue, lightest of the three. |
| 13 | "What members get" — Starter Library / PLUS Full Practice Layer / Training Packets | Tier story. |
| 14 | **"Ask the Desk" — the tutor** (links `tutor.html`, which exists) | **Last block again.** |

---

## 2. Eric's census — mapped, with depth

Eric's list: *test help · quizzes · tests · exams · flashcards · fun games · interactive learning · interactive games · tutor.* Depth = where a first-time visitor actually meets it (block position on the page; taps measured from the top chrome).

| Census item | Static | Webapp | App |
|---|---|---|---|
| **Test help** (guides, how-it-works, study system) | ✓ Hero lede + block 6 + front-door Guide cards | ✓ Hero + "How it works" block 8 + Guide cards | ✓ Hero lede + demo-layers card block 8 |
| **Quizzes** | ✓ QOTD playable at block 3; samples 1 tap | ✓ QOTD playable at block 5 | △ QOTD playable but at **block 10** |
| **Tests** (timed tests, mini-exams) | ✓ Named in games block 10 + Mission; timed-test 1–2 taps | △ Named in tier copy block 14 only; practice/sim doors live on cert pages, not the home body | ✓ Demo card block 8 + Demo nav 1 tap |
| **Exams** (Exam Systems, Exam Sim) | ✓ Front doors block 11 + tracks block 16 | ✓ Front doors block 7 + PLUS tier block 14 | ✓ Product line block 12 + demo layers |
| **Flashcards** | △ **Ambiguous.** Exists only as a product component ("Guide + Flashcards") and a member-benefit line. No block, no door named "Flashcards" on the page; primary nav has no flashcards link. Path: nav "Play & Practice" → games.html → flashcards.html = 2 taps through a page that never says the word first. | △ Named once in the tier list (block 14), no door on the page. | △ Named in hero cta-note + block 8 ("flashcard decks" as a member layer); door = Demo/Library, 1–2 taps, unnamed as flashcards. |
| **Fun games** | ✓ Block 10 "Train like it's exam day" + nav "Play & Practice" 1 tap | ✗ **Named, never linked.** Tier copy (block 14) promises track games / Spot / Mini-Exam / Racer / crossword; the page contains no link to any game, and the webapp has no games route — the nearest interactive door is the chrome tab "Lab," which the body never names. A visitor cannot reach a game from this homepage's body in any number of taps. | △ Named in block 8 as "Play & Practice games" inside the demo; door = Demo (bottom nav, 1 tap). Present but never headlined. |
| **Interactive learning** | △ Substance ✓ (QOTD + samples playable in place). **But the Interactive Training Lab — the flagship interactive surface — has no named door on the homepage at all**: `lab.html` is not linked from the home body, nav, or footer. | △ Same substance (QOTD + TutorQotd + samples). The Lab exists behind the chrome tab "Lab" (1 tap) but is never named or explained in the body. | △ Demo is the interactive core and is 1 tap; the Lab as such is not named on the home page. |
| **Interactive games** (Lab-class activities, ERG drill, practicals play) | △ Practicals block 15 names the hands-on half; the ERG drill / Lab activities are not reachable from the home page. | △ Practicals feature card block 12; Lab behind chrome tab only. | △ Practicals block 11 (doors exit to webapp cert pages). |
| **Tutor** | ✗ **Buried.** The last block on the page (19th of 19 sections), one card, no demo. No nav or footer door. A visitor who reads half the page (already generous) never learns the tutor exists. | ✓ **Best of the three.** Tutor taste inside block 5 (TutorQotd under the QOTD) + full TutorDemo block 13. | ✗ **Buried.** Last block (14), after the product line and tiers. Bottom nav has no tutor door. |

**Census summary:** nothing on Eric's list is missing from the *product*; four items are misplaced on at least one homepage — flashcards (ambiguous everywhere), fun games (unlinked on webapp), interactive learning / the Lab (undoored on static, unnamed on webapp), and the tutor (last-block on static + app). These are placement defects, not content gaps.

---

## 3. Navigation — ≤2 taps, anchors, the four-tab ruling

**Tap audit (from each homepage's top):**

- **Static:** certs 1 tap (certbar, all 9 desks) ✓ · sample 1 tap (nav + hero) ✓ · games 1 tap (nav "Play & Practice") ✓ · calculators 1 tap (nav) ✓ · products 1 tap ✓ · QOTD 0 taps (on the page) ✓ · flashcards **2 taps, unnamed at tap 1** △ · Lab **no path from the homepage** ✗ · tutor **full-page scroll, no door** ✗ · Corner 1 tap (Profession card + footer link) ✓ · Help Now 1 tap (Profession block line + footer) ✓ · officers 1 tap (Profession card) ✓.
- **Webapp:** certs 1 tap (layout certbar) ✓ · sample 1 tap (hero anchor → `#start` → desk → sample; the free-sample cards in block 7 link `/practice/<cert>` directly) ✓ · QOTD 0–1 taps (on page; tab → `/#qotd`) ✓ · calculators 1 tap (footer + block 12 card) ✓ · Lab 1 tap (chrome tab) but unnamed in body △ · games **no path from the body** ✗ · flashcards no door △ · tutor taste 0 taps (in QOTD section), full demo block 13 scroll △ · Corner 1 tap (Profession card + footer) ✓ · Help Now 1 tap ✓ · officers 1 tap ✓.
- **App:** demo 1 tap (hero CTA + bottom nav) ✓ · pricing/library/profile/departments 1 tap (bottom nav) ✓ · certs **2 taps** (pathway cards exit to the webapp — honest, labeled, but the app's own header carries no cert door) △ · QOTD 0 taps but block 10 scroll △ · games/flashcards inside demo 1–2 taps △ · tutor full-page scroll ✗ · Help Now 1 tap (hero card + footer) ✓.

**Anchor / link integrity (verified against the trees):**

- Static home: every internal target exists (`qotd.html`, `sample-pack.html`, `timed-test.html`, `success.html`, `wellbeing.html`, `updates.html`, `games.html`, `flashcards.html`, `glossary.html` all present); in-page anchors `#pathways` and `#tracks` both resolve (the TS-L4-03 mismatch is fixed on this page). Crew link `products.html#crew` matches static products' `id="crew"` ✓.
- Webapp home: `#start`, `#tracks`, `#qotd` all exist as section ids ✓. Crew link `/products#crews` matches `id="crews"` in `webapp/app/products/page.tsx` ✓ — note the cross-surface spelling split (static `#crew` vs webapp `#crews`) persists; each surface is internally consistent, so nothing 404s, but the split is exactly the drift class F-ARCH flagged — one spelling should win in the spec (§6).
- App home: `tutor.html` exists ✓ (an earlier truncated listing suggested otherwise — verified present, with `tutor.js`). Pathway cards exit to absolute webapp URLs — labeled in copy ("Live rungs open the certification's page on the Desk website") ✓ honest.
- No dead homepage links were found on any surface. The navigation problem is not breakage; it is **absence** (Lab, tutor, flashcards, webapp games) and **depth** (app QOTD, static tutor).

**Four-tab lineup ruling (Eric, Oct 17):** Firefighter (FF-I, FF-II, Driver/Operator) · Fire Inspector (**NFPA CFI FIRST**, ICC FI-I, ICC FI-II) · NREMT/EMT · HazMat.

- Static certbar: exact ruling order, CFI first in Inspector ✓. Webapp certbar: same ✓. App: no certbar, but the pathways block prints the four tabs by name in ruling order ✓ — the only surface that states the lineup in words.
- **Exception — the track grids:** both the static "Pick your track" and the webapp `#tracks` grid (driven by `CERT_ORDER = [ff1, emt, ff2, fi1, fi2, cfi]`) run FF-I, EMT, FF-II, FI-I, FI-II, **CFI last**. The front of that order matches Eric's headline-emphasis ruling (FF-I + EMT are the mains), but CFI-last contradicts "NFPA CFI FIRST" as a visitor reads the page's own catalogue. The grids are ungrouped, so this is a reading-order conflict, not a tab-structure violation — flagged for Eric's call in §7 because his lineup ruling is his; the manager should not silently re-order his catalogue emphasis.

---

## 4. Flow — does the page read as a story?

Target arc (Eric's charge + Trust Law 1): **hook → proof → taste → catalogue → trust → join.** Ask only after showing.

**Static — arc: hook → trust strip → taste (QOTD) → member surface → proof → positioning → doors → [the ask repeats] → games → catalogue → join → pathways → profession → practicals → catalogue again → pricing → tiers → join → app → tutor.**
- *Stalls:* (1) Block 9 repeats block 5's cost argument — the reader is sold the same $320 twice within five blocks. (2) Today's Mission (block 4) shows a member retention surface to a visitor who has not yet been given a reason to become one; its visitor explainer is honest and points back to the taste, but it interrupts proof-before-catalogue momentum. (3) The six-paragraph Codie wall at block 5 is the right evidence at a heavy weight — it lands before the visitor has played anything beyond one QOTD.
- *Repeats:* the catalogue prints twice (blocks 11 + 16, FF-I/EMT in full both times, with buy buttons in both — 16 buy links total); pricing presents three times (front doors, tracks, Pricing-plainly); the join ask sounds at least five times (hero text link, Mission pointer, join band, members block, final CTA, plus the mobile sticky bar).
- *Ask-before-show:* contained — the hero's first ask IS the taste (free sample), and QOTD plays at block 3 before any buy button (first buy button: block 11). The page's sin is not asking early; it is asking *repeatedly* while two census items (games at narrative block 10, the tutor as the final block) wait at the back.

**Webapp — arc: hook (+ Desk Check defined) → trust strip → taste (QOTD + tutor taste) → doors → catalogue → mechanism → catalogue-lite → pathways → profession → features → tutor demo → tiers → pricing → who-builds/mission → trust (Codie) → FAQ → join.**
- *Stalls:* "How it works" (block 8) explains the machine after the catalogue (block 7) has already sold its outputs — mechanism should precede or fold into the front-doors section. M1, the mission, waits until block 16; the welcome line (block 4) carries the warmth early, so this is a completeness note, not a failure.
- *Repeats:* join asks ~6 (hero, JoinFreeBand, free-sample cards, tier CTA, CTA band, sticky mobile); "Start free" headline appears in both the hero CTA and the closing band.
- *Ask-before-show:* one real violation of sequence, not of law: **Codie — the page's only testimonial — sits at block 17, after two money asks (front-door BuyButtons at 7, pricing BuyButtons at 15).** Trust Law 1 is satisfied (a playable taste precedes every ask), but the story spends its single piece of human proof after the decision points it should be underwriting. (Codie's *placement* is standing record — see the constraint note in §6; the spec therefore strengthens the proof that already exists early — the sample report artifact — rather than moving her. Dissent recorded in §8.)

**App — arc: hook → doors (incl. officer) → trust strip → pathways → proof (incl. Codie) → returning-user cluster → product explainer → positioning → QOTD → practicals → catalogue → tiers → tutor.**
- *Stalls:* the returning-user cluster (Desk Check / streak / Mission, blocks 5–7) is correctly built for returners and correctly hidden/empty-stated for first-timers — but for the *returning* member it sits **below the full Codie review (block 4)**, so the daily user scrolls a six-paragraph testimonial every day to reach their streak. First-visit order and daily-visit order want different pages; the app currently serves first-visit order to both.
- *Two-audience tension:* the hero card row gives "Buying for a crew?" a card equal to the three candidate doors, and a second departments card directly below. The two-audience law says the candidate is the front door and officers come through their own door. Static and webapp keep the officer door in its own later block (correct); the app's hero promotes it into the front door itself. Flagged as the app's one structural flow defect.
- *Ask-before-show:* clean — demo CTA is the hero ask; product line is block 12.

**Cross-surface flow finding (the big one):** the three homepages run three different orders — static is proof-then-catalogue-twice, webapp is taste-then-catalogue-then-proof-last, app is doors-then-proof-then-daily-tools. A candidate who meets the Desk on the web and then opens the app meets a differently-organized company. This is F-DESIGN S1-2 ("three divergent home compositions") still standing at the level of *story*, whatever has been fixed at the level of styling.

---

## 5. Wow factor — fresh seats, plain verdicts

### 5a. Fresh Designer seat (no prior involvement with the build)

> **Verdict: "The material for a wow page is on the page. The wow is buried under the catalogue."**
>
> First 5 seconds: the headline is genuinely good — two beats, a promise and a trade ("Pass the exam. Work the code.") — and the shield mark reads professional. Then the eye lands on: on static, a banner advertising the app, three rows of navigation furniture, and a hero paragraph that runs to ~90 words; on mobile, four chrome layers before the H1. The first screen argues *credentials*; it does not yet *show the product*. The single most wow-capable object the Desk owns — a real question, played — is on the static page at block 3 (good) but visually it's a plain card among 55 cards that all look alike.
>
> What I'd remember: the headline, the $320-versus-$59 math, "no dumps." What I would not remember: which of the 19 sections I was supposed to act on — the page asks me to sample, join, buy a guide, buy a system, pick a track, join PLUS, get the app, and meet the tutor, in that sprawling order, with the same card shape for all of them.
>
> The design system is not the problem — contrast is clean, the affordance law holds, the lockup is consistent. The problem is *hierarchy*: when everything is a card, nothing is the moment. Give me one hero object (the played question), one proof object (the report), one catalogue — and let the rest be doors, not destinations competing on the same shelf.

### 5b. Visitor persona — the 18-year-old candidate (academy hopeful, phone, between shifts)

> **Verdict: "I'd try the free sample. I almost didn't find it."**
>
> First 5 seconds: "Pass the exam. Work the code." — okay, that's for me. But the first thing on the (static) page is a banner telling me to download an app I haven't decided I want, and two rows of little links. On my phone the actual headline is the fourth thing.
>
> What I'd tap first: the Question of the Day, because it's *right there and I can just answer it* — that's the moment I got it. Then "Headed to the academy?" — that card is literally me.
>
> What confused me: "Desk Check" — the page uses it like I should know it (static doesn't define it until the "Failing is the expensive option" card, block 9; the webapp defines it in the hero, which is better). The prices show up a LOT — I counted guide prices like six times before I found the games. And I never found the tutor until I scrolled to the actual bottom looking for contact info — a tutor is the thing I'd have tapped second. The games being at "Train like it's exam day" halfway down — I found them by luck. If the games and the tutor were up by the sample, I'd have stayed longer.

### 5c. Visitor persona — the training officer (evaluating for a crew; NOT the front door's audience, by law)

> **Verdict: "Correctly not built for me at the door — and I found my door in under ten seconds anyway. That's how it should work."**
>
> First 5 seconds: this is a candidate page. Good — I don't trust vendors whose homepage leads with department sales; it tells me the candidate product is the real one.
>
> What I'd tap first: "Officers & Departments" (static Profession block / webapp Profession block / app departments card), then crew packs — "$69.00 a seat" is stated plainly on all three homepages, which I respect; no "contact sales for pricing" games. On the app, my card is *in the hero row* — I found it fastest there, but honestly it doesn't belong there; the hero should be the candidate's.
>
> What confused me: the two surfaces spell the crew anchor differently (the static site's products page uses one anchor name, the webapp another) — I only noticed because I was checking links; a bookmark shared between them would rot. And the pathways/practicals material is stronger than I expected from an exam-prep page — the Desk undersells its training-officer substance by ordering it for candidates, which is the right priority, just worth knowing the substance is there.

### 5d. Against F-DESIGN (Grand Audit re-run): what is answered, what still stands

F-DESIGN's plain verdict was **"DOESN'T LIKE IT"** — aimed at the design *system's execution*, with the homepage carrying several of its counts. Status of its homepage-relevant findings:

**Answered since the re-run:**
- **S1-1 (Corner visually indistinguishable from the sales floor)** — the Corner Quiet Mode shipped in the re-run fix loop (styling remedy; Corner copy byte-identical). The homepage's Corner *door* was never the issue; the destination's register was, and it was fixed.
- Trust-strip wording ("source citation," RC-1) and the H2-5 "two doors we lead with" honesty fix are in the shipped text audited here.
- Show-before-ask strengthened since: Taste-Cutoff standardized artifact-before-invitation on the samples and QOTD (the QOTD at static block 3 / webapp block 5 is the pattern's home-surface instance).
- F-GAME's adjacent homepage concern (Spot's always-cite) was fixed in the re-run loop (honest mix) — the games the homepage advertises are no longer the broken version.

**Still standing (homepage scope):**
- **Density.** F-DESIGN measured the static home at 19 sections / 55 cards / 3,324 words. This audit measures **19 sections / 55 cards / ~3,050 words** — the wall is essentially unmoved. Eric's charge accepts "a lot of info" — but *organized*; §6 organizes by merge and door, not by cutting substance.
- **Card monotony + emoji-as-iconography.** 55 cards on static; section headings still emoji-led; no drawn icon set yet (F-DESIGN's idea remains in the pool, unbuilt).
- **Three divergent home compositions (S1-2).** Still three orders, three emphases (§4). The two forked stylesheets are a structural item (rank 24 territory), but the *composition* divergence is fixable by the §6 spec without waiting for the structural program.
- **Mobile chrome stack.** Static mobile still stacks banner + header + tabs + certbar before the hero.
- **Lede recurrence (S4).** The professionals-arc paragraph runs near-verbatim on all three homepages and echoes again inside static's "Built for the prevention side." Once per surface is the brand saying it; the within-page echo is sediment.
- **Warmth only on the door (S4).** The heat gradient lives in the hero/wordmark; interiors remain flat — noted, not specced here (design-system pass territory).

---

## 6. Build spec — target block order (SPEC ONLY — no build performed)

**Governing constraints honored:** T2 standing tagline untouched; T1 appears nowhere on any homepage today except — checked — it does not appear at all (the strip's "Built by an NFPA and ICC Fire Inspector/Investigator" is a credential line, not T1) — spec adds none. Brand system as rolled out. **Codie's placement is treated as built record and is NOT moved on any surface**; where a surface's proof arrives late (webapp), the spec strengthens the *artifact* proof (sample report + preview figure — existing, approved content, already shipped on static + app) instead of touching her block. Corner copy untouched; Corner stays one tap away (footer + Profession card, both already true). No new claims, no prediction language, no copy that would need Eric's accuracy pass — every moved block is existing copy, relocated.

### 6a. Canonical story (all surfaces, rendered per surface)

1. **Hero** — H1, one-line lede (trim the professionals arc to the hero's credential sentence only; the full arc lives once, in the who-builds/about position), primary CTA = the taste, secondary = pick your cert.
2. **Trust strip.**
3. **TASTE, played** — QOTD on the page (webapp's TutorQotd rides with it — keep; port the pairing's *idea* to static/app as the tutor taste line in block 9 below, not a new component).
4. **Start where you are** — the 3 candidate doors. (App: crew card LEAVES the hero row — see 6c.)
5. **How it works / Desk Check, defined** — the standard stated once, before it is used as a selling word anywhere below. (Static gains this block from existing copy: the block-9 card's Desk Check sentences + the sample-report framing. Webapp moves its block 8 up to here.)
6. **The math + the proof artifact** — cost contrast ONCE + sample report + preview figure. (Webapp GAINS the sample report + preview figure here — ported verbatim from static/app; this is webapp's missing proof artifact.)
7. **The catalogue, once** — front doors (FF-I + EMT full cards) flowing directly into the track grid for the remaining desks; ONE price presentation per product on the page.
8. **Play & Practice** — ONE named block carrying Eric's play census as doors: games hub · Interactive Training Lab · flashcards · calculators. (This block is the census fix: it names flashcards and the Lab on the homepage for the first time.)
9. **Ask the Desk** — the tutor block, moved from last to here: after the visitor has seen product (7) and play (8), before the career story. Existing copy only.
10. **Pathways** — two ladders.
11. **The Profession** — Success / Corner / Officers + Help Now line. (Unchanged position family; officers' door stays here and ONLY here.)
12. **Practicals.**
13. **What members get** — tiers.
14. **Pricing, plainly** — bundles/PLUS math only (the per-product prices already printed at 7 do not re-print here).
15. **Who builds this** (who-builds + M1) — webapp keeps; static/app draw from existing about copy already on those surfaces (static block 6's positioning folds here; the within-page lede echo dies with the fold).
16. **FAQ** — webapp keeps its block; static links its existing FAQ page with the same four questions as a compact block (existing approved Q&A copy from the FAQ page — no new answers).
17. **Join band** — final CTA + app-install cards + refund line.
- **Codie:** stays exactly where built on each surface (static block 5 area → in the new order she lands inside the proof neighborhood of step 6 on static/app, which the merge produces naturally by folding blocks 5+9 together AROUND her card without moving the card itself relative to the sample report it already sits with; webapp block 17 stays after pricing — recorded as accepted under the placement constraint, dissent in §8).
- **Today's Mission:** on static/app it leaves the visitor flow and renders only for members/returners (the surfaces already gate its live content; the visitor-facing explainer card is what goes). On webapp, MissionSlot already behaves this way — keep. The visitor page stops explaining a retention tool to people who haven't joined; the taste pointer it carried is absorbed by blocks 3–4.
- **Welcome line:** harmonize to immediately after the trust strip on all surfaces (webapp already; static moves its tight section up from mid-page; app keeps it in the hero, which is equivalent position).

### 6b. Static — per-block disposition

| Current block | Disposition | Reasoning |
|---|---|---|
| App promo banner | KEEP, demote below header on mobile stack order (or accept) — manager's call on mechanics; content unchanged | First-5-seconds: brand before cross-promotion. F-DESIGN mobile-stack finding. |
| Hero | KEEP, trim lede's second sentence (full arc → who-builds block) | One saying per page. |
| Trust strip + in-dev note | KEEP | Works. |
| QOTD | KEEP at 3 | The taste, correctly placed. |
| Today's Mission | REMOVE from visitor render (member-gated as webapp) | Retention surface interrupting acquisition flow. |
| Math + proof (incl. Codie as built) | KEEP as the proof core; ABSORB block 9 into it | Kills the $320 repetition without moving Codie. |
| Built for the prevention side | MERGE into who-builds position (step 15) | Positioning is trust material; it currently splits the flow at 6. |
| Welcome line | MOVE to after trust strip | Harmonize surfaces. |
| Start where you are | KEEP, moves to step 4 position | Doors before catalogue. |
| Failing-is-expensive card | CUT as a block; its Desk Check definition moves to the new step-5 block | Verbatim-repeat of the math card. |
| Train like it's exam day | KEEP, EXPAND into step-8 Play & Practice (add Lab + flashcards doors — link cards to existing pages) | Census fix for interactive learning + flashcards. |
| Two front doors | KEEP as catalogue head; MERGE the tracks section into its tail | One catalogue. |
| Join band (mid-page) | CUT (final join band remains) | One mid-page ask fewer; five asks → three. |
| Pathways | KEEP (step 10) | — |
| Profession | KEEP | Corner + officer door correct here. |
| Practicals | KEEP (step 12) | — |
| Pick your track | MERGE into front doors (above) | Duplicate catalogue; its 12 extra buy buttons go with the merge. |
| Pricing, plainly | KEEP, bundles/PLUS only | Prices print once per product (at catalogue). |
| What members get | KEEP (step 13) | — |
| Final CTA card + Get the app | MERGE into one join band (step 17) | One close, not two. |
| Ask the Desk | MOVE to step 9 | Tutor census fix — from last to mid-page, after product + play. |

Net static effect: 19 sections → ~13; buy links 16 → ~8 (front doors 6 + pricing doors); price tokens ~60 → ~35; every census item headlined or doored.

### 6c. Webapp — per-block disposition

| Current block | Disposition | Reasoning |
|---|---|---|
| Hero + Desk Check card | KEEP | Best hero of the three (standard defined above the fold). |
| Strip / in-dev note / welcome line | KEEP | Harmonized already. |
| QOTD + TutorQotd + JoinFreeBand + MissionSlot | KEEP entire section | The model taste block. |
| Start where you are | KEEP | — |
| Two front doors | KEEP as catalogue head; tracks grid folds into its tail as the light catalogue (facts + doors, as now) | Webapp's duplication is mild; one continuous catalogue section with one heading cures the repeat without losing the light grid. |
| How it works | MOVE up to step 5 (before front doors) | Mechanism before merchandise. |
| Pathways / Profession | KEEP | — |
| Built different | SPLIT: calculators card → Play & Practice block; Practicals card → Practicals step; citation + Tab & Find stay as the step-5/6 support pair | Its four features belong to four different steps of the story. |
| *(new)* Play & Practice block | ADD at step 8: doors to the Lab (`/lab`, exists behind the chrome tab) + a games door. **Games door caveat:** the webapp has no games route; the door must land on a real surface (the Lab page is the honest interim target; a games hub route is a separate build decision — manager's, §7). Flashcards named with a library door. | Census fix: games/flashcards/Lab named AND doored. No copy promises a surface that doesn't exist — door labels name the Lab and library as they are. |
| TutorDemo | MOVE to step 9 | Tutor out of the back third. |
| What members get | KEEP (step 13) | Its games/flashcards lines now point at the step-8 doors (href additions only). |
| Pricing, plainly | KEEP (step 14) | — |
| Who builds this (M1) | KEEP position family (step 15) | — |
| Codie | **UNMOVED** (placement as built) | Constraint. Proof-early is instead cured at step 6 by porting the sample report + preview figure. |
| FAQ | KEEP | — |
| CTA band | KEEP | `#app` anchor note: rename-or-accept is a manager mechanics call; the band's home-screen sentence keeps the anchor honest. |

### 6d. App — per-block disposition

| Current block | Disposition | Reasoning |
|---|---|---|
| Hero + persona cards | KEEP 3 candidate cards; **crew card MOVES OUT** to the departments position (its own card already exists in the row below — delete the hero duplicate, keep the below-row departments card) | Two-audience law: the front door is the candidate's. Officer persona (§5c) concurs. |
| Trust strip / in-dev note | KEEP | — |
| Pathways (four tabs in words) | KEEP | Only surface stating the lineup — an asset. |
| Math + proof (incl. Codie as built) | KEEP | — |
| Desk Check / streak / Mission cluster | KEEP blocks; **the cluster's render position for returning users** is a mechanics question (they are display-gated already) — spec: no order change in source; the daily-scroll complaint (§4) is answered by the bottom-nav Demo door + the streak card's own link. Recorded, not specced further. | Avoid inventing per-user reordering machinery in a reorder spec. |
| The app — whole Desk | KEEP; it becomes the Play & Practice explainer (games + flashcards already named here) — add the words "fun games" door emphasis via the existing Demo button only | Census naming without new surfaces. |
| Built for the prevention side | KEEP (folds toward who-builds family; app has no separate who-builds block — leave as is) | App is the lightest surface; don't import static's weight. |
| QOTD | MOVE up: directly after the Mission cluster | The daily ritual above the catalogue. First-timers meet it at ~block 6 instead of 10. |
| Practicals | KEEP | — |
| Product line / What members get | KEEP | — |
| Ask the Desk | MOVE to just after the Play & Practice explainer (step-9 family) | Tutor census fix, same as static. |

---

## 7. Decisions — whose call

**The manager's (standing latitude — organizational, no new claims, existing copy only):**
1. Adopt the §6a canonical story and the per-surface dispositions (moves, merges, the two cuts: static block 9 as a standalone card, static mid-page join band).
2. Add the Play & Practice block + Lab/flashcards doors on static and webapp (doors to existing pages only).
3. Move the tutor block to step 9 on static and app; move webapp's How-it-works up and TutorDemo to step 9.
4. Port the sample report + preview figure to the webapp (verbatim from static/app).
5. Remove Today's Mission from the static visitor render (member-gated, as webapp already behaves).
6. Remove the crew card from the app hero row (departments card below the hero stays).
7. Move the static welcome line to post-strip position.
8. Anchor spelling unification (`#crew` vs `#crews` — pick one, update the losing surface's links in the same pass).
9. Webapp games door interim target = the Lab page; whether a dedicated webapp games hub route gets built is a separate queue decision for the manager (rank-ordered with the existing build list, not in this spec's pass).
10. Static FAQ compact block from existing FAQ-page copy.
11. Whether the static app-promo banner yields first position to the brand header (mechanics + brand call, both manager-level under the rollout record).

**Eric's (reserved gates — his rulings, not the team's):**
1. **Track-grid cert order.** The grids (static + webapp `CERT_ORDER`) run CFI last while his lineup ruling puts CFI first inside the Inspector tab. Reordering the catalogue's reading emphasis is his call — the spec ships either way; the grids are NOT reordered in the manager's pass without his word.
2. **Anything beyond this spec that would add a new public claim** — none is proposed; if the build pass wants a headline for the Play & Practice block beyond existing approved phrases, that headline is a public claim and comes back to him.
3. Nothing in this spec touches: Corner copy (untouched), Codie's text or placement (untouched), prices (only their repetition count changes), the tutor's claims (block moves, copy doesn't), or the four-tab structure itself (already his, already correct in the chrome of all three surfaces).

---

## 8. Dissent preserved

1. **Trust-first vs. artifact-first (webapp Codie).** One reading of the flow law wants the testimonial before the first BuyButton; the placement-as-built constraint forbids moving her. The spec's cure (port the sample-report artifact early) satisfies Trust Law 1's letter — show before ask — but the dissenting seat notes the artifact is a *labeled sample*, while Codie is a *named person who passed*; they are not interchangeable proof, and the webapp remains the surface that asks for money before its human proof. Recorded; if Eric ever reopens placement, this is the first item.
2. **Density: Eric's "a lot of info" vs. F-DESIGN's wall.** Eric's charge explicitly wants a lot of info on the page; F-DESIGN's seat wanted a third of it gone. The spec sides with Eric on substance (nothing informational is cut; only duplicates and a repeated argument are) and with F-DESIGN on form (one catalogue, one ask rhythm, doors instead of destinations). The fresh Designer seat dissents in part: she would still cut the pathways + practicals blocks to doors-only on the homepage. Recorded, not adopted — Eric's census of the page ("a lot of info") is the governing instruction.
3. **App hero crew card.** The officer persona found his door fastest *because* it sits in the hero — and still said it doesn't belong there. The candidate persona never noticed it. The two-audience law settles it (candidate's door), but the officer seat's speed point is recorded: the departments card directly below the hero keeps his path at 1 tap, so nothing is lost.
4. **QOTD depth in the app.** One seat would put QOTD directly under the app hero (it is the daily habit); the spec's milder move (after the Mission cluster) preserves the returning-user cluster's primacy in an app context. If daily-open data later shows QOTD underperforming in the app, this dissent is the queued revisit.
5. **Track-grid order.** Seats split: mains-first (FF-I/EMT lead because that's who arrives) vs. ruling-literal (CFI first because Eric ruled the tab that way). Not averaged — routed to Eric in §7 as his call.

---

## Appendix — evidence index

- Static counts (this audit's own pass over `files/site/index.html`): 19 `<section>` in main · 55 card-class blocks · 16 `buy.html` links · 60 price tokens · ~3,053 visible words. F-DESIGN's re-run counts: 19 sections · 55 cards · 3,324 words · 33 emoji glyphs on home.
- Webapp: 14 `<section>` elements + hero + CTA band in `webapp/app/page.tsx`; `CERT_ORDER` at `webapp/lib/certs.ts:44` = `["ff1","emt","ff2","fi1","fi2","cfi"]`; crew anchor `id="crews"` at `webapp/app/products/page.tsx:243`; games named only in `page.tsx` tier copy (no games route in `webapp/app/`; interactive surfaces are `/practice/[cert]`, `/lab`).
- App: 11 `<section>` elements in `files/app/index.html`; `tutor.html` present in `files/app/` (verified — an earlier truncated directory listing suggested otherwise); pathway links absolute to webapp cert routes, labeled as such in copy.
- Link existence verified against `files/site/` and `files/app/` directory listings in full (both tails read): all homepage targets on both static surfaces resolve.
- Standing-law spot checks: T2 in all three wordmarks ✓ · T1 absent from all three homepages ✓ · Codie in exactly the built placements with "preview tester" attribution ✓ · Corner one tap in every footer ✓ · PLUS prints term prices only ✓ · "Save 47%" family — the All-Access saving renders via computed `money()` on webapp and as list/price pairs on static; no "45%" string exists on any homepage ✓.
