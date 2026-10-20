# Lane 6A — Page-by-Page Flow, Marketing Reading (Forensic Sweep, Oct 19, 2026)

Audit only. No fixes, no commits, no deploys. Scratch in /tmp.

## Scope / method / caveats

- Repo: `~/workspace/goals/side-business-red-tag-prep-exam-products`. Task specified HEAD `95a486d`; actual HEAD at walk time was `6c98924` — one commit on top ("Gated soft launch") touching only `webapp/proxy.ts`, `webapp/lib/gate.ts`, `webapp/app/api/gate/route.ts`, an assetlinks placeholder, and a build record. No content page differs from `95a486d`; all copy findings below are against the `95a486d` content tree.
- Live: `https://the-prevention-desk.vercel.app` returns **401 with the gate holding page only** (3,223 bytes, `noindex`) to an unauthenticated fetch, per that gate commit. A live unauthenticated walk is therefore impossible by design right now; the walk is of committed source (webapp primary, `files/site/`, `files/app/`), which the gate commit verifies as the deployed content behind the cookie. Live-state caveat: nothing below claims a live click-through.
- Lens: marketing / message flow only. Funnel Law (member → PLUS → buy more; directing, never pressuring) and Trust Laws (no dark patterns, no fabricated proof, no urgency near trust surfaces, claims print their evidence).
- Codie Harrington verification (asked for explicitly): the review prints in exactly 5 places — webapp homepage, webapp FI-I desk, `files/site/index.html`, `files/site/fi1.html`, `files/app/index.html` — and **every printing carries the label "— Codie Harrington, preview tester" plus "Printed verbatim, with her permission."** No unlabeled printing found. Placement differs by surface (see F-18).

---

## FINDINGS

Severity: S1 = funnel broken or trust-law violation · S2 = page dead-ends the story or ask precedes value on a primary path · S3 = ordering/repetition friction · S4 = nit.

### S1

**F-01 (S1, Trust Law — fabricated proof / claim prints no evidence, contradicted on the same estate) — "Most members / most buyers / most crew orders" popularity claims on a desk that elsewhere states nobody has bought anything yet.**
- `webapp/app/products/page.tsx` (PLUS section): *"Most members start with the 3-month term — one exam cycle for $39."*
- Same page, First Readers card: *"Because nobody has bought anything yet — this desk is new."* Both cannot be true; the "most members" sentence asserts a member population and a preference split that do not exist, with no evidence printed.
- `webapp/app/departments/page.tsx`: *"…a 40.5% saving, and the pack most crew orders start with."* — asserts crew-order history; there are no crew orders.
- Same pattern, softer framing: `webapp/app/products/page.tsx` "Not sure where to start?" card: *"Most buyers need one packet, not the whole shelf."*; `webapp/components/NextPath.tsx` (FF-I body): *"most buyers start with one packet"*; `webapp/components/Practicals.tsx`: *"most buyers…"*. Mirrored in `files/site/products.html`, `files/site/ff1.html`, `files/app/pricing.html`.
- Cure (one line): rewrite all "most X" copy as recommendation in the Desk's own voice ("Start with the 3-month term — one exam cycle") until real order data exists to cite.

### S2

**F-02 (S2, Funnel Law inverted on the primary page) — Homepage sells packets before PLUS is ever explained.**
Route `/` (`webapp/app/page.tsx`). Reading order: hero CTA *"See products & prices"* → "The two front doors" section with live `$59` / `$99` BuyButtons for FF-I and EMT Guide/System → only much later, in "What's in the House" (≈ two-thirds down), is PLUS first explained as a tier (*"The full practice layer"*). Before that point PLUS is only name-dropped unexplained: the door-grid card *"⭐ Prevention Desk PLUS — The practice layer — Exam Sim, games, archives, and 10% off packets"* and the QOTD-section link *"PLUS members: browse the archive of past questions →"*. The ruled funnel is member → PLUS → buy more; the homepage's first complete offer is buy-more, and its PLUS explanation arrives after two selling sections and a second pricing section follows it ("Pricing, plainly" repeats Career Track / BYOB / All-Access BuyButtons).
Cure: move the three-tier "What's in the House" explanation above "The two front doors," or strip the front-doors BuyButtons to sample + desk doors and let the first buy door live after the tier explanation.

**F-03 (S2, ask/decision order) — Products page puts its decision guidance after the entire catalog.**
Route `/products` (`webapp/app/products/page.tsx`). Section order: header → Terms → AccuracyProof → Pathways → six per-cert shelves (each with BuyButtons) → BYOB picker → **then** the card *"🤔 Not sure where to start? Step 1: Play the free 15-question sample… Step 2: Save it and read your diagnostic… Step 3: Buy the one packet that fixes it"* → Bundles → PLUS → Crews. A reader meets ~30 buy doors before the page tells them most of them are not for them. Divergence proves the intended order: the identical card sits at the **top** of `files/site/products.html` (second section, before "Shop by track") and is the **first** section of `files/app/pricing.html`.
Cure: move the "Not sure where to start?" card to directly under the Products header/Terms block, matching the static and app surfaces.

**F-04 (S2, story dead-end / delayed ask on every cert desk) — Cert template buries the desk's own products under three homepage-repeat modules.**
Route template `/cert/[slug]` (`webapp/app/cert/[slug]/page.tsx`). Order after Practicals/Lab/PathwayNext: (FI-I: the full Codie review) → "Today at the Desk" (Daily Size-Up) → "🎓 Ask the Desk — the Desk's tutor" card → "⏱ Ten minutes or less — a complete session" (QOTD / sprint / due-cards) → "Next on your pathway" → **only then** `"{cert.short} products"` (sample card, product cards, JoinFreeBand, PLUS card) → BookExam. A candidate who arrived to evaluate or buy this desk's packet scrolls past the daily question, a tutor sales card, and a session menu — all of which repeat the homepage — before the first price on the page. The JoinFreeBand-before-PLUS ordering inside the products section is correct funnel craft; it is the section's position that breaks the flow.
Cure: move the products section to directly after "What the bank covers"/Practicals, and demote QOTD + Ten-Minutes to a single closing "Today at the Desk" block after BookExam.

**F-05 (S2, ask before value for the majority audience) — Guardian welcome note sits before the EMT desk's own value.**
Route `/cert/emt` (`webapp/components/GuardianWelcomeNote.tsx`, rendered in the cert template immediately after the path note, before "What the bank covers"). Five full paragraphs about a competitor's closure — *"Your prep is closing. This desk is open."* … *"What we can hand you is a free restart: the sample and Desk Check below, and a free account to keep them in"* — addressed to Guardian Test Prep students only, yet every EMT visitor must read past it before learning what this bank covers or reaching the sample it keeps referencing as "below." On `files/site/emt.html` it is likewise the second section on the page, ahead of "About this certification" and the playable sample. The copy itself is honest, sourced ("Facts taken from Guardian Test Prep's own closing announcement, checked Oct 18, 2026"), and non-disparaging — the defect is placement only.
Cure: move the note to directly above the EMT products section (after the sample/bank value is established), keeping its text unchanged.

**F-06 (S2, message contradiction — same product, two mutually exclusive buying routes) — Crew packs: quote-only vs. checkout.**
- `webapp/app/departments/page.tsx`, "Departments buy as departments": *"Crew and department orders go through the quote — purchase orders welcome — not the individual checkout. Individuals buying for themselves use the regular store…"*
- `webapp/app/products/page.tsx`, "Crews & cohorts": crew packs render as ordinary `ProductCard`s with `BuyButton` checkout controls, preceded by *"One purchase covers the roster…"* and a `CrewCalculator` — i.e., the individual checkout the Departments page says department orders do not use.
- `webapp/app/officers/page.tsx` prints a third version (team-run setup, roster by email) without naming either route as the route.
A training officer reading both pages cannot tell how a crew pack is actually bought.
Cure: pick the one true route and print it identically on /products, /departments, and /officers (the other two pages link to it).

**F-07 (S2, cross-surface contradiction — launch state) — App shell tells visitors signup does not exist yet; the webapp signup is live.**
`files/app/profile.html`: *"Accounts open the day the store launches — this preview shows exactly how signup will work."* and *"Sign-in opens the day the store launches."* The webapp `/signup` is a working account flow (DEV backend), the app's own `pricing.html` says *"All products are sold through our storefront checkout and delivered to your account library,"* and the webapp homepage invites *"Create your free account"* today. A visitor who meets the Desk in the app is told the front door is a preview of a future door.
Cure: replace the app profile's launch-preview notes with the same account-state copy the webapp profile uses, or label the app shell itself as preview wherever the webapp is live.

**F-08 (S2, dead-end CTA) — "Join the Sprint waitlist" joins nothing.**
Route `/products` (`webapp/app/products/page.tsx`, Sprint card): *"Join the Sprint waitlist"* → `authHref("/signup", "/products")`, with *"First cohort forms at 10 seats — the Sprint is not on sale yet, and nobody is charged today. Cohort dates are announced to the Desk List first."* The signup form captures only cert targets and HazMat-desk interests; a full-text search of `app/signup`, `app/api`, `lib/auth.tsx`, and `components/` finds **no Sprint interest field, flag, or waitlist record anywhere**. The flow is: click waitlist → create generic account → land back on /products facing the same "Join the Sprint waitlist" button, with no confirmation that anything was recorded.
Cure: add a Sprint interest checkbox to signup (mirroring the HazMat interest pattern) and a post-signup state that names the waitlist join, or retitle the CTA "Join the Desk List for Sprint dates."

### S3

**F-09 (S3, CFI-first landing cost — ruled decision, flow cost recorded, not relitigated) — The primary inspector door lands on a closed program's prep.**
Homepage trackbar *"FIRE INSPECTOR — NFPA CFI · ICC FI-I & FI-II"* and the certbar's Fire Inspector group both lead with `/cert/cfi`. That desk's purchasable products are, per `webapp/lib/certs.ts`, *"CFI-I pipeline/retester prep"* for the program *"NFPA closed CFI-I to new applications June 30, 2026"*; current CFI (1030) prep is *"in build"* and the desk's own path note routes new candidates to the Desk List. The labeling is honest and the CFI-first order is Eric's ruling; the flow cost is that the first click for the majority of new inspector candidates lands on the one inspector desk they cannot buy their way into, with the actual on-ramp (FI-I) reachable only via in-body NextPath doors.
Cure: none proposed against the ruling — if the cost is ever revisited, a one-line desk-picker strip at the top of /cert/cfi ("New to inspection? Start at FI-I → · Finishing CFI-I? Your prep is below") already exists in embryo in its pathNote and could be promoted.

**F-10 (S3, repetition) — Verbatim blocks repeat within and across pages until the story stalls.**
- Homepage: the mission paragraph prints **twice verbatim** — the mission band (*"The Prevention Desk helps the fire service train, advance, and learn — exam prep, hands-on training, and career support built by working professionals and grounded in the code — because training never stops…"*) and again in the founder section as *"**Our mission:** The Prevention Desk helps the fire service train, advance, and learn…"*. The welcome line and the 18-years/still-Operations career arc each print three times on the same page (hero lede, strip, founder).
- Homepage: the EMT subscription math prints twice — cost-contrast card (*"Pocket Prep premium runs $15.99 a month… a guide pays for itself in about 3.7 months"*) and the paragraph directly under the front-doors cards (*"🚑 EMT students: The subscription math: Pocket Prep premium runs $15.99 a month, every month. The EMT Guide is $59 once — it breaks even in about 3.7 months…"*) — and a third time as the EMT desk's `productNote`.
- Every cert desk (6 live + HazMat ×2 + Driver/Operator) repeats the same QOTD pitch, the same Ask-the-Desk paragraph (*"Free members get a taste; packet owners get a tutor for their exam; PLUS gets the full coach."*), the same "Ten minutes or less" trio, and the same *"Licensed to you alone"* paragraph; /products prints its refund paragraph twice on one page (Terms card and closing cite) in addition to the footer printing it on every page.
Cure: keep one canonical printing per page (mission in the founder section **or** the band; Pocket-Prep math on the EMT desk only) and shorten cert-page repeats to one-line doors.

**F-11 (S3, claim without printed derivation) — Homepage "550 original questions" does not reconcile with the per-desk math printed everywhere else.**
Homepage hero card: *"<b>550</b> original questions"* beside *"6 certifications with full banks."* Every desk page and `lib/certs.ts` print bank sizes of 150 (FF-I) + 150 (EMT) + 50 + 50 + 50 + 50 = **500**. The extra 50 is the separate FI-II timed bank (`webapp/data/questions/fi2-timed.json`, 50 distinct questions, verified non-overlapping with `fi2.json`) — a real bank, but it is named nowhere on the homepage, so on a page whose own section is titled *"The math, and the proof — up front"* the headline number fails the reader's own addition.
Cure: print "500 bank questions + the 50-question FI-II timed Sim bank" or change the stat to 500.

**F-12 (S3, ordering / duplicate doors) — "Everything at the Station" is an 11-door directory placed before the story it indexes, with two doors to the same destination.**
Homepage order: Daily Size-Up → **"Everything at the Station"** door grid → "Start where you are" → "How it works." The grid asks a first-time reader to choose among 11 doors before the page has explained the 3-step model. Inside it, *"🎮 Play & Practice — Scenario games and drills for every desk"* and *"📱 Get the App — The Desk in your pocket — works offline"* both link to `/app/` with different promises, and *"🃏 Flashcards — Your decks live in the library — flip them in the app"* links to `/library`, where decks are named but flipping happens in the app — the door promise and the landing split across two surfaces.
Cure: move the door grid to after "How it works," merge the two /app/ doors into one, and retitle the Flashcards door to name the library shelf honestly.

**F-13 (S3, ask before proposition) — The homepage opens with the credential picker, before any value proposition.**
The first element on `/` is the trackbar: *"<p className=\"eyebrow\">Start with your credential</p>"* with four track buttons; the hero (*"Pass the exam. Work the code."* + who builds this + free-sample offer) renders **below** it. A cold visitor is asked to commit to a track before being told what the Desk is or that a free sample exists. (The sticky mobile CTA repeats the pattern in miniature: "Try the free sample / Join free" with no proposition attached.)
Cure: swap trackbar and hero so the proposition and free offer print first and the picker follows as the hero's own CTA row.

**F-14 (S3, message contradiction — brand voice) — Products lede credits a singular "a working inspector" against the professionals-plural frame used everywhere else.**
`webapp/app/products/page.tsx`: *"Everything is original, cited, and reviewed by a working inspector."* Every other surface prints the plural frame — homepage: *"built by fire-service professionals — NFPA and ICC certified fire inspectors and instructors"*; one-pager: *"built by fire-service professionals (NFPA and ICC certified fire inspectors and instructors…)"*. The static site's strip compounds it: *"**NFPA** Certified Fire Inspector"* (singular credential as the trust line). One page quietly re-personalizes a brand the rest of the estate deliberately de-personalized.
Cure: change the Products lede to "reviewed by working professionals" to match the canonical frame.

**F-15 (S3, PLUS scope blur at the member's home page) — Profile PLUS upsell names an FI-II-only benefit to members of every desk.**
`webapp/app/profile/page.tsx` (shown to every non-PLUS member): *"PLUS unlocks the 50-question Exam Sim at real Exam 67 pace, the full game suite, the puzzle and QOTD archives — and takes 10% off…"* It never says the Exam Sim exists **only** on the Fire Inspector II desk. The cert pages for the other five desks state this correctly (*"plus the full 50-question Exam Sim, the PLUS timed exam that lives on the Fire Inspector II desk"*), so a FF-I or EMT member gets the scoped truth on a desk page and the unscoped version on the page they actually live on — the one carrying the BuyButtons.
Cure: add "(Fire Inspector II)" after "Exam Sim" in the profile upsell, matching cert-page wording.

**F-16 (S3, inconsistent first experience of the same product) — The tutor's free door exists on the homepage and vanishes on the desks.**
Homepage `TutorDemo` gives a signed-out visitor the labeled recorded exchange (*"▶ Recording — a sample exchange, not a live chat"*) and only then the signup door — show before ask, done right. Every cert desk's Ask-the-Desk card instead doors solely to `/profile#ask-the-desk` (account wall) via `ProfileDoorLink`: a signed-out candidate who just played a sample and clicks "Ask the Desk →" meets a login/profile surface, never the recording the homepage promised was the taste. `files/app/tutor.html` again leads with the recorded demo — three surfaces, two different first experiences.
Cure: point cert-desk tutor cards at the recorded demo block (or embed it) with the profile door as the second step, matching the homepage.

**F-17 (S3, duplicate-page drift) — Officers and Departments are two doors to substantially the same room, with differing terms.**
Homepage "More than the exam" prints both *"🏢 Officers & Departments"* → `/officers` and *"🏛️ For Departments"* → `/departments` as sibling cards. The two pages duplicate the why-buy argument, crew pricing, and purchasing story, but the seat terms drift: /departments terms block: *"an unactivated seat can be reassigned"* and *"a member who leaves the roster is swapped once, free, on your say-so"*; /officers: *"seats can be re-assigned or re-titled until activation, then each is locked to its person"* — no post-activation swap mentioned. A reader who opens both (the homepage invites exactly that) gets two versions of the seat contract.
Cure: designate one page canonical for terms (Departments) and reduce Officers to its distinct content (officer development, resources) with a single "crew terms live here →" door.

**F-18 (S3, cross-surface divergence) — Static cert desks and webapp cert desks tell the story in different orders.**
`files/site/emt.html` / `fi1.html` order: hero → (EMT: Guardian note) → About → **"🎁 Play the free sample pack — right here"** (playable in-page, third block) → Practicals → Lab → Tutor → QOTD → Ten minutes → game → tip → products → (FI-I: review **after** products) → Next pathway → Book exam. Webapp order: sample is an off-page link, products sit after QOTD/tutor/Ten-Minutes/NextPath (F-04), and the FI-I review sits **before** "Today at the Desk," well before products. Same estate, same desks, two different funnels — a reader who uses both (the app/site doors cross-link them) is re-taught the story in a different sequence each time, and the review's proof lands in a different position relative to the ask.
Cure: adopt one desk template order (the static in-page sample position is the stronger funnel) and regenerate both surfaces from it.

**F-19 (S3, same name, two meanings) — "Library" is the account vault on the webapp and a magazine on the app.**
Webapp `/library`: *"📚 My Library — Everything your account holds — owned packets, the free member shelf, and PLUS."* App `files/app/library.html` under the same nav label "Library": leads with *"💡 Free tips — steal these,"* then samples, calculators, glossary, PLUS Bay, Code Watch, Profession, FAQ, and About — a public content magazine in which owned packets are not the organizing idea. Homepage doors compound it: *"🃏 Flashcards — Your decks live in the library"* (webapp) vs. the app library's decks-in-app framing.
Cure: rename the app page's lead framing to match its content (e.g., "Library — tips, tools & the member shelf") or align its first section with owned/member holdings as on the webapp.

### S4

**F-20 (S4) — Kids Corner door lands on an adult page where the kids content is a bottom promise.**
Homepage door: *"🧒 Kids Corner — The Fire Prevention Division of The Prevention Desk — the free public shelf: Start Here pathways for adults, and the family room in preparation."* → `/start-here`, whose reading order is FEMA IS, CERT, CPR, Stop The Bleed, extinguisher, naloxone — with "Kids Corner — and Junior Firefighter" as the final "In preparation" subsection (*"It is being built the slow way on purpose"*). The homepage copy is honest about "in preparation"; the friction is only that the door is **named** for the one thing the landing page does not yet contain.
Cure: retitle the door "Start Here — the Division (Kids Corner in preparation)" until the Corner opens.

**F-21 (S4) — Signup's opening line understates its own form.**
`/signup`: *"An email and a password — that's the whole signup."* The form directly below also asks name, "Which exam are you taking?" (multi-pick), optional exam date, and HazMat-desk interest boxes. All are defensible asks and the date is labeled optional; the line simply promises a shorter form than the one on screen.
Cure: change to "An email and a password get you in — two optional questions aim your library."

**F-22 (S4) — Help page's "Common questions" section has no FAQ to door to on the webapp.**
`/help`: *"the answers live with the desks themselves and on the one-pager"* — true, but the webapp has no FAQ route at all (the homepage FAQ is four inline `<details>` on `/`), while `files/site/` carries a full `faq.html` and `files/site/help.html` mirrors this same page. A stuck visitor on the webapp is pointed at "the desks themselves" in the abstract.
Cure: link the homepage FAQ anchor and the one-pager explicitly from the Common Questions card.

**F-23 (S4) — Lab hub teaser references an undefined "warm-up."**
`/lab` signed-out band: *"The Lab is the warm-up's next level. The free ladder pack and the first run of every Gate Circuit are the taste."* Nothing on the page (or the homepage's Lab doors) defines a "warm-up"; the metaphor arrives from the app/demo vocabulary without its first half.
Cure: replace with the concrete referent ("The Lab is the sample's next level…") or define the warm-up in the hub lede.

**F-24 (S4) — Global nav leads with the shop on every non-Corner page.**
`webapp/components/ChromeNav.tsx` tab order: *"🛒 Products · 🧭 The Profession · 🧪 Training Lab · ❓ The Daily Size-Up · 📚 My Library · 👤 My Profile."* The buy door outranks the free daily habit and the member's own library in the one piece of chrome a visitor sees on every page. Directing, not pressuring — recorded as a nit, not a violation.
Cure: none required; if reordered, Daily Size-Up first would match the funnel the homepage teaches.

**F-25 (S4) — The homepage closes three times.**
Final sections in order: *"Walk in ready. Training never stops."* final band → CTA band *"Start free. Upgrade when you're ready."* with two buttons → sticky mobile CTA bar ("Try the free sample / Join free") persisting over the footer. Each is well-written; stacked, the page asks for the same decision three times in its last screenfuls, which reads as pressure in aggregate even though no single band pressures.
Cure: merge the final band into the CTA band (keep its line as the CTA band's lede) and leave the sticky bar as the sole second ask.

---

## TWO-FIND WALK — every section, in reading order

Format: **TOP** = single best message-flow element · **WHY** = the why-is-this-here item. "None — stated explicitly" where a section honestly has none.

### 1. Global chrome (header, tab/cert bars, footer)
- TOP: Footer stands down completely on Mental Health Corner routes (`FooterChrome`/`ChromeNav` render nothing commerce-shaped there, in render code, fallback null) — the trust surface is protected structurally, not by copy discipline.
- WHY: Tab order leads with "🛒 Products" ahead of the free Daily Size-Up and My Library (F-24).

### 2. Homepage — trackbar + hero + strip
- TOP: Hero CTA note prices the whole offer in one honest line under the buttons: *"Free account, no card: your first 15-question pack and a domain-by-domain report. Packets are one-time purchases from $59 — no subscription."*
- WHY: The trackbar itself — a credential commitment asked before the hero's proposition prints (F-13).

### 3. Homepage — "Beyond the front doors" paragraph + Welcome/Mission
- TOP: The beyond-front-doors paragraph labels in-development desks honestly inline (*"both desks' paid packets are in development, and pricing is not set yet"*) instead of hiding them.
- WHY: The mission band — it prints the mission here and then again verbatim in the founder section (F-10); the welcome line's natural home was the hero, and it arrives third-hand after hero + strip + HazMat paragraph.

### 4. Homepage — Daily Size-Up (QOTD)
- TOP: *"And this is the product, inspectable before you spend a cent: an original question, the full explanation, the code section — the same standard as every paid bank."* Show-before-ask, stated as policy at the exact moment of showing.
- WHY: The line *"PLUS members: browse the archive of past questions →"* — a member-tier door dropped into the free daily habit, before the tier system has been explained anywhere on the page.

### 5. Homepage — Everything at the Station + Start Where You Are + How It Works
- TOP: "How it works" is a clean 3-step funnel in the funnel's own order (free diagnostic → saved report → train the system) — the page's best single story block.
- WHY: The 11-door "Everything at the Station" grid sitting **before** both of those sections (F-12) — an index to a story not yet told.

### 6. Homepage — The Math & the Proof + The Two Front Doors
- TOP: The sample Desk Check card shows a *flawed* result ("Close — one domain is dragging… Weakest: Area 6… 0 / 2") rather than a perfect score — proof that reads as measurement, not advertising.
- WHY: The EMT Pocket-Prep paragraph immediately under the front-doors cards, repeating the cost-contrast card's math verbatim two sections after it first printed (F-10).

### 7. Homepage — Fun band + Play & Practice + Tutor demo
- TOP: `TutorDemo` — a labeled recording (*"▶ Recording — a sample exchange, not a live chat"*) whose scripted tutor refuses the pass prediction (*"I don't predict outcomes — nobody honest can… Pace, not a promise."*): the demo demonstrates the Trust Laws while selling the tutor.
- WHY: The fun band (*"Learn by playing… Get bored with reading books? Try our fun way of learning."*) — a tonal orphan that re-introduces games the very next section ("Play & Practice") introduces again properly; two on-ramps to the same room, back to back.

### 8. Homepage — Pathways + Profession + Career + Family + Practicals + Built Different
- TOP: Pathways teaches the ladders with prerequisites stated as facts (*"Fire Inspector II requires Fire Inspector I certification, while the CFI (NFPA 1030) is a separate credential you can sit on a high-school diploma"*) — career truth before product mapping.
- WHY: The Practicals section — a full homepage section whose only door is *"Start at the Firefighter I Practicals →"* into a cert page, when a Practicals hub (`/practicals`) exists and is what the section describes; the section also repeats what every cert page's Practicals block says. (Kids Corner door: F-20.)

### 9. Homepage — What's in the House (tiers/PLUS) + Pricing, Plainly
- TOP: The PLUS tier card carries its own anti-sale: *"Exam in the next few weeks? Skip PLUS — go straight to the System or Track for your desk"* — directing against the house product when it doesn't fit; the funnel law at its best.
- WHY: Their position — the tier explanation and the second pricing block arrive after the front-doors BuyButtons have already asked (F-02); within the block, "Pricing, plainly" re-sells Career Track/BYOB/All-Access that the tier section's own PLUS card just finished discounting, without reconciling which price a PLUS member should act on.

### 10. Homepage — Founder + First Review + FAQ + Final bands
- TOP: Codie Harrington's review, labeled *"— Codie Harrington, preview tester"* + *"Printed verbatim, with her permission"* — the estate's only review, carrying its provenance on its face.
- WHY: The founder section's mission paragraph (verbatim repeat #2, F-10) and the triple closing ask (F-25). The review also sits after two pricing sections — proof arriving after the decision it should inform.

### 11. Cert desks — generic template (FF-I, EMT, FF-II, FI-I, FI-II, CFI)
- TOP: Desk hero pairs the free sample as primary CTA with exam facts in the strip and a path note naming prerequisites before any selling (*"Prerequisite: Fire Inspector I (Exam 66)… the Inspector I desk is the on-ramp, and it comes first."*) — value and honest routing first.
- WHY: The mid-page module stack (QOTD → tutor card → Ten Minutes → NextPath) parked between the desk's substance and its products (F-04). Desk-specific: on FI-I the full-length Codie review additionally prints mid-page, before "Today at the Desk" and long before the FI-I products it endorses — on the static FI-I page it prints after products; neither position is wrong alone, together they are two different arguments (F-18).

### 12. Cert desk — HazMat Awareness
- TOP: *"Plainly: there is no national HazMat ticket to book."* — the page refuses to invent a product-shaped problem; its only conversion is the Desk List join, and it says so (*"there is nothing to buy here yet"*).
- WHY: The Ask-the-Desk card, word-for-word the live desks' card (*"packet owners get a tutor for their exam"*) on a desk with no packets and no bank — the tutor it describes cannot be scoped to this desk, and the card earns nothing the join band doesn't.

### 13. Cert desk — HazMat Operations
- TOP: Build-order honesty carried into the close: *"the Awareness packets open first; these follow"* — the reader is told where they stand in a queue, not teased.
- WHY: The "⏱ Ten minutes or less" trio, whose sprint/due-cards doors lead to banks and miss decks this desk does not have — a complete-session promise assembled from other desks' material, unflagged as such.

### 14. Cert desk — Driver/Operator
- TOP: Edition layering printed at the head, not buried: *"WA examined basis: NFPA 1002 (2017) · Desk design basis: NFPA 1010 (2024)"* with the wrinkle explained in the body — a claim that prints its own evidence and its own caveat.
- WHY: Same Ask-the-Desk card as §12 — on a desk whose written bank is in development, *"re-reads your Desk Check after each run"* describes runs that cannot yet happen here.

### 15. Products page
- TOP: "Terms, plainly — 📜 The deal, before the shelf" — refunds, seats, and PLUS terms printed **before** the first product card; the deal precedes the shelf, exactly as titled.
- WHY: The "Not sure where to start?" card's position after the full catalog + BYOB (F-03); runner-up: the Sprint waitlist card (F-08).

### 16. Kit pages (/kit/fi2, /kit/ff1)
- TOP: The whole concierge deliverable shown in full before purchase — *"we show it in full here because the Desk sells nothing you can't inspect first"* — plus street-price honesty on the IBC (*"this book trades well under list in the wild — we've seen it new for under $100. Price-check before you pay list."*) and a plain affiliate disclosure that currently reads "no tag, earns nothing."
- WHY: The Kit-vs-Track disambiguation (*"Exam booked? Kit. Still climbing? Track. PLUS members: your Career Track price is $168.30 — check it before the Kit."*) prints three times across the FI-II journey (kit page, products card, cert desk) while the one comparison a Kit buyer most needs — Kit $169 vs. its own two packets bought separately ($158) plus what the concierge layer adds in dollars — is never stated in one place.

### 17. PLUS as a cross-cutting journey
- TOP: Consistency of the core PLUS sentence across homepage tier card, cert desks, products, and profile (*"never a subscription, never auto-renews… rate locked for the whole term"*) — one product, one description, everywhere.
- WHY: PLUS is explained at four different depths depending on entry point — full tier card (homepage, late), practice-layer paragraph (cert desks, after products), terms grid (products, after bundles), upsell card (profile, unscoped Sim, F-15) — so "when is PLUS explained" has a different answer on every path, and on the primary path the answer is "after packets" (F-02).

### 18. Play & Practice / Lab / Calculators / Practicals hub / QOTD page
- TOP: Lab hub's progression stated as a rule with its gate explained: *"Modes are a progression — Learn, then Drill, then Recall, then the job calls — and Timed only unlocks when your Recall earns it."* The Practicals hub's verdict table ("anyone selling you one is selling fiction" for ICC practicals) is the same honesty applied cross-desk.
- WHY: Lab hub's signed-out teaser invoking the undefined "warm-up" (F-23); and the calculators — a headline homepage door ("🧮 Run the Numbers") — resolve for a signed-out visitor to a lock note whose justification (*"proof material that needs no account proves nothing about membership"*, in the source comment's spirit) never reaches the reader, who is simply told the free-member library wants an email first.

### 19. Tutor (homepage demo / cert cards / profile Ask the Desk / app tutor)
- TOP: Tier limits printed in the open in the app tutor: *"Free members: 5 chat messages a day. Packet owners: 25 a day… PLUS: 150 a day, a fresh study plan daily"* — the funnel's steps as plain numbers, no tease.
- WHY: The cert-desk door inconsistency (F-16) — the same "Ask the Desk →" label doors to a recording on one surface and an account wall on another.

### 20. Departments (/departments)
- TOP: "What your progress report shows — and never shows," a published field list with the *never* column first-class (*"Individual answers · which questions were missed · tutor conversations"*) — a privacy promise a training officer can hold the Desk to, printed before the ask.
- WHY: The page's own buying-route paragraph contradicting /products (F-06); internally, its header also stutters ("Departments / For Departments & Training Officers" breadcrumb + H1 stack).

### 21. Officers (/officers)
- TOP: *"Supplement, never a replacement — The Desk doesn't replace your academy, your instructors, or your department's JPR sign-offs."* The officer page limits its own claim before making it.
- WHY: The page's existence as a second, near-duplicate department room (F-17) — including a second printing of crew prices and a Bureau Plan "in development" narrative that /departments tells differently (team-run today vs. plan tomorrow).

### 22. The Profession hub + Success road (Road In, Interviews, Resume, Watch-Outs, Inspector Careers)
- TOP: Success home walks the hiring road **in process order** and immediately qualifies itself: *"That is the common pattern. The order and the contents vary by department… Always read your department's own process page"* — sequence as the teaching device, with its limits printed.
- WHY: The Profession hub's third door — the Division/Start Here card — sits inside a two-door page ("Door one / Door two") as an unlabeled third block (*"The free public shelf"*), so the hub's own structure promises two doors and delivers three, one of them (Kids/Division) unrelated to the getting-in/staying-in frame the page just built.

### 23. Kids Corner / Division — Start Here (/start-here)
- TOP: *"Most of what is on this page is already free from its rightful owner. What the Desk adds is the map"* + per-pathway honesty lines (*"A webpage can't certify you, and this one won't pretend to."*) — a free shelf that refuses credit for what it didn't make.
- WHY: The page is the landing for doors named "Kids Corner" (homepage, Profession) while its kids content is one closing "in preparation" subsection (F-20) — for the adult pathways themselves, none — stated explicitly: no why-item inside the page's own adult content; every pathway card earns its place.

### 24. Mental Health Corner (overview / Help Now / resources)
- TOP: Help Now puts the numbers first, full-size, *"with nothing in front of the numbers,"* and the Corner's commerce stand-down is structural (chrome + footer suppressed in render) — on the estate's most trust-sensitive surface, the flow is: crisis lines → responder lines → directory, with no ask anywhere.
- WHY: The verbatim disclaimer paragraph (*"This corner is support and resources… It isn't therapy, diagnosis, or medical advice…"*) re-prints at the top of every Corner page including Help Now (where it sits between the Veterans line and the first-responder lines) — defensible as a standing notice, but on Help Now it is the one block standing between a distressed reader and the Fire/EMS Helpline number.

### 25. Help & Contact (/help)
- TOP: The Corner is signposted as a *different kind of help* in its own separated section (*"The Mental Health Corner is not product support… In crisis, call or text 988 first, always."*) — support routing that refuses to mix the two queues.
- WHY: The Common Questions card deferring to "the desks themselves" with no FAQ door on this surface (F-22).

### 26. Signup / Login / Profile
- TOP: Signup's return-intent plumbing — a buy surface's account gate lands with `?next=`, and post-confirmation copy tells the buyer plainly *"after logging in you'll come right back to what you were buying"*; the already-have-an-account state tells the truth instead of promising an email that was never sent.
- WHY: Signup's "that's the whole signup" line over a five-field form (F-21); on the profile, the PLUS upsell card is placed *after* Ask the Desk and the member's own tools — correct funnel position — but its unscoped Exam Sim line (F-15) is the page's one message defect.

### 27. App shell (files/app/)
- TOP: App pricing's shelf honesty: *"Shelf 2 · Free account — Members' Starters… Deliberately partial — the complete versions are products, not membership perks."* The free tier's limits are printed as plainly as its contents.
- WHY: The persistent top banner *"📱 THE PREVENTION DESK APP — Same Desk, in your pocket… ⬇ Download the app"* rendering **inside the app shell itself** on every page (index, library, pricing, profile, help) — an install ask addressed to a reader who is, by construction, already looking at the app; compounded by the profile's stale launch-preview copy (F-07) and an app homepage section order (Mission after Start-Where-You-Are; Daily Size-Up after The Math) that matches neither the webapp nor the static site.

### 28. Static site (files/site/) as a surface
- TOP: Static cert pages play the sample **in-page** as the third block (*"🎁 Play the free sample pack — right here"*) — the strongest sample placement on any surface, and the template the webapp should converge on (F-18).
- WHY: Static products' "Shop by track" cards lead each track with two direct *"Buy the … Guide — $59 / Exam System — $99"* buttons to `buy.html` and only subordinate *"Open the desk →"* links — on the static surface the buy door outranks the desk door on the page whose webapp twin routes signed-out buyers through account creation first (BuyButton's return-to-buy gate); the two surfaces teach opposite first steps for the same purchase.

---

## IDEAS (not findings)

- IDEA: Add a one-line "where am I in the funnel" strip to /products ("Free sample → your report → one packet → PLUS if you want the practice layer") above the shelves — owner: Marketing/Copy.
- IDEA: Print the bank arithmetic once, in the AccuracyProof block, and let every stat on the estate link to it — owner: Material Review.
- IDEA: Give the Sprint a real interest capture by reusing the HazMat-interest checkbox pattern, then report waitlist counts in the Sunday digest — owner: Platform & Ops.
- IDEA: Publish a single canonical seat-terms paragraph as a shared component consumed by /products, /departments, and /officers so the three pages cannot drift again — owner: Platform & Ops.
- IDEA: A "start of desk" orientation line on each cert page naming the page's own order ("Sample first, products halfway down, book your exam last") as a stopgap until the template is reordered — owner: Design.
- IDEA: Move Codie Harrington's review into the FI-I products section as a sidebar card on the webapp, matching the static page's proof-after-offer position, and test which position the First Readers prefer — owner: Marketing/Copy.
- IDEA: Rename the app shell's Library lead section to "The Member Shelf" to end the two-meanings problem without touching the webapp's account Library — owner: Design.
- IDEA: Add a dated "launch state" line to the app shell footer (preview vs. live) driven from one source string, so F-07-class staleness cannot recur silently — owner: Platform & Ops.

---

## Counts

- S1: 1 finding (F-01, with 5 quoted instances across webapp + static + app)
- S2: 7 findings (F-02 … F-08)
- S3: 11 findings (F-09 … F-19)
- S4: 6 findings (F-20 … F-25)
- Total: 25 findings
- Two-find discipline: rendered for all 28 walked sections (§§1–28 above). No section was skipped; the single "none" sub-item is inside §23, stated explicitly there, and that section still carries a WHY item (F-20).
- Codie Harrington label: verified present ("preview tester" + verbatim/permission line) at all 5 printings.
