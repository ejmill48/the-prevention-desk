# What Exam-Prep Users Want Most — Research Notes & Backlog

Compiled Oct 15, 2026 (overnight rounds) from the exam-prep product landscape:
general certification-prep research (micro-learning, gamification, spaced
repetition), fire-service prep publishers (Hirst/IFSTA model), and competitor
feature lists — including the dump sites, whose *conveniences* we match and
whose *model* (real exam questions, pass guarantees) we refuse on principle.

## The ranked desires, and where we stand

1. **"Am I ready?" — weak-spot analytics + a readiness verdict.**
   Data-driven platforms win by naming the exact domains where a candidate
   lags and tracking scores over time. HAVE: per-domain scoring in every
   engine, weakest-domain diagnosis in the app demo, score history (app KPI).
   BUILDING (Round 1, app): readiness dashboard — per-domain mastery +
   plain-language verdict from run history. SITE GAP: cert pages should show
   the same mastery idea once accounts exist (Phase 2 progress table).
2. **Flashcards with active recall, organized by deck/domain.**
   The most-cited study category in the research (Anki/Quizlet pattern):
   short cards, flip to answer, sort by "know it / still learning."
   BUILDING (Round 1, app): deck picker by certification track.
   ROUND 2 (site): per-cert flashcard decks on the website, generated from
   the question banks (stem → answer + citation), free tier = sample deck,
   full deck = packet/PLUS content per the tier rules.
3. **Mobile-first micro-learning.** Candidates study in fragments — breaks,
   commutes, queues. HAVE: installable PWA, QOTD, 5-minute games.
   BUILDING (Round 1, site): fixed mobile bottom nav (Products · QOTD ·
   App · Profile) so the phone experience stops relying on the wrapping
   top nav. KEEP: every new feature must work one-handed on a phone.
4. **Realistic timed exams, exam-environment honest.**
   Full-length, real pace, no pausing the reality away; scaled-score readout
   where the real exam is scaled. HAVE: Exam Sim (50Q/2h, scaled-75) + Member
   Sprint. KEEP THE EDGE: our sim cites the source of every answer at review.
5. **Immediate feedback with explanations AND a reference for further study.**
   The respected print model (Hirst): self-scoring + page references. HAVE —
   this is already our differentiator: every answer carries its "why" and its
   code citation. GUARD: never ship a question without both.
6. **Gamified momentum: streaks, challenges, visible progress.**
   Streaks and daily challenges are the retention engine in the research.
   HAVE: QOTD streak line (profile), games with scores. ROUND 2: streak
   tracking that persists (local today, account at Phase 2) + a weekly
   challenge slot on the games page. NO leaderboards until there's a real
   community to rank (fake boards = fabricated social proof — banned).
7. **A structured study plan, not just materials.**
   Week-by-week plans test well everywhere. HAVE: schedule templates
   (members), Eric's 8-week FI-II sprint design. ROUND 2 (site): an
   interactive study-plan page for FI-II (checkbox weeks, persists locally),
   cloned per cert as packets land.
8. **Try before you buy.** Free demo/sample is table stakes. HAVE: 15-Q
   samples, free games, QOTD — generous by design (Eric's funnel).
9. **Community / cohort.** Forums and study groups matter, but a fake or
   empty community hurts more than none. SEED ONLY: Sprint cohort waitlist
   (real demand signal) + the Desk List. Revisit after first revenue.
10. **Start/stop anywhere, any device, nothing lost.** HAVE in the app
    (localStorage progress), Phase 2 accounts make it server-true.

## App-side additions (app chat)

Ranked by the same desirability evidence, from operating the app demo:

A1. **"Your misses" review (app chat).** After any scored run, a review list
    of just the questions missed — correct answer + why + citation — stored
    with the run. Desire #5's sharpest form: feedback is good in the moment;
    a misses-only list is what candidates actually re-study. PROPOSED
    (app Round 2): extend the run record with missed-question refs and add a
    review expander to the demo results.
A2. **Weakest-domain drill (app chat).** One tap from the readiness
    dashboard → a short drill built only from the weakest domain. Desire #1
    names the gap; the drill is the fix, and the diagnose → drill → re-test
    loop is the retention mechanic. PROPOSED (app Round 2), pairs with A1.
A3. **Pause/resume for timed modes (app chat).** Desire #10 (start/stop
    anywhere) is half-kept today: progress persists between sessions, but a
    Sprint/Sim clock can't pause mid-run — real candidates get interrupted
    (shift work, kids, calls). Every serious prep app allows it. State work
    in the shared timed widget; site parity worth matching.
A4. **Spaced resurfacing for the "still learning" pile (app chat).** The
    site flashcards sort Know it / Still learning (Round 2); the research's
    actual engine is *scheduled* resurfacing (Leitner/Anki-lite): learning
    cards return after 1 day, then 3, then 7. Cheap on localStorage, and
    it's what turns a deck into a habit. Candidate for Round 3 both sides.
A5. **Offline/update discipline for the PWA (app chat).** Engineering
    backlog: when banks or prices change, installed apps must not serve a
    stale cache as current. Service-worker cache needs a version bump step
    in the release checklist (pairs with the one-command pipeline).
A6. **Accessibility pass (app chat).** Visible focus states on game
    buttons, aria labels on icon-only controls, honors reduced-motion.
    The candidate pool includes career-changers in their 40s–50s; this is
    audience fit, not polish. Sweep once, both codebases.

## Rules the research does NOT change
- Original questions only; no dumps, no "real exam questions," no pass
  guarantees — the dump sites' promises are their legal and ethical rot, and
  our accuracy brand is the counter-position.
- Explanations + citations on everything, forever (desire #5 is our moat).
- Free tier stays genuinely useful (desire #8); paid tiers stay honestly
  labeled (Eric's FREE MEMBER / PAID MEMBER system).

## Round assignments (overnight, Oct 15–16)
- Round 1: app readiness dashboard + app deck picker (app chat) ·
  site mobile bottom nav + this doc (site chat) · cross-review both.
- Round 2: site per-cert flashcard decks · FI-II interactive study plan ·
  streak persistence · cross-review, pipeline, deploy, verify.
