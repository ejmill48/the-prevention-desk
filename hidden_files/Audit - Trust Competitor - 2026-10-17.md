# Audit — Trust & Competitor Benchmark — 2026-10-17

**Team:** Trust & Competitor Benchmark (new team, eyes-only — no source edits).
**Method:** cold-buyer walk of the baked views (`~/workspace/tmp-build/views/visitor|member|plus|app`),
the webapp source, and today's Phase-2 fix state in source. Competitor facts come ONLY from
`files/EMT-FF1 Superiority Audit - 2026-10-17.md` and `files/Competitive Run-Through - 2026-10-17.md`
(both live-walked Oct 17, 2026); competitor numbers are their own printed claims, labeled as such.
**State caveat that frames everything below:** git HEAD is the Oct 17 PM integration commit;
the Phase 2 fixes (Design + Conversion) and the Coordinator's F-A kill are in SOURCE, uncommitted,
and the baked views still predate them. Where source and bake differ, both are stated — a visitor
only ever meets the bake/deploy, so the bake is the shipped truth until the integration build runs.

## Score: 10 / 15

| Slice | Score | One-line verdict |
|---|---|---|
| Eye-catching | 3 / 5 | Strong words, no pictures: a confident text-only storefront in a category that sells with faces, mockups, and stars. |
| Trust | 4 / 5 | The most honest storefront in its category — trust is built into the copy architecture; the leaks are unfinished-launch artifacts, not character. |
| Competitive standing | 3 / 5 | Wins the arguments a thoughtful buyer checks second (accuracy, rationale, edition currency, one-time math); loses the numbers they check first (bank size, reviews, TEIs). |

## 1. Eye-catching — first 10 seconds, per surface

**Static site home (bake):** the headline lands — "Pass the exam. Work the code." over a
credential-dense lede (18+ years, 14 teaching) and a free-sample CTA with "Free, no card" at
~12% of page text. But the eye meets FOUR chrome bands before the headline (app promo banner,
masthead, nav row, tabs + cert bar), and there is not one image on the page — measured:
**0 `<img>` elements on the home page and 0 across the entire baked site**. The brand's
signature heat-gradient bar was, until today's Design fix, literally invisible (flex-collapsed
pseudo-element; fix verified in source `styles.css:439`). In source, the Question of the Day now
sits directly under the hero (Conversion fix), so post-bake a visitor can ANSWER a real question
inside two screens — the strongest honest hook this Desk owns. Webapp hero is the best first
screen of the three: free/no-card + "$59 once — no subscription" + a Desk Check card inside the
hero (source `app/page.tsx:39–43`).

**Static app home (bake):** welcome line + Eric's mission sentence + three persona doors
(academy / EMT class / switching) — genuinely warm, and the doors speak to real anxieties.
Against that: the same zero imagery, a hero mission line that rendered at 1.4:1 in the bake
(invisible; fixed in source today), and a consumer home that ends in a "For investors &
partners" section (see §2 leak T-5).

**Webapp:** cleanest composition (and the only surface whose og:image resolves absolute, via
`metadataBase`). Still text-only on the landing — no product face anywhere.

**Verdict:** eye-catching in language, plain in pictures. The Design Critic's category gap is
the ceiling: Pocket Prep and Limmer SHOW the product (device mockups, UI, star furniture);
we ask the visitor to read ours. Blockers to 5/5: (a) a real imagery/screenshot program,
(b) chrome-band compression so the headline starts higher on a phone, (c) the re-bake that
makes today's fixes visible at all.

## 2. Trust — would I hand this site $59?

**Yes — after the free sample, which is exactly the order the site is built to sell in.**
The trust chain, walked as a cold buyer:

1. **Proof before payment.** The 15-question sample is playable on the page, no card, with
   CODE CHECK citations and why-each-wrong-answer-is-wrong rationales. The diagnostic then
   NAMES my weakest domain before asking for money (both end-screen branches; the unsaved
   branch gains the personalized Fix CTA in today's source fix).
2. **Real runs, labeled as ours.** Published sample weak-spot reports are genuine internal
   runs of the live samples, captioned as sample reports — evidence, not testimonials.
3. **The honest-start card.** "⭐ Why are there no reviews on this page? Because nobody has
   bought anything yet…" — present on products (site + webapp) with the First Reader Program
   as the legitimate path to real ones. In a category plastered with brand-reported star
   counts, this card converts the absence of reviews into the loudest honesty signal on the page.
4. **Accuracy you can check in 30 seconds.** Per-cert accuracy blocks cite checkable facts
   (the §113.2-not-§111 renumbering; NFPA 1010 (2024) vs a competitor's 2018 codes), and the
   CFI page leads with the June 30, 2026 closure and routes new candidates AWAY from a product
   we sell to the Desk List. A store that talks you out of the wrong purchase earns the right one.
5. **Money terms at the moment of doubt.** Refund line under every checkout button; delivery
   model stated above it ("lands in your account library — study online"); PLUS discount
   math printed to the cent; the EMT break-even line ($59 once vs $15.99/mo, ~3.7 months)
   does the competitor comparison FOR the buyer, with the competitor's real price.
6. **Named, reachable humans (without a personal name).** Credentials are specific and
   checkable in kind (NFPA/ICC certified inspectors and instructors, 18+ years, 14 teaching),
   and HereToHelp@thepreventiondesk.com appears in the footer, products, one-pager, and crew
   calculator on the webapp. The dated "Verified Oct 17, 2026" small print on the CFI banner
   is the kind of detail scammers never bother with.

**Trust leaks (every one found, in order of damage):**
- **T-1 (bake, HIGH until re-bake):** the baked products page still carries the killed line
  "Built and proven by inspectors who sat the same exams" on the FI-II Exam System card
  (bake line 30; source count now 0). Anyone Eric demos the baked preview to TODAY meets a
  claim we have already judged unmakeable. The next integration build closes it; until then
  the bake, not the source, is the liability.
- **T-2 (by design, pre-launch):** every buy path ends at "Checkout opens the day the store
  launches." Honest, and the Desk List capture softens it — but it is also the single largest
  trust friction on the site (Competitive Run-Through scored our checkout 2/5 for this).
  A skeptical visitor reads candor; a hurried one reads vaporware. Only the sitting fixes this.
- **T-3:** static og:image is a RELATIVE URL (`content="og-image.png"`, verified in the baked
  home) — the excellent 1200×630 share card may silently not render when the link is shared,
  and shared links are how this store gets discovered. (Webapp is fine: metadataBase resolves
  it absolute.) One-line generator fix, already handed to the Coordinator.
- **T-4:** "Your PLUS price: $89.10" addresses visitors as members they aren't (bake + source;
  Conversion Proposal 2 fixes the wording, unapplied). Small, but it is on the money cards —
  exactly where wording sloppiness costs belief.
- **T-5 (app, in source):** the consumer app home carries a "For investors & partners —
  pre-revenue startup" section. A candidate deciding whether to trust the Desk with $59 does
  not need to read that the company has no revenue yet on the product's own home screen; the
  pitch page exists for that audience. Conversion Proposal 3, unapplied.
- **T-6 (app, in source):** app home prints "Bundles save 31–47%" while the ruled house
  labels are 30/30/40/45 — a numbers inconsistency a careful buyer (our exact buyer) can catch
  by comparing two of our own pages. Truth-in-numbers is our whole pitch; our own numbers
  must agree with each other everywhere.
- **T-7:** no physical-world anchor anywhere public (by Eric's rule: email only, PO Box in
  email footers). Correct for privacy, and the WA license/UBI will exist — but until the
  license is issued and (optionally) referenced, the site asks for card-adjacent trust with
  an email address as its only address. Acceptable; worth knowing it is the posture.

**One-line trust verdict:** I would pay the $59 — the site proves competence before asking
for money and refuses three separate chances to lie to me (reviews, the CFI closure, the
checkout note) — but I would pay it noticeably faster after the sitting, when the buy button
actually buys something.

## 3. Comparison — us vs the successful five (competitor figures are their own printed claims, Oct 17, 2026)

| Dimension buyers compare | Prevention Desk | Pocket Prep | Limmer EMT PASS | MedicTests | BGR (FF-I) | Virtual Fire Academy (CFI) |
|---|---|---|---|---|---|---|
| Price model | One-time $59/$99; PLUS terms $39/$65/$89; break-even vs subscription printed | $15.99/mo subscription | $32.99 one-time | $34/mo (landing hides price) | $85.99–$109.49 one-time | $495 course (1030 CFI) |
| Bank size (claimed) | 50 per cert — stated plainly, incl. "50-question bank" chips | 2,000 EMT; 1,000 FF I&II combined | 700 + two 120-Q exams (FAQ says 500 — their own conflict) | 4,000+ (sign-up) / 10,000+ (landing) — their own conflict | 1,060 | ~40 hrs + 100-Q timed final (course, not a bank) |
| Free trial of the real thing | **15 playable Qs on the page + diagnostic naming the weakest domain — best in this table** | Free tier in-app, unquantified on page | None visible | Free-trial framing | **None** | None |
| Readiness verdict | **Desk Check** — published standard, 5 pace states, "pace, not a promise" | Level Up modes, no named verdict | **Predictive Scoring™** — named, trademarked, hero-placed | National Registry Simulator™ | None | "86% pass first time" (brand-reported claim) |
| Exam-format fidelity | MC only today; timed full-bank runs; **no TEIs, no CAT mode (never claimed)** | MC modes + mocks | **All TEI types, 2026-updated** | Call Simulator + AI tutor (M.A.C.K.) | 4 timed exams | Course + practicum roadmap |
| Proof on the surface | Real-run sample reports + honest-start card; **zero reviews (by integrity)** | 7,100 five-star / 4.8 avg printed (brand-reported) | Testimonial wall, named pass stories | 4.8/5 ~2,028 app reviews; testimonial wall | **None at all** — and still sells | Completion certificate + **40 CEU hours** |
| Guarantee headline | 14-day refund if never accessed — real, but written as policy, not a headline | Pass Guarantee (3 extra months) | None printed | Extend-or-refund up to 90 days | None | Not stated in the walk |
| Edition currency | **NFPA 1010 (2024); current NREMT domains; 2021 IFC/IBC + IFSTA 9th (adjudicated Oct 17)** | Not edition-stated on listings | 2026-exam updated | Not stated | FI-I 2024, but their **FI-II still 2018 codes** | Re-based to NFPA 1030 (2024 set) — moved the same week we verified it |
| App presence | PWA (installable, offline) + webapp; **no store listing yet** | Native app, store reviews at scale | App (3.9★ Play) | App (4.8/5) | Dated web storefront | Web course |
| Support / contact | Named email on footer, products, one-pager, crew flows | Brand-scale support machinery | Publisher (LC-Ready/Limmer Ed) | Funnel support | Minimal | Course provider |

**Where we WIN, plainly:** the free diagnostic (nobody else hands a cold visitor a played
sample + a named weakness for $0, no card); rationale depth as a printed standard (why right +
why each other answer fails, with the CODE CHECK citation); edition currency; one-time-price
math argued openly against the category's subscription default; and honesty signals no one
else in the table can copy without changing their business (honest-start, CFI closure routing).

**Where we LOSE, plainly:** countable scale (50 vs 700–2,000+ EMT and 1,060 FF-I — the first
number a comparison shopper reads; expansion waves are drafted but gated on Eric's accuracy
pass); exam-format fidelity (TEIs + CAT vocabulary is becoming the category default; our TEI
engine is queued, and we correctly claim none of it yet); surface proof (reviews: 0 vs their
thousands — the First Reader Program is the only honest road and it starts at first revenue);
a guarantee headline (ours exists as policy only; a scoped guarantee is Eric's PARKED call);
VFA's credential-adjacent value (CEUs + certificate + a live 1030 CFI course at $495 while
our CFI (1030) line is a post-launch build — they are selling today in the desk Eric most
wanted to own); and department buying machinery (Bureau Plan ruled but post-launch).

## 4. App readiness verdict

**Functionally ready as a PWA; not yet store-ready — and it was never supposed to be until
the domain is live.** Evidence: manifest is correct post-App-Excellence (192/512 + generated
maskable-512, standalone, correct theme/paper colors); service worker precaches the practice
stack incl. diagdata/checks/analytics + icons; automated tests **41/41**; the demo carries the
full tier model (visitor/member/PLUS locks mirror the site), the diagnostic gate, flashcards
with keyboard support, and the readiness dashboard. Offline study of member content is real.

**Missing for store launch (all known, all sequenced):** thepreventiondesk.com live →
Google Play developer account ($25, Eric's tap) → TWA wrap + signing → store listing assets.
No technical blocker; it is a calendar dependency on the sitting, correctly ordered last.

**App-only gaps a cold buyer would feel:**
- A-1: the "For investors & partners" section + "Bundles save 31–47%" line on the consumer
  home (T-5/T-6 above) — both still in app source, both already proposed fixes.
- A-2: double brand bar (app promo strip + header) eats the first phone screen (Design
  hand-off; merger proposed, not built).
- A-3: the app is a local/demo account world (progress in local storage under
  `prevention-desk-progress-v1`) — real accounts live in the webapp. A buyer who installs
  the app first and buys in the webapp second must find their purchases reconciled; the
  library story is straightforward inside each surface, and the cross-surface handoff is
  the thing the E2E audit's test logins exist to prove. Flagged, not failed here.
- A-4: pitch.html's honest pre-revenue framing is correct for investors and would be a
  trust leak if a consumer wandered in — it is one tap from the app home via A-1's section,
  which is the actual problem; the page itself is fine where it belongs.

## Blockers to full marks (consolidated)
1. **Re-bake + commit the Phase 2 sources** — until then the deployed artifact still shows
   an invisible heat bar, invisible hero text, the FI-II-led products shelf, and (T-1) a
   claim we have already retracted in source. (Coordinator integration step.)
2. **Imagery program** — product-face screenshots/mockups (webapp hero slot first); zero
   `<img>` is the eye-catching ceiling.
3. **The sitting itself** — checkout that checks out (T-2) is the largest single trust unlock.
4. **Bank growth + TEI engine** (post-Eric-review waves) — the competitive numbers gap.
5. Small copy truths: T-4 pronoun, T-6 bundle %, T-3 og:image absolute, A-1 investors section.
6. Reviews arrive only the honest way: First Readers after first sales. No shortcut exists
   that this brand survives taking.

**Final word:** eye-catching 3, trust 4, standing 3 — **10/15**, with the unusual property
that most of the missing points are already fixed in source or already scheduled (sitting,
waves, First Readers) rather than undiscovered. The Desk's problem is not that a buyer
wouldn't trust it; it's that the buyer meets a plainer, smaller-numbered storefront first —
and the fixes for that are content and time, not character.

---

# RE-SCORE — 2026-10-17 (fresh reviewer, post-fix-round bake)

**Basis:** fix round integrated at commit `6004446` (BUILD OK); baked views in
`~/workspace/tmp-build/views/` are FRESH. This re-score judges the BAKE — the artifact a
visitor actually meets — not the source. Method: the original audit's five named defects
were each grep-verified against the bake, the surfaces were re-walked cold, and every
remaining cap was classified as **still broken** (a defect we control now) vs **still
capped by strategy/time** (a ruled sequencing or asset decision, not a defect).

## Verification of the named kills — all five CLOSED in the bake

| Original finding | Bake evidence (Oct 17 re-score) | Status |
|---|---|---|
| T-1 "Built and proven by inspectors who sat the same exams" on the FI-II Exam System card | `grep -R "sat the same exams"` across ALL baked views: **NONE**. "Built and proven": **NONE**. The FI-II System card in the bake now ends at the canonical "…personal weak-spot report." | ✅ Closed |
| T-3 static og:image relative (`content="og-image.png"`) | Every og:image in the bake is the single absolute value `https://thepreventiondesk.com/og-image.png` (visitor/member/plus/app, de-duplicated census). No relative instance remains. | ✅ Closed |
| T-4 "Your PLUS price" addressing visitors on money cards | `grep -R "Your PLUS price"` across ALL baked views: **NONE**. Replacement verified live on visitor cards: "PLUS members pay $53.10 / $89.10 / $168.30 (10% off)". | ✅ Closed |
| T-5 app consumer home "For investors & partners" section | Section text: **NONE** in baked `app/`. What remains is the nav/footer link to `pitch.html` — the separate investor page, where that audience belongs (original A-4 explicitly cleared the page itself). The consumer home no longer carries the section. | ✅ Closed |
| T-6 app "Bundles save 31–47%" vs ruled 30/30/40/45 | `grep "Bundles save"` and `grep -E "31[-–—]47"` across the bake: **NONE**. Baked app pricing now prints the house math: "Pairs save 30%, the four-packet Career Track saves 40%, and All-Access saves 45%." Our own numbers agree with each other again. | ✅ Closed |

**The bake/source split — the original audit's #1 framing risk — is closed.** The Phase 2
design/conversion fixes are visible in the artifact, verified below, not just in source:
the heat-bar fix is in baked CSS (`header::after{position:absolute…}` present); the home
QOTD sits directly after the hero in baked `visitor/index.html` (hero ≈ byte 4,090,
`homeqotd` ≈ byte 5,264 of 20,402); the products page now leads with "Shop by track"
(≈15% of visible text) ahead of the FI-II shelf (≈34%); the games hero and app demo hero
no longer carry the invisible inline slate text; the app home mission line renders via
the `.hero .missionline` rule; cert pages carry the personalized Fix CTA in BOTH
end-screen branches (2 occurrences per cert page in the bake); the baked link-color
system (`color:var(--ember-d)`) is present.

## Re-score: 11.5 / 15 (was 10 / 15, Δ +1.5)

| Slice | Was | Now | Δ | One-line verdict |
|---|---|---|---|---|
| Eye-catching | 3 / 5 | **4 / 5** | +1 | The intended design finally reaches the visitor: signature bar renders, hero text is legible, and a real question is answerable inside two screens. |
| Trust | 4 / 5 | **4.5 / 5** | +0.5 | Every defect-class leak on the original list is closed in the bake; the remaining half-point is launch state, not honesty. |
| Competitive standing | 3 / 5 | **3 / 5** | 0 | Nothing a copy/bake round could move: the gaps are bank numbers, TEIs, reviews, and a competitor's live course — all time/strategy. |

### Eye-catching 4/5 — what the fixes bought, and the hard ceiling
The re-bake converts three invisible/inaccessible assets into visible ones: the
heat-gradient signature (was flex-collapsed to nothing), legible hero text on games /
app demo / app home (was 1.1–2.4:1), and the QOTD hook promoted under the hero — the
strongest honest first-screen move in the comparison set, now actually in front of a
visitor. Products opens with Eric's mains instead of the FI-II shelf. **What still caps
it at 4:** measured **0 `<img>` elements across all four baked views (visitor, member,
plus, app)** — Pocket Prep and Limmer still SHOW the product (device mockups, UI, star
furniture) while we ask visitors to read ours; and the four chrome bands before the
headline were tightened on mobile, not merged. Both are the known imagery/IA program,
not defects this round introduced or could close.

### Trust 4.5/5 — no defect leaks remain; the residue is launch state
T-1, T-3, T-4, T-5, T-6: **all closed in the bake** (table above). The honesty
architecture re-verified intact in the bake: the honest-start card ("Why are there no
reviews on this page?") is present on site products and app pricing; no star counts or
review numbers are printed anywhere in the bake; the accuracy block still cites the
§113.2 renumbering. **The missing half-point is not a defect:** (a) checkout still ends
at "Checkout opens the day the store launches" (verified in baked buy.html) — honest,
and only the sitting closes it; (b) zero reviews — the First Reader Program starts at
first revenue, by integrity, not by oversight; (c) no public physical-world anchor —
Eric's email-only privacy posture, a ruled trade-off. A cold buyer today meets a
storefront with nothing false left on it; they just can't complete a purchase yet.

### Competitive standing 3/5 — unchanged, and honestly so
Every loss from the original table stands, because none was fixable in this round:
bank size **50/cert vs Pocket Prep 2,000 / Limmer 700 / BGR 1,060** (baked copy still
states the 50-question bank plainly — the expansion waves are drafted but gated on
Eric's accuracy pass); **no TEIs, no CAT mode** (correctly unclaimed; engine queued);
**reviews 0 vs competitors' thousands** (First Readers is the only honest road);
guarantee still written as policy, not a headline (Eric's PARKED call); **VFA still
sells a live NFPA 1030 CFI course at $495** while our CFI (1030) line is a ruled
post-launch build; Bureau Plan still post-launch. Surface polish improved (numbers now
agree across surfaces; the mains lead the shelf), but polish does not move standing
against countable scale.

## Still broken vs still capped — the honest ledger

- **Still broken: NOTHING on this slice's original defect list.** All five named kills
  verified absent from the bake; the bake/source split itself is closed.
- **Still capped by strategy/time (not defects):** zero imagery (asset program);
  bank-size numbers (waves behind Eric's review); zero reviews (First Readers, needs
  first revenue); VFA's live 1030 course (our CFI (1030) re-base is ruled post-launch);
  closed checkout (the sitting); chrome-band merger (structural IA, proposed, unbuilt).

**Updated one-line trust verdict:** I would pay the $59 — and now nothing on the page
makes me hesitate about the Desk's honesty; the only thing between me and paying is
that the store hasn't opened yet, which the page itself tells me plainly.
