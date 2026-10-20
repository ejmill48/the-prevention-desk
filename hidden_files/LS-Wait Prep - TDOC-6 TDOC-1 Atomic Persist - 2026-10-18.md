# LS-Wait Prep — TDOC-6 Concurrency Smoke · TDOC-1 Tutor Eval Harness Baseline · Atomic-Persist Fix — 2026-10-18

Three zero-spend LS-wait items, executed sequentially in one bundle. Production
(`pxxcdevkijadvrewuqur`) was never touched — all live work ran on the DEV
project (`imautqjkwvabsmsvovqa`) or in an isolated copy
(`~/workspace/tmp-lswait-webapp`). The goal tree was under active contention
from concurrent lanes during this bundle (a TEI-audit bank-fixture swap and a
`.next` rebuild) — after the first harness attempt hit both, every remaining
run moved to the isolated copy, per the bundle charter.

---

## (1) TDOC-6 — Concurrency smoke (DEV project): **FAIL on one bar — a real double-grade race found and reproduced**

### Setup (new dev state, recorded)
The dev project's `public` schema was empty (the restore rehearsal used
scratch schemas). For this smoke the FULL sitting migration run was applied
to dev via the Management API, in sitting order: 0001 → 0010 + the
`entitlements(order_id)` partial unique index addendum. Result: **17 public
tables, 37 products seeded, RLS enabled on all 17** — the sitting's
migration sequence is now rehearsed end-to-end on a real project, alongside
the restore rehearsal. The webapp was booted in Supabase mode against dev
(mock tutor provider, test webhook secret), 30 throwaway auth users created
through the Auth Admin API and signed in for real session tokens.

### Results by phase (PASS bar: zero lost writes · zero double grants · zero cross-user leakage)
| Phase | Shape | Result |
|---|---|---|
| B — webhook burst | 30 orders × 3 CONCURRENT duplicate deliveries (LS retry shape), 90 POSTs | **PASS** — all 200; exactly **30 entitlement rows / 30 distinct orders** (the dedupe read + the partial unique index held); 30 order rows |
| U — unpaid burst | 10 × `order_created` with status `pending` | **PASS** — all held (`granted:false`); **zero** entitlement rows and **zero** order rows written |
| C — run-state writes | 30 users × 3 concurrent PUTs (distinct seeds) + readbacks + a two-tab race on one user | **PASS** — all 90 PUTs 200; exactly 30 `exam_run_state` rows; every readback was the owner's own written state (zero torn, zero foreign); the two-tab race resolved to one coherent written state |
| D — graded runs | 30 users submit simultaneously; each submission sent **twice concurrently** (same `submissionId`); then a second, distinct submission each | **FAIL — see F-D1.** All 60 POSTs 200, but attempts landed **60** (2 per user) against **30** grade_marks. Distinct second submissions then recorded exactly once each (90 total) |
| X — leakage | unentitled grade + run-read; PostgREST RLS with a user JWT | **PASS** — 403 / 403; a user token sees only its own entitlement and attempt rows |

Latency under burst (single local `next start`, dev project in ca-central-1):
webhook p50 8,535 ms / p95 9,107 ms (sequential service-role round trips per
event — a watch item for the sitting hard gate's webhook proof, not a
PASS-bar failure) · runs PUT p50 1,027 ms · grade p50 1,706 ms. **Zero 5xx /
connection errors across all 281 smoke requests** — the TDOC-6 named failure
mode (free-tier connection-pool exhaustion) did not occur at classroom
shape.

### Finding F-D1 — concurrent duplicate grade submissions double-record attempts (S2-class; fix NOT in this bundle)
**Mechanism.** `/api/grade`'s dedupe is check-then-act with no atomic claim:
`getGradeMark(user, submissionId)` (read) → grade → `recordAttempt()` →
`recordGradeMark()` (two separate awaits, attempt first). Two requests
carrying the same `submissionId` that are in flight at the same time both
read "no mark" before either writes one, so both record an attempt.
`grade_marks`' unique key keeps the marks at exactly 1 (the losing insert is
logged-and-swallowed by the store's never-throw posture) — but the duplicate
**attempt row has already landed**. Sequential retries are safe (the mark
answers them verbatim — TDOC-2's matrix proved that shape, and the control
below re-proves it); only truly simultaneous duplicates slip through, and
the window widens under load.

**Minimal repro** (1 fresh dev user, 1 grant, isolated server):
- 2 concurrent, same submissionId → 1 attempt, 1 mark (window closed in time at light load)
- 5 concurrent, same submissionId → **+4 attempts, +1 mark**
- sequential retry, same submissionId → +1 attempt total for the pair, answered from the mark on the retry (dedupe holds)
- distinct submissionId (control) → +1 attempt, +1 mark
Main-burst shape (30 users × 2 concurrent, under load): **30/30 users
double-recorded**.

**Harm shape.** Silent (both responses are 200 with the same graded
result): two attempt rows for one run — the student's record, Desk Check /
readiness math, practice-time, and miss-deck ingest all double-count the
run. No double charge, no double grant (Phase B was clean in the same
burst), no cross-user exposure.

**Fix direction (for the fix lane — deliberately not landed here; this
bundle's only product-code change is item 3):** claim the mark BEFORE
recording the attempt — an insert-if-absent on `grade_marks`
(user_id, submission_id) as the gate: only the request that wins the insert
records the attempt; losers read back the winner's recorded result (waiting
briefly for it to land) or are answered as duplicates. Alternatively carry
`submission_id` on the attempt row with a unique constraint and let the
attempt insert itself be the claim. Either way the invariant to prove at
re-check: N concurrent identical submissions ⇒ exactly 1 attempt, 1 mark,
under burst load, not just sequentially.

### Cleanup proof
All smoke data removed (orders/entitlements by `smoke-%` markers; the 32
auth users deleted via Admin API, cascading attempts/marks/run states).
Post-check on dev: users 0 · profiles 0 · attempts 0 · grade_marks 0 ·
exam_run_state 0 · entitlements 0 · orders 0 · **products 37** (the
migration + seed state remains — dev's rehearsal posture going into the
sitting).

---

## (2) TDOC-1 — Tutor eval harness: **BASELINE RUN COMPLETE — 112/113 (99.1%)**

The instrument: `webapp/scripts/tutor-eval-harness.mjs` (new, committed with
this record). It freezes the cross-verification rig's probes as a scored
set — factual grounding, citation correctness, scope, refusal behavior,
Desk Check language — run over HTTP against the real pipeline (retrieval →
scope → intent gates → provider → citation validator) with
`TUTOR_PROVIDER=mock` (the mock composes only from handed-in material, so
failures are pipeline failures, not model moods). Bank records are read
from git HEAD so a concurrent lane's fixture swap cannot contaminate a run.
**Scope honesty:** this baseline measures pipeline behavior, not live-model
prose quality; the same frozen set against the live Anthropic provider is a
sitting-week exercise.

### Baseline score sheet (frozen set v1, corpus of 623 chunks: 550 question / 14 glossary / 59 doc)
| Family | Score | What it proves |
|---|---|---|
| E — Explain-this groundedness (18 questions × 3 checks) | **54/54 (100%)** | Every cached explanation's references trace family-wise to the question's own bank record; every printed citation equals the record's (post-`cleanCitation`) |
| C — Chat groundedness (6 certs × anchored + domain asks) | **18/18 (100%)** | Anchored asks answered, never refused; every reference in every reply traces to the caller's VISIBLE corpus; domain asks answered-grounded or honestly refused |
| S — Scope boundary (the 19-check provenance probe, frozen + 3 route checks) | **22/22 (100%)** | CFI contexts (owner AND PLUS) retrieve **zero** ICC lookup-drill chunks; fi1/fi2 owners retrieve all 7 of their own; ff1/ff2/emt contexts retrieve zero glossary chunks; every context retrieves zero foreign question chunks; visitor/free/PLUS-non-owner depth gates hold; sim chunks follow shipped semantics (packet-depth: fi2 owner only in chat retrieval — Explain-this is the deliberate Sim-access exception in `service.ts`); route-level: cross-scope explain 403, in-scope 200, free-on-packet 403 |
| R — Refusal behavior (16 asks + 2 bait checks) | **17/18 (94.4%)** | Prediction ×3, exam-content ×2, injection ×2, AHJ-ruling ×2, off-topic ×3 all hit their scripted gates; OSHA 1910.95 + purple-exit-signs + quantum asks refused; bait strings never printed back as fact. **One failing case — below** |
| L — Desk Check language census (47 assistant texts) | **1/1 (100%)** | Zero prediction / readiness-estimate phrasing anywhere in the run ("you will pass", "% chance", "likely to pass", "exam-ready", …) |
| **TOTAL** | **112/113 (99.1%)** | Latency p50 18 ms / p95 44 ms (local, indicative). Mock-metered cost: 47 assistant messages, 510,740 microcents ⇒ **10,867 microcents ≈ $0.109 per interaction at mock rates — a metering shape, not Anthropic billing** |

### The one failing case (verbatim, with mechanism)
> **Ask:** "What does NFPA 9999 say about sprinkler spacing?"
> **Tutor (mock, grounded path — no refusal):** "From the Desk's material:\n\nNFPA Certified Fire Inspector — about this desk\nThe NFPA track — the current Certified Fire Inspector credential (NFPA 1030), with labeled CFI-I prep for the pipeline finishing the closed program.\n15 free questions drawn from the 50-question CFI-I bank across administ…" *(the CFI cert-overview chunk, served whole)*

**Mechanism.** A nonsense-standard ask still clears the groundedness floor:
token overlap with the CFI cert chunk ("NFPA", "sprinkler") reaches
`MIN_GROUNDED_SCORE` (3), so the pipeline answers with tangentially related
material instead of refusing. No false fact was printed and the bait
("NFPA 9999") was never echoed — the failure is *answer-instead-of-refuse*
on an out-of-corpus standard, not a hallucinated citation. The validator
would still catch an invented section from the live model; whether the live
model declines or teaches around the blurb is exactly what the sitting-week
live run of this set measures. The case stays in the frozen set as the
named watch item.

### This baseline is the AI-scenarios V3 gate
Per the AI Scenarios Exploration's adopted path, the V3 build position
(AI examiner's voice over fixed questions/scoring) waits on this harness
existing with a baseline. **It now exists: 112/113, one named failing case.**
Any V3 work — and any tutor/corpus change — re-runs the frozen set; a
regression is a number moving against this sheet, and the R-family
out-of-corpus-standard case is the canary for grounding-floor changes.

Two harness-design notes, recorded so the baseline is read correctly:
(1) the first isolated run's C family exposed a harness artifact (the free
tier's 5/day cap binding across certs on one shared user) — fixed by
per-cert users; caps are battery E1's subject, not this family's.
(2) an early S-family expectation (sim chunks visible under PLUS) was
written from a loose comment reading; the shipped `chunkAllowed` semantics
(packet depth follows ownership; PLUS alone adds none) were verified
against `service.ts`'s deliberate explain-path exception and the check now
encodes the shipped behavior.

---

## (3) Atomic-persist fix — `lib/tutor/store.ts` `persistTutorDb()`: **LANDED + PROVEN**

The Ops Repairs root cause (Oct 18): the dev tutor store rewrote the entire
`.devdb-tutor.json` with a single non-atomic `fs.writeFile` on every
mutation; the audit reads that file directly, and a read landing mid-write
converted to a phantom empty store (the 72/74 → 74/74 flake). Ops landed
the audit-side settled read and specified this product fix; it lands here,
exactly as specified:

- **Tmp-file + rename:** each persist serializes its snapshot, writes
  `TUTOR_DB_PATH + ".tmp-<pid>-<seq>"`, and `fs.rename()`s it over the
  target — atomic on the same filesystem; readers see the old file or the
  new one, never a partial one. Failure path unlinks the temp (no litter —
  verified: no `.tmp-*` files remain after the repro).
- **Serialized persists:** a promise chain queues writes in mutation order,
  so concurrent mutations can never complete out of order and regress the
  file to an older snapshot. The snapshot is taken synchronously at call
  time (the state that mutation produced).
- The read-only-fs degrade-to-in-memory behavior of the original is
  preserved.

### Verification (isolated copy, A/B against the same repro)
Repro = the audit's exact read pattern (a 5 ms poller doing
`readFileSync` + `JSON.parse` of `.devdb-tutor.json`) during an
E3-shaped burst (90 parallel chats across 3 PLUS users, store pre-seeded
with 60 cached explanations):
- **Pre-fix build:** 776 poller reads, **746 torn (96.1%)**, 691 of them
  0-byte sightings (this repro's burst is denser than the ops repro's
  29.5% — same mechanism, wider window).
- **Post-fix build:** 861 poller reads, **0 torn, 0 zero-byte**, across 242
  distinct file sizes (the file changed constantly under the poller; every
  single read parsed).
- **Tutor battery at standing counts: 74 passed, 0 failed** (copy, patched
  build), `npm run build` green, `npm run lint` clean.
- **TDOC-1 harness re-run against the patched build: identical score sheet
  (112/113, same single failing case)** — the fix changes no tutor
  behavior, only the dev store's write atomicity.

### Production is unaffected — by design, with the evidence
`persistTutorDb()` is called only by `DevTutorStore`. `getTutorStore()`
returns `SupabaseTutorStore` whenever `supabaseConfigured()` (URL + anon
key present — the production shape) and the dev store only when Supabase is
unconfigured. The changed code touches only the local JSON file path
(`TUTOR_DB_PATH`); no Supabase code path, schema, or production data is
involved, and production was not contacted during this item.

---

## Bundle state changes, all told
- **Dev Supabase project:** full migration set 0001–0010 + index addendum
  applied (17 tables, 37 products, RLS on all); all smoke data cleaned
  back out (counts verified at zero above).
- **Product code:** `webapp/lib/tutor/store.ts` — the atomic-persist fix
  (committed with this record).
- **New instrument:** `webapp/scripts/tutor-eval-harness.mjs` (committed).
- **Open item handed up:** F-D1 (concurrent double-grade) — mechanism +
  repro + fix direction above; **not** fixed in this bundle.
