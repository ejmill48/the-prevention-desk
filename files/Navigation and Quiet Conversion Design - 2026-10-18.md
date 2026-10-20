# Navigation, Wayfinding & Quiet Conversion Design — 2026-10-18

**Charge:** Eric, Oct 18, 2026, ~9:38 PM — *"We really need to make a design for all of this to make sense. People need to know where to click. Where its going to take them. Find what they want. Always looking for sneaky ways to sell. Using marketing team. But not obviously shoving buy stuff down their throat."* — plus the home-base requirement, ~9:39 PM: *"They need to be able to go back to the home page that can give them direction. The home page is us. They need to know right away who we are. What we do. Why we matter. Why you want to be on our team. All the stuff we talked about. Real professionals here to help."*

**Process:** Eric's pipeline law. **Design Manager leads.** Sales & Marketing Manager owns conversion paths. QA & Trust holds veto over any tactic. Customer & Community represents the confused and the new. Material Review checks every label and line for accuracy. Lanes discussed, voted per design choice (§9), dissent preserved. **This is a design record only — no product code or surface was edited in this pass** (the homepage finder recheck and the Profile–Library exploration were active in parallel; this record coordinates with both and routes its fixes through the Doctrine Audit and the phased plan in §8).

**Governing law applied throughout:** the Placement Doctrine (Articles 1–6) and Professional Standard PS-1…PS-14 (`hidden_files/Placement Doctrine and Buying Behavior - 2026-10-18.md`) · the five Trust Laws + the NOT-do list (`hidden_files/Brand Trust Dissection - Moonshot and Trust - 2026-10-18.md`) · the funnel law (directing ≠ pressuring) · the two-audience law · the clickable-cards / affordance law · the Corner no-commerce charter · account-before-buy · PLUS term-price honesty · the Reviews law. "Sneaky" is executed as **smart, contextual, value-first guidance**. It never means a deceptive click, a hidden term, a disguised ad, or pressure. Any tactic that needs the visitor not to notice it is rejected by definition (§6.4).

---

## §0 — EXECUTIVE SUMMARY (one page)

**The design in plain English.** The Desk gets **one wayfinding system on all three surfaces**: the same chrome, the same names, the same door labels, so a customer who learns us anywhere can navigate us everywhere (Doctrine Article 6). Every door **says where it goes and what is inside before the click** — name, who's it for, free/member/PLUS/price — and every page **ends with a visible next step** instead of a dead end. Home is a **base, not a restart**: one tap back from anywhere, and returning home restores your orientation — who we are, where you were, what to do next — without touching your run, your saved work, or your purchase. Selling happens **quietly at the moments the visitor's own work creates**: the end of a sample they just took, the autopsy of a run they just missed, the library shelf of a packet they just bought. Each such moment carries **one** honest recommendation, fit-labelled, priced in the open, dismissible for good. Nothing pops up, nothing counts down, nothing hides.

**Where we stand today (measured, §1–§2):** the bones are better than the seams. Zero vague sole-text link labels on static + app; buy buttons uniquely named with product + price everywhere checked; no true dead-end pages on static (chrome carries ≥24 exits per page); the sample-first cert-page order is the doctrine's model citizen. The defects are consistency defects: three nav layers on static with overlapping membership and no Lab/Tutor/Officers in the primary layer; one asset (the Lab) named on two surfaces and unnamed-in-chrome on the third's cousins; the webapp's QOTD tab landing on a homepage anchor while static gives QOTD a page; six different app-home labels all landing on `demo.html`; a membership vocabulary ("Members" / "The Desk List" / "My Profile" / "Join free") that asks a new visitor to guess which door is theirs; and — in the home-base audit — one line on the webapp homepage that contradicts our own approved identity frame ("Built by **an** NFPA and ICC Fire Inspector/Investigator," singular, two inches below the plural professionals lede). None of it is launch-critical; all of it is fixable inside the Doctrine Audit and the first post-launch wave (§8).

**The 10 rules (the whole system in ten lines):**
1. **One name per destination, everywhere** — the naming dictionary (§4.3) is law; a door's label is the destination's own name.
2. **Every door previews its room** — name + who it's for + status (Free / Member / PLUS / $price) before the click (§4.5).
3. **A mention is not a door** — anything named in copy is linked, in that spot, or the copy doesn't name it (Article 2).
4. **Clickable looks clickable, and only clickable lifts** — full-card hit areas where the card is a door; non-door cards never imitate links (§4.4).
5. **Home is one tap from everywhere, and home remembers you** — brand/Home in always-visible chrome; returning restores orientation, never resets state (§3).
6. **The first viewport introduces us** — who, what, who's behind it, why it matters, in that order, before any promo or furniture (§3.2).
7. **Every page ends with a next step** fitted to the visitor's funnel stage (Article 5) — visitor → taste or join free; member → continue or PLUS; owner → next rung.
8. **One recommendation at a time, at a natural moment, fit-labelled** — never mid-run, never on the payment step, never in the Corner; dismissal persists (§6).
9. **Price and terms sit with the click that spends them** — total, one-time-vs-term truth, refund halves, at body size (PS-8/PS-9/PS-10).
10. **Findability is tested, not asserted** — no nav or door change ships without the PS-13 first-click test and the §8.4 five-second tests passing.

**Top conversion paths (quiet by design, §5–§6):** (1) sample → diagnostic autopsy → weak-topic product door + join-free (the Desk's strongest lawful closer, already live); (2) missed run → Run Autopsy → Miss Deck → tutor door → related practice; (3) library/profile → "next rung on your Pathway" owner ladder; (4) cert page → in-flow PLUS block with the honesty block (cures B-7); (5) purchase confirmation → start-studying door first, one unchecked same-cert bump below it (R-5's home); (6) department door → crew packs → quote promise (kept fully separate from candidate pressure).

**Votes (§9):** D1 canonical chrome + dictionary — ADOPTED 5–0 · D2 app "Demo" naming — ADAPTED (keep "Demo"; C&C's dissent carried the day over Design's rename) · D3 breadcrumbs + current-location — ADOPTED 5–0 · D4 quiet-conversion modules + caps — ADOPTED as adapted (QA's veto struck two sub-items; Sales' dissent on bump placement preserved) · D5 Home Base first-viewport spec — ADOPTED 5–0 · D6 find-by-goal router instead of global search — ADOPTED 4–1 (Sales dissent preserved) · D7 recommendation honesty rules — ADOPTED 5–0 · D8 cert-page PLUS block — ADOPTED 5–0.

**Eric decisions required: none for this design.** Every copy line it specifies already exists in approved language; every placement applies his standing doctrine. Two pre-existing items stay exactly where they were and are NOT re-asked here: **R-4** (the scoped access-extension guarantee — parked, prints nowhere) and the Profile–Library **P3** overrule question (marks-as-currency — the lanes recommended against; his call whenever). The webapp singular-line fix (§2.1, HB-3) is a correction to already-approved language, not a new claim — it routes through the Doctrine Audit fix pass without needing his tap.

---

## §1 — CURRENT-STATE AUDIT (measured from the trees, Oct 18, 2026)

Method: link/label censuses run over `files/site/*.html` (58 pages), `files/app/*.html` (10 pages), and the webapp source (`webapp/app/**`, `webapp/components/*`) at HEAD `dcd8787`. The Doctrine round's §3 inventory (B-1…B-14) is incorporated by reference and **not** re-derived; this audit adds the navigation-specific layer underneath it. Severity scale as in the Doctrine inventory (S1 flagship unreachable · S2 no named door where the audience lives · S3 door exists but deep, unnamed, or misleading at the first tap · S4 minor).

### 1.1 The three chromes, as built

**Static site — THREE nav layers, overlapping membership.**
- *Primary nav* (`<nav aria-label="Primary">`, sticky): Home · Products · Free Sample Pack · Members · Play & Practice · Code Calculators · FAQ · About · Contact · Download the app →.
- *Quick-links tab bar* (`<nav class="tabs">`): 🛒 Products · 🧭 The Profession · ❓ Question of the Day · 📱 Get the App · 👤 My Profile · then the cert list.
- *Certbar* (`<nav class="certbar">`): Firefighter 1 · Firefighter 2 · Driver/Operator · NFPA Certified Fire Inspector · ICC Fire Inspector 1 · ICC Fire Inspector 2 · NREMT / EMT · Hazmat Awareness · Hazmat Operations.
- *Footer:* Contact · Join the Desk List — free (→ profile.html) · Privacy, Terms & Refunds · Glossary · Prevention Updates · Inspector Careers · Mental Health Corner → · Help Now →.
- **Absent from ALL static chrome:** the Training Lab, the Tutor, the Practicals hub, Officers (officers ride the Profession hub, B-12 PASS). The Profession itself appears only in the second nav layer, never in the primary.

**Static app (PWA) — two nav layers, consistent membership.**
- Top nav + bottom nav (always visible, icon + word): **Home · Pricing · Demo · Library · Profile · Departments**. The cleanest chrome of the three surfaces — and the only one whose member doors (Library, Profile) are always on screen.
- Cert doors do not live in chrome; they are home-page cards — and **all nine cert cards plus the two Practicals cards on app home exit the app** to `https://thepreventiondesk.com/cert/…` (the webapp). That is the recorded design property (P3-F7), but the click itself never says the surface changes (NAV-5 below).

**Webapp — two nav layers + the richest footer.**
- Quick-links tab bar: 🛒 Products · 🧭 The Profession · 🧪 Training Lab · ❓ Question of the Day (→ `/#qotd`, a **homepage anchor, not a page**) · 📱 Get the App (→ `/#app`, anchor) · 📚 My Library · 👤 My Profile · + AuthNav (Log in / Join free, or My Profile signed-in).
- Certbar: same nine doors as static, same order.
- Footer carries doors the header lacks: Officers & Departments · Crew packs (→ `/products#crew`) · Code Calculators · My Library · My Profile · the Corner + Help Now.
- **Code Calculators have no header door on the webapp**; on static they sit in the *primary* nav. Same asset, opposite chrome treatment (NAV-6).

### 1.2 What is already right (verified, so the fix list doesn't pretend otherwise)

- **Zero vague sole-text link labels** on static + app (census for "Learn more / Get started / Click here / Explore / See more / Read more / Start now" as a link's whole text: **0 hits**). PS-13's label criterion is already met on those surfaces.
- **Buy buttons are uniquely named with product + price** — "Buy the Firefighter I Guide — $59," "Buy the ICC Fire Inspector II Exam System — $99," etc. (products.html, every cert page). Eric's standing rule, holding.
- **No true dead ends on static:** the lowest-exit pages (the six `*-pack.html` pages) still carry 24 unique internal targets through chrome. Article 5's risk on static is not missing exits; it is exits that don't point at the visitor's *next* step (§5).
- **The affordance law holds in CSS:** hover-lift applies only to `a.card`, `.card.linkcard`, `label.card` (`files/site/styles.css` line 74 + app mirror) — non-link cards do not lift. `prefers-reduced-motion` kills transforms (line 295).
- **Deep-linkable buy doors:** every static buy action routes `buy.html?item=<slug>`; buy.html itself asks one thing ("Continue to checkout") after the account gate.
- **The sample autopsy is a working quiet-conversion artifact** (static `missdeck.js`): score → rationales → named weak topics → a dynamic product door that names the actual gap ("Fix '+weak+': get the ICC Fire Inspector II Study Guide — $59") → "🎓 Ask the Desk about this run" (the tutor's only static door — see B-1).
- **Webapp Run Autopsy** (`components/RunAutopsy.tsx`) names the weak spot, caps fixes at three, prints SOURCE CHECK citations, and doors to the Miss Deck (`/profile#miss-deck` via SampleAutopsy). The miss → explanation → related-work chain exists and is honest.
- **Sticky chrome on static + webapp** (header `position:sticky`, verified in both stylesheets) and the app's always-visible bottom nav: the home-return hardware (§3) is present on all three surfaces.

### 1.3 Defect census — navigation layer (new items; B-items cross-referenced, not duplicated)

| # | Finding | Evidence (exact) | Sev |
|---|---------|------------------|-----|
| NAV-1 | **Static chrome is three layers deep with overlapping, inconsistent membership.** Primary nav omits The Profession, My Profile, QOTD (all in layer 2), the Lab and Tutor (in no layer); a stranger must learn which layer holds what. Duplicated doors (Products ×3 layers counting footer) spend chrome on repetition while flagships go undoored. | §1.1 extracts from `files/site/index.html` | **S3** |
| NAV-2 | **No current-location cue in chrome anywhere.** `aria-current` count on the three homepages = 0; the certbar does not mark the cert you are on; no surface answers "where am I?" in the nav itself. (Profession sub-pages carry one text crumb — `success.html`: "The Profession › Set Yourself Up for Success › Overview" — the pattern exists exactly once.) | grep census, §1.1 | **S3** |
| NAV-3 | **No breadcrumbs on deep pages.** Lab activities (`/lab/[activity]`, `lab.html#…`), cert sub-pages (practicals, test-day, ERG drill), Profession children (`/profession/success/*`, static `hiring-road.html` etc.), kit pages — none render a crumb path; the way back up is the browser button or starting over from chrome. | grep "breadcrumb" = 1 pattern instance site-wide | **S3** |
| NAV-4 | **Membership vocabulary asks the visitor to guess.** Four near-names for adjacent things: "Members" (→ `members.html`, H1 "Members — The Desk List," an explainer) · "Join the Desk List — free" (footer → `profile.html`, the account home) · "My Profile" (tab bar → `profile.html`) · "Join free" (webapp AuthNav → `/signup`). A first-timer cannot tell which door creates an account, which explains membership, and which opens the account they already have. "The Desk List" is also the email list's name — one name, two referents. | §1.1; `members.html` H1 census | **S3** |
| NAV-5 | **App-home doors change surface without saying so.** Nine cert cards + FF-I/CFI/FI-I Practicals cards on app home link out to the webapp (`https://thepreventiondesk.com/cert/…`); the labels promise "Firefighter 1" and deliver a different surface than the one the user is standing in. Recorded as a design property (P3-F7); the *label* defect is this record's: a door that changes surface must say so, or land in-app (§4.5). | `files/app/index.html` link census | **S3** |
| NAV-6 | **Chrome membership disagrees across surfaces for the same assets.** Calculators: static primary nav vs webapp footer-only. Lab: webapp tab bar vs static no-chrome (B-2) vs app Demo/Library. QOTD: static page (`qotd.html`) vs webapp homepage anchor (`/#qotd`) vs app Demo block. Article 6 drift, itemized. | §1.1 | **S3** |
| NAV-7 | **Six app-home labels, one destination, promises unverified at the landing.** "Try the free demo," "Run the free diagnostic in the demo →," "Open your Desk Check dashboard," "Answer today's →," "free sample diagnostic," "Play the full demo →," "Open the demo" — all → `demo.html`. The Lab door on the same page shows the cure exists (`demo.html#lab`, anchor verified by the fix pass); the diagnostic/dashboard/QOTD promises carry no anchors, so the landing must be searched for the promised thing. | `files/app/index.html` link census | **S3** |
| NAV-8 | **"Open this desk →" ×14 on products.html** — the catalogue's main door label names no destination; the cert is carried by the card heading alone. Acceptable in context, below the dictionary standard the rest of the site already meets; standardize to the named form (§4.3). | products.html label census | **S4** |
| NAV-9 | **The homepage Practicals block names the hub and doors elsewhere.** Static home carries the H2 "🧰 Practicals — the hands-on half" (story step 11) while `practicals.html` receives **0 hrefs from index.html** (B-3's mechanism, confirmed at the homepage layer): the block routes to the Lab anchor and profile, not the hub it names. | href census on `index.html` | **S3** (with B-3) |
| NAV-10 | **Webapp QOTD/Get-the-App tabs are anchors wearing tab clothing.** In a tab bar of pages, two tabs land on homepage sections (`/#qotd`, `/#app`). From any non-home page they first teleport the user home, then scroll — the click's promise ("Question of the Day") and its first visible effect (the homepage) disagree for one beat. | `webapp/app/layout.tsx` | **S4** |
| NAV-11 | **Glossary favorites strand on static** (from the Profile–Library census): ★ favorites live inside the glossary page's member region; the static profile surfaces no favorites count or door. A saved thing the member cannot re-find from their home base. | Profile–Library Exploration §1 | **S4** (rides P1) |

**Carried, not re-litigated (Doctrine §3):** B-1 tutor undoored on static (S2) · B-2 Lab absent from 5 static cert pages (S2) · B-3 practicals hub linked from 2 pages (S2) · B-4 webapp names games it cannot door (S2) · B-5 webapp flashcards undoored (S3) · B-6 app Lab depth (S3) · B-7 PLUS named-but-undoored on static cert pages (S3) · B-8 "Book your exam" exit at cert-page position 3 (S3). This design's §4–§6 specify the cured shapes; the Doctrine Audit (§8) executes and grades them.


---

## §2 — HOME BASE, PART 1: THE FIRST-IMPRESSION AUDIT (measured)

Eric's test, applied strictly: within the first viewport / first few seconds, a new visitor can answer six questions. Graded per surface from the rendered order of the current sources (static `index.html` at `dcd8787`, which includes the fix pass; webapp `app/page.tsx`; app `index.html`).

| # | Question | Static home | Webapp home | App home |
|---|----------|-------------|-------------|----------|
| 1 | **Who is this?** The Prevention Desk. | ✅ Brand block in sticky header: name + tagline. | ✅ Same brand block. | ✅ Brand block + "📱 THE PREVENTION DESK APP." |
| 2 | **What do they do?** Exam prep + hands-on/interactive training + career support. | ⚠️ Hero lede delivers exam prep fully. Interactive training (Play & Practice step 7, Lab) and career support (Profession step 10) are **not in the first viewport** — "what we do" reads as exam prep only until the visitor scrolls most of the story. | ⚠️ Same shape: eyebrow "ICC · NFPA · NREMT exam prep" + lede = exam prep; Lab/profession doors exist in chrome (tab bar) — closer than static, still not stated as *what we do* in the hero itself. | ✅ Closest: hero lede + persona cards immediately below name academy/EMT/prevention paths; the Lab + Profession cards are on the first screen's flow. |
| 3 | **Who is behind it?** Real working fire-service professionals, here to help. | ✅ Hero lede, verbatim approved line (professionals, NFPA + ICC certified inspectors/instructors, 18+ yrs, 14 yrs teaching) + credential chips directly under. | ✅ Hero lede carries the full arc — **but the strip two inches below contradicts its frame** (HB-3). | ✅ Full lede incl. career arc + still-Operations, + Eric's welcome line in the first screen. The strongest of the three. |
| 4 | **Why does it matter / why trust it?** Standards-grounded; learn from mistakes; walk in ready. | ✅ "Every question is keyed to the code section your exam actually tests… tells you why the right answer is right" + chips (100% original questions). | ✅ Same grounding + hero card "The Desk Check standard — Pace, not a promise" (the honest-readiness artifact, first viewport — the surface's best trust move). | ✅ Same grounding in lede. |
| 5 | **Why become a member / join the team?** | ⚠️ **Weakest element on this surface.** The first viewport offers one concrete benefit — "Join free — email only — and save your sample results." What membership *means* (the team framing, the free shelf, saving, the mission) waits at story step 12, "What members get." A stranger can learn what joining *does* (saves results) but not what joining *is*. | ✅ Best of the three: the hero's cta-note states it in the first viewport — "Free account, no card: your first 15-question pack and a domain-by-domain report. Packets are one-time purchases from $59 — no subscription." Meaning + honesty in one breath. | ⚠️ "What members get" exists on app home (verified) but below the persona/pricing doors; the first screen sells the demo before it explains the team. |
| 6 | **What do I click next, for my situation?** | ✅ Primary CTA = free sample pack; secondary = products & prices; "Start where you are" (step 4) now leads with the pre-cert door (fix pass). One filled CTA in the hero (PS-3 holds). | ✅ "Start free — pick your certification" + "See products & prices" + the same honest note. | ✅ "Try the free demo" + four persona cards that name situations in the visitor's own words — the model the other surfaces borrow in §3.2. |

### 2.1 Home-base findings

| # | Gap | Sev | Cure (placement + copy source) | Phase |
|---|-----|-----|-------------------------------|-------|
| HB-1 | **Static first viewport is crowded out by furniture:** the app-promo strip ("📱 NEW — THE PREVENTION DESK APP… Download the app →") renders above the hero on **every** static page, and two nav layers + certbar stack above the H1. The first thing a stranger sees is a download pitch and navigation — not us. The promo is an exit competing with the hook (Article 1/3). | **S3** | Demote the promo strip below the hero on the homepage (it keeps its place as a story step — "Get the app" is step 17); on interior pages it may stay in chrome position only if the Doctrine Audit's eye-path lane confirms it doesn't displace the page's own hook. No new copy. | Doctrine Audit fix pass |
| HB-2 | **Static "why join" is one benefit deep in the first viewport** (Q5 ⚠️ above); membership meaning sits at step 12. | **S3** | Port the webapp hero's cta-note pattern to the static hero: one line under the CTAs, assembled **only** from already-approved language (the free pack + domain report + save-your-results facts + the one-time/no-subscription truth). The full "What members get" block stays at step 12 (depth is earned, Article 4) — the first viewport owes the *meaning in one line*, not the catalogue. | Doctrine Audit fix pass |
| HB-3 | **Webapp identity self-contradiction:** the hero strip prints "**Built by** an NFPA and ICC Fire Inspector/Investigator" (singular) directly below a lede whose approved frame is professionals-plural ("built by fire-service professionals — NFPA and ICC certified fire inspectors and instructors…"). The name-removal ruling replaced the singular founder frame everywhere; this strip is its last survivor, and it sits in the trust strip of the money surface's homepage. | **S3** | Replace with the approved plural credential line (the lede's own words; the static hero chips carry the same facts). One line, no new claim. Material Review verifies byte-consistency with the approved lede at fix time. | Doctrine Audit fix pass |
| HB-4 | **Webapp hero stat "6 certifications"** beside a certbar of nine doors and the "550 original questions" corpus. The figure is defensible only if it counts full-bank desks; as printed, a visitor counting doors gets a different number than the hero claims (Trust Law 2: a claim prints its basis or doesn't print). | **S4** | Material Review verifies the intended count at fix time; either the stat names its basis ("6 full question banks" — if true) or it comes out. Not asserted as an error here; asserted as an unverified number in a trust position. | Doctrine Audit (MR lane) |
| HB-5 | **Static hero's "in development" sentence is stale against the built record.** The home page states the HazMat desks and Driver/Operator "are in development at the Desk, honestly labeled on their pages." Since that copy was written: HazMat Awareness shipped practicals + Test Day + the ERG drill (PR-1, live on its cert page), and the D/O desk shipped its page + Lab packs. What remains unbuilt is their *paid packets* (HazMat pricing unruled; D/O bank in drafting). As printed, the sentence tells a stranger those desks don't exist yet — and they can click into them from the certbar one screen up. | **S3** | Rewrite from approved facts only: the desks are open (name what a visitor can do there today — free sample/practicals/Lab, per each page's own copy); the honest label moves to the packet level ("packets in development"), where it is true. Material Review owns the wording against each desk's page. | Doctrine Audit fix pass |
| HB-6 | **App home opens with a download strip inside the app** ("⬇ Download the app" as the first line of `index.html`). In the installed PWA this is noise above the identity block; in the web preview it is the install door. | **S4** | Keep for the preview context; suppress in the installed context (the PWA can know). No copy change. | Post-launch app wave |

**Launch-critical? None of HB-1…HB-6.** Identity is substantially delivered on all three surfaces today — who, who's behind it, and why trust it pass everywhere; the failures are crowding (HB-1), depth (HB-2), one stale sentence (HB-5), and one self-contradicting line (HB-3). The launch clock is Lemon Squeezy approval, which none of these touches. They are graded S3/S4 and routed to the Doctrine Audit fix pass, where they will be fixed and finder-rechecked like everything else. Claiming any of them launch-critical would be exactly the queue-jumping this record is charged not to do silently.

---

## §3 — HOME BASE, PART 2: THE STANDARD

### 3.1 The home-return standard (all surfaces)

1. **Home is always one tap away.** The brand block (name + tagline) links home and lives in chrome that never scrolls away: sticky header (static, webapp — present today), always-visible bottom nav with a labelled **Home** tab (app — present today). No page may require the browser's back button to reach home.
2. **Home is recognizable as home.** Same brand block, same position, same tagline on every surface (Article 6). A returning visitor identifies the base in under a second — the 5-second tests (§8.4) grade returning users on this too.
3. **Returning home restores orientation, not amnesia.** Going home must never destroy: an in-progress or resumable run (run-state persists — server-side on webapp, device store on static/app, by architecture), saved/favorite state, the QOTD streak, miss-deck due state, or a purchase in flight (the buy flow's state lives in its URL + account, never in page memory). Home is a **dispatch board**: for a signed-in member it leads with *their* state (Today's Mission / due work / continue doors — the member-state homepage blocks already built), for a visitor it leads with identity + the taste.
4. **Home answers "where was I?"** The member home surfaces the resume doors in its first member block: continue the run, the due miss deck, today's question. A member who got interrupted mid-study and taps Home finds their thread in one more tap, not a search.
5. **Home is never a punishment.** No interstitial, no re-asked question, no promo wall may sit between any page and home. (The static app-promo strip is chrome furniture, not an interstitial — HB-1 demotes it on the homepage for crowding, not for blocking.)

### 3.2 The first-viewport hierarchy (the identity block, specified)

On every homepage (and, adapted, every cert page's first screen), the first mobile viewport (390×844, PS-1) carries, **in this order**:

1. **Brand block** — name + standing tagline **"Find it fast. Know why. Walk in ready."** (T2 — the front-door tagline; it lives here and in chrome, nowhere else as a headline).
2. **The promise in the visitor's language** — the H1 + one-line lede: what this is (exam prep + hands-on training + career support), for whom (the exams named). The lede carries the full "what we do" triad — curing Q2's ⚠️ — in one sentence assembled from approved page language.
3. **Who's behind it** — the approved professionals line (plural, always; HB-3 is the standing counterexample) with its verifiable numbers (18+ years · 14 years teaching · certified inspectors/instructors).
4. **Why trust it** — the grounding line: questions keyed to the code section/standard/guideline the exam tests, a citation on every answer; plus, where the surface has it, the Desk Check standard ("Pace, not a promise").
5. **One primary action** (PS-3) — the free taste for the visitor's situation; secondary actions at link weight. Plus the **one-line membership meaning** (HB-2's cure): what a free account is and gives, in one line, including the no-card / one-time / no-subscription truth where a price is mentioned.
6. **The welcome, once** — Eric's approved welcome line ("Welcome to The Prevention Desk. We are here to train, advance, and learn — because training never stops.") sits directly under the identity block as the threshold into the story — not repeated, not buried mid-page.

**Mission M1's substance without the dump:** the mission's three commitments — *train, advance, and learn* · *grounded in the code* · *looking out for each other is part of the job* — map one-to-one onto hierarchy lines 2, 4, and the welcome (line 6) + the Corner door in chrome. The full M1 text lives on About (its trust-close home) and is never pasted into a hero.

**The trust-close line's placement (verified correct today; the standard freezes it):** **"Built by professionals. Backed by the code."** (T1) appears ONLY at trust-close surfaces — About, the one-pager, the officer door, checkout/buy, Kit footers, the merch lockup. Verified present on exactly `about.html · buy.html · kit-ff1.html · kit-fi2.html · officers.html · one-pager.html` and **absent from all three homepages** — correct. It is a signature, not a headline; it must never migrate into heroes, nav, or cards.

**What must NOT crowd the first viewport:** the app-promo strip (HB-1) · a second filled CTA · catalogue grids or price tables · logistics (book-your-exam, shipping, policy) · aggregate proof or counts · the Corner pitched as content (its chrome door is footer-level by charter) · any modal, banner, or capture form (PS-1). The first viewport introduces *us*; everything else is the story below it.


---

## §4 — THE UNIFIED WAYFINDING DESIGN

### 4.1 Information architecture (one map, three renderings)

The Desk has **five territories** and a member home. Every page on every surface belongs to exactly one; chrome never invents a sixth.

```
THE PREVENTION DESK
├─ START (home base) — identity, the taste, dispatch by situation
├─ TRACKS (the four tabs) — Firefighter (FF-I · FF-II · Driver/Operator)
│                            Fire Inspector (CFI · FI-I · FI-II)
│                            NREMT/EMT · HazMat (Awareness · Operations)
│     each cert: About → free sample → practicals → Lab → QOTD → game → products → pathway
├─ PLAY & PRACTICE (the hub) — games · Training Lab · flashcards · calculators · QOTD + archive
├─ THE PROFESSION — getting in, staying in: Road In · Interviews · Resume ·
│     Watch-Outs · Inspector Careers · Mental Health Corner (charter-sealed) ·
│     and the OFFICER DOOR (departments live behind their own door — two-audience law)
├─ PRODUCTS (the catalogue) — packets · bundles · PLUS · kits · crew packs
└─ MY DESK (member home, signed-in) — Profile + Library (one home; §4.7)
      what you own · what you've saved · what's due · your dates · your record
```

**Route-map rules:** (a) depth ≤2 below a cert door for anything a buyer needs (price, sample, terms — UX lane) · (b) every territory is reachable from chrome in ≤1 tap, every flagship asset in ≤2 (Article 2) · (c) cross-territory doors are named, never smuggled (a cert page's Profession door says "The Profession," not "more resources") · (d) the officer door is reachable in 2 taps from anywhere (footer/profession pattern, B-12 PASS) and is **never** the front door.

### 4.2 Global nav rules per surface

**The canonical chrome set (the target all surfaces converge on):**

| Slot | Static (desktop / mobile) | App | Webapp |
|------|---------------------------|-----|--------|
| Brand → Home | sticky header, always | top bar + bottom nav **Home** | sticky header, always |
| Primary doors (visible, no menu) | Products · The Profession · Play & Practice · Training Lab · Question of the Day · My Profile / Join free | bottom nav: Home · Demo · Library · Pricing · Profile · Departments | Products · The Profession · Training Lab · Question of the Day · My Library · My Profile / Join free |
| Certbar (all surfaces, same order) | FF-I · FF-II · Driver/Operator ‖ CFI · FI-I · FI-II ‖ EMT ‖ HazMat Aw · HazMat Ops | cert cards on home + library shelves (chrome exception: the app's shelves ARE its certbar) | identical to static |
| Utility (second weight) | Members (explainer) · Calculators · FAQ · About · Contact · Get the App | — (Pricing carries it) | Calculators · FAQ-equivalents · Get the App |
| Footer (all surfaces) | Contact · Legal · Glossary · Updates · Corner → · Help Now → · officer door path | same set, app rendering | same set + Crew packs |

Rules that produce the table: **(1)** Primary doors are the territories + the member home — six at most, always visible (no hamburger-only primary, PS-13; mobile = combo: visible certbar + the six doors in a sticky bar or the app pattern). **(2)** The Lab and the Tutor graduate into chrome: Lab joins the primary set (it is a territory asset, Play & Practice's core); **the Tutor's door is contextual, not chrome** — it lives at the moments it serves (sample autopsy, run autopsy, cert pages as a named block, PLUS/member surfaces) — B-1's cure is a named block on every cert page + the autopsy doors, not a seventh tab. **(3)** Get the App is a utility door, never a primary slot and never a strip above the hero (HB-1). **(4)** Anchor-tabs are banned: a tab lands on a page, or it is styled as what it is (NAV-10 — webapp QOTD tab goes to its page; the archive already routes `/qotd/archive`). **(5)** Current location is marked in chrome on every page: certbar underlines the current cert in its track accent; the current primary door carries `aria-current="page"` + a visual state (cures NAV-2). **(6)** The Corner's door stays footer-level on every page (charter), Help Now one tap from it — unchanged, it is the control case.

**Mobile navigation:** below desktop width, the static/webapp chrome collapses to: sticky brand bar (brand → home, Join/Profile, one menu button) + **visible certbar** (the four tracks are the product; they never hide) + menu containing the primary doors in canonical order + footer unchanged. The menu is for the *secondary* set only — a primary door that exists only behind the menu button fails PS-13's measured discoverability loss. App: bottom nav is the standard (4–6 labelled destinations, icon + word, always visible, ≥48px targets).

### 4.3 The naming dictionary (law — one name per destination, every surface)

> **Naming supersession (Oct 19, 2026 — Mistakes Cleanup Ledger M-14):** three names in this table and the journey text were renamed by Eric's adopted Naming Pass (Oct 19, 2026) and the built estate carries the new names: QOTD's door name is **The Daily Size-Up** (N-1) · the Miss Deck is **The Second Look** (N-4) · Prevention Updates is **The Code Watch** (N-10). `files/Naming Pass - Titles and Tabs - 2026-10-19.md` governs all names from Oct 19, 2026; this document's structure and rulings otherwise stand.

| Destination | THE name (door label) | Banned variants in doors |
|---|---|---|
| Home | **Home** (brand block) | "Main," "Start" (as a door), logo-only with no accessible name |
| Catalogue | **Products** | "Shop," "Store," "Buy" as the catalogue's name (Buy belongs to buttons) |
| Sample | **Free Sample Pack** (the 15-Q taste) | "Demo" for the static/webapp sample; "trial" anywhere (it is not a trial — Sales lane) |
| Games hub | **Play & Practice** | "Games" alone as the hub name (games are one shelf of it); "Fun stuff" |
| Training Lab | **Training Lab** ("Open the Training Lab") | "Labs," "Sims," bare "Lab" in door labels |
| Tutor | **Ask the Desk** | "AI tutor," "Chat," "Bot" — the name is the promise: a desk, staffed |
| QOTD | **Question of the Day** | "Daily question" in doors (copy may vary; doors may not) |
| Flashcards | **Flashcards** ("Open your flashcard decks") | "Decks" alone, "Cards" |
| Profession hub | **The Profession** | "Careers" alone (Inspector Careers is a page *inside* it) |
| Officer door | **For Departments & Training Officers** (page: Officers & Departments) | "B2B," "Enterprise," "Institutional" |
| Member home | **My Profile** (contains My Library — §4.7) | "Account," "Dashboard" (Desk Check dashboard is a *report*, not the home), "Members" as the account door |
| The library | **My Library** | "Your content," "Downloads" (there are none — license law) |
| Membership explainer | **Membership** (`members.html` retitled in doors) | "The Desk List" for membership — **Desk List is the email list's name only** (cures NAV-4's two-referent name) |
| Sign-up | **Join free** | "Register," "Sign up" in doors (page titles may carry both for search) |
| Sign-in | **Log in** | "Sign in" mixed with the above (one verb, everywhere) |
| PLUS | **PLUS** + its honesty block (PS-10) | "$X/mo," "subscription," "premium membership" |

Door labels take the form **verb + the dictionary name + outcome where it earns its place**: "Play the free Firefighter I sample," "Open the Training Lab," "See products & prices," "Join free — save your sample results." A door whose label is only a noun is acceptable in chrome (space is real); a door whose label is only a verb phrase with no destination ("Keep going," "See more") is banned everywhere (today's census: zero — the standard freezes the win).

### 4.4 Clickability standard

1. **A door is the whole card.** Where a card is a door, the entire card is the hit area (the `a.card` pattern already in CSS), with the destination named in the card's heading (screen readers get the name, not "card, link").
2. **Only doors perform doorhood.** Hover-lift, pointer cursor, and shadow-deepening are reserved for links/buttons (the current CSS rule — `a.card`/`.linkcard` only — becomes the stated standard, audited mechanically). A non-clickable card must be visually quieter than a door card at rest.
3. **States, complete:** default · hover · **focus-visible (a ring that sticky chrome never covers)** · active/pressed · disabled (greyed + `aria-disabled`, never just low opacity on text) · current (for nav). The stylesheets already carry the button-state completeness block (site styles line 262); the standard extends it to every door class.
4. **Targets:** ≥44px everywhere, ≥48px for bottom-nav + primary CTAs, ≥8px separation (PS-13) — decisive for this audience (phones, gloves off, tired, bright light).
5. **No clickbait geometry:** a door's hit area never extends beyond its visible card; no invisible overlays; no whole-row links in tables where a row also carries another action.

### 4.5 Preview standard (what a door says before the click)

Every major door carries a **preview line** — one line, in the card/block, answering as applicable: **what's inside · who it's for · status** (Free / Free with account / Member / PLUS / $price) · **size or time** where honest (15 questions · 50-card deck · ~5 min). Model citizens already on the site: the homepage's sample card ("15 original practice questions… Free, no card"), the app persona cards ("Written exams are where cadets fall behind…"), the fix-pass pre-cert card ("No cert yet — just looking?"). Rules: (a) status is never omitted where a lock exists — a PLUS door says PLUS on its face (PS-10's lock form: concrete preview + two equal exits) · (b) a door that **changes surface** says so ("Continues on the website" for app→webapp cert doors, curing NAV-5 — or the destination is brought in-app; the label cure is the floor) · (c) a door that **starts a purchase** says the price in the button (the standing unique-name rule) · (d) external doors (Book your exam → ICC/Pearson) say they leave the Desk — prime-slot placement is separately cured under B-8.

### 4.6 Back, exit, and resume rules

- **Breadcrumbs** on every page ≥2 deep: Lab activities, cert sub-pages (practicals / test-day / ERG drill), Profession children, kits, products→buy. Crumb labels = dictionary names; the last crumb is the page's own name and is not a link. (Cures NAV-3; the one existing pattern — the Profession success hub's text crumb — becomes the system.)
- **Back means up, not browser.** Each deep page carries an in-flow "← Back to [parent dictionary name]" at top and bottom of long pages; browser-back must also work (no route may trap history).
- **Exit from a run is never destructive.** Leaving a practice/test run mid-way offers the honest state (saved / resumable / will be graded as-is) in the run's own words — the Exam Sim's hard-deadline truth-telling is the model; silent loss is a defect class.
- **Resume is a door, not a hunt.** Any surface that can hold an in-progress state (runs, decks mid-sort, study plan) exposes its resume door from My Desk and from the asset's own page (Today's Mission carries the member case today).
- **The buy flow never strands.** From buy/checkout, doors back to the product and to Products stay live until the payment step; on the payment step itself, the exit is the merchant's close control and nothing of ours competes with it (§6 veto).

### 4.7 How the Profile–Library model plugs into global navigation

The Profile–Library exploration (same evening) voted P1 **ADAPTED**: the webapp's split (summary card on `/profile`, real library behind a separate `/library` tab) consolidates into **one member home** — post-launch, first wave, PS-13-tested — and purchase history (Phase A: item · granted date · status — honestly, no amounts, which the Desk never stored) joins it. This design does not re-vote that; it specifies the **navigation contract** the consolidation must satisfy when it lands:

1. Chrome carries **one** member door — **My Profile** — on every surface; "My Library" as a separate chrome tab retires on the webapp when P1 lands (static + app already render the consolidated shape: the static profile's own heading is "📚 Your library lives here"; the app profile is the consolidated home).
2. Inside My Profile, the library is the **first member block**, not a scroll-depth: owned packets with study doors, then saved/favorites (curing NAV-11 — static glossary favorites surface here), then due work (miss deck, dates), then the record (Desk Marks under "Your service record at the Desk" — the exploration's lawful vocabulary, never "rank").
3. Until P1 lands, the interim contract holds: `/library` and `/profile` cross-door each other in their first blocks (they do — profile's Library card, library's account context), and no nav change ships in between that would have to be un-shipped.
4. **Purchase history, when it lands, lives in My Profile** under its own named door ("Purchase history" — item · date granted · status incl. honest "ended" states for refunded entitlements, which expire, never vanish). It is a record, not a storefront: no buy buttons inside it (recommendations live in §6's modules, not in a receipt).

### 4.8 Search & find-by-goal

**No global site search pre-launch** (Vote D6). What ships instead, because "find what they want" is the charge:

1. **The find-by-goal router** — the homepage's "Start where you are" pattern generalized: situation cards in the visitor's words ("No cert yet — just looking?" · "My exam is booked" · "I failed by a little" · "I train a crew") each dooring to the one right room. Placement: home (exists), Products top, Play & Practice top.
2. **In-library find** (exists on webapp: title/cert/type + bank-domain terms; app: search + cert filter + favorites-only) — the standard freezes its vocabulary: search boxes accept buyer words and synonyms ("fire inspector 2," "1030," "ERG") per the UX lane's catalogue finding.
3. **The glossary as the term-finder** (exists, footer-doored from 58 pages) — the dictionary's cousin: a term heard on the job finds its door there.
4. Post-launch, real query data (Learning Loop + support patterns) decides whether a global search earns its build; a bad index is worse than a good router (QA's D6 reasoning).


### 4.9 Navigation form — Eric's open questions, decided by the professionals

Eric asked, explicitly as questions for the professionals, not directives: *main tabs up top? On the side? Main tabs that open a page with subpages?* The lanes decided with evidence (Vote D9, §9):

**DECISION — hybrid by surface, one system:**
- **Desktop web (static + webapp): TOP tabs.** Visible primary doors + certbar in a sticky header — the current form, kept and cleaned (NAV-1), not replaced.
- **Mobile web: sticky brand bar + ALWAYS-VISIBLE certbar + combo menu** for the secondary set only (§4.2). The tracks are the product; they never go behind a button.
- **App (installed): BOTTOM navigation** — Home · Demo · Library · Pricing · Profile · Departments, thumb-reach, always visible (MS-8, the one-thumb beat law). The current form, kept.
- **Side navigation: REJECTED as global chrome on every surface.** Reasons, in evidence order: (1) our public surfaces are *storefronts for strangers*, not dashboards — the UX lane's dataset shows hidden/collapsed navigation loses a measured 20–50% of discovery, and a side rail is where that loss hides on a content site; (2) the catalogue is **broad and shallow** (9 certs, 37 products, depth ≤2 by rule) — side nav earns its keep on deep trees we deliberately do not have; (3) rail blindness is real (NN/g banner/right-rail findings, Doctrine §2d #4): offers and doors styled as rails get skipped; (4) a side rail spends the first column — the layer-cake reading start — on furniture. **One exception, in-page only:** very long reference pages (glossary, practicals dossiers) may carry an *in-flow contents list* at the top (headings as doors). That is a table of contents, not navigation chrome, and it never replaces the header.

**The hub-and-subpages pattern — where it is law, where it fails.** We already run it four ways; the pattern is **law** when the hub is itself a destination with orientation value:
- **The Profession** — the hub holds the two-audience split and orients before dooring Road In · Interviews · Resume · Watch-Outs · Inspector Careers · the Corner. ✅ Law.
- **Play & Practice** — the hub *is* the browsing surface for games/Lab/flashcards/calculators. ✅ Law. (Boundary: kid games are not Lab/Play inventory — they live in Kids Corner (placement law, Eric Oct 19, 2026).)
- **Practicals hub** — a true index of the hands-on half. ✅ Law in pattern; its defect is dooring (B-3/NAV-9), not structure.
- **The officer door** — a hub behind an audience gate: officer content doors *from* `/officers`, never scattered through candidate pages. ✅ Law (two-audience).
- **Products** — the catalogue hub: one printing, five comparable fields, fit-labelled starts (PS-7). ✅ Law.
The pattern **fails** — and is banned — when: the hub is a pure pass-through (a tap that adds no orientation, no preview, no choice) · the hub's name doesn't predict its children · or a flagship lands behind hub → subpage → the thing (**depth limit, hard: flagship assets ≤2 taps from a main surface; the hub counts as tap 1, so nothing flagship lives at tap 3**) · or the "hub" is a cert page in disguise — cert pages are *rooms* (the content lives there: sample, practicals, products), not hallways.

**Member/visitor split state:** chrome is state-aware and stays that way — signed-out chrome leads with Join free + the taste doors; signed-in chrome swaps Join for My Profile and the home leads with member state (§3.1.3). One chrome, two states, never two sites. Sales & Marketing's dissent (a side rail in the webapp member area "for app feel") is recorded in §9; it falls when P1 lands, because the consolidated member home keeps top chrome and in-page section doors — app *feel* comes from the bottom-nav app, not from re-chroming the money surface.

---

## §5 — USER JOURNEYS / ROUTE MAPS

Each journey: **entry → clicks → the promise each click makes → friction found → the quiet conversion moment → failure mode.** Routes verified in §1; B/NAV numbers are the audit items.

### J1 — First visitor → sample → account → PLUS / product (the funnel, walked)
**Entry:** home (any surface) or a cert page from search. **Clicks:** track door → cert page → **free sample plays at position 2** → sample ends → autopsy (score → full rationales → named weak topics) → *join free* → account (email only, no card) → results saved → PLUS orientation / product door → `buy.html?item=<slug>` → account gate already passed → Lemon Squeezy checkout → grant lands → **My Library / profile library card** → study door.
**Promises:** the sample is the real interface (kept); the autopsy is the visitor's own artifact (kept — PS-5); joining saves *these* results (kept).
**Friction:** PLUS has no door on the cert page where intent peaks (B-7 — cured by QC-4, §6); the static tutor's only door is inside this journey's autopsy (B-1).
**Quiet conversion:** the autopsy's weak-topic product door ("Fix 'ERG Guide Numbers': get the … Guide — $59") — it names the visitor's own gap, the product, and the price in one line. Nothing else on that screen sells.
**Failure mode:** visitor finishes the sample and leaves without joining → results unsaved and unrecoverable. Mitigation already in place (join line at the sample's intro); the design adds nothing louder — a louder ask here is a popup by another name.

### J2 — Candidates by audience (entry strategies detailed in §6.5)
- **Pre-cert dreamer:** home "Start where you are" → **"🧭 No cert yet — just looking?"** → The Profession → Hiring Road. Promise: *the road in, honestly* — no exam sold to someone with no exam yet. Friction: this door is one build old (fix pass); the re-walk owes Jayden's verdict. Conversion: none at this stage — the lawful conversion is *returning with a cert chosen*.
- **Academy candidate (FF-I):** certbar FF-I → sample → Practicals (the hands-on half is this segment's differentiator) → pathway. First conversion: join free at the autopsy.
- **EMT student:** certbar EMT → sample → track game → glossary. Eleven-minute study fragments are this segment's shape (Audience N2, queued for the Doctrine Audit) — doors must resume, not restart (§4.6). (The EMT teaching-games batch FG-21…28 is designed and gated on Eric's passes; when it builds, this journey gains its doors — not before.)
- **Working FF (FF-II / D/O):** direct cert door → sample → Lab packs (D/O's home) → Exam System. Friction: FF-II's growth story missing at the price point (Audience N3, queued) — a copy cure, not a nav cure; recorded here so the journey owns it.
- **Inspector candidate:** certbar (CFI first in the inspector group, per Eric's lineup ruling) → CFI/FI-I/FI-II cert page → sample → **Lab block — ABSENT on all five inspector/HazMat cert pages (B-2)**: this journey currently dead-ends the Desk's deepest audience at the products block. Cure in §8 Phase 1.
- **HazMat:** cert door → Awareness page → Practicals + Test Day + ERG drill (the built chain) → Operations. The honest packet label (HB-5's cure) rides this journey.

### J3 — Missed question → explanation → related practice / game / tutor
**Entry:** any graded run's end. **Clicks (webapp):** Run Autopsy ("your weak-spot report," max three fixes, SOURCE CHECK citations) → **Miss Deck** (`/profile#miss-deck`) → due items resurface in Today's Mission → **Ask the Desk** (tutor, grounded in our rationales). **Static:** sample autopsy → "🎓 Ask the Desk about this run" (tutor door — the only one, B-1) → miss deck in profile.
**Promise:** every miss explains itself with its source, then comes back until it's owned.
**Friction:** the autopsy doors to product + tutor but **not to the cert's game or Lab drill for that topic** — the "drill this exact weakness" door is a design add (§7, Autopsy Module), because the related *playable* is the Desk's differentiator and today the journey routes a miss to reading or buying, not to playing.
**Quiet conversion:** none inside the miss chain itself except the J1 autopsy product door on *sample* runs; on owned runs the chain is pure service — that's what makes the one door on the sample trustworthy.
**Failure mode:** a miss whose domain has no game/drill yet → the door must not exist (a mention is not a door, Article 2) — the module renders only doors that resolve.

### J4 — Buyer → checkout → library/profile → study
**Entry:** any uniquely-named buy button. **Clicks:** `buy.html?item=<slug>` (or webapp product door) → account-before-buy gate (already passed for members; A1/A2 sealed) → LS checkout (merchant of record; the Desk's chrome steps back) → webhook grant on **paid** status only → return → **My Library / profile library card shows the packet with its study door** → first study session.
**Promise:** the price on the button is the price charged (PS-8); access appears where the profile said it would.
**Friction:** **no purchase history anywhere** (Profile–Library census) — the buyer can find the packet but not the record of having bought it; Phase A (§4.7.4) cures it post-launch. Refunded items expire honestly rather than vanishing (data already behaves this way).
**Quiet conversion:** on the post-purchase surface, order is law — **the study door first**, then ONE unchecked same-cert bump at the true bundle difference, at subordinate weight (R-5). The confirmation is a service surface that happens to carry one offer, never an offer page with a receipt attached.
**Failure mode:** payment completes, grant lags → the library must say "preparing" honestly (the voucher reveal's `{state:"preparing"}` pattern is the house model) rather than showing nothing.

### J5 — Member → My Desk → saved work → next step
**Entry:** My Profile (any surface). **Clicks:** Today's Mission / Due at the Desk → resume the run or the due miss deck → end screen → **next-rung module** (Pathway position, owner ladder with true arithmetic) → library.
**Friction:** static glossary favorites strand off-profile (NAV-11); webapp's library/profile split (P1, §4.7).
**Quiet conversion:** the next-rung module — one recommendation, fit-labelled ("Next on your pathway"), owner prices only, dismissible (§6 caps). A member who owns everything sees no module; the absence is the honesty.
**Failure mode:** recommendation names something the member already owns → state-aware suppression is a build requirement, not a nicety (a wrong recommendation here costs more trust than ten right ones earn).

### J6 — Department visitor → officer door → crew / Bureau path
**Entry:** Profession hub or footer → **officers.html / /officers** (own door, 2 taps, B-12 PASS). **Clicks:** Officer Development Library (free) → crew packs (`/products#crew`) → quote promise (ack ≤1 business day · quote ≤2 · price held 30 days — printed, P-4) → seat assignment (`/seat-assignment`) at activation. Bureau Plan = the Bridge package today; the console is post-launch by ruling.
**Promise:** per-seat math in the open ($69/seat at 5 · $58.90 at 10); the chief's standard from the Audience Round — "You didn't try to sell me the thing that isn't built" — is this journey's design bar.
**Friction:** none found in dooring; the journey's risk is bleed — crew language must never leak into J1–J5 surfaces (two-audience law; marketing criterion 6 in the Doctrine record grades it).
**Quiet conversion:** the Library is free and complete; the conversion is the TO's own arithmetic at the crew-pack block. No candidate testimonials on this side of the door (Marketing 12).

### J7 — The interrupted member → Home → resume (the home-base journey)
**Entry:** any deep page, mid-anything. **Clicks:** brand/Home (one tap, §3.1) → member home leads with their state → **Continue** door → back inside the run/deck/session at the saved point.
**Promise:** home is a base, not a reset (§3.1.3–4).
**Failure mode:** home renders the visitor story to a signed-in member (or vice versa) — the member-state scrub that protects the visitor bake is the same machinery; both directions are graded in the §8 tests.


---

## §6 — THE QUIET CONVERSION SYSTEM (Sales & Marketing leads; QA & Trust holds veto)

### 6.1 What "sneaky" means here — the definition the system is built to

Eric's word, executed lawfully: **the selling is smart about timing, relevance, and restraint — and completely plain about itself.** A quiet-conversion moment is one where the visitor's own work has just created the need (a diagnosed gap, a finished run, a bought packet, a passed milestone), the recommendation answers exactly that need, and everything about it is on its face: what it is, what it costs, what happens if you ignore it (nothing). The test every tactic below passed: **if the visitor noticed the mechanism and we explained it out loud, would they feel served or played?** Served ships; played is a dark pattern with better manners and is rejected.

### 6.2 The tactics (each mapped to the law that permits it and the list that bounds it)

| # | Tactic | The moment | Law it stands on | Bound |
|---|--------|-----------|------------------|-------|
| QC-1 | **Sample-diagnostic close** (LIVE) | Sample autopsy: score → rationales → weak topics → join-free + weak-topic product door | Trust L1 (show before ask) · L2 (the score is the evidence) · PS-5 | Exactly two CTAs, funnel order; no payment form or popup on that screen (Sales criterion 7) |
| QC-2 | **Weak-topic product door** (LIVE, static autopsy) | Same screen: "Fix '‹topic›': get the ‹cert› Study Guide — $59" | Funnel law (directing) · PS-8 (price in the door) | Only the cert just sampled; only a topic the run actually diagnosed |
| QC-3 | **Cert-page PLUS block** (cures B-7) | In-flow on every cert page, catalogue position — after the taste stack, with the products | Article 5 (next step visible) · PS-10 honesty block mandatory | One block; term prices only; "one-time — does not auto-renew" in the block; never a banner/rail (ad-shaped = invisible + banned) |
| QC-4 | **Next-rung module** (library/profile) | Owner surfaces: "Next on your pathway" — the ladder step the owner hasn't taken, owner price, true arithmetic | Funnel step 3 (buy more) · Sales 1 (true sum-of-parts) | State-aware suppression (owned/PLUS-covered items never pitched); one module; dismiss persists (§6.3) |
| QC-5 | **Confirmation guidance** (post-purchase) | Confirmation/return surface: study door FIRST, then one unchecked same-cert bump at the true difference | R-5 (its ruled home) · Trust L5 (the process prints its reasons — the bump shows its arithmetic) | Subordinate weight; unchecked always; total restates live; never on the payment step itself (QA veto, §6.4) |
| QC-6 | **End-of-run recommendation** | Owned-run end screens (not the sample — QC-1 owns that): the related playable first (game/Lab drill for the missed domain), product only if the domain's playable doesn't exist and a packet covers it | Trust L1 · Article 5 | Playable before product, always; renders only doors that resolve (J3) |
| QC-7 | **The one factual reminder** (email) | A saved sample or an unfinished join, once: "still $99, here's what's inside" — the price and contents, restated | Sales 25 (the permitted form) | ONE message; no timer, no expiry, no "cart," no price threat; the welcome sequence (Eric-approval-pending) is its governed home |
| QC-8 | **Proof beside the decision** | The one real review, whole, at its ruled placements (R-3) | Reviews law · Trust L2 · PS-11 | Never excerpted, never aggregated, never in a comparison table |
| QC-9 | **Comparable catalogue** | Products: five fields per packet + fit-labelled starts | PS-7 · Chernev cure (comparability, not concealment) | Popularity labels banned until literally true (R-2) |
| QC-10 | **The free officer library** | Officer door: the complete free library converts departments by arithmetic, not pressure | Two-audience law · OP rulings | Zero candidate proof crosses the door (Marketing 12); nothing unbuilt is sold (the chief's standard, J6) |

### 6.3 Frequency caps & suppression (hard rules, build-checked)

- **One** recommendation module per surface-view; **zero** mid-run (the taste-cutoff law: nothing interrupts an item in progress); **zero** on the payment step, the legal pages, Help Now, and **zero anywhere inside the Mental Health Corner, ever** (charter — a commerce instance there is an automatic audit FAIL).
- **State-aware suppression:** PLUS members never see PLUS pitches; owners never see offers for what they own; a dismissed module stays dismissed **30 days** (ED-10's cooldown pattern) per member, per module family.
- **Per-session cap:** a visitor meets at most two quiet-conversion moments per session beyond the catalogue itself (autopsy close + one module). The catalogue is not a "moment" — it's the store, honestly labelled.
- **Email:** QC-7 is one message per trigger, ever. No sequences of reminders; the governed welcome sequence is the only series, and it teaches first (its cadence honesty is printed in Email 2).

### 6.4 Wording patterns — approved and banned

**Approved shapes** (all assembled from standing copy patterns): *name the visitor's own fact* ("Your weak topic: ERG Guide Numbers") → *name the remedy* ("the Fire Inspector II Study Guide") → *name the price in the same breath* ("— $59") → *name the exit* ("Keep studying free" at equal weight, PS-10's two-exit lock form). Decline copy is one neutral phrase: **"Not now."**
**Banned, mechanically censused (the Doctrine §2 grep list + this system):** countdowns and "ends in" · stock/viewer/seat counts · "Most Popular / Best Seller" without countable trailing data · per-unit price framing as a closer (R-6) · pre-checked anything · confirm-shaming ("No, I don't want to pass") · disguised ads (native styling on offers) · exit-intent or spin mechanics · "the only / realistic / simulator-grade" · outcome guarantees in any tense (R-4's guarantee prints **nowhere** until Eric rules — PS-9 prints the refund truth that exists today).
**QA & Trust's veto, exercised in this round (Vote D4):** two sub-items struck from Sales' draft and NOT in the system — (i) a recommendation module on the checkout page above the payment fields ("the payment step is where trust is cashed; nothing sells there"), (ii) a second reminder email at day 7 ("one factual reminder is a service; two is a sequence, and a sequence is pressure"). Sales & Marketing accepted (i) and preserved its dissent on bump *placement* within the confirmation surface (§9).

### 6.5 Target marketing by segment (beyond placement — per-audience entry strategy)

Placement is global; **entry is per-segment** (doctrine absorption from the Audience Round: doors are per-audience, not per-product). Each segment: what they see first · their door · their proof · their first conversion step. All inside claim law + the two-audience law.

| Segment | Sees first | Door | Proof that works for them | First conversion |
|---|---|---|---|---|
| **Pre-cert dreamers** | "No cert yet — just looking?" + the Profession's honest road | Home Start card → Profession → Hiring Road | The road itself, told straight (stages, costs, watch-outs) — no product proof, because no product is for them yet | None asked. The conversion is a return with a cert chosen (measured as such, never forced) |
| **Academy candidates (FF-I)** | "Pass the exam. Work the code." + the FF-I sample | Certbar FF-I | The playable sample + Practicals (the hands-on half nobody sells to the candidate — scoped claim form only) | Join free at the autopsy |
| **EMT students** | EMT sample + the break-even line ("breaks even in about 3.7 months… yours permanently") | Certbar EMT | Full rationales with citations + the honest subscription math vs Pocket Prep | Join free; Guide at the diagnosed gap |
| **Working FFs (FF-II · D/O)** | Their desk's sample + Lab packs | Certbar FF-II / Driver-Operator | Specificity: counts, the WA packet basis (NFPA 1002 (2017)) printed beside the current standard — two layers, never blurred | Exam System (this segment buys time, not motivation) |
| **Inspector candidates** | CFI-first inspector group + the $320 Exam 67 strip with the honest $104 EMT retake figure beside it (Eric's ruled pairing) | Certbar CFI / FI-I / FI-II | Codie's review (whole, on its cert surfaces — the only testimonial, and it's an inspector story) + citation-per-answer | Sample → Guide/System at the gap |
| **Departments / TOs** | The officer door — never the candidate hero | Profession/footer → Officers & Departments | Seat math in the open · the free Officer Library itself · what isn't built, said plainly | Crew-pack quote (the printed quote promise is the conversion device) |

Visual placement per segment is justified in the journeys (§5): the pre-cert door sits at story step 4 because dreamers bounce off exam language; the inspector group's order is Eric's lineup ruling, not a global average; the officer door's footer/profession placement is the two-audience law rendered as chrome.

---

## §7 — COMPONENT / DESIGN SPEC

**"Wow factor," as this house uses it** (the Website/App Designer's remit, defined so it can be graded): *an immediate professional impression — clean, organized, confident, unmistakably fire-service — earned by polish and clarity.* Its measures are the panel's own lines: **Clean** and **Makes Sense** (standing 8.9s; a design change that drops either is a regression, however striking). Wow is explicitly **not**: motion tricks, scroll theatre, autoplay, custom cursors, novelty layouts — the Doctrine record rejected award-site theatre on evidence (folklore for conversion, contradicted by prototypicality research), and that rejection is incorporated here by reference. The wow is the burn-over gradient used with restraint, type that reads like it means it, and a page that answers before it's asked.

**The two review seats added by Eric's ~9:43 PM brief** (sign-off lines in §9): the **Website/App Designer** owns the visual system — palette discipline (sanctioned pairs only; text never on amber), card anatomy identical across surfaces, the energy layer's dosage · the **Website/App Architect** owns structure — route integrity (no door without a route, no route without a door), state (member/visitor rendering, run-state survival), and IA scalability as ranks 11–24 land (Ops-2 programs, CFRI, the CFI (1030) re-base, Bureau) — every new rank enters through the dictionary + certbar pattern, never as a new chrome invention.

| Component | Spec ( delta from current state in **bold**) |
|---|---|
| **GlobalChrome** | Sticky; brand (→ home) + primary doors + certbar; **aria-current on the active door/cert**; member-state variants (Join free ⇄ My Profile); mobile = brand bar + certbar + combo menu (§4.2) |
| **BottomNav (app)** | 6 labelled destinations, icon + word, ≥48px, always visible, current tab marked — the reference implementation of §4.2 |
| **DoorCard** | Full-card hit area; heading = destination's dictionary name; **preview line mandatory** (§4.5); status chip where a lock/price exists; hover/focus per §4.4 only when it is a link |
| **CertPage story** | The verified order (About → sample → practicals → **Lab block (all nine desks — cures B-2)** → QOTD → game → tip → products → pathway), with **Book your exam demoted below the Desk's own assets** (cures B-8) and a **named Ask the Desk block** (cures B-1) |
| **BuyBox** | One region: name · total · term truth · inclusions · refund (both halves) · uniquely-named CTA — PS-9's five things in order, ≥14px, refund in Ink (Doctrine Design criterion 5) |
| **LockBlock (PLUS)** | Concrete preview + term + price + "one-time — does not auto-renew" + two equal exits ("See PLUS" / "Keep studying free"), decline = "Not now" (§6.4) |
| **AutopsyModule** | Score → rationales → ≤3 named fixes with citations → **related playable door (if it resolves)** → product door (sample runs) / tutor door — the J1/J3 chain in one component |
| **RecommendationModule** | One per view; fit label ("Next on your pathway" / "For your missed domain"); price in the module; dismiss × with 30-day persistence; state-aware suppression (§6.3) |
| **ResumeModule** | Today's Mission pattern generalized: continue-run / due-deck / today's-question doors, member home first block (§3.1.4) |
| **Breadcrumb** | §4.6 form; dictionary labels; present on all ≥2-deep pages (**new**) |
| **FinderBlock** | Find-by-goal situation cards (§4.8) — home pattern, reusable on Products + Play & Practice |
| **StickyBuyBar (mobile, conditional)** | R-1's cautious form only: ≤64px, name + price + one CTA, never the sole carrier of price/terms, never covering the refund line or footer; **removed if fresh-eyes reports it reading as an ad** (the preserved disagreement's own test) |
| **ProfileLibraryEntry** | §4.7's contract: library first block, purchase-history door, favorites surfaced |

**Accessibility floor (non-negotiable, PS-13/PS-15 lineage):** text ≥4.5:1 on sanctioned pairs · targets ≥44px (≥48 primary/bottom-nav), ≥8px apart · focus-visible ring never obscured by sticky chrome at any scroll position · screen-reader names = dictionary names (a door is announced as its destination, never "link, card") · reduced-motion honored (transforms off — present in CSS today) · findability tested per §8.4, not asserted.


---

## §8 — IMPLEMENTATION PLAN (phased; nothing jumps the launch queue silently)

**Launch-critical assessment, stated once for the whole record:** *no item in this design is launch-critical.* Evidence: every finding is S3/S4 (consistency, depth, one stale sentence, one contradictory line); identity Q1/Q3/Q4 pass on all surfaces today; the funnel's money path (sample → account → buy → grant → library) is built and audited. The launch clock is Lemon Squeezy approval. Items are phased by dependency and by which already-authorized vehicle carries them.

### Phase 0 — This pass (done by this record)
Design only. Findings NAV-1…NAV-11 + HB-1…HB-6 written as the Doctrine Audit's checklist additions; **no surface edited** (homepage finder recheck + Profile–Library exploration were live in parallel — this record stayed out of their trees).

### Phase 1 — Doctrine Audit fix pass (pre-launch, rides the already-triggered audit)
The Doctrine Audit (§4 of the Doctrine record) already owns B-1…B-4 + N2…N7 + F-4. This design adds, in dependency order:
1. **Chrome convergence (NAV-1, NAV-6):** static chrome to the §4.2 canonical set (Profession + Lab + My Profile into the primary layer; utility set demoted; app-promo strip out of the header stack).
2. **Identity cures (HB-1, HB-2, HB-3, HB-5; HB-4 to Material Review):** hero hierarchy per §3.2 on static + webapp; the plural-line correction; the packet-level honesty label.
3. **Named-door cures:** Lab blocks on the five inspector/HazMat cert pages (B-2) · Ask the Desk block on cert pages (B-1) · Practicals hub doored from the homepage block + cert pages (B-3/NAV-9) · webapp games/flashcards honest doors or honest signposts (B-4/B-5) · PLUS block on cert pages (B-7/QC-3) · Book-your-exam demotion (B-8).
4. **Wayfinding mechanics (NAV-2, NAV-3, NAV-10):** aria-current + certbar current state · breadcrumbs on ≥2-deep pages · webapp QOTD tab → its page.
5. **Dictionary application (NAV-4, NAV-8):** door labels to §4.3 — membership vocabulary separated (Membership explainer vs My Profile vs Desk List), "Open this desk →" named, app→webapp doors labelled as surface changes (NAV-5) or anchored (NAV-7's anchors per promise).
**Gate:** the Doctrine Audit's own pass bar (every B-item PASS or fixed-and-rechecked · zero named-without-a-door · rejected-tactic census 0) extended with this record's NAV/HB items at the same bar — then finder recheck, then the Panel-After-Build §6.1 cycle for the homepage-touching pieces.

### Phase 2 — First post-launch wave (with Profile–Library P1)
1. **P1 consolidation lands** under §4.7's navigation contract (one chrome member door; library as first block; purchase history Phase A inside My Profile; static favorites surfaced — NAV-11).
2. **Recommendation modules** (QC-4, QC-6) + the §6.3 caps/suppression machinery.
3. **FinderBlock** generalized (§4.8) + confirmation-surface order (QC-5) if the live checkout return path differs from the audited one.
**Gate:** PS-13 tree + first-click test on the new member home before it ships (P1's own ruled gate) + Panel-After-Build.

### Phase 3 — Data-decided (post-launch, Learning Loop evidence)
Global search yea/nay (§4.8.4) · sticky-bar keep/remove on the fresh-eyes test (§7) · QC-7 trigger tuning · the segment entries (§6.5) re-graded against real funnel data per segment — never globally averaged.

**Coordination, explicit:** the **homepage finder recheck** (in flight at this writing) owns the homepage's current truth; Phase 1's hero work begins from its closed record, not from this design's snapshots · the **Doctrine Audit** absorbs NAV/HB as checklist additions (its five lanes map 1:1 — Doctrine lane takes NAV-1/6 + B-items, Eye-path takes HB-1/B-8, Buying-behavior takes QC-3's placement, Fresh-eyes takes §8.4, QA takes the censuses) · **Profile–Library P1** owns the member-home build; this record's §4.7 is its navigation contract, and its one Eric decision (the P3 overrule) is untouched by anything here.

### 8.4 Test plan (every phase that touches a door, a chrome, or a home)

1. **PS-13 findability (the standing gate):** tree + first-click tests on labels alone, **n ≥ 20**, tasks incl. the Doctrine set (free CFI sample · HazMat ERG game · PLUS inclusions · refund terms · Lab practical for [cert] · tutor entry) **plus this design's**: find the Lab from the FI-II page · find what you bought (purchase history, Phase 2) · get home from a Lab activity · find the Hiring Road with no cert. Pass: **≥75% direct + ≥85% eventual, per task, never averaged.**
2. **Five-second comprehension (the Home Base test):** per audience — **pre-cert · academy candidate · EMT student · working FF · inspector candidate · training officer** — the first viewport (mobile render) shown 5 seconds, then the six §2 questions asked unaided. Pass thresholds, per audience, never averaged across audiences: **≥85%** answer Who / What / Who's-behind correctly · **≥75%** answer Why-join and What-do-I-click-next correctly · the training-officer variant asks instead: *whose door is yours, and what's free behind it* (≥85%). Any audience failing any line fails the phase's home work — the fix is placement/copy from approved language, retested with fresh seats (perspective rule: seats rotate).
3. **Panel-After-Build (§6.1)** for any phase touching a homepage or the member home: fresh seats, the standing split (Clean · Makes Sense · Fun-as-play · Compelling · Am I Learning), dissents preserved; Clean/Makes Sense may not drop below the 8.9 standing lines (§7's wow measure).
4. **Audience re-walks:** Jayden (pre-cert door), the chief seat (officer journey), the EMT seat (fragment/resume journey) re-walk after Phase 1 — the same seats' standing obligation from the Audience Round.
5. **Finder recheck** of every fix claim, on the artifacts, by a lane that didn't build it — the house rule, unchanged.

### 8.5 Success measures (what "working" means, reviewed at the first monthly review)
Findability per task at the §8.4 bars · sample→join rate and join→first-purchase by segment (Learning Loop, aggregate only) · miss→related-playable click-through (J3's new door) · PLUS-block click-through from cert pages vs its prior named-only state · zero rejected-tactic census · zero named-without-a-door census · home-return integrity: zero reported state-loss on home navigation (support-pattern watch, Customer & Community).

---

## §9 — VOTES, DISSENT, AND SIGN-OFFS

Lanes: **Design** (Design Manager's lane, lead) · **S&M** (Sales & Marketing Manager) · **QA** (QA Manager, independent, veto on tactics) · **C&C** (Customer & Community Manager) · **MR** (Material Review Manager). Verdicts: ADOPT / ADAPT / REJECT.

| # | Choice | Design | S&M | QA | C&C | MR | Result |
|---|--------|--------|-----|----|-----|----|--------|
| D1 | Canonical chrome set + naming dictionary as law (§4.2–4.3) | ADOPT | ADOPT | ADOPT | ADOPT | ADOPT | **ADOPTED 5–0** |
| D2 | App "Demo" naming | ADAPT→rename "Try it free" | ADOPT (keep) | ADAPT | **REJECT rename** | ADOPT (keep) | **ADAPTED — "Demo" kept**; preview standard applies to every demo door (NAV-7 anchors). *Dissent carried:* C&C — "visitors arrive hunting the word 'demo' from the app-store listing and the marketing copy; the word IS the scent. Rename it and the first click gets worse, not better." Design's rename lost on the PS-13 evidence standard it itself authored. |
| D3 | Breadcrumbs + aria-current/current-state in chrome (§4.6, NAV-2/3) | ADOPT | ADOPT | ADOPT | ADOPT | ADOPT (condition: crumb labels = dictionary names — accepted) | **ADOPTED 5–0** |
| D4 | Quiet-conversion modules + caps (§6) | ADOPT | ADOPT | **ADAPT (veto on 2 sub-items)** | ADOPT | ADOPT | **ADOPTED as adapted** — QA struck the checkout-page module + the day-7 second reminder (§6.4). *Sales dissent preserved:* the confirmation bump should sit higher on its surface; overruled by R-5's subordinate-weight rule — "the receipt is a service surface first" (QA), S&M's position recorded for the Phase-3 data review. |
| D5 | Home Base first-viewport spec (§3.2) | ADOPT | ADOPT | ADOPT | ADOPT | ADOPT (condition: identity copy from approved lines only — accepted; HB-3/HB-5 wordings route through MR) | **ADOPTED 5–0** |
| D6 | Find-by-goal router now; global search post-launch on data (§4.8) | ADOPT | **REJECT** | ADOPT | ADOPT | ADOPT | **ADOPTED 4–1** — *Sales dissent preserved:* "buyers search; a store without search asks them to browse our org chart." Answered on the record: a bad index is worse than a good router, the library search already covers owned content, and Phase 3 re-decides on real query data. |
| D7 | Recommendation honesty rules (fit labels, prices in-module, suppression, 30-day dismissal) (§6.3) | ADOPT | ADOPT | ADOPT | ADOPT | ADOPT | **ADOPTED 5–0** |
| D8 | Cert-page PLUS block in PS-10 form (QC-3, cures B-7) | ADOPT | ADOPT | ADOPT | ADOPT | ADOPT | **ADOPTED 5–0** |
| D9 | Navigation form: top tabs web · bottom nav app · side nav rejected · hub law + 2-tap flagship limit (§4.9) | ADOPT | ADAPT (member-area side rail — falls at P1, §4.9) | ADOPT | ADOPT | ADOPT | **ADOPTED as adapted** — Architect's condition accepted: every hub renders its children as named doors, machine-censused in the QA pipeline (a hub whose children aren't doors is a finding, not a style). |

**Review-seat sign-offs (added by Eric's ~9:43 PM brief):**
- **Website/App Designer** — *Signed, with one condition:* the visual system carries this design (palette discipline, one card anatomy, the energy layer dosed as specified). Condition: the mobile certbar must never wrap past two rows — if a future rank forces a third, the certbar pattern gets redesigned, not stretched. Wow, as defined in §7, is graded on Clean/Makes Sense at every panel; I accept that measure.
- **Website/App Architect** — *Signed, with one condition:* route integrity holds — every door in this record resolves to a route that exists, and every route a flagship lives on has a door (the §9/D9 census condition). The IA absorbs ranks 11–24 through the certbar + dictionary pattern; the Bureau console, when it comes, enters as a territory behind the officer door, not as new chrome. State rule acknowledged: home navigation is state-preserving by architecture, and Phase 1/2 tests must prove it, not assume it (§8.4).

**Manager's recommendation (Coordinator):** adopt this record as the Doctrine Audit's design companion and the member-home wave's navigation contract. It changes no price, no claim, no launch date. It makes the site make sense the way Eric ordered — a visitor always knows where to click, where it takes them, and why the thing being suggested is being suggested — and it keeps the selling where our evidence says selling works: at the end of the visitor's own work, in the open.

---

## APPENDIX A — COMPLETENESS CENSUS: the talked-about-elements register

Eric's charge (~9:43 PM): *"anything else we have talked about that should be there. Get everything we can there."* Every element ever directed or discussed for the site/app, dispositioned. **PRESENT + doored** (verified tonight or per the cited standing record) · **PRESENT but buried** (routes to the Doctrine Audit) · **ABSENT by ruling** (the ruling cited — a decision, not a gap) · **ABSENT by sequencing** (ranked/triggered, cited) · **ABSENT unexplained** (a finding). Nothing talked-about is silently missing: the last category has exactly one entry, and it was already on Eric's plate.

| Element | Disposition | Note / authority |
|---|---|---|
| Test help / quizzes / tests / exams (Eric's homepage census) | PRESENT + doored | Samples, timed tests, Exam Sim, practice systems — cert pages + Play & Practice |
| Flashcards | PRESENT + doored (static/app) · buried (webapp, B-5) | Webapp door = library decks (fix-pass label); B-5 cure in Phase 1 |
| Fun games + interactive games | PRESENT + doored | Play & Practice hub, track games, Spot the Violation; webapp names-without-door = B-4 |
| Interactive learning (Lab) | PRESENT · buried in part (B-2, B-6, NAV-1) | Phase 1 cures |
| AI Tutor (Ask the Desk) | PRESENT · buried on static (B-1) | Named cert-page block, Phase 1 |
| 15-Q free samples per cert | PRESENT + doored | Eric's ruling; position 2 on cert pages |
| QOTD + PLUS archive | PRESENT + doored | Archive start date printed honestly (Oct 16, 2026, never backdated) |
| Practicals hub + skill sheets | PRESENT · hub buried (B-3/NAV-9) | Phase 1 dooring cure |
| Profession hub + Hiring Road | PRESENT + doored | Pre-cert door built (fix pass dcd8787) |
| Officer door + Officer Development Library (free) | PRESENT + doored | B-12 PASS; OFF-1…10 |
| Mental Health Corner + Help Now | PRESENT + doored | Charter-sealed; the control case (B-13 PASS) |
| Glossary (member-locked) | PRESENT + doored | Footer + 58 pages (B-14 PASS); favorites stranding = NAV-11 |
| Code calculators (member-gated) | PRESENT + doored | Chrome disagreement = NAV-6 |
| Study plan | PRESENT | `study-plan.html` + CountdownPlan (rank 10) |
| Profile / Library | PRESENT · split on webapp | P1 ADAPTED consolidation, §4.7 contract |
| **Purchase history** | **ABSENT by sequencing** | Exists nowhere (Profile–Library census); P1 Phase A, post-launch wave 1 — item/date/status only; amounts never stored (LS is merchant of record) |
| Desk Marks ("service record") | PRESENT + doored | Shipped all surfaces; "rank" language REJECTED unanimously by the P2 lanes — training record, never a rank |
| Badges-for-discount / achievement currency | **ABSENT by ruling** | Retention Slate + MDOC R-5: "Marks are competence marks, never currency" — Eric's overrule is the only path (not re-asked here) |
| Today's Mission · Due at the Desk · Miss Deck · Run Autopsy | PRESENT | Retention Top 5, signed off |
| Score-interpretation block on graded end screens | PRESENT | Rank 10, all three surfaces |
| Exam-date countdown (CountdownPlan) | PRESENT | Zero prediction claims (Desk Check language) |
| Account deletion + own-data export | PRESENT | TDOC-9; deletion cascade-verified |
| BYOB picker | PRESENT + doored | Guardrails print (Career Track warning, All-Access nudge) |
| Exam Room Kits ($169 ×2) | PRESENT + doored | B-10 adequate |
| EMT Voucher Bundle + reveal UI | PRESENT | JIT fulfillment; reveal server-side only |
| Crew packs (5/10 seats) | PRESENT + doored | `/products#crew`; Guide crew = quotable, never printed (P-2 ruling) |
| Class Pass ($29/head) | **ABSENT by sequencing** | Ruled final (P-1) incl. counted-redemption ship gate; builds with its wave |
| Sprint Challenge | PRESENT as waitlist copy · product not live | "First cohort forms at 10 seats"; no leaderboard promise (law) |
| Referral program (friend code + $10 credit) | **ABSENT by trigger** | Roadmap, Arc E trigger (MDOC D-11) — not shipped, by ruling |
| Bureau Plan console | **ABSENT by ruling** | Post-launch; Bridge package (built) is the launch condition; ED-5 assessment gates the console |
| Community forum / social area (A6) | **ABSENT by ruling** | Eric's four un-park conditions unmet; hub-and-spoke (HereToHelp@ → team) is the operating model |
| Leaderboards / XP / peer challenges | **ABSENT by ruling** | VDOC rejection (Trust dissection reaffirmed) |
| Subscriptions | **ABSENT by ruling** | Term-locked PLUS affirmed by Eric Oct 18 ~9:21 PM + five revisit triggers adopted |
| Downloads of paid content | **ABSENT by ruling** | Single-user license law; study online, server-checked |
| CE / CAPCE claims | **ABSENT by ruling** | Not accredited; never printed |
| AI-generated questions / AI debrief | **ABSENT by ruling** | Trust NOT-do #4 + VDOC; AI-scenarios V3/V4 adopted-path is post-TDOC-1 sequencing, not a surface today |
| Spanish glossary (CP-3) | **ABSENT by sequencing** | Rank 17 |
| Audio QOTD / Ears On | **ABSENT by sequencing** | Rank 16 test-first slice may precede; FG-28 audio gate stands |
| Android app (Play) | **ABSENT by sequencing** | Readiness pack complete; consumption model final; closed test starts after domain live |
| iOS app | **ABSENT by ruling** | Deferred to first monthly review (30 days of device data) |
| Working Heart (Lab) | PRESENT but DORMANT by design | Zero heart content shipped; content is Eric-pass-gated |
| Learning Loop | PRESENT but DORMANT by design | Activates at go-live (migration 0007) |
| First Reader Program | PRESENT (program, off-site surface) | The lawful proof engine; Codie is its first fruit |
| Guardian orphan welcome | PRESENT | EMT surface only, wording Eric-approved |
| Merch / shirt line | **ABSENT by sequencing** | MM-1 packet at Eric's gate (designs · ~$108 samples · wear verdict); listings post-launch, slate order (tab kits first) |
| Code-book tab kits (BX-7) | **ABSENT by sequencing** | Slate #1; first step is Eric's accuracy pass on the Tab & Find map |
| **Scoped access-extension guarantee (R-4)** | **ABSENT unexplained — BY DESIGN, awaiting Eric** | The register's one open item: recommended by the Sales lane, parked in the Brand Playbook, routed to Eric twice, prints nowhere until he rules. Not a defect — a decision in his queue, recorded here so it is never silently missing *or* silently shipped. |

*Register compiled from: Eric's Oct 18 homepage census charge · the Placement Doctrine inventory · the Audience Panel Round (N1–N7) · the Trust Laws dissection · the funnel/two-audience/license laws · the Profile–Library census · the Next Cycle Convergence ranks. Any element a future round surfaces that is not on this register enters it with a disposition in that round's record — the register is a standing artifact, refreshed at each monthly review (Finance & Admin's records custody + the Keeper's digest carry the clock).*
