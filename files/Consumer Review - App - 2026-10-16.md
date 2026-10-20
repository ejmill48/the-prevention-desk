# Consumer Review — The Prevention Desk App (Oct 16, 2026)

Method: played the app as a consumer in a live DOM — every page crawled (all links
resolved, all button handlers live, no broken images), all three account states
exercised on every page that carries locked content, and every game played
end-to-end (full 25-Q Sprint with a forced miss, Mini, Sim pause/resume, Racer,
Violation, flashcards across decks, weakest-domain drill, buy-note, in-browser
test runner). 16/16 consumer behaviors pass after the two fixes below.

## FIXED during this review
1. **The Library had no account states at all.** No tier switcher, no lock
   treatment — a visitor, a free member, and a PLUS member all saw the identical
   page, and PLUS members found none of their shelf there. Now: the library
   carries the same Visitor / Free Member / PLUS preview switcher as the
   profile, the six member cards dim to teasers for visitors and open for
   members, and a new "⭐ The PLUS shelf" section (Exam Sim, full decks,
   QOTD + puzzle archives) dims for everyone below PLUS.
2. **Home-page lock cards rendered open to everyone.** index.html set no tier,
   so the dimming rules never matched and the PLUS card showed full-strength to
   visitors. The home page now defaults to the visitor view with the same
   switcher. Verified matrix on library / index / profile: visitor → member +
   PLUS dimmed & unclickable; free member → member live, PLUS dimmed;
   PLUS → everything live.

## What a consumer finds (verified working)
- Links: every internal link and anchor on all 7 pages resolves; the only "#"
  is Sign in, which opens the honest "opens at launch" note by design.
- Games: QOTD with streak, Sprint/Mini/Sim with pause honesty, misses review
  with CODE CHECK chips, readiness that firms up at 3 runs, a weakest-domain
  drill that actually starts, Racer and Violation with cited feedback,
  8 flashcard decks that flip to cited backs.
- Commerce: every buy button names its product + price and opens the honest
  launch note with the refund line; the tests page runs the real suite
  in-browser (34/34).

## Advice — where the bar is higher (Pocket Prep / UWorld polish)
1. **Motion is nearly absent** (0 keyframe animations; the flashcard "flip" is
   an instant text swap). A 3D flip + a small score moment would close most of
   the perceived-quality gap for very little code.
2. **Tap targets run small**: game buttons ≈40px tall, bottom-nav ≈37px —
   under the 44px thumb standard. A min-height bump is a 3-line CSS change.
3. **Flashcards have no self-rating** (Still learning / Got it) — Pocket Prep's
   core study mechanic, and the feedstock for spaced resurfacing (already on
   the backlog as A4). Biggest learning-value gap in the app.
4. **Picking a deck doesn't start it** — one extra tap on "Start flashcards."
   Auto-draw the first card on deck pick.
5. **The demo page is long** — add a jump row under the header (Timed ·
   Tab & Find · Violation · Cards) so consumers land on the game they came for.
6. **Streak deserves home-page prominence** — the daily hook currently sits
   inside the demo progress block; Pocket Prep leads with it.

## Where we already beat the field
Published readiness standard (no rival in the niche prints theirs), a citation
on every answer, a named lookup system (Tab & Find), pause honesty, prices
under every credible competitor, and zero dark patterns — no fake urgency, no
guaranteed-pass claims, locked content shown as teasers instead of traps.
