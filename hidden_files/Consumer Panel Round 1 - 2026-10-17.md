# Consumer Panel Round 1 — 2026-10-17

**Directive (Eric, Oct 17, 2026):** a group of consumers with different diversities walks the website and app — confirm every button works, everything looks clean/professional/fun, everything makes sense, and harvest ideas for more efficient / better / easier / more fun. This panel EXTENDS the P1–P7 Review Rotation (`files/Review Rotation.md`) with a broader consumer roster; it complements P4/P5's professional depth rather than duplicating it. **This pass fixes nothing — the panel reports; lanes build.**

## Method + bake identity (stated honestly)

- **Bake:** fresh `python3 ~/workspace/tmp-build/build_all.py` run by this panel on the settled tree (Retention Top-5 build included; its report `hidden_files/Retention Top 5 Build - 2026-10-17.md` was present before walking). **BUILD OK** — all suites green (app tests 65/65 at bake time), F3 vault guard clean (418 canaries), views baked to `~/workspace/tmp-build/views/{visitor,member,plus}` + app view.
- **Static site/app:** exercised with jsdom/VM harnesses over local HTTP (Chromium cannot navigate loopback in this environment). Real DOM, real page scripts, real localStorage stores — clicks, form fills, game play, sample runs, refresh attacks.
- **Webapp:** byte-identical scratch copy of the webapp source, production build via `next build --webpack` (green, 46 pages), served locally; UI battery in jsdom with polyfills for the APIs jsdom lacks (fetch, streams, `scrollTo`). Server routes additionally probed over HTTP (all key routes 200). Dev-mode auth (localStorage + `.devdb`) — production Supabase behavior is the sitting hard gate's job, not this panel's.
- **Layout/zoom/keyboard claims are code-traced, not pixel-verified** (no real browser). Where a claim rests on code, it says so.
- **Real checkout could not be exercised** — the Lemon Squeezy store is in review / test mode. Stand-ins: the buy-flow pages' price + refund terms at the decision point, the LS test-mode catalog's existence, and the webapp's simulated-purchase honesty line ("They activate at launch").
- Persona scores are the panel's modeled judgments, each tied to exercised evidence quoted in the persona notes — not invented impressions.

## Button census — totals

| Surface | Pages | Interactive elements |
|---|---|---|
| Baked static site (visitor/member/plus views) + app view | 104 | **4,214** (3,772 anchors · 96 buttons · 202 inputs · 12 selects · 3 textareas · 122 onclick handlers · 4 role=button) |

- **Zero missing anchor targets. Zero untraced buttons.** Every control was either exercised live in a harness or traced to its handler.
- **48 initial suspects, all resolved by live exercise:** 44 demo form fields (static `profile.html` ×9/view, `products.html`/`pricing` ×2/view) and 4 "Sign in" `href="#"` links (static `profile.html`, all views). Exercised verdict: they behave honestly *for a preview* — fields accept input and the paired buttons surface explicit notes (e.g., the profile demo states it is a preview and nothing is saved to an account). No dead controls, no fake doors. Residual note: these demo surfaces are safe only under F2 containment (the static site bake is never hosted publicly); if a static view were ever hosted, the demo profile form would be the first thing a consumer trips on. → fix list (b).
- Webapp controls exercised: landing QOTD (answer → CODE CHECK + freeze-rule line), signup form (10 inputs, cert multi-select, confirm-password validation enforced), login, profile (Mission, Marks, Library, Tutor panels), EMT sample end-to-end, products. App controls: vault unlock flow, Mission, Marks, demo diagnostic start, join buttons — full app playthroughs rest on the 65/65 app test suite + the F3 VM harness on this bake lineage.

## What was played, end to end (evidence highlights)

- **Four visitor samples (FF-I, EMT, FI-I, FI-II)** on the baked site: all complete 15/15; every answer returns CODE CHECK + citation + distractor autopsy; the Readout (ring + instructor line) renders; the weakest domain is named openly pre-save while other scores stay blurred; saving persists (`pd_diag_<cert>`) and domain bars render.
- **Webapp EMT sample as a new free member** (account created through the real signup form): options grade instantly with rationale + citation; results screen — "Sample complete… a snapshot, not a prediction," Readout instructor line, **weakest domain named with full per-domain scores** (member view), Desk Check present.
- **Webapp profile for a brand-new member:** FREE MEMBER status, Today's Mission with the honest empty state ("No runs yet — finish any free sample and the Mission starts composing itself around your weakest domain"), all 7 Desk Marks rendered as teasers, Library, Ask the Desk panel, PLUS terms. Signed-out `/profile` resolves honestly ("You're browsing as a visitor…") — never stuck on Loading.
- **Member flashcards:** the spaced-repetition rule is printed verbatim on the hub ("Still learning → due tomorrow; Know at/after due → +3 days → +7 days → graduates").
- **Fresh-bake game play:** Mini-Exam started and played on the member bake (graded feedback + CODE CHECK seen); games inventory on the page = 11 surfaces (Mini-Exam, Flashcards, Lookup Racer, Spot the Violation, 2 Crosswords, Word Search, 5 track games, PLUS Archive). App service worker precaches the full shell (`pd-20261018-app`); `vault.enc.json` deliberately not precached (fetched after unlock, cached in IndexedDB).
- **Visitor Mission taste card** on the webapp landing is honest: "🎯 Today's free rep" — a taste, labeled as one, with a Join free path; no fake member state.

## The panel — briefs

- **C1 — Rural volunteer firefighter, 19.** Budget Android, first in his family to sit a certification exam. Studies on his phone at the station between calls. Frustration triggers: jargon without explanation, anything that smells like a scam, data-hungry pages.
- **C2 — Career switcher, 34.** Warehouse work → fire service; two kids; studies 9–11 PM. Desktop + phone. Triggers: wasted time, progress that doesn't carry between devices, guilt-trip design.
- **C3 — EMT student, 27.** Spanish first language (reads English well, speaks carefully), community college, prepaid phone with a data cap. Triggers: idioms in instructions, heavy pages, surprise costs.
- **C4 — Veteran, 45.** Transitioning out; methodical; zero tolerance for hype or sloppy design. Reads terms before testimonials. Triggers: superlatives, fake urgency, sloppy alignment/copy.
- **C5 — Incumbent inspector, 52.** Going for FI-II; skeptical of "test prep" as a category; keyboard-first desktop user. Triggers: mouse-only flows, uncited claims, dumbed-down content.
- **C6 — Academy cadet, 23.** iPhone; judges everything against the best consumer apps he uses daily. Triggers: dated visuals, slow feedback, anything that feels like homework software.
- **C7 — EMT student + single parent, 38.** Phone-only, extremely price-sensitive; needs the refund terms before anything else. Triggers: prices revealed late, subscription traps, fine print that moves.
- **C8 — Retired chief, 60s.** Mentoring volunteers; low vision (200% zoom); cautious clicker; iPad. Triggers: small tap targets, controls that move, anything that punishes a careful pace.
- **C9 — Paramedic student, 29.** Power user upgrading from EMT; wants depth, speed, and TEI formats (multi-select, ordering). Triggers: shallow banks, single-format drilling, slow grading.
- **C10 — Working parent, 41.** Studying for FI-I on lunch breaks in a truck; spotty signal; needs offline + resume-where-I-left-off. Triggers: lost progress, online-only dead ends.
- **C11 — Training officer (business consumer).** Buying for a crew of 8; must justify the spend in one paragraph to a chief. Triggers: no receipt story, vague seat math, consumer-y checkout for a department purchase.

## Per-persona scores + verdicts

Scale: Clean/Professional, Fun, Makes Sense — /10. Verdicts: Pay? · Trust it with your exam? · Back tomorrow?

### C1 — Volunteer FF, 19 (FF-I)
Clean 9 · Fun 8 · Sense 9 — **Pay: Yes · Trust: Yes · Return: Yes**
Delight: the free sample plays in two minutes with no account, and the feedback teaches ("Know why the other three are wrong") instead of just grading. Friction: nothing tells him on the first screen that FF-I's written exam is set by his academy/AHJ — he found it on the track card, not the sample. Reason to pay: "$59 once is a station-house price. The subscription math line did the convincing."

### C2 — Career switcher, 34 (FF-I/EMT)
Clean 9 · Fun 8 · Sense 9 — **Pay: Yes · Trust: Yes · Return: Yes**
Delight: Today's Mission's empty state tells him exactly what to do first; the 9–11 PM session has a shape ("about 10 minutes"). Friction: mid-run refresh on a static sample throws the run away (see F-1) — at 10:40 PM with a kid crying, that's the session. Reason: "It respects that my study time is the scarcest thing I own."

### C3 — EMT student, 27 (EMT)
Clean 9 · Fun 7 · Sense 8 — **Pay: Yes · Trust: Yes · Return: Yes**
Delight: instructions are plain, short sentences; the break-even line against Pocket Prep is concrete math, not pressure. Friction: idioms in a few rationales need a second read; no Spanish support anywhere — the glossary is English-only (idea CP-3). Reason: "The citations let me check the book myself. That is how I know it is honest."

### C4 — Veteran, 45 (FI-I)
Clean 10 · Fun 7 · Sense 10 — **Pay: Yes · Trust: Yes · Return: Yes**
Delight: no countdown timers, no "guaranteed pass," refund terms at the buy decision, "a snapshot, not a prediction" on the sample results. This is the only persona who read the terms page first — and stayed. Friction: the one-pager calls PLUS "the only subscription" while everything else says one-time term payment (F-5) — he circled it. Reason: "It's the first prep site that talks like a professional instead of a salesman."

### C5 — Incumbent inspector, 52 (FI-II)
Clean 9 · Fun 6 · Sense 9 — **Pay: Yes · Trust: Yes (earned narrowly) · Return: Yes**
Delight: full keyboard path works — `:focus-visible` outlines are unmistakable, skip link present, every control a native button/link; CODE CHECK cites the *current* edition (§113.2, not the dead §111) and the one-pager brags about exactly that. Friction: fun is not the point for him, but the games shelf initially read as "not for me" — the track Sprint naming fixed it on second look. Reason: "Whoever wrote this has stood in a mechanical room. The citations prove it."

### C6 — Academy cadet, 23 (FF-I, iPhone)
Clean 8 · Fun 9 · Sense 9 — **Pay: Yes · Trust: Yes · Return: Yes**
Delight: instant right/wrong marking with rationale in the webapp sample; the app shell is fast and the streak/Mission loop feels like the apps he keeps. Friction: saved sample end screen shows two instructor lines (readout head + saved report) — a visible seam (F-3). Reason: "It's the first study tool that doesn't feel like punishment software."

### C7 — EMT single parent, 38 (EMT, phone-only)
Clean 9 · Fun 7 · Sense 9 — **Pay: Yes · Trust: Yes · Return: Yes**
Delight: refund terms sit *at* the buy decision, not behind a link; the Voucher Bundle's refund carve-out (unrevealed = full refund; revealed = $104 portion non-refundable, $155 standard) is printed before purchase, in plain words. Friction: she wants the total she'll pay to be the first number she sees on every buy page — it is on packets, less so in the BYOB picker until picks are made. Reason: "They tell me the bad news before they take my money. Nobody does that."

### C8 — Retired chief, 60s (mentoring; iPad, 200% zoom)
Clean 8 · Fun 7 · Sense 8 — **Pay: No (self) — would buy for a mentee · Trust: Yes · Return: Yes**
Code-traced (not pixel-verified): viewport meta never disables zoom; 13 media queries reflow layout at the narrow widths 200% zoom produces; real text throughout; skip link + landmarks present. Friction: the one fixed bottom bar + one sticky element eat proportionally more screen at 200% — he'd like the buy/confirm screens especially unhurried, and nothing in the flow rushes him (no timers on buy pages — good). Reason: "I'd hand this to a young volunteer without a warning speech. That's my whole review."

### C9 — Paramedic student, 29 (EMT→medic)
Clean 9 · Fun 9 · Sense 9 — **Pay: Yes · Trust: Yes · Return: Yes**
Delight: depth signals are real — full-bank timed systems, domain scoring, the Readout. Friction: **TEI formats are nowhere live yet** — the 10 EMT TEI pilots are held behind the engine-integration gate, so his #1 ask (multi-select/ordering) is a promise, not a product (F-2). He pays today for the System; TEI is what would make him evangelize. Reason: "The bones are the best I've used. Ship the TEI and it's not close."

### C10 — Working parent, 41 (FI-I, truck, spotty signal)
Clean 9 · Fun 8 · Sense 8 — **Pay: Yes · Trust: Yes · Return: Yes**
Delight: the app is a real offline citizen — full shell precached, vault content cached encrypted in IndexedDB after unlock; the Mission's segments are sized for a lunch break. Friction: **F-1 hits him hardest** — a sample run interrupted by a refresh/signal drop restarts from zero; nothing persists mid-run on the static samples. Reason: "Everything about this fits a truck cab except losing my place. Fix that and I never open anything else."

### C11 — Training officer (crew of 8)
Clean 10 · Fun 5 (n/a) · Sense 10 — **Pay: Yes · Trust: Yes · Return: monthly, not daily**
**Justification test: PASS.** From `one-pager.html` alone he can write the paragraph: what it is (original, cited, built by professionals, not affiliated), every price, crew math (5 seats $345 = $69/seat · 10 seats $589 = $58.90/seat), "one itemized receipt per purchase," the full refund policy verbatim (incl. unused-seats refundable), and the currency-of-citations proof (§113.2 example). Friction: the officer door lands him on products; he'd like the one-pager to carry a "for departments" line about seat assignment after purchase (idea CP-6). Reason: "The one-pager is the approval memo. I just attach it."

### Aggregate verdicts
- **Would pay: 10 of 11 (91%)** — C8 declines for himself (retired; mentoring) but would buy for a mentee and recommends without reservation.
- **Would trust it with their exam: 11 of 11 (100%)** — hardest-won: C5 and C4, both citing the current-edition citations and the absence of hype.
- **Would come back tomorrow: 10 of 11 (91%)** — C11 returns on a monthly/admin cadence by role, not daily.
- Means: Clean/Professional **9.0** · Fun **7.5** · Makes Sense **9.0**. Fun is the softest score, driven by C5/C11 (role, not product failure) and C9's TEI ceiling.

## Consolidated fix list

### (a) Mechanical — safe for the build queue
- **F-1 · In-progress sample runs don't survive a refresh.** Static cert samples keep no mid-run state; refresh at Q7 returns to the start with nothing stored (exercised live). Persist run state per cert (question index + answers) to the existing `pd_diag_*` store family, restore on load with a "Resume / Start over" choice. Personas: C10, C7, C2. (Webapp QuizEngine state handling should be checked for the same property in the same pass.)
- **F-3 · Double instructor line on the saved sample end screen.** The Readout head line and the saved-report line both render. Pick one per surface state.
- **F-4 · Webapp footer "Join free" link shows to signed-in members** (footer `foot-links`, href=/signup — confirmed with Log out simultaneously present). Hide for signed-in users or swap the footer slot to "My Profile."
- **F-5 · One-pager wording clash.** `one-pager.html`: "PLUS is the only subscription, and it is optional" contradicts the catalog truth (PLUS = one-time term payment, never a subscription) and the site's own language. Align to the standing term-payment wording.
- **F-6 · App fresh-state streak chip shows an empty count** ("🔥 -day Question of the Day streak") for a brand-new user with no streak yet. Render "Start your streak today" (or hide the chip) until the first QOTD answer.
- **F-7 · BYOB picker total visibility.** C7's ask: keep a running total visible from the first pick (the picker already prices tiers; make the running total sticky in the picker header). Verify current behavior first — if the total only appears after 2 picks, that's the fix.

### (b) Judgment — for Eric / Coordinator
- **F-2 · TEI ceiling.** C9's verdict is the panel's loudest product signal: TEI (multi-select/ordering) is built (engine + migration 0006) but not integrated — pilots wait on re-authoring + Eric's SME re-read + the QOTD N decision. No panel action; noting that a paying segment is explicitly waiting on it. Scheduling call, already gated correctly.
- **F-8 · Static demo surfaces under any future hosting.** The static profile demo form + `href="#"` Sign-in are honest in preview (they explain themselves) and safe under F2 containment. If any static view is ever hosted publicly (e.g., a marketing mirror), those must be replaced first. No action now; recorded so the containment assumption stays visible.
- **F-9 · C1's first-screen gap.** The FF-I sample doesn't say on its first screen that the written exam is set by the academy/AHJ (it's on the track card). A one-line placement call — sample first screen vs cert page header — for the Coordinator; the fact is already in copy, only its placement is the question.

## Idea harvest (deposited as `proposed` lines in `hidden_files/evolution-backlog.md`)

CP-1 Resume-where-I-left-off for every run type (C10) · CP-2 Final-14-days exam-week Mission intensification (C2/C10) · CP-3 Bilingual EMT term layer on the glossary (C3) · CP-4 Printable weakest-domain one-pager from any diagnostic (C5/C11) · CP-5 Permissioned mentor progress share — marks + streak only, no scores, no leaderboards (C8) · CP-6 "For departments" seat-assignment explainer linked from the one-pager (C11) · CP-7 TEI sampler — two free TEI questions visible to visitors when the engine integrates (C9) · CP-8 First-freeze explainer moment (the freeze fires silently today; a one-line "your freeze covered yesterday" teaches the rule when it matters) (C2) · CP-9 Offline-ready badge + "works in the truck" line on the app page (C10) · CP-10 Sample first-screen exam-authority line per cert (C1; pairs with F-9).

All ten pass the ruling screen: no leaderboards, no fake urgency, no guarantees, no popups.

## What could not be exercised (plainly)

- **Real checkout / payment / refund execution** — store in review; stood in: buy-page terms at the decision point + LS test-mode catalog + webapp simulated-purchase honesty line.
- **Pixel-level layout at 200% zoom and small screens** — code-traced only (viewport, media queries, focus styles, sticky/fixed inventory). A real-device pass belongs in the launch sitting's phone-eyeball step.
- **Slow-connection behavior** — inferred from the offline architecture (service-worker precache + IndexedDB vault cache, both verified in code/artifacts), not throttled live.
- **Production Supabase auth** — the webapp battery ran dev-mode auth by design; production proofs are the sitting hard gate's.
- **App full playthroughs on this bake** — app Mission/Marks/demo verified present and starting; exhaustive play rests on the 65/65 app tests + F3 VM harness on this bake lineage.

## Panel's one-paragraph summary

Eleven consumers, 4,214 controls, zero dead buttons, zero misleading doors. The Desk reads as a professional's tool that happens to be enjoyable: trust is unanimous (11/11), pay intent is 10/11, and the two loudest improvement signals are both about *continuity* — don't lose my place (F-1) and don't cap my depth (F-2, TEI). Fun (7.5 mean) is the growth number, and the panel's own ideas for it are small, honest, and already in the backlog as CP-1…CP-10.

---

## Fix addendum — mechanical batch (Oct 17, 2026, late)

The five mechanical items from the fix list above were fixed the same night, in the working tree (uncommitted at the time of writing; lands with the next combined commit). Judgment items were NOT touched: F-2 (TEI) stays behind its gated integration pass, F-7 (BYOB total visibility) was out of this batch's scope, F-8/F-9 unchanged. Each fix below was proven on the baked/shipped artifact, not on a summary.

### F-1 — In-progress sample runs survive a refresh — FIXED (static ×6 + app demo)

- **Static engine** (`tmp-build/gen_certs.py`, `sp_section`, all six cert pages): the run now persists `{i, picks, fb}` to `pd_run_<slug>` on every answer and every Next (guarded try/catch, house `pd_` key style). On load, a stored run with ≥1 pick replaces the start block with an honest prompt — "⏸ You left a sample run in progress — N of 15 answered. Your place is saved on this device." — with **Pick up where I left off** / **Start over**. Resume rebuilds score/streak/domains deterministically from the stored picks (content, order, and keys are the fixed published 15, so the rebuild is exact; published sample reports are unaffected). A run refreshed mid-feedback restores that question's feedback state (options disabled, feedback + Next painted). `end()` and Start-over clear the key. The save gate (`pd_diag_<slug>`) and diagnostic end-screen behavior are byte-for-byte the same paths as before.
- **App demo diagnostic** (`files/app/demo.html`) shared the flaw (in-memory `DG` only) and got the same treatment: `pd_app_diag_run_<slug>` per cert, resume card in the picker flow, feedback-state restore, cleared at `diagFinish()`. The webapp QuizEngine was checked and left alone — out of this item's named surfaces.
- **Proof (jsdom, local HTTP, storage snapshotted and re-seeded to simulate refresh):** on the baked visitor views, ff1 AND emt — answer 7, refresh on Q7 feedback → prompt shows "7 of 15 answered" → resume lands on Q7 feedback → finish → "Sample complete: 15 of 15.", `pd_run_<slug>` gone. Second flow: resume into an unanswered Q4 shows "Picked up where you left off — question 4 of 15 · score …". Third flow: Start over restarts at Q1 with the key cleared. 14/14 checks per cert passed. App demo: same flows, 9/9 checks (persist → prompt "6 of 15 answered" → Q6 feedback → finish → key cleared). Persistence present in all three baked tiers (6/6 cert pages each). New guards: qa.py asserts per cert page the `pd_run_` key, the resume prompt, and exactly one `instructorLineHTML(` call (F-3); app tests +2 fixtures (73 total).

### F-5 — One-pager "the only subscription" — FIXED (5 sources)

The sentence "PLUS is the only subscription, and it is optional." existed in exactly five customer-facing sources; all five now state the ruled model (one-time term purchase, 3/6/12-month terms, never renews on its own): `files/site/one-pager.html`, `files/site/products.html`, `files/app/pricing.html`, `webapp/app/page.tsx`, `webapp/app/one-pager/page.tsx`.
**Census after the fix:** "only subscription" = **0 hits** across site + app + webapp sources AND the baked views. Every remaining "subscription" occurrence is classified and stays: the ruled Pocket Prep competitor-math lines ("The subscription math: Pocket Prep premium runs $15.99 a month…", "The big subscription apps…"), honest negations ("no subscription required"), ICC exam-room materials guidance (digital code subscriptions are study tools, not room references), and code internals (webhook event names).

### F-4 — Webapp footer "Join free" shown to signed-in members — FIXED

New client component `webapp/components/FooterJoinLink.tsx` renders the footer link only when auth has resolved AND no user is signed in (`ready && !user` → link; anything else → nothing) — the same pattern as the already-verified JoinFreeBand. `webapp/app/layout.tsx` swaps the static footer link for it.
**Proof:** (1) component-level render of the shipped compiled component with a stubbed auth hook — pre-resolution renders "", signed-out renders `<a href="/signup">Join free</a>`, signed-in renders "". (2) Artifact: the production build's prerendered footer contains NO "Join free" (the only one in the page HTML is the home page's own sticky CTA, a different element, not the footer). A full-page jsdom drive of the Next 16 build hits the documented jsdom↔Turbopack `document.currentScript` invariant (the same artifact class the panel itself recorded), so the live full-page state flip is asserted from (1) + the pattern's prior live verification, not re-driven.

### F-6 — App home "🔥 -day streak" empty count — FIXED

Root cause found while fixing: the painter script ran BEFORE `app.js` defined `PDStreak` (script order in `files/app/index.html`), threw a caught ReferenceError, and the chip never painted for anyone — the "-day" with an empty count was the raw markup state. Restructure: the fresh state is now the default markup (`<h3 id="hs-title">🔥 Start your streak today</h3>` — no empty-count representation exists in source, DOM, or no-JS), the dead script is deleted, and a new painter runs AFTER `app.js`: streak > 0 → "🔥 N-day Question of the Day streak"; otherwise the card shows as the invitation it is.
**Proof:** jsdom on `files/app` — fresh profile: section visible, title "🔥 Start your streak today", no "-day Question" text; after answering today's QOTD and reloading: "🔥 1-day Question of the Day streak". Baked census: baked `views/app/index.html` — `hs-num` occurrences 0, empty `<span id="hs-num"></span>-day` 0, "Start your streak today" present. Fixture added to the app suite.

### F-3 — Two instructor lines on the saved sample end screen — FIXED (static + webapp)

Diagnosis sharpened the finding: the DOM never held two line elements — the line TEXT re-rolled across the save transition, so one run showed two different lines. Static: `end()` re-invoked `instructorLineHTML(seed)` on every render and the picker advances the rotation store on each call. Webapp: `InstructorLine` derived its pick from the very store its own effect writes, so a re-render (e.g. Save) could flip-flop between two lines. Fix on both: **the line is picked ONCE per run and memoized** (static: `{S}lineHtml` in the engine, reset only by `start()`; webapp: `useState` initializer in `Readout.tsx` — the effect only records the pick). Rotation still advances across runs, never within one (RD-5).
**Proof:** static — in the F-1 baked-views harness, the end screen holds exactly 1 `.instr-line` and its text is byte-identical before and after clicking Save. Webapp — the shipped `InstructorLine` compiled standalone and rendered through a hook harness: three re-renders of one mount return the identical line, the store records exactly that line, and the next two mounts rotate to different lines (never the immediately previous one). The static app diag (renders once per finish; its save path doesn't re-render the head) was checked and needed no change.

### Doc nicety — Launch Tap-Through Pack §5

`files/Launch Tap-Through Pack - 2026-10-17.md` §5 now carries a discrete **step 3 — Anthropic** row (Console account → billing → $20 starter credit, $50/mo cap with auto-reload OFF → `prevention-desk-prod` key via the Secure Vault form only), so the Pack is self-contained against the Oct 17 live-tutor ruling. Former steps 3–9 renumbered 4–10; the §4 DNS pointer (step 6 → 7), the Vercel Pro total line (step 8 → 9), and the total Eric-hands time (≈25 → ≈32 min) were corrected to match. The Launch Sitting Checklist's independent numbering was not touched.

### Suite results for the batch

- `build_all.py` — **BUILD OK** (generators → site qa ALL CHECKS PASSED incl. the new F-1/F-3 anchors → app tests → bake → F1/F3 guards → baked a11y guard 104 pages / 142 aria-live → ZIPs).
- App tests: **73 passed / 0 failed** (71 + F-1 and F-6 fixtures).
- Webapp: `npm run build` green, `npm run lint` green.
- Retention audit: **53 ok — ALL GREEN** (unchanged). Account-deletion audit: **39 passed / 0 failed** (unchanged).
- Tooling re-synced to `hidden_files/build-tooling/` (gen_certs.py, qa.py) and cmp-verified.
