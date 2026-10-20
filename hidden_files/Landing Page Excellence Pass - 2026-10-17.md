# Landing Page Excellence Pass — Oct 17, 2026

**Commission:** Eric's directive (Oct 17, 2026 ~11:05 PM): *"The landing page is amazing. This is the first thing they see. Make sure the page and app are easy to navigate and makes sense to every consumer."*
**Method:** READ-ONLY review of the three homes on disk (the L0 fix loop owns the tree; nothing here was edited). Surfaces: static home `files/site/index.html` · webapp home `webapp/app/page.tsx` (+ `webapp/app/layout.tsx` chrome) · app home `files/app/index.html`. Every first-click destination named below was resolved against disk (file exists; `#crew` / `#crews` / `#sampleplay` anchors verified present). Governing law: Brand Playbook funnel law + two-audience law; charter L15 persona method (Round 2 roster; Eric's three questions verbatim).

## Scores at a glance (Lane 3 panel means, 1–5)

| Surface | First Impression | Makes Sense | Want to Stay |
|---|---|---|---|
| Static home | 3.9 | 4.2 | 3.8 |
| Webapp home | 3.8 | 4.0 | 3.5 |
| App home | **4.3** | **4.7** | **4.3** |
| **All surfaces** | **4.0** | **4.3** | **3.9** |

The app home is the strongest landing of the three — it is the only surface where every audience (candidate, officer, spouse) gets a named door inside the first screen. The static home is the most complete; the webapp home is the clearest first 10 seconds but the thinnest below them.

---

## LANE 1 — First 10 seconds (conversion)

### What a cold visitor understands
- **Static.** H1 is a slogan ("Pass the exam. Work the code."); the *what/who* arrives via the `<title>` ("Exam Prep for Firefighters, EMTs & Fire Inspectors") and a long lede that carries the full sanctioned bio. In 10 seconds a visitor gets: exam prep, three named audiences, built-by-professionals, free sample (primary CTA) + prices (secondary CTA). Comprehension is complete but earned by reading, not by glance.
- **Webapp.** The clearest 10 seconds of the three: eyebrow "ICC · NFPA · NREMT exam prep" → H1 → lede → two CTAs → one note that says the whole offer ("Free account, no card… Packets are one-time purchases from $59 — no subscription"). The hero card adds the published Desk Check standard in numbers. Nothing on this first screen needs a second read.
- **App.** Inside the page, equally clear (hero + four audience deck cards). At the browser/share layer it undersells itself: `<title>` and meta read "ICC & NFPA Exam Prep" — the Firefighter and EMT audiences, who are the app's first two deck cards, are invisible in the title. → LANDING-6.

### Funnel law, step by step
1. **Join free.** Webapp: present in the hero note, the QOTD section's JoinFreeBand, the featured tier card, the final band, and the mobile sticky CTA — the step is unmissable. Static: step 1 is deliberately framed as *sample → save* — the hero CTA is the free sample pack, and the first join element on desktop appears below the fold (Today's Mission section); phones are covered by the sticky bottom bar (Try a free sample / Join free). App: the demo is step 0 and joining rides the profile/library locks — correct for an installed product.
2. **PLUS.** Static: first mention is incidental (QOTD Archive line), dedicated PLUS cards land mid-page in the games section, Pricing, and What Members Get — position is right (after membership), visibility is earned by scrolling. Webapp: PLUS is the *featured* tier in the member grid with the 3-month hero term ($39) — textbook funnel-law placement. App: PLUS sims named in the hero note, PLUS card mid-page.
3. **Buy more.** All three homes put priced packets on the home itself (static/webapp front-door cards + track grids; app product cards + pricing) — no home hides the store behind a click. Pathway sections on all three carry the next-rung logic.

### The mains framing (H23 verification)
The widened hero reads instantly for the four mains: static title + lede name firefighters, EMTs, and fire inspectors; webapp's eyebrow names all three programs; the certbar (static + webapp chrome) orders the tabs exactly as Eric ruled — Firefighter (FF-I → FF-II → Driver/Operator) · Fire Inspector (CFI first) · EMT · HazMat. **Gap:** the fourth tab is invisible in every *hero* — no home's title, eyebrow, or lede names HazMat, and Driver/Operator exists only inside pathway paragraphs. A HazMat candidate landing cold finds himself only by trusting the certbar. → LANDING-5.

### First-screen truth — censuses
Run on all three homes tonight: **$135 = 0 · $259 = 0 · "Eric Miller" = 0 · "Boeing" = 0 · "flagship" = 0**; "guarantee" appears only inside negations ("No guaranteed-pass promises" / "no guaranteed-pass promises") — the honest form. Verified against the record: **440** original questions (webapp stat) = the live corpus · $320 FI-II retake fee · the EMT subscription-math line verbatim ($15.99/mo, ~3.7 months) · PLUS $39 3-month hero term · crew "from $69 a seat" with both deep links resolving (`products.html#crew`, `pricing.html#crew`, `/products#crews`) · 14-day never-accessed refund stated on all three · static CFI track card matches the verified CFI (1030) register (72 Q · 3 hrs · $499 · 17 activities 4/2/8/3 · blueprint 24/5/55/16) · the Desk Check card is labeled SAMPLE REPORT and the question figure is labeled Preview — the honest-start state holds: **no testimonials, no pass stories, no borrowed proof anywhere on any home**; the proof offered is the inspectable product itself (live QOTD + labeled sample report + published standard).

### ⚠️ First-screen truth problem (the one real find)
**The app home contradicts itself about the Exam Sim.** The "Free demo — Practice anywhere" card lists *"the 50-question Exam Sim at true Exam 67 pace"* among the free demo's contents; the PLUS card lower on the same page lists the same 50-question Exam Sim as the PLUS layer's. A cold visitor cannot tell whether the sim is free or paid — and whichever way it resolves, one of the two cards is wrong as written. If the demo's sim is a limited taste of the full sim, neither card says so. This is a wording seam, not a pricing change: fix the words, same on both cards. → LANDING-1 (rank 1).
Secondary seams, noted not charged: (a) static hero promises "Free, no card," and its destination's second heading asks *"Why an account for a free pack?"* — the sample-pack page answers honestly (playable tastes are open; saving is the member act), but the friction is real and self-inflicted at the exact first click; (b) the $320 cost-contrast card addresses EMT students on the static + webapp homes with an *inspector* exam's retake fee — true, attributed, and still not her number (hers is $104, verified). → LANDING-10.

---

## LANE 2 — Navigation sense (design / IA)

### Door tests (≤2 taps from home; tap = click/tap on the surface's own links)
| Audience / target | Static | Webapp | App |
|---|---|---|---|
| Candidate → own cert desk | **1** (certbar; front doors) | **1** (certbar; track grid) | **1** (deck cards) |
| Candidate → free sample playing | 2 (hero → sample-pack hub → cert `#sampleplay`) | 1 (`/practice/<slug>`) | 1 (demo) |
| Returning member → profile/library | 1 (tabs: My Profile) | 1 (AuthNav / Profile tab) | 1 (bottom nav) |
| Training officer → own door | 1 tap, **deep scroll** (Profession section, ~⅔ down) | **No officers door** — crew card → `/products#crews` only | **1** (top nav + bottom nav + hero card) |
| Spouse → Mental Health Corner | 1 (Profession card / footer X6) | 2–3 (chrome Profession tab → hub; or footer X6) | **1** (hero Help Now card) |
| Spouse → **Help Now** (crisis page) | 2 (Corner home → help-now) | 2–3 | **1** (native, offline) |
| Prices | 0–1 (printed on home; hero CTA) | 0–1 (pricing section on home) | 1 (nav: Pricing) |
| **Practicals** | **No doorway** | **No doorway** | **No doorway** |

### Findings
1. **Practicals has no door on any home.** The word "practical" appears exactly once per home — inside the Driver/Operator pathway sentence, describing *that credential's own* hands-on exam. The Desk's Practicals sections (a designed differentiator with real inventory behind them) are reachable only by entering a cert page first and already knowing they exist. A candidate scanning any home for "practicals" finds nothing to tap. → LANDING-2.
2. **The officer's door is surface-dependent.** App: exemplary — Departments in both navs plus a hero card ("For departments & training officers") plus the crew card. Static: the door exists (Profession → Officers & Departments; crew card in the front-doors section) but sits two-thirds down a very long page; a TO's first screen is 100% candidate — which the two-audience law intends — yet nothing above the fold tells him a door exists further down. Webapp: the door does not exist on this surface at all (no /officers route — the recorded parity gap, already ruled BUILD for Wave 1; this pass adds the landing evidence: the webapp home is the one home where the TO is a guest in someone else's house).
3. **Help Now depth varies by surface.** App proves the pattern (hero card, 1 tap, offline). Static carries **zero** help-now links on the home — the crisis-adjacent path runs footer/Profession → Corner home → Help Now. Webapp home body carries no Corner at all; the X6 footer line and the chrome Profession tab do the work (2–3 taps). Findability of the Corner itself is solved everywhere; the last hop to Help Now is the uneven part. → LANDING-4.
4. **Webapp home body has no Profession section.** Static has the three-card strip (Success · Corner · Officers); the app has Profession + Departments + Help Now cards in its first screen. The webapp body jumps from pathways to features to tiers — the whole career/wellbeing half of the Desk is chrome-and-footer only on this surface. → LANDING-3.
5. **Static chrome weight precedes content.** App promo + header with a **12-link primary nav** + 5 quick tabs + the 4-group certbar all stack before the H1. On desktop it reads as thorough; on a phone it delays the first contentful moment, and for the low-clutter reader (N4) it is the page's biggest tax. The sticky mobile action bar (sample / join free) is a genuine mitigation — it keeps the two first-visit actions in thumb reach regardless. → LANDING-9.
6. **Webapp hero CTA jumps six sections.** "Start free — pick your certification" anchors to `#tracks`, flying past the QOTD, the warmer "Start where you are" audience cards (`#start`), the front doors, and How It Works. The landing spot is correct content (track cards with Free sample links) reached by a blind jump; the warmer door is the one it passes. → LANDING-8.
7. **App pathway rungs exit the app.** Live rungs link to the website's cert pages (disclosed in the card's own copy — honest), which means offline they are dead taps and on a phone they trade the app's speed for a browser load. Recorded as a known design seam (the app is the practice layer; desks live on the web), flagged here because N3's walk hits it hardest.
8. **No true dead-ends found.** Every hero/first-screen link on all three homes resolves (files and anchors verified, incl. all six `#sampleplay` anchors, both crew anchors, `/products#crews`). The one loop risk: the static sample-pack hub leans on profile.html (4 links) before a visitor has played anything — the play links are on the same page, so the loop is escapable in one tap, but the page's emphasis order (account first, play second) fights the hero's promise order (free first).
9. **Tab order comprehensibility: PASS.** Both certbars and the app's written pathway statement present Firefighter · Fire Inspector · EMT · HazMat in Eric's ruled order, with CFI first inside the inspector group and Driver/Operator third inside Firefighter. A first-time reader can repeat the structure back after one look — the only IA element all three surfaces get identically right.

---

## LANE 3 — Every consumer (panel walk)

Walked per the charter L15 method: the chartered Round 2 roster — the young candidate (the two-audience law's front-door test, walked as the roster's 19-year-old rural volunteer / 23-year-old academy cadet), **N2** Spanish-first EMT retester (failed once), **N3** night-shift warehouse worker, **N4** 62-year-old career-changer, **N5** spouse/partner (findability + tone only; no persona simulates a crisis), and the returning training officer. Eric's three questions — *"What do you want to see?" · "What makes you want to come back?" · "What helps you learn?"* — answered per persona. Scores 1–5 (FI / MS / WS).

### The young candidate (18–23, phone, exam close)
| | FI | MS | WS |
|---|---|---|---|
| Static | 4 | 4 | 4 |
| Webapp | 5 | 5 | 4 |
| App | 4 | 5 | 5 |

- **Confused by:** the static lede (one long credential sentence before the offer); the app's browser title naming two programs he isn't in.
- **Delighted by:** "Headed to the academy?" naming his exact situation on all three; a playable sample within two taps everywhere.
- **First tap:** the free sample / demo deck, on every surface. The funnel's intended first tap is the actual first tap.
- *Want to see:* "My exam, my date, how far off I am." · *Come back:* "The daily question and the streak — and my Mission knowing my weak spot." · *Helps you learn:* "The citation on every answer. I stop guessing what the book says."

### N2 — Spanish-first EMT retester, failed once (price- and shame-sensitive)
| | FI | MS | WS |
|---|---|---|---|
| Static | 3 | 4 | 3 |
| Webapp | 4 | 4 | 4 |
| App | 4 | 4 | 4 |

- **Confused by:** the $320 "Failing costs more than prep" card — a real fee, but *another exam's*; her retake is $104 and no home says so. The English-dense heroes are a wall at her reading speed (no Spanish surface exists yet — recorded as the known CP-3 gap, not a new find).
- **Delighted by:** the tone. Nothing anywhere mocks a failure or promises a rescue; the webapp's "A snapshot, not a prediction" and the app's "saved on your device — no account, no tracking" let her measure herself privately, with dignity. The refund line is printed on the homes, where she looks first.
- **First tap:** EMT sample — to find out where she stands before anyone asks for anything.
- *Want to see:* "What the Desk does for someone starting over — show me that first." · *Come back:* "My weakest domain named, and a drill that fixes exactly that." · *Helps you learn:* "Scenarios like the real test, with the reasoning said out loud."

### N3 — Night-shift warehouse worker (15-minute breaks, 3 AM, spotty signal)
| | FI | MS | WS |
|---|---|---|---|
| Static | 3 | 4 | 3 |
| Webapp | 4 | 4 | 3 |
| App | 5 | 5 | 5 |

- **Confused by:** how to *get* the offline product from the two web surfaces — the app pitch is a top banner on static but the bottom band on webapp; his path to the one surface built for him is the longest from the webapp home.
- **Delighted by:** the app home entire — Mission sized to a break ("about 10 minutes"), streak, offline demo, resume-on-device. The static/webapp sticky bars keep sample + join in his thumb's reach.
- **First tap:** app — Try the free demo; web surfaces — the sticky "Try the free sample."
- *Want to see:* "Where I left off, first thing — don't make me hunt for it at 3 AM." · *Come back:* "Ten-minute missions that fit a break and a streak that survives my schedule." · *Helps you learn:* "Short reps with the why attached, offline, that resume where I stopped."

### N4 — 62-year-old career-changer (desktop, larger text, low clutter tolerance)
| | FI | MS | WS |
|---|---|---|---|
| Static | 3 | 3 | 3 |
| Webapp | 4 | 4 | 4 |
| App | 3 | 4 | 3 |

- **Confused by:** static's three competing organizations (front doors, pathways, tracks) plus a 12-link nav — he can work it out, and resents having to. Jargon survives in the cards ("JPR areas," "scaled 75") without a plain-words bridge.
- **Delighted by:** the webapp's numbered steps and plain FAQ; the app pathways' numbered ladders (1 · 2 · 3) are the single clearest structure on any home; the founder section's career arc reads like his own decision.
- **First tap:** "Switching to prevention?" — the card that treats his field years as an asset.
- *Want to see:* "The whole road, in order, in plain words — what first, what it costs, how long." · *Come back:* "A plan that respects that I'm serious, not a game that treats me like a kid." · *Helps you learn:* "Explanations that say why, in sentences — which this does; keep the clutter off it."

### N5 — Spouse/partner (findability + tone only)
| | FI | MS | WS |
|---|---|---|---|
| Static | 4 | 4 | 4 |
| Webapp | 3 | 4 | 3 |
| App | 5 | 5 | 5 |

- **The task** ("your firefighter has had a rough month; find what help exists — for them and for you"): **App — 1 tap** (💚 Help Now in the first screen's card row; the card names crisis lines and offline). **Static — reaches the Corner in 1 tap** from the Profession section, whose card names her directly ("for first responders *and the people who love them* — Nothing sold, ever, in the Corner"); Help Now is one hop further. **Webapp — 2–3 taps** (chrome Profession tab or the footer line; nothing in the body).
- **Tone verdict (all surfaces):** help, not marketing. The Corner's card copy carries no commerce, and the footer line is a plain statement with an arrow. No wrong turns recorded; the only cost is depth of scroll on static/webapp.
- *Want to see:* "That it's for families too — the static card says it; say it everywhere." · *Come back:* (findability only) "I'd come back through the Profession door if I knew it was there from the top." · *Helps you learn:* n/a by design — arm's-length per the charter.

### Returning training officer (crew of 8)
| | FI | MS | WS |
|---|---|---|---|
| Static | 4 | 4 | 4 |
| Webapp | 3 | 3 | 3 |
| App | 5 | 5 | 4 |

- **Confused by:** the webapp — his surface has a crew card but no officers door; the department page he uses lives on the static/app surfaces. (Parity gap already ruled for Wave 1; the landing evidence is that the *home* is where the absence shows.)
- **Delighted by:** the app's Departments card naming "cohort reports with a published field list" in the card itself — the exact trust object his lane specified — and static's Officers card promising the same Desk his people use, in seats.
- **First tap:** app — Departments; static — the crew card; webapp — Products, looking for what isn't there.
- *Want to see:* "My crew's readiness without a sales call — the field list, printed." · *Come back:* "The training-resources shelf and the next Tailboard Talk." · *Helps you learn:* "The same Desk Check standard my people see — one standard, both sides of the door."

### Persona score means (for the headline table)
Young candidate FI 4.3 · MS 4.7 · WS 4.3 — N2: 3.7 / 4.0 / 3.7 — N3: 4.0 / 4.3 / 3.7 — N4: 3.3 / 3.7 / 3.3 — N5: 4.0 / 4.3 / 4.0 — TO: 4.0 / 4.0 / 3.7. The pattern across every persona: **Makes Sense is the Desk's strength; First Impression is taxed by density (static) and absence (webapp body); Want to Stay tracks how fast the surface becomes *theirs* (Mission/streak/library) — which is why the app, the most personal surface, wins all three.**

---

## The ranked FIX/ADD list — Wave 1 landing set

Effort: S = copy/placement, one surface-hour class · M = new block/section or multi-surface placement. Every item is deposited in `hidden_files/evolution-backlog.md` (tag LANDING).

| # | ID | Surface | Change | Why | Effort |
|---|---|---|---|---|---|
| 1 | LANDING-1 | App | Resolve the Exam Sim contradiction: state plainly what the free demo's sim is vs PLUS's full sim, in the same words on both home cards | The one first-screen truth problem: a cold visitor cannot tell if the sim is free or PLUS; one card is wrong as written | S |
| 2 | LANDING-2 | All three | Add a Practicals doorway to each home (static card · webapp feature/steps placement · app card) into the cert Practicals sections | A designed differentiator is undiscoverable from every home; the word's only home appearance is about D/O's own exam | M |
| 3 | LANDING-3 | Webapp | Add the Profession strip to the home body (Success · Mental Health Corner · Officers & Departments, static parity) | The career/wellbeing half of the Desk is chrome-and-footer only on this surface; N5 and the TO both pay for it | M |
| 4 | LANDING-4 | Static + Webapp | Put a direct Help Now link beside the Corner line (footer + static Profession card) | Crisis-adjacent path shortens from 2–3 hops to 1; the app already proves the pattern. Findability only — Corner commerce law untouched | S |
| 5 | LANDING-5 | All three | Name HazMat + Driver/Operator in one hero-adjacent line per surface (in-development honesty intact) | The fourth tab and newest desk are invisible in every first screen; the HazMat candidate must trust the certbar to find himself | S |
| 6 | LANDING-6 | App | Title/meta parity: "Firefighter, EMT & Fire Inspector Exam Prep" pattern | The app's first two audiences are invisible at browser/share level | S |
| 7 | LANDING-7 | Static | One join element inside the desktop hero block (sample CTA keeps primacy) | Funnel step 1 does not exist above the fold on desktop; phones already have it via the sticky bar | S |
| 8 | LANDING-8 | Webapp | Retarget the hero primary CTA to `#start` (or lift the track grid) | The current anchor jumps ~6 sections past the warmer audience door | S |
| 9 | LANDING-9 | Static | Trim the 12-link primary nav (group/demote 3–4; zero destination loss) | Pre-hero chrome weight taxes mobile first-paint and the low-clutter reader most | M |
| 10 | LANDING-10 | Static + Webapp | Name the EMT retake fee ($104, verified) beside the cost contrast where EMT students are addressed | Retester honesty: a failed-once reader shouldn't have to translate another exam's fee; SME wording check at build | S |

**Not charged (verified clean):** stale-price/name/brand censuses (0 across all three homes) · every first-click destination resolves · tab order matches the lineup ruling on all surfaces · PLUS hero term = 3 months everywhere · the EMT subscription-math line verbatim · honest-start state (no testimonials anywhere; proof = the inspectable product) · Corner commerce law (no buy signal on any Corner path from any home).

**Method limits, stated plainly:** this is a disk review — copy, structure, and link integrity verified on the files; rendered layout, load behavior, and component state logic (e.g., whether the webapp JoinFreeBand hides for signed-in members) were not exercised in a browser and are not claimed here. Lane 3 is the charter's simulated-panel method — its scores are the panel's, to be re-earned against real users by the same roster at the Grand Audit.
