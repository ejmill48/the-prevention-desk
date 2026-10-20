# Career Path Deep Build — 2026-10-19

**Dispatch (parent, Oct 19, 2026, ~5:47 PM PDT):** Eric's directives from his live walk of
the gated build — *"Needs to be clickable and take you into more details. Under cadet.
They should have outline for resume and turn it in and get tips and advice. Practice
applications. Judge it and correct it. (missed wait list, on the waitlist, you got an
interview) this is how it could be judged — Ai resume support. We have the path. We
need to dive into those paths and build. All the small details."*

**Status legend:** designed / built / proven reported separately, per the build-quality
law. Proven = driven end-to-end runs, incl. submit→feedback round trips on test
accounts against the dev backend. READY-TO-DEPLOY, no deploy.

## Serialization with the hub-structure lane

The hub record (`hidden_files/Hub Structure Amendments - 2026-10-19.md`) did not exist
when this build started (checked Oct 19, ~6:00 PM PDT and again at build start); the
hub lane is still building. This build therefore lands in NEW files/routes wherever
possible and wires doors into shared surfaces in one late serialized window, after
re-checking `git status` and the hub record if it has landed. Door targets chosen to
match the dispatch's own map (Resume Builder + Application Support doors in My
Career; rooms under the Cadet hub's Profession subcategory, doored from the Hiring
Road stage cards that are their parents).

## Design sources (all read in full before building)

- `files/Career and Wellbeing Sections - IA and Content Design - 2026-10-17.md` —
  section IA + content design S1–S10: stage strip, hiring road, interviews, resume,
  backgrounds, watch-outs, physical readiness. Gates: no invented hiring facts
  (common pattern + "it varies," or an official source), no real departments'
  interview questions, no personal-name byline, section is free and public.
- `hidden_files/Profile Enrichment Exploration - 2026-10-18.md` — E4 vault privacy,
  E5(c) self-check (adopted, builds first), E5(b) AI review (adapted; Eric's
  "Ai resume support," Oct 19, is the explicit go), E7(a) tracker (adjacent, not
  this build), ED-10 separation, the 6-item resume rubric (§9 Material Review/SME).
- Live verified copy: `files/site/hiring-road.html` + webapp
  `app/profession/success/hiring-road/page.tsx` (six stage cards + the long middle),
  `files/site/interviews.html` (complete S3 incl. practice set + self-scoring
  rubric), `files/site/resume.html`, `files/site/watch-outs.html`,
  `files/site/success.html`.

## Build plan

### 1) Stage rooms (7)
Application · Written testing · Physical (CPAT/PAT) · Background investigation ·
Oral board · Conditional offer → academy → probation · The long middle.
- Webapp: content module `webapp/lib/road-stages.ts` + one dynamic route
  `webapp/app/profession/success/hiring-road/[stage]/page.tsx`.
- Static: `files/site/road-<stage>.html` ×7 in the hiring-road page idiom.
- App: doors from the app's Profession/library surface to the rooms (app idiom).
- Content: expanded ONLY from the design blocks (S2/S3/S4/S5/S7) and the live
  stage copy. X1 one-home rule respected: the Oral board room covers the stage in
  the process and doors into the Interviews page for prep (which already carries
  the practice set + rubric); the Background and Physical rooms are the first
  deep pages for their stages and absorb the S5/S7 stage material — if the S5/S7
  section pages are built later they should door here (X1 note for the parent).
- Each stage card on the Hiring Road page becomes a door ("Go deeper →").

### 2) Resume path (webapp, account of record — `/profile/resume`)
(a) Guided outline builder: structured sections/prompts from S4 + the rubric —
contact header, certifications first (name, issuing body, number, expiry),
experience in department language, education & training, skills/apparatus.
(b) TURN IT IN: the outline/draft saves into the member's private account space
(server-side, owner-keyed; E4 privacy: account-scoped, private, never shared,
never used for anything but their own feedback; paste-as-text draft supported —
E4 sanctions paste as the alternative to file upload; the PDF/DOCX storage-bucket
vault is E4's separate P3 ingestion build, shared with E1 photos — NOT this
build; recorded here as the follow-on, not silently dropped).
(c) TIPS AND ADVICE: the E5(c) structured self-check (6 rubric items, what panels
look for, good/weak SYNTHETIC example pairs, private have-it/partial/missing
ratings, member's own fix-list) PLUS the E5(b) AI review.
**AI fences as implemented (E5b):** grounded in the published rubric + the
member's own text only · every content finding quotes the member's text verbatim
(server-validated; a finding whose quote is not in the text is dropped) · absence
findings cite the section, never invent content · adds no credentials/experience ·
banned-language census on output (no hiring prediction/guarantee language —
offending findings dropped; majority-offending output discarded wholesale) ·
labeled AI on surface and output · honest ceiling printed · provider/retention
posture printed in plain words before the first run · provider seam mirrors the
tutor's: production mode = Anthropic only when keyed, mock NEVER selectable in
production; dev = a deterministic provider that generates findings only from
locally computed rubric checks (traceable by construction) · member text is never
logged.

### 3) Practice application (`/profile/practice-application`)
Full practice form (fields modeled on real fire-service applications from
S2/S4/S5 material) → server-side deterministic judge (`webapp/lib/career.ts`):
per-field corrections + a top-line verdict on Eric's ladder, labeled PRACTICE on
its face: **"Missed the list" · "On the waitlist" · "You got an interview."**
Consistency law: band set ONLY by the rubric (fixed rule firings + fixed
thresholds); same answers → same band, proven by fixtures (each fixture run
repeatedly; boundary fixtures sit exactly on thresholds). AI plays no part in
banding; corrections are template text keyed to rule firings.

### Data & privacy
- Migration `0017_career_tools.sql` (file-only, NOT run; dev rehearsal owed,
  sitting runs it — same posture as 0016): `career_resumes`,
  `career_resume_reviews`, `career_practice_applications`; RLS enabled,
  owner-only SELECT, no write policies (service-role writes only, house pattern);
  `user_id` FK cascades from auth.users.
- Dev face: `lib/store.server.ts` DbShape gains `careerResumes`,
  `careerReviews`, `practiceApplications` with shape-coerced parsing; account
  deletion purges them (dev) / cascades (Supabase); export gains the member's own
  career records (additive keys).
- Logs: career routes log counts/ids only — NEVER document text (censused in
  recheck).
- APIs authenticate ONLY via `getServerAccess()`; signed-out → 401, writes
  nothing; every read/write keyed by the session user's id.

## Batteries
- `webapp/scripts/career-path-audit.mjs` (new): unit (judge fixtures +
  determinism repeats, rubric-check fixtures, quote validation, banned-language
  census) + E2E HTTP on the dev store (register A/B; resume save round trip;
  cross-member isolation; review round trip with planted gaps; practice submit →
  band + resubmit consistency; export scoping; account-deletion purge).
- Pipeline `build_all.py` BUILD OK (baseline: stops at site QA on exactly the 5
  known buy.html `#item-*` anchor flags — pre-existing, Doors-lane slice
  `a440c2f`, not this build's to fix; reported against that baseline).
- Webapp `npm run build` + lint · app tests (142/142 baseline).

## Independent recheck
A different agent (depth 2): re-runs the audit, runs a judging-consistency
battery with mutated fixtures, an AI-groundedness hunt (resumes/applications
with planted gaps — feedback must catch them without inventing facts), privacy
checks (cross-member isolation, log census), and the sync census ×3 surfaces.

## Hub-lane door map, as landed (read from the hub record + the tree)

The hub lane COMMITTED during this build (`7084928` Hub amendments record Part 2;
HEAD at this build's commit time `afe5e65`). Its map: Profession nested under Cadet
(webapp cadet hub carries "The Profession — the career around the certs" with doors to
/hiring-road; nav tabs removed, tap parity held via footer/homepage doors); My Career
carries named sections 📚 My Library · 📄 Resume Builder · 🎤 Application Support ·
👤 My Record · 📊 My Study · 🗓️ Dates & data, with honest "In preparation" cards at
`#resume-builder` / `#application-support` on all three surfaces — the slots this
build made real. This build flipped those cards (webapp committed here; static/app
held out of this commit per tree discipline — see below).

**Rubric-gate note, surfaced for the parent:** the hub record (Part 1B) drafted the
self-check rubric as an Eric pass batch and labeled the tool "In preparation" until
that pass lands. THIS build's parent dispatch ordered the resume path built and
cites Eric's Oct 19 "Ai resume support" directive as his explicit go for the AI
tier; the rubric built here is the Material Review/SME rubric already on file in
the enrichment exploration (§9, adopted for E5(c)) — not the hub lane's separate
draft batch. If Eric's pass amends rubric wording, `webapp/lib/career.ts`
RESUME_RUBRIC is the single place it lands (self-check, AI grounding, and review
prompts all read from it). Flagged, not silently resolved.

## Results (Oct 19, 2026, evening)

### 1) Stage rooms — BUILT + PROVEN (rendered in the green webapp build; static QA-clean)
- Webapp: `lib/road-stages.ts` (content module) + dynamic route
  `app/profession/success/hiring-road/[stage]/page.tsx` — all 7 rooms prerendered
  (build output lists them); the six Hiring Road stage cards + the long-middle
  section now carry "Go deeper" doors.
- Static: `files/site/road-{application,written-testing,physical,
  background-investigation,oral-board,conditional-offer,long-middle}.html` —
  native template, breadcrumb + room strip + prev/next, QA-globbed and clean.
- App: door list in `files/app/library.html`'s Profession section (its Cadet section
  only doors onward to the /cadet hub — recorded by the builder) — held out of this
  commit (logo header hunk in the same line region; see Held out).
- Content discipline: rooms expand only the verified record (live cards + design
  S2/S3/S4/S5/S7). Oral board room doors to Interviews for prep (X1). Nothing
  unsourceable was claimed; no honest-structure placeholders were needed.

### 2) Resume path — BUILT + PROVEN end-to-end on the dev backend
- `/profile/resume`: guided outline (contact · certifications-as-evidence ·
  experience · education/training · skills · paste-a-draft), TURN IT IN
  (PUT/GET/DELETE `/api/career/resume`, owner-keyed), E5(c) self-check (6 rubric
  items, panels-look-for, synthetic good/weak pairs, private ratings + fix-list),
  E5(b) review (POST `/api/career/resume/review`) with the provider/retention
  posture + honest ceiling printed before the first run.
- AI fences as implemented (lib/career-review.server.ts + career.ts validator):
  rubric-only grounding · verbatim-quote enforcement (fabricated quotes dropped,
  count-only stored) · banned-outcome-language census (majority-failing AI output
  discarded wholesale for deterministic findings) · provider discipline mirrored
  from the tutor (production: Anthropic-or-dark, deterministic NEVER selectable;
  dev: deterministic provider generating only from computed rubric checks) ·
  honest provider naming on every stored review.
- PROVEN scope, stated plainly: the round trip is driven against the deterministic
  provider (dev backend, career-path-audit Phase 2). The Anthropic path is built
  and its post-generation fences are unit-proven (validator fixtures), but it was
  NOT live-driven in this build — no key is available to this lane (the stored
  connector key is known-invalid; the production key wires at the sitting, same
  as the tutor). First live AI review = a sitting-week proof.
- NOT built (named, per E4): the PDF/DOCX file vault (storage bucket ingestion is
  E4's P3 build, shared with E1 photos). Turn-in v1 = outline + paste-as-text,
  which E4 sanctions as the alternative path. The My Career card copy says so.

### 3) Practice applications — BUILT + PROVEN, consistency pinned
- `/profile/practice-application`: full practice form → POST
  `/api/career/practice-application` → deterministic judge (lib/career.ts) →
  per-field corrections + verdict on Eric's ladder, PRACTICE-labeled on its face.
- Consistency proof: 17 fixtures in lib/career-fixtures.ts — every band, every
  blocker class, both score boundaries (6 → waitlist, 7 → missed), and the two
  honesty fixtures (disclosed-and-explained termination → interview; no-certs-yet
  honestly declared → interview). Each fixture judged 3× with byte-identical
  verdicts in the audit's unit phase; wire phase re-proves band + identical
  resubmission over HTTP. AI has no path to the band (no AI in the judge module).

### Data
- Migration 0017 (file-only, NOT run; dev rehearsal on imautqjkwvabsmsvovqa
  PENDING; production at the sitting; code fails soft until then — same posture
  as 0016). Dev faces in lib/store.server.ts; deletion purges proven on stored
  state; export carries the member's career data (owner-only, proven).

### Batteries
- career-path-audit: **121 passed, 0 failed** (final state; see the recheck section) (unit + HTTP round trips:
  401 posture, turn-in→review with planted gaps caught + verbatim-quote proof,
  wire judging + resubmission consistency, cross-member isolation, export
  scoping, deletion purge, document-marker-never-in-server-output).
- Webapp `npm run build` green (all new routes listed); eslint clean on every
  touched file; tsc clean.
- Pipeline build_all.py: all generators OK; site QA stops on EXACTLY the 5 known
  buy.html `#item-*` anchors (pre-registered baseline, Doors-lane slice a440c2f —
  not this build's). My two initial profile.html target flags cured by the house
  static→app door idiom (`../app/profile.html#…`, the ../app/tutor.html
  precedent); re-run confirms 5/5 are the baseline only. QA glob covers the 7
  new road pages — clean.
- App tests: **142 passed, 0 failed**.
- Regressions: profile-library-audit **90/90** · account-deletion-audit **44/44**
  (shared store/export surfaces unharmed).
- Environment note: /tmp tmpfs (512M) was 100% full from a concurrent lane's
  471M recheck dir — batteries were run with TMPDIR redirected to
  ~/workspace/tmp-batteries; nothing of the other lane's was touched. Batteries
  also need GATE_ENABLED=0 (gate defaults on in proxy.ts); the career audit pins
  it internally.

### Held out of this build's commits (tree discipline, Gold W5 precedent)
Complete and working in the tree, but each file also carries the logo lane's
uncommitted header hunks — they ride the coordinator's consolidation sweep:
- files/site/hiring-road.html (7 stage-card/long-middle door hunks)
- files/site/profile.html (2 card flips; tool doors retargeted to ../app/ idiom)
- files/app/profile.html (2 card flips)
- files/app/library.html (stage-room + tool door list in the Profession section)

### Judge hardening (builder's own catch, post-commit)
Reviewing the "account for the period" standard the form itself teaches, two
holes were found and closed after the first commit: a job neither marked current
nor given an end date drew no correction, and an unexplained trailing gap after
the most recent role (no current job) drew none either. Both now fire
(minor / major respectively), with two fixtures added
(waitlist-trailing-gap-unexplained · waitlist-missing-end-date); the audit
re-ran at **111 passed, 0 failed** and the webapp rebuilt green. The recheck
agent was notified mid-flight to probe exactly these cases against the final
code.

### Independent recheck — COMPLETE (different agent; verdicts on the final code)
Judged change set c51d699 + c3bb4e7 + 2f1ce4b + 6b9f256. No area REFUTED.
Per area, from the recheck's final report:
- **1 · Audit re-run — CONFIRMED.** Ran serially, twice (before and after
  the hardening commit landed): **111 passed, 0 failed** both times,
  matching the record's updated claim.
- **2 · Judging consistency — WITH-NOTES.** 41 single-field mutations:
  blockers and single minors land exactly where the rubric says;
  the builder's two hardening cases verified explicitly (neither-current-
  nor-ended = new minor + knock-ons, score 4; trailing gap = new major,
  score 2; recent-end control stays interview). Independent boundaries
  from the published weights: 5/6 → waitlist, 7/8 → missed. Determinism:
  two seeded fuzz runs (200 + 200 answer sets ×2) — 0 mismatches.
  Disclosure direction correct. **Two no-op defects found** — see Cures.
- **3 · AI groundedness — WITH-NOTES.** Validator: near-verbatim and
  cross-line-stitched quotes dropped; direct banned phrasings dropped;
  unknown rubric ids dropped; honest findings kept. Two survivals —
  softened outcome language and invented-rating prose on a genuine
  quote — see Cures + Known limitation. checkResumeText: both month
  formats caught identically as expired; **a bare year-range expiry
  ("Certified EMT 2019-2024") NOT caught as expired** (generic
  missing-expiry only) — see Cures; length-only resume draws exactly
  the length finding; "photography" hobby does not false-positive.
  Provider discipline code-read and quoted line-by-line (production =
  Anthropic-or-null, deterministic unselectable, input capped, dropped
  text never stored, system prompt anti-prediction only).
- **4 · Privacy — CONFIRMED.** Console census enumerated: career-review
  logs status/error-name/counts only; career.server logs user id + DB
  error only; zero console calls anywhere else in the career modules.
  No route accepts a user id from a payload. ED-10 grep clean.
  Migration 0017 posture verified (RLS ×3, owner-SELECT only, cascades).
- **5 · Sync census ×3 — CONFIRMED.** Webapp rooms prerendered + doored
  (line-cited); static rooms committed, hiring-road/profile doors
  verified in the working tree exactly as disclosed; app library door
  block + flipped profile cards verified in the working tree; copy
  fidelity: application room diffed paragraph-by-paragraph, oral-board
  + background 15/15 content strings verbatim, zero invented claims,
  zero commerce in room bodies.
- **6 · Labeling — CONFIRMED.** Practice verdict PRACTICE-labeled on its
  face in three places. Banned-pattern census over member-facing career
  copy: zero hits, except ONE literal hit in road-stages.ts (the
  conditional-offer room's caution against reading "conditional" as
  "guaranteed") — semantically the opposite of a promise; no action.

**Correction of record (builder's error, owned):** an earlier version of
this section (commit c0c60f5) dispositioned a claimed "unsigned-
application blocker collapse" as NOT REPRODUCED. That claim appeared
only in a condensed interim preview of the recheck's report; **the
recheck's final report contains no such claim** — its Area 2(d) is the
disclosure probe, which passed. (The unsigned case was nevertheless
verified correct twice during that detour — lib-level and over HTTP,
both blockers store — so the behavior is proven either way.) The
dispositions below are the recheck's actual findings.

**Cures (this commit):**
1. Judge no-op (i): `over18 = false` changed nothing for an adult DOB.
   Now an eligibility BLOCKER — as answered, the candidacy ends at the
   checkbox, symmetric with authorized-to-work. Fixture:
   missed-over18-answered-no.
2. Judge no-op (ii): `noCerts = true` with certifications listed changed
   nothing. Now a minor certifications correction (the reverse direction
   was already judged). Fixture: waitlist-nocerts-contradiction.
3. Checker: bare year-range expiry now parses (the range's end year is
   the claimed expiry, December). Fixture text YEAR_RANGE_RESUME_TEXT +
   audit assertion — "Certified EMT 2019-2024" reads as expired, quoted
   verbatim.
4. Softened outcome language (from c0c60f5, stands): the census drops
   land-the-job forms, "get you hired", helps-you-land/get/win, chances
   language, likely-to-be-hired, "will love"; audit pins the drops plus
   a plain-coaching control that must not flag.
5. Invented-rating markers added to the census (gold-standard, top-tier,
   best-in-class, world-class, nationally ranked/rated/recognized,
   top-N%) with an audit assertion on the recheck's exact example —
   a PARTIAL mitigation only; see the known limitation.

**Known limitation (recorded, per the recheck's recommendation):** the
AI validator mechanically proves quote-grounding, rubric membership,
and pattern-denylist compliance. It cannot fully decide prose-level
invention — a finding that attaches an unclaimed EVALUATION to a
genuine quote in novel wording can still pass. Backstops: the system
prompt forbids it; the wholesale-discard rule (dropped > kept →
deterministic findings served instead); and the deterministic provider
is the only provider that has ever run in a proven environment, with
the Anthropic path's first live drive still owed at the sitting, where
this limitation should be re-examined against real output. The fence
is therefore reported as **strong on grounding, partial on prose
invention** — not as absolute.

### Final battery board
career-path-audit **121/121** (17 judge fixtures) · profile-library-
audit **90/90** · account-deletion-audit **44/44** · app tests
**142/142** · webapp build green · eslint clean · tsc clean · pipeline
stops at site QA on exactly the 5 known buy.html baseline anchors.
Commits: c51d699 (webapp) · c3bb4e7 (static rooms) · 2f1ce4b (record) ·
6b9f256 (judge hardening) · c0c60f5 (softened-language census + quote
alignment) · this cure commit. READY-TO-DEPLOY, no deploy.
