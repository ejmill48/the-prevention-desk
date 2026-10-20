# Experience Board — Attention + Conversion Review — 2026-10-17

**Reviewer:** NEW team, Attention + Conversion lens. **Method:** cold-visitor phone walk of the current baked views (`~/workspace/tmp-build/views/visitor/`, `…/app/`) + webapp source; positions measured as % of visible page text (scripts stripped). Fixes were applied to sources only (no build run; Coordinator integrates). Red line held throughout: no guarantee, no predicted outcome, no pass rates, no fake urgency or reviews proposed anywhere in this report — every confidence mechanism cited is evidence the buyer can inspect.

## Score: 15 / 20 (as-baked build)

| Subscore | Points | One-line verdict |
|---|---|---|
| First-screen hook | 3 / 4 | Hero is a strong promise with a free CTA — but in the current bake there is no live question and no cost contrast in the first two screens on site or app. |
| Scroll pull | 3 / 4 | Home staircase works; cert-page sample sat halfway down behind the scheduling wall, and the products page buries the officer/crew offer at 85%. |
| Proof at the doubt | 3 / 4 | Break-even line, sample reports, and refund-at-the-button are exactly where doubt happens — but one untrue "proven" line sits on an FI-II buy card, and home carries no proof artifact until ~40%. |
| Confidence architecture | 3 / 4 | The honest machinery is all real (named weakest domain, published standard, citations, real sample reports) — but the hottest moment, the unsaved diagnostic end screen, lacked the personalized Fix CTA. |
| Buy-path clarity | 3 / 4 | Named buy buttons everywhere and an honest pre-launch checkout note — but the products page opened with an FI-II shelf, against the owner's mains ruling. |

Four of the five deductions are fixed in source by this pass (below) and should be re-scored after the integration bake.

## The walk — taps & scrolls to each proof element (current bake, phone)

**Home (`index.html`, 10,626 visible chars):** hero CTA at 11% (first screen, 0 scrolls) → $320 cost strip at 23% (~3–4 screens, behind app banner + masthead + two nav rows) → first priced cards (front doors) at 40% → EMT break-even at 51% → pricing snapshot at 75%. The QOTD section sat after the cost strip (~5th block). Taps: hero "Get the free sample pack" → sample-pack directory (tap 1) → pick a cert (tap 2) → cert page → scroll ~50% → Start (tap 3) → playable. The sticky mobile CTA ("Try a free sample / Join free") is present and correct.

**FF-I cert page (7,501 chars):** facts strip 11% → **playable sample at 50%** → first Buy button 67% → published sample report (real run) 73% → accuracy block 89%.

**EMT cert page (7,961 chars):** facts 10% → **sample at 52%** → break-even line at the head of products 64% → first Buy button 71% → voucher bundle 76% → sample report 81%.

**Products (15,939 chars):** start-here card 12% → first priced cards were the **FI-II shelf at 16%**; the FF-I track card (the owner's #1 main) didn't appear until 27% → PLUS section 57% → honest-start card 68% → accuracy block 71% → BYOB 74% → **departments & academies at 85%** (the highest-value buyer scrolls the whole page).

**Buy page:** 1 tap from any card; delivery line ("After you pay: your purchase lands in your account library…") above the checkout button, refund terms directly under it, and an honest "Checkout opens the day the store launches" note with a Desk List capture instead of a dead end. This is the right pre-launch friction posture — it reads as candor, not absence.

**Diagnostic end screen (both branches verified in `gen_certs.py`):** score + verdict + "a snapshot, not a prediction," strongest domain free, weakest domain NAMED in both branches, per-domain scores blurred until save, streak hook, dual buy buttons. The saved branch carried the personalized "Fix [weakest domain]: get the … Study Guide — $59" deep link; **the unsaved branch — the cold visitor at peak doubt — did not.**

## Fixes applied in-lane (sources, uncommitted)

1. **Home QOTD promoted to the first body section** (`files/site/index.html`): the live Question of the Day now sits directly under the hero, ahead of "Built for the prevention side." A cold visitor can answer a real question inside the first two screens — the strongest honest hook the Desk owns. Verified: exactly one `#homeqotd`, sections 12/12 balanced.
2. **Products page re-shelved** (`files/site/products.html`): "Shop by track" (Firefighter I → EMT → FF-II → FI-I → FI-II → CFI) now leads; the FI-II-led "Products" shelf (FI-II Guide/System/Exam Room Kit + FI-I ladder) follows it. Pure block swap, zero copy changed, `#tracks` anchor intact, sections 12/12. The page now opens with the owner's mains instead of Inspector II.
3. **Cert-page sample promoted** (`~/workspace/tmp-build/gen_certs.py` BODY template): the playable sample section (`__SPSECTION__`) moved from after the game section to **directly after About**, ahead of the Book-your-exam block, on all six cert pages. Dry render (scratch copy, `/tmp/certout/`): all six pages generate; sample now at **30% (FF-I) / 33% (EMT)** of visible text, down from 50% / 52%; sections 9/9 balanced.
4. **Unsaved end screen gains the Fix CTA** (`gen_certs.py`): the unsaved branch's report now appends the same personalized button the saved branch has — "Fix [weakest domain]: get the [Cert] Study Guide — $59" — using the saved branch's exact construction. It reveals no gated score (the domain name is already open per the Oct 17 ruling). Verified: py_compile OK; the rendered sample script passes `node --check`; Fix CTA count in rendered pages = 2 (both branches).

*Considered and rejected:* moving the $320 "Failing is the expensive option" strip above the doors band on the home page. It would put an FI-II-specific fee ahead of the mains' doors — against the emphasis ruling. The strip stays after the doors.

## Findings not fixed here (with the moment and the fix)

- **F-A (proof integrity, HIGH):** the FI-II Exam System card in the products lead shelf reads *"Built and proven by inspectors who sat the same exams."* Eric has not sat Exam 67; "proven … sat the same exams" is not a claim this Desk can make, and it sits exactly at a buy decision. This is the drift class, not a style issue — routed as Proposal 1 below, and the Coordinator should census for siblings ("proven", "sat the same") on all surfaces.
- **F-B:** cert-page accuracy block lands at ~89% — after the buy buttons it exists to support. That is the §3C-spec placement ("end of products, never above price"), so I did not move it; recorded so the placement is a conscious trade, not an accident.
- **F-C:** "Your PLUS price: $53.10 (10% off)" renders on visitor-facing cards. "Your" addresses a membership the visitor doesn't hold; the nudge is good, the pronoun is wrong. Proposal 2.
- **F-D (app home):** no cost contrast anywhere on the app home; QOTD at 33%; an "For investors & partners" section (pre-revenue startup copy) sits on the consumer home page — a confidence leak at the exact moment a candidate decides whether to trust the Desk with $59; and "Bundles save 31–47
...[truncated 2604 chars]
---
## Coordinator addendum — 2026-10-17 (post-handoff verification)
- **Report file truncated at write time:** the file on disk ended mid-F-D with a literal truncation marker; the Proposals section's exact drafts were lost. The handoff summary preserves the proposals in outline (P1 replacement line, P2 PLUS-price pronoun, P3 app-home fixes, P4 webapp QOTD parity, P5 officer door = Eric's call). Exact drafts to be re-drafted at fix time; substance is NOT lost.
- **F-A FIXED by Coordinator (same day):** the false line "Built and proven by inspectors who sat the same exams." was deleted from the FI-II Exam System card in `files/site/products.html`, leaving the canonical sentence used on every other surface ("Full timed practice exams with domain scoring and a personal weak-spot report."). Census for "sat the same" / "Built and proven" across site + app + webapp sources: **0**. Baked views still carry the old line until the next integration build.
- Score as-baked: **15/20**. Four in-lane source fixes (home QOTD promoted, products re-shelved to Eric's mains order, cert sample promoted 50%→30%, unsaved end screen gains the Fix CTA) re-score after the integration bake.

---
## RE-SCORE — 2026-10-17 (fresh reviewer, post-integration bake, commit 6004446)

**Method:** same as the original walk — cold-visitor phone walk of the FRESH baked
views (`~/workspace/tmp-build/views/visitor|member|plus` + `views/app`), positions
measured as % of visible page text (scripts stripped). This reviewer did not fix
anything; every claim below was re-measured in the bake, not taken from the fix list.

## New score: 18 / 20 (was 15/20, +3)

| Subscore | Was | Now | Delta basis |
|---|---|---|---|
| First-screen hook | 3/4 | 3/4 | Live QOTD fixed; cost contrast still not in the first two screens |
| Scroll pull | 3/4 | 3/4 | Cert sample promoted 50/52% → 24/34%; departments still at 85% (blocked on Eric's P5 ruling) |
| Proof at the doubt | 3/4 | 3/4 | F-A untrue line GONE from the bake (integrity restored); home proof placement unchanged |
| Confidence architecture | 3/4 | **4/4** | Unsaved end screen carries the Fix CTA in the bake — named deduction fully closed |
| Buy-path clarity | 3/4 | **4/4** | Products opens with the mains' track shelf; P2 pronoun fixed in the bake |

## Verification of the four in-lane fixes (in the BAKE, not just source)
1. **Home QOTD promoted — CONFIRMED.** The QOTD section is the first body section
   after the hero/credential strip (visible text ~14%; raw order: `#homeqotd`
   section immediately precedes "Built for the prevention side"), rendered live
   by `qotd-pool.js` into `#homeqotd` — a real answerable question, not a teaser.
2. **Products re-shelved — CONFIRMED.** "Shop by track" leads (raw order: tracks
   section well before the FI-II Exam System card at 28%); track order inside is
   FF-I → EMT → FF-II → FI-I → FI-II → CFI, Eric's order. First priced cards are
   no longer Inspector II's.
3. **Cert sample promoted — CONFIRMED.** FF-I sample section at ~24% of visible
   text (was 50%), EMT at ~34% (was 52%), ahead of Book-your-exam (37% / 40%).
4. **Unsaved Fix CTA — CONFIRMED.** Baked ff1.html and emt.html each contain the
   "Fix '+weak+': get the … Study Guide — $59" construction exactly twice —
   once per end-screen branch — with the saved branch's wording intact.

## F-A and P2 censuses (bake-level)
- **F-A: CLEAN.** "sat the same exams" and "Built and proven" return **zero hits
  across all of `views/`** (visitor/member/plus + app). The false line that was
  live in the previous bake is gone from the shipped artifact, not just source.
- **P2: FIXED.** "Your PLUS price" = 0 in products.html in all three bakes;
  replacement reads "PLUS members pay $53.10 (10% off)" (and $89.10 / $168.30).

## Proposal status (as found by this reviewer)
- **P3 (app home) — DONE, verified in the baked app.** "For investors" = 0 hits
  in the baked app home (the word survives only in pitch.html, its proper home);
  "Bundles save 31–47%" is gone — baked app pricing now reads "Pairs save 30%,
  the four-packet Career Track saves 40%, and All-Access saves 45%," the ruled
  house labels.
- **P4 (webapp QOTD parity) — NOT DONE.** In `webapp/app/page.tsx` the QOTD
  section (line ~284) still sits AFTER "Pick your track" (line ~260). The static
  home now leads with its question; the webapp landing does not. Webapp Lead's lane.
- **P5 (officer door on home) — OPEN, Eric's call, correctly unbuilt.** "Buying
  for a crew" = 0 in the baked home; the doors band is unchanged. This is the
  blocker behind the departments position below, and it is an owner's ruling,
  not a team defect.

## Residual blockers to 20/20
1. **Cost contrast is still not in the first two screens** (hook −1). Static
   home: $320 strip at ~25%, first $59 at ~40% — unchanged. App home is worse:
   first price ($59) at 87% of visible text and no break-even line at all.
   The QOTD promotion fixed the "no live question" half of the original
   deduction; the money-contrast half stands on both surfaces.
2. **Departments/crews still at 85% of products** (scroll −1). The highest-value
   buyer still scrolls the whole page. Fixable only via P5 (Eric's ruling on an
   officer door / earlier crew placement) — recorded as blocked-on-owner, not
   blocked-on-team.
3. **No proof artifact on home before the priced cards** (proof −1). Home now
   opens with an experience (QOTD) but the first evidence artifact still arrives
   with/after the first prices (~40%); the published sample reports remain
   cert-page residents (FF-I report 73%, EMT 81%). A home-carried sample-report
   strip or accuracy line above the front doors would close this.
4. **Not blockers, recorded:** cert first Buy positions are unchanged (FF-I 67%,
   EMT 71%) — the sample moved, the buy column did not; and F-B stands as a
   conscious trade (accuracy block at 89% FF-I / 91% EMT, per the §3C placement
   spec — end of products, never above price).

**Re-score verdict:** 18/20. The two full-point recoveries (confidence, buy-path)
are real and bake-verified; F-A's removal restores proof integrity. The remaining
2 points are one design decision (money contrast + proof earlier on home/app)
and one owner ruling (P5). Nothing in this slice is currently blocked on a fix
the team has not already specified.

---
## DELTA RE-CHECK — 2026-10-17 (fresh eyes, post-Final-Polish bake, commit 16b3589)

**Method:** same walk as both prior passes — cold-visitor phone walk of the FINAL
bake (`~/workspace/tmp-build/views/`), positions as % of visible page text
(scripts stripped). Changes since the 18/20 re-score: Final Polish (money +
proof strip on both homes, SVG preview scenes, app pile parity, app.html
retitle) and P4 (webapp QOTD promoted). This reviewer fixed nothing.

## Revised score: 19 / 20 (was 18/20, +1)

| Subscore | Was | Now | Delta basis |
|---|---|---|---|
| First-screen hook | 3/4 | **4/4** | Money contrast now at ~15% home / ~31% app home (details below) |
| Scroll pull | 3/4 | 3/4 | Departments still ~87% of products — blocked on Eric's P5 ruling |
| Proof at the doubt | 3/4 | **4/4** | Real sample-report artifact now at ~17% on home, before the first priced cards |
| Confidence architecture | 4/4 | 4/4 | No regression: Fix CTA construction still ×2 per cert page in the fresh bake |
| Buy-path clarity | 4/4 | 4/4 | Mains order intact; previews sit between tracks and shelf without disturbing it |

## Measurements (fresh bake)
- **Home (11,724 visible chars):** hero CTA 10% → **QOTD → new strip "The math,
  and the proof — up front" at 14%** (raw byte order verified: hero < `#homeqotd`
  < strip < "Built for the prevention side") → cost-contrast card: $320 exam-fee
  anchor 15.0%, "Guides $59 once" 15.3%, 3.7-month break-even 16.1% →
  **SAMPLE REPORT proof card (real FF-I run: 10/15, "Close — one domain is
  dragging", Area 6 weakest 0/2) at 16.6%** → front doors (first priced cards)
  41.5%. Both halves of the original hook deduction are now closed: a live
  question AND the money contrast land inside the opening movement, ahead of
  every price. Strip present exactly once in each tier bake (visitor/member/plus).
- **App home (5,391 chars):** the strip is the first content after the hero —
  heading 28.2%, $320 anchor 30.8%, **first $59 at 31.3% (was 87%)**,
  break-even line present at 33.2% (was absent entirely), SAMPLE REPORT chip
  34.1%. "For investors" still 0. The app home's money story went from
  last-scroll to first-screen.
- **Products (17,250 chars):** "Shop by track" 14.1% → **"Inside the packets —
  previews" 29.9%** (first caption 32.9%) → FI-II Products shelf 38.8% →
  honest-start card 70.4% → **departments & academies 86.6% (was 85% —
  unmoved)**. The previews give the page a visual break in the owner's-mains
  zone without touching the shelf order; they do not move the crew block.
- **P4 (webapp QOTD parity) — CLOSED, verified in source and served output.**
  `webapp/app/page.tsx`: the single `id="qotd"` section (line 89) now sits
  directly under the hero, ahead of "Start where you are" (108), "The two
  front doors" (150), and "Pick your track" (278). The prerendered served
  home (`.next/server/app/index.html`) carries the same order (QOTD 3689 →
  Start 7107 → Doors 8638 → Tracks 12684) with exactly one `id="qotd"` — a
  move, not a copy. Recorded as a parity closure; it was not one of the two
  outstanding point deductions, so it changes no subscore.

## What is still unearned, and why
- **Scroll pull −1 stands: departments & academies at ~87% of products.**
  The highest-value buyer (a training officer buying for a crew) still scrolls
  effectively the whole page. The only specified fixes run through P5 — an
  officer door in the home doors band or an earlier crew placement — and the
  doors band is ruled at three doors by Eric. This point is **owner-blocked,
  not team-blocked**: the moment Eric rules on P5, the team can build it;
  until then 19/20 is the honest ceiling for this slice.
- Everything the team could close without an owner ruling is now closed and
  bake-verified: hook (question + contrast up top on both homes), proof
  (artifact before prices), confidence (Fix CTA, no regression), buy-path
  (mains first, pronoun fixed, P4 parity).

**Delta verdict: 19/20.** The Final Polish recovered the last two team-owned
points (hook, proof). The remaining point waits on one decision only Eric
can make (P5).
