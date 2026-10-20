# Station Voice — Microcopy Design — 2026-10-19

**Authority:** Eric's directive, Oct 19, 2026, ~5:23 AM PDT — *"The home page should back to the station. If there is a wait, or an error or anything can we say stand by one or hold on, you are being dispatched."*
**Lane:** Coordinator (chair) + Design + QA + Customer & Community — house idea pipeline (discuss → vote, dissent preserved). **DESIGN + STRING TABLE ONLY — nothing in the tree was edited.** The build slots later, synced, after the rename pass and before the preview packet.
**Surfaces inventoried (direct reads at HEAD `a7c0481`):** static site (`files/site/`, 59 pages + shared JS) · static app (`files/app/`) · webapp (`webapp/app` + `webapp/components`). **56 inventoried entries** (≈100 placements — the two shared chrome controls alone account for 118). **16 entries change. 40 do not** — and the 40 are the design working as intended (see §8, the restraint list).

Eric's directive, parsed into the two rulings this pass implements:
1. **Home is the Station.** Returning home is framed as going *back to the station* — the homepage is the station house, and the one-tap home return is the ride back.
2. **System states speak dispatch.** Waits, loads, and recoverable errors use the dispatch/radio register — Eric's three seeds, placed where they fit: **"Stand by…" · "Hold on…" · "you are being dispatched."**

---

## The hard fences (printed first; every proposal below was tested against them)

1. **CLARITY OUTRANKS FLAVOR.** An error string states the fact and the user's next action in plain words FIRST; the station frame may carry it, never replace it. Any clever line that fails a cold 5-second read dies in this table — several did.
2. **NEVER FLAVORED, on any surface, in any state:**
   - The **Mental Health Corner + Help Now** (charter — unapproved Corner copy is an automatic audit FAIL class).
   - **Payment/checkout errors and all refund/legal text** — numbers and terms stay plain.
   - **Account-deletion and credential flows** — login, signup, password reset, confirmation resend, validation messages, deletion, the deleted-account page.
   - **Accessibility announcements** — `aria-live` / `role="status"` / `role="alert"` text stays plain and literal **even where the visual text beside it is flavored**. Where a string is both the visual and the announced text (the QuizEngine sync line is one element with `aria-live="polite"`), the string stays plain — flavor may only ever live in a separate, non-announced element.
3. **Behavior is untouched.** The Home Base standard stands exactly as ruled (one-tap home return, state-preserving, everywhere). This pass changes the return's WORDS — button labels, link titles — never its behavior, placement, or count.
4. **Adopted names are untouchable.** Nothing here renames "My Desk" or any name Eric adopted in the Naming Pass (`bab01a2`, adopted in full Oct 19, 5:22 AM). Where the station frame collides with an adopted name, the collision is FLAGGED for Eric in §5 — never resolved by this panel.
5. **No emergency-services confusion.** Nothing may read as if the user is contacting real dispatch/911 or as if a real emergency response is occurring. "You are being dispatched" is fenced to the two practice-run doors, always paired with what is actually loading (the run). It never appears in global chrome, never near the Corner or Help Now, never on an error.

**Voice rules (the register itself):** real dispatch/radio register, never cute; short; the user always knows WHAT is happening and WHAT happens next. A flavor element is a prefix or a label — the fact sentence underneath it stays whole.

---

## §1 — Inventory + string table: HOME RETURN

The home return exists today as: the brand/logo link (all surfaces), a "Home" nav label (static), the app bottom-nav "Home" (fenced — see F-7), and the return buttons on the 404 / error / offline pages. The static mobile bottom nav (`files/site/bottomnav.js`) has **no home item at all** — an observation, not a fix this pass (see the backlog deposit, §7).

| ID | Surface · source | Current (verbatim) | Proposal | Panel |
|---|---|---|---|---|
| HR-1 | Static, all 59 pages · `gen_certs.py` header template (shared chrome) | Brand link: `aria-label="The Prevention Desk — home"`, `title="Home"` | Visual tooltip only: `title="Back to the Station"`. **Aria-label UNCHANGED** — a screen reader hears the brand and the destination, literally. | Adopt 4–0 |
| HR-2 | Static, all 59 pages · same template | Primary nav label: `Home` | **KEEP "Home."** Nav labels are wayfinding; a stranger's 5-second find outranks the frame. The station lives on the return buttons and the homepage, not the nav. | Keep 3–1 — *Dissent (Design): "the nav is where the frame would teach itself; every other ruling in this pass is braver."* Chair: the Naming Pass killed app bottom-nav flavor on this exact ground; consistency wins. |
| HR-3 | Static · `files/site/404.html` | Button: `Home` | **`Back to the Station`** | Adopt 4–0 |
| HR-4 | Static · `files/site/offline.html` | Button: `Back to the home page` | **`Back to the Station`** | Adopt 4–0 |
| HR-5 | Webapp · `webapp/app/layout.tsx` (wordmark `Link href="/"`) | Link text: `THE PREVENTION DESK / FIND IT FAST. KNOW WHY. WALK IN READY.` — no title attribute | Add `title="Back to the Station"` (hover tooltip). Accessible name (the wordmark text) UNCHANGED. | Adopt 4–0 |
| HR-6 | Webapp · `webapp/app/not-found.tsx` | Button: `Back to the home page` | **`Back to the Station`** + the one-time gloss in the lede (ER-2) | Adopt 4–0 |
| HR-7 | Webapp · `webapp/app/error.tsx` | Button: `Back to the home page` | **`Back to the Station`** + the one-time gloss in the lede (ER-3) | Adopt 4–0 |

**The gloss rule (applies to HR-3/4/6/7):** the first time a lost or stranded user meets the word, the sentence above the button teaches it once — "the Station" is glossed as the home page in the page's own lede (exact edits at ER-2/ER-3; the static 404 and offline ledes already say "home page / everything is here" in the same breath as the button, which QA accepted as the gloss in place). After that first teaching, the clean label stands alone. This is the Naming Pass N-1 pattern: flavored name, fact words on first mention.

---

## §2 — Inventory + string table: WAITS & LOADING

The webapp has no `loading.tsx` files; its waits are Suspense fallbacks and busy-state button labels. The static site and app are local-first — their waits are near-zero by architecture, which is why this section is webapp-heavy and the app contributes almost nothing (§6).

| ID | Surface · source | Current (verbatim) | Proposal | Panel |
|---|---|---|---|---|
| W-1a | Webapp ×7 content doors: `app/lab/page.tsx`, `app/lab/[activity]/page.tsx`, `app/calculators/page.tsx`, `app/qotd/archive/page.tsx`, `app/cert/hazmat-awareness/practicals/page.tsx`, `app/cert/hazmat-awareness/erg-drill/page.tsx`, `app/library/page.tsx` (access fallback) | `Checking your access…` | **`Hold on — checking your access…`** (Eric's seed #2 as the prefix; the fact stays whole) | Adopt 4–0 |
| W-1b | Webapp ×2 run doors: `app/practice/[cert]/system/page.tsx`, `app/practice/[cert]/sim/page.tsx` | `Checking your access…` | **`Hold on — you are being dispatched. Checking your access; your run opens next.`** (Eric's seed #3, verbatim, fenced to the run doors per Fence 5 — paired with what's loading: the run) | Adopt 3–1 — *Dissent (QA): "two sentences is long for a fallback that may flash for half a second."* Chair: when it flashes, it reads as "Hold on —"; when it holds, the full line earns its length. Accepted with the pairing condition printed. |
| W-2 | Webapp ×3: `app/login/page.tsx`, `app/signup/page.tsx`, `app/reset-password/page.tsx` Suspense fallbacks | `Loading…` | **KEEP, plain, forever** — these fallbacks render ON credential pages (Fence 2). | Keep 4–0 |
| W-3 | Webapp ×2: `app/library/page.tsx`, `components/LibraryClient.tsx` | `Loading your library…` | **`Stand by — loading your library…`** (Eric's seed #1) | Adopt 4–0 |
| W-4 | Webapp · `app/profile/page.tsx` | `Loading your profile…` | **`Stand by — loading your profile…`** | Adopt 4–0 |
| W-5 | Webapp · `app/profile/page.tsx` | `Loading your graded runs…` | **`Stand by — loading your graded runs…`** | Adopt 4–0 |
| W-6 | Webapp · `components/MemberDates.tsx` | `Loading your dates…` | **`Stand by — loading your dates…`** | Adopt 4–0 |
| W-7 | Webapp · `components/QotdSection.tsx` | `Pulling today's question from the bank…` | **`Stand by — pulling today's question from the bank…`** (seed #1's natural home: a content wait, nothing sensitive anywhere near it). Noun stays "today's question" — neutral under the rename pass's N-1 (The Daily Size-Up); build keeps the noun aligned with whatever the rename lands. | Adopt 4–0 |
| W-8 | Webapp · `components/QuizEngine.tsx` (resume gate) | `Checking for a saved run…` | **`Stand by — checking for a saved run…`** — VISUAL ONLY: this line renders inside the `aria-live="polite"` sync line, so the ANNOUNCED text stays the current literal string; the build implements the prefix as a separate non-announced element or leaves the string untouched (see §7, proof). | Adopt 3–1 — *Dissent (Customer & Community): "a split that exists only in code review is a split that rots; prefer leaving W-8 fully plain."* Chair: the dissent is recorded as the build's fallback — if the split can't be proven clean by the aria census, W-8 ships plain. |
| W-9 | Webapp · `components/QuizEngine.tsx` (sync line, `aria-live="polite"`) | `Saving your progress…` | **KEEP verbatim** — it IS the announced text (Fence 2). | Keep 4–0 |
| W-10 | Webapp · `components/TutorExplain.tsx` (busy button) | `Asking the Desk…` | **KEEP** — already the house voice; "Ask the Desk" is the feature's adopted name. | Keep 4–0 |
| W-11 | Webapp · `components/AskTheDesk.tsx` (chat submit, busy) | `Thinking…` | **KEEP.** | Keep 3–1 — *Dissent (Design): "'Thinking…' is generic-AI flavor, the one off-brand string in the tutor; reuse 'Asking the Desk…'."* Chair: two different tutor buttons wearing one busy label confuses state (Explain vs chat); "Thinking…" is honest about what the wait is. Dissent preserved for Eric's ear if he ever reads the table. |
| W-12 | Webapp · `components/AskTheDesk.tsx` (study-plan button, busy) | `Building…` | **`Building your plan…`** — not flavor; a fact completion (the button's idle label is "🗓 Build today's study plan"). | Adopt 4–0 |
| W-13 | Webapp · `components/TutorCoach.tsx` (busy button) | `Reading your record…` | **KEEP** — already voice, already exact. | Keep 4–0 |
| W-14 | Webapp · `app/profile/page.tsx` (save button, busy) | `Saving…` | **KEEP, plain** — account-settings surface; restraint by address, not just by fence. | Keep 4–0 |
| W-15 | Webapp · `components/FlagQuestion.tsx` (busy) | `Sending…` | **KEEP, plain** — its confirmation pair is a `role="status"` announcement; the pair stays literal together. | Keep 4–0 |

---

## §3 — Inventory + string table: ERRORS, OFFLINE & RECOVERY

The headline finding of this section: **the estate's error copy is already written to the standard this pass would have set** — fact first, what-is-safe stated, next action named. Station Voice changes almost nothing here, on purpose. An error is the moment flavor costs most.

| ID | Surface · source | Current (verbatim) | Proposal | Panel |
|---|---|---|---|---|
| ER-1 | Static · `files/site/404.html` | H1: `That page failed inspection.` · Body: `The page you're looking for isn't here — it may have moved during a site update. Everything that matters is one click away:` | **KEEP every word.** The head is already the best 404 line in the house; adding "station" here would stack two frames (inspection + station) on one small page. Only the button changes (HR-3). | Keep 4–0 |
| ER-2 | Webapp · `webapp/app/not-found.tsx` | Eyebrow: `404 — not at this Desk` · H1: `That page isn't here` · Lede ends: `…every desk, sample, and product at the Desk is one or two taps from the home page.` | Heads **KEEP**. Lede's final clause → `…one or two taps from the Station — the home page.` (the HR gloss, taught once, here). Button per HR-6. | Adopt (lede clause only) 4–0 |
| ER-3 | Webapp · `webapp/app/error.tsx` | Eyebrow: `Something broke` · H1: `That page hit a snag` · Lede: `The Desk couldn't load this page just now. Your account, your library, and your saved work are untouched — this is a loading failure, not a lost purchase or a lost run. Try again, or head back to the home page.` · Retry button: `Try again` | Heads, lede facts, and `Try again` **KEEP**. Final clause → `Try again, or head back to the Station — the home page.` Button per HR-7. *Killed in-round:* eyebrow → "Hold on —" (an error is not a wait; the seed would lie about the state). | Adopt (final clause only) 4–0 |
| ER-4 | Static · `files/site/offline.html` | H1: `You're offline` · Body: `This page is not saved on this device yet, and there is no connection right now — so the Desk cannot fetch it. Pages you have already visited still open from the menu above. Reconnect, and everything is here: the samples, the games, your library.` | **KEEP every word.** The fact is the headline and the recovery is the second sentence — the fence-1 pattern, already shipped. Only the button changes (HR-4). | Keep 4–0 |
| ER-5 | Webapp · `components/LibraryClient.tsx` (favorite save failure, `role="alert"`) | `That favorite didn't save — check your connection and try again.` | **KEEP** — fact + cause + action in nine words; also an announced string (Fence 2). | Keep 4–0 |
| ER-6 | Webapp ×3 tutor-unavailable fallbacks: `components/TutorCoach.tsx` · `components/AskTheDesk.tsx` (chat + study plan) | `The tutor is unavailable right now — your Desk Check above is current.` · `The tutor is unavailable right now — your results are saved.` · `The study-plan desk is unavailable right now.` | **KEEP all three.** Each already pairs the failure with the thing that is still true (your record is current / saved). A dispatch prefix on a dead tutor would read as the Desk stalling the user. | Keep 4–0 |
| ER-7 | App · `files/app/tutor.js` (`OFFLINE_NOTE`) | `You're offline — the live tutor needs a connection. The recorded demo and today's explanation above are saved in the app and keep working.` | **KEEP verbatim** — offline clarity is the app's founding promise (GOLD-1/R2-8 territory); nothing decorative belongs in it. | Keep 4–0 |
| ER-8 | App · `files/app/tutor.js` (`UNAVAILABLE_NOTE`) | `The tutor is unavailable right now — your results are saved.` | **KEEP verbatim** (mirrors ER-6 by design — one tutor, one failure voice, every surface). | Keep 4–0 |
| ER-9 | App · `files/app/tutor.js` (`SIGNIN_NOTE`) | `Sign in to ask the Desk.` | **KEEP** — an instruction, not a state to decorate. | Keep 4–0 |
| ER-10 | App · `files/app/app.js` (QOTD offline) | `Today's question is on the website — this device could not load it offline.` | **KEEP** — states where the thing is and why it isn't here. | Keep 4–0 |
| ER-11 | Webapp · `components/FlagQuestion.tsx` (error, `role="alert"`) | ` The flag didn't land — please try again.` | **KEEP** (announced string, Fence 2; "didn't land" is already plain-spoken house register). | Keep 4–0 |
| ER-12 | Webapp · `components/DataExport.tsx` ×2 | `The export didn't build — try again.` | **KEEP.** | Keep 4–0 |
| ER-13 | Webapp · `components/QuizEngine.tsx` (sync line, `aria-live="polite"`) | `⚠ Couldn't reach the server just now — your progress is kept in this browser and keeps trying to sync. Nothing is lost.` | **KEEP verbatim, proudly** — the single most important error string in the product (it fires mid-exam, on a working firefighter's phone, per the GOLD-1 evidence). It is simultaneously the visual and the announced text; Fence 2 ends the discussion. | Keep 4–0 |
| ER-14 | Webapp · `components/QuizEngine.tsx` (sync line, `aria-live="polite"`) | `⚠ You're not signed in on this device — your progress is kept in this browser only.` | **KEEP verbatim** (same reasoning as ER-13). | Keep 4–0 |
| ER-15 | App · `files/app/vault.js` (unlock fallback, button text swap) | `Sign in on the web first — then tap to unlock` | **KEEP** — a two-step instruction; any flavor here risks the step order. | Keep 4–0 |

## §4 — Inventory + string table: EMPTY STATES & CONFIRMATIONS

Second headline finding: **the member-area empty states are already written in the house voice** — warm, plain, and each one names the action that fills it. The panel flavored none of them. An empty state is a first impression of a feature the user hasn't met yet; it teaches, it doesn't perform.

| ID | Surface · source | Current (verbatim) | Proposal | Panel |
|---|---|---|---|---|
| EM-1 | Webapp · `components/LibraryClient.tsx` (favorites filter, empty) | `No favorites yet — star anything in your library and it pins here.` | **KEEP.** | Keep 4–0 |
| EM-2 | Webapp · `components/LibraryClient.tsx` (search/filter, no match) | `Nothing in your library matches that search. Try a certification name, a topic, or clear the filters.` | **KEEP.** *Killed in-round:* "The bay's empty on that one — …" (Design) — a search miss is a frustration moment; metaphor is charged against the 5-second test and loses. | Keep 3–1 — *Dissent (Design) preserved in the kill note.* |
| EM-3 | Webapp · `app/profile/page.tsx` (nothing owned) | `Nothing purchased yet — and that's fine. Your free shelf below is already yours: every 15-question sample, the games, and the daily question. Anything you buy lands here — packets permanently, PLUS for its term — with a door straight into it.` | **KEEP every word** — the restraint exemplar of the whole estate. | Keep 4–0 |
| EM-4 | Webapp · `app/profile/page.tsx` (no saved diagnostics) | `No diagnostics saved yet — finish any free sample above and save the report, or run an Exam System set, and it lands here: score, date, and the weakest domain to work next.` | **KEEP.** | Keep 4–0 |
| EM-5 | Webapp · `components/MemberDates.tsx` (no dates) | `No career dates yet. Add a certification you hold and when it renews, or a training date you're aiming at — anything within {REMINDER_WINDOW_DAYS} days gets flagged here.` | **KEEP.** | Keep 4–0 |
| EM-6 | Webapp · `components/TodaysMission.tsx` (no runs) | `No runs yet — finish any free sample and the Mission starts composing itself around your weakest domain.` | **KEEP.** | Keep 4–0 |
| EM-7 | Static · `files/site/lab.html` + `files/site/lab.js` (Lab review, nothing due) | `Nothing due. Misses from Lab runs land here a day later, ready for a Recall round.` | **KEEP.** | Keep 4–0 |
| CF-1 | Webapp · `components/FlagQuestion.tsx` (sent, `role="status"`) | `🚩 Flagged for review — thank you. A human reads every flag.` | **KEEP** (announced string; already the trust voice). | Keep 4–0 |
| CF-2 | Webapp · `components/DataExport.tsx` ×2 (success) | `Your data file is downloading — it's yours, keep it anywhere.` · `Your runs spreadsheet is downloading.` | **KEEP** — the GOLD-R2-1 continuity promise in miniature, already shipped. | Keep 4–0 |
| CF-3 | Webapp · `components/QuizEngine.tsx` (sync line, `aria-live="polite"`) | `✓ Progress saved to your account — leave whenever you need to; this run will be waiting here, on any device.` (+ the Sim variant carrying the hard-deadline warning) | **KEEP verbatim** (Fence 2; the Sim variant carries a deadline fact — untouchable). | Keep 4–0 |

*(Already-flavored confirmations inventoried and left alone by design: the app demo's miss-deck line `No misses — clean run. This is the list your error log dreams about.` and the webapp Miss Deck's `The miss pile is clear for today — …` — the house voice lives in the content layer already; this pass governs system states, not content.)*

## §5 — FENCED INVENTORY (tabled so the build can byte-prove them untouched)

| ID | Class | What was inventoried |
|---|---|---|
| F-1 | **Mental Health Corner + Help Now** | Site `wellbeing.html` + `help-now.html` · webapp `/profession/wellbeing` + `…/help-now` · app `help-now.html` (incl. its offline line: `This page is saved in the app and works fully offline — the numbers are here whether or not you have signal.`). NO state string in this class is flavored, glossed, or reworded — including by the HR gloss rule. The Corner keeps its own approved copy, whole. |
| F-2 | **Payment / checkout / refund** | Webapp `components/BuyButton.tsx` checkout note (`Checkout opens the day the store launches — payments activate at the launch sitting and purchases land on your account automatically.` + carry-over lines) · the Lemon Squeezy hosted checkout (off-site) · all refund text in `legal` surfaces and runbooks. Plain forever. |
| F-3 | **Credential flows** | Login/signup/forgot/reset error strings (Supabase passthrough + the local pair: `Pick a password of at least 8 characters.` / `The two passwords don't match.`) · signup busy `Creating…` · forgot-password busy `Sending…` · reset-password `Checking your reset link…` · `components/ResendConfirmation.tsx` busy `Sending…`. Plain forever. |
| F-4 | **Account deletion** | `components/DeleteAccount.tsx` flow + `app/account-deleted/page.tsx` (`Your account has been deleted`). Plain forever. |
| F-5 | **Voucher states carrying terms** | `components/VoucherCard.tsx` ready/confirming/revealed states — they print reveal + refund terms verbatim (`Before you reveal it: if the packet was never accessed AND your voucher…`). Plain forever. |
| F-6 | **Voucher load error** (borderline — panel-ruled INTO the fence) | `We couldn't load your voucher just now. Your purchase is safe — reload the page, and if it keeps happening, write to HereToHelp@thepreventiondesk.com.` — a load failure, not a payment error; the panel nevertheless keeps it plain: it carries purchase reassurance and a support address, and flavor anywhere on a purchased-goods card invites doubt about the goods. | Keep-plain 3–1 — *Dissent (Design): "a 'Hold on' belongs nowhere near money — on reflection I vote with the fence; record me as dissenting from my own first instinct, for the file."* |
| F-7 | **App bottom nav "Home"** | `🏠 Home` in `files/app/*.html` bottom nav — the Naming Pass killed app bottom-nav flavor as a wayfinding fence (N-K list); this pass does not re-open it. The app therefore ships **zero changed strings** in this pass except the homepage framing line if Eric adopts it (§6) — recorded proudly: the app is offline-first and plain by architecture, and its waits barely exist to be voiced. |
| F-8 | **App profile preview notices** | `files/app/profile.html` noteboxes (`role="status"`, `aria-live="polite"`): the signup/sign-in launch notices. Announced strings + launch-state facts; plain forever. |

### Collisions flagged for Eric (Fence 4 — flagged, NOT resolved)

1. **"Station" vs "the House."** The Naming Pass Eric just adopted names the member-benefits section **"What's in the House"** (N-8) and the PLUS shelf **"The PLUS Bay"** (N-9) — fire*house* vocabulary. This directive frames home as **the Station**. In trade speech the station and the house are the same building, and the panel judges the two words compatible — but they are two words for home base now living one click apart. This pass uses "Station" ONLY on return controls + the homepage framing line and touches neither adopted name. **Eric's call if he ever wants one word to win.**
2. **"Station" vs "the Desk."** The brand's furniture is a desk (The Prevention Desk · My Desk · Ask the Desk · Due at the Desk). "Back to the Station" puts the Desk inside a station house — coherent — but the panel flags the reverse temptation in advance: **"Back to the Desk" must never become the home-return label**, because My Desk is the member area, not the homepage; the two destinations would collide in the user's head. Panel recommendation (not a ruling): Station = the building/homepage; Desk = the service + member area. Eric's word stands as given.
3. **Dispatch language vs Help Now (guardrail, not a collision).** "You are being dispatched" is fenced to the two run doors (W-1b) and barred from global chrome — so it can never appear on a page one tap from the Corner in the same visual breath as crisis copy. Recorded so a future lane doesn't "helpfully" globalize the line.

---

## §6 — Homepage framing: where "the Station" lives

Eric's Home Base rule governs the first viewport: it must answer **Who / What / Who's behind it / Why it matters / Why join / Next click**, in substance, untouched. The current hero (all three surfaces) is: eyebrow (webapp: `ICC · NFPA · NREMT exam prep`) → H1 `Pass the exam. Work the code.` → the lede carrying Who/What/Who's-behind → the CTA row (Next click). The station framing must be **additive furniture** — one line that names the place — never a replacement for any of the six answers. Two candidates, both exact-text, both additive:

**Candidate A — the framing line (PANEL RECOMMENDED, 4–0).** Placed directly under the H1, above the lede, all three surfaces, as a short standalone line:

> **This is the Station — the Desk's home page. Every run rolls out from here, and every page brings you back.**

*Why it works:* it names the place once, glosses itself inline ("the Desk's home page" — Fence 1's first-mention rule, satisfied in the same breath), and makes the two promises the rest of this pass keeps: things roll out from home, and the ride back always exists. It touches none of the six answers — the lede below it is byte-unchanged. On the app, it slots as its own line and does NOT edit Eric's approved welcome copy (`Welcome to The Prevention Desk. We are here to train, advance, and learn — because training never stops.`), which stays verbatim where it lives.

**Candidate B — the return-promise line (alternate, 3–1).** Placed under the hero CTA row, as a microline:

> **From anywhere on the Desk, the logo at the top is your ride back to the Station.**

*Why it's second:* it teaches the mechanic (logo = ride back) rather than naming the place; QA judged it the better *second* line and the weaker *only* line. Available if Eric wants the mechanic taught in the viewport, or alongside A if he wants both. *Dissent (Customer & Community, on B-as-alternate): "ship A alone; two new lines in one viewport is the Desk explaining itself, and this house doesn't explain itself."*

**Not proposed, on purpose:** renaming the homepage, a "Station" nav label (HR-2), a station section head anywhere in the 17-step home story, or any change to the H1/tagline. The station is a frame the user learns from the return buttons and one line in the hero — repetition across a hundred small moments, not a rebrand of the front door.

---

## §7 — Implementation plan (one synced pass, slotted AFTER the rename pass, BEFORE the preview packet)

**Slot rationale:** the rename pass (`bab01a2` implementation) changes feature names this pass's strings sit beside (W-7's noun is deliberately neutral so it survives either way); the preview packet must capture the shipping voice, so Station Voice lands before it. **One pass, three surfaces, one pipeline run, no concurrent lanes** (tree discipline law).

**Edits by source (never baked output):**
- **Static:** `~/workspace/tmp-build/gen_certs.py` header template (HR-1 title attribute — mirrors to `hidden_files/build-tooling/gen_certs.py` per tooling-sync law) · `files/site/404.html` (HR-3 button) · `files/site/offline.html` (HR-4 button). Both pages are hand-maintained source pages (verified: no generator emits them).
- **Webapp:** `app/layout.tsx` (HR-5 title) · `app/not-found.tsx` (HR-6 + ER-2 clause) · `app/error.tsx` (HR-7 + ER-3 clause) · the nine `Checking your access…` pages (W-1a ×7 / W-1b ×2, per §2) · `app/library/page.tsx` + `components/LibraryClient.tsx` (W-3) · `app/profile/page.tsx` (W-4, W-5) · `components/MemberDates.tsx` (W-6) · `components/QotdSection.tsx` (W-7) · `components/QuizEngine.tsx` (W-8 visual prefix ONLY, split-element, or plain per the recorded fallback) · `components/AskTheDesk.tsx` (W-12).
- **App:** `files/app/index.html` ONLY, and only if Eric adopts a §6 candidate (one added line). Every other app string: untouched (F-7/F-8 + the ER keeps).

**Proof bar (the pass is not done until all four print green):**
1. **Pipeline + builds:** `python3 ~/workspace/tmp-build/build_all.py` BUILD OK with qa.py green · webapp `npm run build` + lint green · app tests at standing count (141/141).
2. **Change census:** grep the baked estate — `Back to the home page` = 0 as a button label · `Checking your access…` (bare, unprefixed) = 0 · `title="Home"` = 0 in static chrome · each new string present exactly at its tabled placements (W-1a ×7, W-1b ×2, "Back to the Station" buttons ×4).
3. **Fence byte-check:** `git diff --name-only` shows NO change to any F-1…F-8 file (Corner/Help Now surfaces, `legal`, `components/BuyButton.tsx`, the four auth pages + `ResendConfirmation.tsx`, `DeleteAccount.tsx` + `account-deleted`, `VoucherCard.tsx`, app bottom-nav markup, app profile noteboxes) and NO change to any Eric-adopted name from the Naming Pass.
4. **Aria census:** every `aria-live` / `role="status"` / `role="alert"` string in the estate byte-identical pre/post (the census that discharges W-8's condition — if the W-8 split cannot be proven by this census, W-8 ships plain per the recorded dissent-fallback).

**Independent recheck:** per standing law, a finder who did not build the pass re-runs censuses 2–4 cold and re-reads the four changed error/return pages against Fence 1 (fact first, action named, 5-second read). Coordinator signs on the finder's evidence only.

---

## §8 — The restraint list: strings that stay generic forever (proudly)

The panel's closing act was to name what Station Voice will never touch, so a future lane doesn't mistake restraint for an unfinished job:

- `Loading…` on the credential pages (W-2) · `Saving…` on account settings (W-14) · `Sending…` where its pair is an announcement (W-15) · `Creating…` / `Sending…` / `Checking your reset link…` in the credential flows (F-3) · both password-validation strings (F-3).
- Every `aria-live` / `role="status"` / `role="alert"` literal in the estate — including the mid-exam sync lines ER-13/ER-14/CF-3, which are the product's most important sentences and read exactly like a calm dispatcher already: fact, status, next.
- The tutor-unavailable trio (ER-6) and the app's offline notes (ER-7/ER-8/ER-10) — failure and offline copy stay plain on every surface, forever.
- The search-miss line (EM-2) and every member-area empty state (§4) — they already speak the house voice; the station frame adds nothing there but risk.
- The static 404 head `That page failed inspection.` and the offline head `You're offline` — already the standard; not improved, not decorated.
- All payment, refund, legal, deletion, and Corner text (F-1…F-6) — plain by law, not by oversight.

**Net effect of the pass, in one line:** a user who gets lost lands on a page that sends them *Back to the Station*; a user who waits hears *Stand by* or *Hold on* in the Desk's own register; a user who is rolled into a run is told *you are being dispatched* — and a user in trouble, offline, out of money, or out of password hears plain words, exactly as before.

*Record closes. Panel: Coordinator (chair) · Design · QA · Customer & Community. Dissents preserved at HR-2, W-1b, W-8, W-11, EM-2, F-6, §6-B. Collisions flagged for Eric at §5 (Station vs House · Station vs Desk · dispatch guardrail). Nothing renamed, nothing edited — proposals await the build slot and, for §5's collisions and §6's candidates, Eric's word.*

> **Resolution addendum (Oct 19, 2026 — Mistakes Cleanup Ledger M-19):** Eric settled the §5 collisions the same morning: framing line A was adopted by his tap (5:48 AM — "This is the Station — the Desk's home page. Every run rolls out from here, and every page brings you back."), and the frame word was stamped **FIRE STATION** (7:57 AM + 8:16 AM: "The home page is suppose to be called back to the station. Like fire station."). §1's phrase "the station house" is superseded by "the Fire Station"; "House" survives only inside the adopted section name "What's in the House" (N-8). The pass was built at commit `dee3096` (incl. SV-1).
