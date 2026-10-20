# RR-L15-02 — Webapp Exam System Persistence: Results (Oct 18, 2026)

**Rank 5 on the Next Cycle Build List · the re-run's last buildable S2 ·
F-GAME S2-3's full shape · the webapp half of CP-1. Status: BUILT +
VERIFIED on the full battery (ledger below).**

## Scoped definition (from the records — they governed)

Per the Build List rank-5 entry, the RR-L15 panel record, the fix
loop's disposition, and Second-Look merge note 13 (CP-1 is the
all-surfaces superset; rank 5 builds the webapp Exam System half):

1. **Mid-run save/resume** for the paid webapp run — Exam System
   (`system`) and Exam Sim (`sim`, the same engine and the same
   S2-3 finding) — with **the CP-1 promise in writing** on the
   surface.
2. **A question map/jump.**
3. **Auto-submit at timer expiry** (the Sim previously sat at 0:00
   "submit when ready").

Persistence is **server-side, keyed to the account**: completed runs
already persisted (attempts, 0003 — re-verified below, not rebuilt);
in-progress runs now persist too, so a run survives sessions and
devices. **Autopsy snapshots stay device-local** — decision, from the
records: the Miss-Deck build deliberately shelved snapshots as device
state (the house pattern: `pd_autopsy_<cert>`, beside `pd_diag_*` and
`pd_missdeck_v1`), and nothing in any record asks the server layer to
carry them. Not forked, not moved.

Out of scope, deliberately: the client-graded sample (15 questions,
instant feedback; its persistence contract is the saved diagnostic
report) and the static/app tiers (their CP-1 half already ships
device-local by design — Second-Look note 13's remainder is untouched
by this build).

## What was built

- **`lib/runstate.ts`** (new, pure) — the one shape discipline shared
  by the engine's mirror, the API route, and the audit:
  `sanitizeRunState` (a seedless payload is refused outright — no
  seed, no run; field-level junk is dropped, never fatal, real
  answers survive), `answeredCountOf` in the engine's engagement
  semantics (an untouched order arrangement is NOT an answer),
  `hasProgress`, `chooseNewest` (newest save wins across devices,
  ties to the server copy).
- **`lib/runstate.server.ts`** (new) — Supabase (service role) /
  DevFileStore dispatch mirroring `attempts.server.ts`. Saves REPORT
  failure (unlike best-effort attempt writes): the engine's sync line
  tells the student the truth.
- **Migration `0008_exam_run_state.sql`** (new) — `exam_run_state`
  (user_id FK → auth.users ON DELETE CASCADE, cert, mode
  system|sim, seed, state jsonb, PK (user, cert, mode)); RLS enabled,
  **zero policies** (voucher_codes posture — server-mediated only).
  The state carries ONLY the student's own work: seed, answers in
  original bank index space, position, dwell, remaining seconds.
  No question text, no keys. **Joins the sitting run list after
  0007** — enumerated as step 2g in the Launch Tap-Through Pack §3
  (which also gained the missing 2f line for 0007).
- **`app/api/runs/route.ts`** (new) — GET/PUT/DELETE. Identity only
  from the access seam: signed-out → **401 and no write, ever**.
  Read/write require the run's own entitlement (canSystem/canSim,
  mirroring /api/grade — a lapsed entitlement can neither resume nor
  overwrite); DELETE stays open to any signed-in owner. The payload
  never names its own run: cert/mode are re-stamped server-side.
- **QuizEngine** — the run now autosaves as the student works:
  account copy (debounced PUT) + device mirror (synchronous
  localStorage) + a flush on pagehide/visibilitychange. The **sync
  line states the save's status in plain words** ("✓ Progress saved
  to your account…" / "Saving…" / "⚠ Couldn't reach the server —
  kept in this browser…") — never silent. On mount, the newest saved
  state (account vs. mirror) with real progress swaps the card for
  the resume prompt — *"⏸ You left a run in progress — N of M
  answered, with T left on the clock… ▶ Pick up where I left off ·
  ↻ Start over."* Resume restores the saved **seed** (the exact
  shuffled run), answers, TEI sets/sequences + engagement flags,
  position, dwell (the Autopsy's pacing signal survives), and
  remaining seconds. A graded submit clears the save; a FAILED
  submit clears nothing. While the check is in flight the quiz
  renders **inert** (handlers locked) — no answer can land on a fresh
  run the student is about to trade for their saved one, and SSR
  keeps carrying the real practice UI (see the TEI note below).
- **Question map** — toggle grid in the run: every question numbered,
  answered/current states, click to jump. It shows answered-ness
  only — Exam Sim silence is untouched (nothing about correctness is
  revealed mid-run anywhere; auto-submit grades through the exact
  manual path and the review that follows is the standard
  post-submit one).
- **Auto-submit at expiry** — fires `finishServer` once at 0:00; on
  failure the error line shows and a manual Submit stays available
  from any question.
- **The promise in writing** — system page: *"Leave whenever you
  need to: your run saves as you go and waits for you here — saved
  to your account, on any device — until you submit."* Sim page:
  the same promise plus the clock rule, stated plainly: *"the clock
  runs only while you do. When time runs out, the run submits
  itself."*
- **Deletion** — the dev path purges run states in
  `applyDevDeletion` (new `runStatesRemoved` count); production is
  covered by the 0008 cascade. Desk Team.md's migration range now
  reads 0001–0008 (left in that file's working tree with its own
  pending position-structure changes — not swept into this commit).

**Design decision worth a manager's eye — the Sim clock pauses while
the student is away.** A resumed run restores the seconds that were
left when it saved; the copy says exactly that. This is CP-1's
interruption law ("nothing punishes a short session") applied to the
clock, and the Sim is practice at pace, not the real room. If Eric
ever wants wall-clock honesty for the Sim, it is a one-line change
(store a deadline instead of seconds) — flagged, not buried.

## Verification ledger

- **New audit `scripts/runstate-audit.mjs`: 52/52** — unit phase
  (sanitize/count/newest semantics) + HTTP E2E on the dev store:
  signed-out GET/PUT/DELETE → 401 with no row written · no
  entitlement → 403 · save → fresh-session read-back byte-identical
  (seed/answers/position/dwell/clock) · isolation (a second entitled
  user sees null) · newest save wins · Sim's own PLUS gate + target
  validation · seedless → 400, junk sanitized (real answer kept,
  index clamped) · DELETE discards, no resurrection · grade contract
  unregressed and the completed run lands in the history a fresh
  session reads · the written promise + gate state on the page · dev
  DB on disk holds exactly the expected rows · **account deletion
  purges the saved run; a replayed cookie finds nothing.**
- **Regression found and fixed inside this build:** the first cut's
  loading-gate early return removed the practice UI from SSR and
  failed 5 TEI-audit SSR checks (101/106). The inert-render design
  above replaced it; **TEI audit back to 106/106, goldens
  byte-identical** (the grading contract never moved).
- **Full battery:** TEI 106/106 · tutor 74/74 · voucher 22/22 ·
  deletion 39/39 · retention ALL GREEN · missdeck ALL GREEN ·
  readiness-parity all match · webapp build + lint clean (0 errors,
  0 warnings) · **pipeline `build_all.py` FULL — BUILD OK** (app
  tests, site QA, baked a11y guard, vault bake, ZIPs).
- Played-proof mapping, honestly by layer: the persistence contract
  is proven at the layer the promise is made (account-keyed server
  state over HTTP, fresh requests standing in for fresh sessions);
  the engine wiring is proven by build + the SSR gate/promise reads;
  no browser-driven run-through exists for the webapp in the house
  rig (the TDOC-2 interruption matrix — whose first cell this build
  closes — is the next audit round's artifact and can now test the
  fixed state, per the TDOC sequencing note).

## What remains

- **0008 runs at the sitting** (after 0007, before the hard gate).
  Until it runs in production, saved runs degrade honestly to the
  device mirror + the "kept in this browser" line — nothing breaks,
  and the sync line never claims an account save that didn't land.
- CP-1's remainder after this build is exactly what Second-Look
  note 13 predicted: static/app persistence only (already shipped
  device-local). Nothing of CP-1 is double-scoped.
