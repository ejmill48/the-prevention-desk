# NVDA / VoiceOver Human Walk — Script & Capture Sheet — 2026-10-19

**What this is:** the human screen-reader walk that gates the 100/100 call. Automated checks and sighted audits have covered this estate for days; neither can hear what a blind firefighter candidate hears. This walk can. It is performed by a human using their own assistive tech, on the real site.

**Owner:** Accessibility Conformance Owner (Design) — schedules, briefs, and files the walk.
**Verdicts:** QA's, as always — the walk produces evidence; QA grades it; the Coordinator signs.

**Status: PREP ONLY.** No session is booked by this packet.

---

## 1. Sessions required (both, full route each)

| Session | Stack | Device |
|---|---|---|
| **W-1** | NVDA (current release) + Chrome or Firefox | Windows laptop/desktop |
| **W-2** | VoiceOver + Safari | iPhone (primary) — macOS VoiceOver + Safari is the acceptable second Mac session, not a substitute for the phone |

One session per person is fine; two different walkers is better than one walker twice. A walker who uses a screen reader daily is the standard — if the only available walker is a sighted tester new to the AT, record that on the capture sheet (it changes how failures are read, and the walk may need a repeat with an experienced user before the gate discharges).

**Surface:** https://thepreventiondesk.com — gate password from Eric (never printed here). Walkers work signed OUT for the route, except the marked signed-in checkpoints, which use a test account when one exists (mark NOT-RUN if none — never Eric's own account).

## 2. Ground rules for the walker

1. Screen off / screen curtain on if the walker is comfortable — ears only.
2. Navigate the way you naturally would (headings first, then links/landmarks — walker's choice; note the strategy per page).
3. Say out loud: page title as announced, whether you know where you are, anything confusing, anything you'd have to guess at.
4. The facilitator never describes the page. "What do you think this button does?" is allowed; answering it is not.
5. Every failure gets the AT's verbatim output written down (what it actually said), not a summary.

## 3. The route (in order, both sessions)

Gate page → Home → Cadet hub → "Going to the Academy?" room → "EMT Class Coming Up?" room → Start Here (incl. the Kids Corner section) → Fire Inspector I desk → Firefighter I desk → Products → Mental Health Corner home → Help Now → Question of the Day (on Home or its page) → one game (Spot the Violation or a Lab game) → Ask the Desk (tutor) → Log in → Sign up → Help.

## 4. Per-page checkpoints (the same seven, every page)

1. **Arrival:** page title announced and correct; a single H1; the walker can say in one sentence what this page is.
2. **Landmarks & headings:** nav/main/footer landmarks present; heading list (NVDA: H / VoiceOver: rotor) reads as a sensible outline with no skipped-level confusion that loses the walker.
3. **The header, by ear:** the Station chip announces as **"Back to the Station"**; the account door announces its true state — **"Log in"** signed out (and, in the signed-in checkpoints, **"My Career"**); the certbar's four group links (Firefighter / Fire Inspector / EMT / HazMat) announce as LINKS with destinations distinguishable from the cert links under them; the Cadet tab is present and first among tabs.
4. **All controls reachable:** every link/button on the page reachable and operable by keyboard (W-1) or swipe + double-tap (W-2) in a sensible order; no traps; focus never disappears; focus is VISIBLE for low-vision keyboard users (facilitator watches, walker drives).
5. **Names mean things:** no "click here" / bare "→" links; every link's name alone tells the walker where it goes; icon-only controls have real names.
6. **Forms:** every field has a spoken label (gate password field, sign-up fields, tutor question box); error messages are announced, not just shown; required fields say so.
7. **Dynamic content:** QOTD answer feedback, game scoring, and any live-region updates are announced without the walker hunting for what changed.

## 5. Page-specific checkpoints

- **Gate page:** password field labeled; the training message is the page's content, nothing else leaks; a failed password attempt announces the error.
- **Home:** the four track buttons announce with their track names; the primary call-to-action is findable by heading/link navigation, not only by position; the games band is a headed section reachable in the heading outline.
- **Cadet hub:** the chooser ("Which door am I?") reads as choices; the safeguarding line is on the page and read in body order; the teen-bridge pointer reads as prose pointing to the adult Start Here page.
- **Cert desks:** price and product names read together (no orphaned "$59" with no product attached); the citation text (§ sections) reads intelligibly; sample-question controls are operable.
- **Mental Health Corner + Help Now:** Quiet Mode — the chrome is logo-only, no nav noise; every crisis number is reachable text (988 · text HOME to 741741 · Veterans 988 then 1 / text 838255 · Fire/EMS Helpline 1-888-731-FIRE (3473) · Safe Call Now (206) 459-3020 · SAMHSA 1-800-662-HELP (4357) · TTY 1-800-487-4889); phone numbers are links or plainly readable digits, nothing is an image.
- **A game:** instructions announced before play; answer controls labeled by their content; the score/verdict at the end is announced (live region) — play one full round by ear.
- **Ask the Desk:** the question box is labeled; the demo's answers are readable text in order; "recorded demo" framing is announced, not visual-only.
- **Log in / Sign up:** full form completable by AT alone; the safeguarding line on sign-up is present in reading order; password rules are announced before the error, not only after.

## 6. Capture sheet (one per page per session)

| Field | Entry |
|---|---|
| Session (W-1 / W-2) · walker · AT + version · browser · date | |
| Page | |
| Arrival (title/H1/know-where-I-am) | PASS / FAIL — verbatim AT output on fail |
| Landmarks & headings | PASS / FAIL — notes |
| Header by ear (chip name · door state · certbar links · Cadet first) | PASS / FAIL — verbatim |
| Controls reachable, no traps, visible focus | PASS / FAIL — which control |
| Link/control names meaningful | PASS / FAIL — worst offender, verbatim |
| Forms labeled, errors announced | PASS / FAIL / N-A |
| Dynamic content announced | PASS / FAIL / N-A |
| Page-specific checkpoints | per §5 |
| Walker's own words (one quote per page minimum) | |

## 7. How the walk discharges the gate item

- Both sessions complete the full route; every FAIL is logged as a finding with the verbatim AT output, graded by QA (a FAIL on a crisis number, a form label, or the Corner is S1-class until proven otherwise — those surfaces are why the walk exists).
- FAILs enter the find → fix → recheck loop; a fix on an AT-critical surface is re-walked on that page before the item closes.
- Partial walks are recorded as partial — the item discharges on two complete routes with all S1/S2 FAILs closed, not on effort.

*Prepared Oct 19, 2026. Companion gate item: PS-14 real-human findability test packet. Both must complete before the 100/100 call.*
