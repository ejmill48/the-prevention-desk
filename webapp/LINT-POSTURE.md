# LINT-POSTURE.md — The Lint Posture Register

**What this file is.** The Register is the enforcement form of the estate's lint posture ruling: one row per lint message the estate has adjudicated and accepted as idiom, keyed by file · rule · sanctioned shape · disposition citation. Rows are keyed by file and shape, not bare line numbers, so they survive edits; line locators given are as read at the cited baseline. Every accepted instance fires on every lint run — nothing here silences a rule, a file, or a class in config. The only config-level disposition in force is Lane 0's generated-output ignore (`**/.build/**`), where the unit of exclusion is a build artifact, not code anyone wrote.

**The ruling it enforces.** *CI Lint Lane 5 — Harness-Idiom Posture Ruling*, adopted at the App chair (App & Web Build home) on **Oct 28, 2026**, under the seat-approved lint-cure decomposition (seat approval Oct 28, 2026, DELEGATED ⚑). Text of record: `files/CI Lint Lane 5 - Posture Ruling (DRAFT for the Chair) - 2026-10-28.md` — adopted as drafted on all four severable questions (the chair's ruling filed to the seat, Oct 28, 2026). This Register is seeded from the dispositions that ruling cites; amendment is only by chair ruling appended here with provenance — never a silent edit.

**How a lint read is adjudicated against this Register.** The lint rules stay at full strength. A lint read is diffed against this Register: **output minus Register = findings** (each finding is cured, or brought to the App chair for a disposition that amends this ruling — never silently absorbed, never bulk-disabled, never suppressed in source without a Register row). **A Register row no longer in the output is struck**, with the removal's evidence cited on the row. **"Lint green" under the ruling means exactly: that diff is empty AND the §8 cleanup queue reads zero** — not that the raw count reads zero.

**Cadence, in brief** (ruling §4). Owner: the App chair. The Register is re-read at **every CI-faithful re-lint** and at **every CI lint-red read** (CI's red is read against this Register plus the §8 queue, not against zero). **Count-move trigger:** whenever any registered class's standing count moves in any re-lint, the lane that observed the move does not close until the move is adjudicated — a new instance is a finding until the chair dispositions it; a vanished instance strikes its row with evidence. **Touch trigger:** any lane touching a file that carries a Register row re-checks that instance against its row before closing; if the change voids the fact the row's sanction rests on, the row returns to the chair (see the conditional acceptances noted on rows in Classes 1–2).

**Standing read at seeding (Oct 28, 2026):** the tree's CI-faithful lint read is **151 problems / 52 errors / 99 warnings** (`files/CI Lint Lane 4 - Merge Landing Record - 2026-10-28.md`). Accounting: **151 = 134 accepted** (122 under the ruling's §2 classes 1–7, below, + 12 under Amendment A) **+ 11** in the §8 cleanup queue (tracked, NOT accepted) **+ 6 held** findings-in-waiting (§9, NOT Register rows). **All 52 errors are Register-accepted instances.** The Register's operating line, restated from the ruling: **a count move in any class is adjudicated before the observing lane closes.**

**Amendment — Oct 28, 2026 (Lint Lane 4b merge; count-move trigger under ruling §4 cadence: −6 warnings, §9 held 6 → 0; chair-authorized):** the six held tutor-gate items are **CURED** (three-limb proofs complete: `files/CI Lint Lane 4b (Held Tutor-Gate Items) - Record - 2026-10-28.md`; merge: `files/CI Lint Lane 4b - Merge Record - 2026-10-28.md`). The standing read is now **145 problems / 52 errors / 93 warnings** = **134 accepted + 11 queue + 0 held** (warnings 93 = 82 accepted + 11 queue; errors 52, all accepted).

---

## Class 1 — `react-hooks/set-state-in-effect` (E) · 38 accepted

Sanctioned shapes (ruling §2 row 1): the seven synchronization shapes below — every flagged write syncs state from a source outside React's render model; Lane 3 read every instance at its call site and found **zero derived-state hazards**. An instance is a FINDING when the effect derives state from props/state, or the write is a synchronous cascade with no source outside the render model, or the shape is none of the seven named. Disposition citation for all 38 rows: `CI Lint Lane 3 (Hooks Correctness) - Record - 2026-10-28.md` §3.2.

### Shape: async-fetch effects ×11 (every write lands after an `await`)

| File (locator at Lane 3 baseline) | Rule | Shape | Citation |
|---|---|---|---|
| `app/profile/get-hired/[runId]/run-room-client.tsx:77` | set-state-in-effect | async-fetch | Lane 3 §3.2 |
| `app/get-hired/page.tsx:50` | set-state-in-effect | async-fetch | Lane 3 §3.2 |
| `app/inbox/page.tsx:45` | set-state-in-effect | async-fetch | Lane 3 §3.2 |
| `components/CompPersonas.tsx:61` | set-state-in-effect | async-fetch | Lane 3 §3.2 |
| `components/PlusCodeCard.tsx:36` | set-state-in-effect | async-fetch | Lane 3 §3.2 |
| `components/ProfilePhoto.tsx:57` | set-state-in-effect | async-fetch | Lane 3 §3.2 |
| `components/ResumeVault.tsx:55` | set-state-in-effect | async-fetch | Lane 3 §3.2 |
| `components/ReviewerSection.tsx:87` | set-state-in-effect | async-fetch | Lane 3 §3.2 |
| `components/TgFixWork.tsx:81` | set-state-in-effect | async-fetch | Lane 3 §3.2 |
| `components/kids-consent/ConsentFlow.tsx:251` | set-state-in-effect | async-fetch | Lane 3 §3.2 |
| `components/InterviewHistory.tsx:272` | set-state-in-effect | async-fetch | Lane 3 §3.2 |

### Shape: mount/storage external-sync ×17 (hydration from a client-only source; the effect is the SSR-safe form)

| File (locator at Lane 3 baseline) | Rule | Shape | Citation |
|---|---|---|---|
| `components/FlashcardsPlayer.tsx:169` | set-state-in-effect | mount/storage sync (store + schedule backfill, `hydrated`-gated) | Lane 3 §3.2 |
| `components/PhotoIdDeck.tsx:89` | set-state-in-effect | mount/storage sync | Lane 3 §3.2 |
| `components/kids-consent/ConsentFlow.tsx:121` | set-state-in-effect | mount/storage sync (device-receipt re-read on view change) | Lane 3 §3.2 |
| `components/EscapePlanBuilder.tsx:106` | set-state-in-effect | mount/storage sync | Lane 3 §3.2 |
| `components/EscapePlanGame.tsx:244` | set-state-in-effect | mount/storage sync | Lane 3 §3.2 |
| `components/LessonReader.tsx:60` | set-state-in-effect | mount/storage sync | Lane 3 §3.2 |
| `components/OnlineColoring.tsx:136` | set-state-in-effect | mount/storage sync | Lane 3 §3.2 |
| `components/PassportBook.tsx:104` | set-state-in-effect | mount/storage sync | Lane 3 §3.2 |
| `components/SpotHazardGame.tsx:66` | set-state-in-effect | mount/storage sync | Lane 3 §3.2 |
| `components/StationTour.tsx:257` | set-state-in-effect | mount/storage sync | Lane 3 §3.2 |
| `components/MaydayScenario.tsx:53` | set-state-in-effect | mount/storage sync (autosave snapshot restore) | Lane 3 §3.2 |
| `components/ShiftRecoveryTool.tsx:118` | set-state-in-effect | mount/storage sync | Lane 3 §3.2 |
| `components/SleepRoutineTool.tsx:93` | set-state-in-effect | mount/storage sync | Lane 3 §3.2 |
| `components/StressReflectionTool.tsx:105` | set-state-in-effect | mount/storage sync | Lane 3 §3.2 |
| `components/StudyPlanChecklist.tsx:60` | set-state-in-effect | mount/storage sync | Lane 3 §3.2 |
| `components/SupportPlanTool.tsx:153` | set-state-in-effect | mount/storage sync | Lane 3 §3.2 |
| `components/GuidedBreathingTool.tsx:66` | set-state-in-effect | mount/storage sync (matchMedia mount read) | Lane 3 §3.2 |

### Shape: client-clock sync ×2 (the value must be the client's local date)

| File | Rule | Shape | Citation |
|---|---|---|---|
| `components/CompletionCertificate.tsx:25` | set-state-in-effect | client-clock sync | Lane 3 §3.2 |
| `components/SecondAttemptFlow.tsx:106` | set-state-in-effect | client-clock sync | Lane 3 §3.2 |

### Shape: URL-param sync ×1

| File | Rule | Shape | Citation |
|---|---|---|---|
| `components/TabMapCapture.tsx:28` | set-state-in-effect | URL-param sync (`window.location.search` post-mount) | Lane 3 §3.2 |

### Shape: guarded one-way prefill ×1

| File | Rule | Shape | Citation |
|---|---|---|---|
| `components/SprintWaitlistForm.tsx:27` | set-state-in-effect | guarded one-way prefill (can never overwrite typed input) | Lane 3 §3.2 |

### Shape: transition/driver effects ×5 (one-shot or phase-entry; the flagged set *is* the transition)

*Conditional acceptance (ruling §5.6): these rows stand while their guards remain as read — including `SignInFilmPopup.tsx`'s J-1 presentation sequence, whose restructuring would re-open the defect J-1 closed.*

| File | Rule | Shape | Citation |
|---|---|---|---|
| `components/DiagnosticRunner.tsx:208` (at 212 post-C-4) | set-state-in-effect | transition/driver (deadline transition, one-shot) | Lane 3 §3.2 |
| `components/FieldModeDrills.tsx:59` | set-state-in-effect | transition/driver (per-drill reset on `[index]`) | Lane 3 §3.2 |
| `components/PhotoIdDeck.tsx:158` | set-state-in-effect | transition/driver (phase-entry clock reset) | Lane 3 §3.2 |
| `components/IbcQuiz.tsx:112` | set-state-in-effect | transition/driver (countdown-expiry submit driver) | Lane 3 §3.2 |
| `components/SignInFilmPopup.tsx:148` | set-state-in-effect | transition/driver (J-1 presentation sequence) | Lane 3 §3.2 |

### Shape: external-store merge ×1

*Conditional acceptance (ruling §5.6): stands while localStorage remains the record of record for Desk Marks.*

| File | Rule | Shape | Citation |
|---|---|---|---|
| `components/FlashcardsPlayer.tsx:430` | set-state-in-effect | external-store merge (Desk Marks; localStorage is the record of record, write-back placement is the point) | Lane 3 §3.2 |

**Class 1 sum: 11 + 17 + 2 + 1 + 1 + 5 + 1 = 38 ✓**

---

## Class 2 — `react-hooks/refs` (E) · 8 accepted

Sanctioned shapes (ruling §2 row 2): render-phase ref reads inside a component that is a ref-engine by design, and per-row reads of a completed, immutable run-phase record. An instance is a FINDING when a render read gates UI on a value another flow can set without a coupled state change (the QA-51 failure shape), or a render-phase **write** occurs outside the setter path. Disposition citation for all 8 rows: Lane 3 Record §3.2.

*Conditional acceptance (ruling §5.6): the seven `GuidedBreathingTool.tsx` rows stand while the component remains a tick-driven ref engine — a redesign voids them.*

| File (locators at Lane 3 baseline) | Rule | Shape | Citation |
|---|---|---|---|
| `components/GuidedBreathingTool.tsx` (×7: lines 162 · 163 · 239 · 242 · 245 ×2 · 263) | refs | ref-engine render reads (values advanced only by the component's own 100 ms interval + handlers, each advance ticked) | Lane 3 §3.2 |
| `components/QuizEngine.tsx:1363` (at 1366 post-C-7) | refs | immutable-record per-row read (dwell map complete + immutable once `result` exists) | Lane 3 §3.2 |

**Class 2 sum: 7 + 1 = 8 ✓**

---

## Class 3 — `react-hooks/purity` (E) · 5 accepted

Sanctioned shapes (ruling §2 row 3): impure calls whose impurity is the semantics — request-time computation in a server component, wall-clock display math, and handler/interval contexts the analyzer attributes to render. An instance is a FINDING when an impure call runs in a client component's render and its value can diverge observably across renders of the same inputs. Disposition citation for all 5 rows: Lane 3 Record §3.2.

| File (locators at Lane 3 baseline) | Rule | Shape | Citation |
|---|---|---|---|
| `app/bureau/mirror/page.tsx:65` | purity | server request-time computation (rolling window is the face's semantics; the face is dynamic) | Lane 3 §3.2 |
| `components/FieldModeDrills.tsx:68` | purity | handler context misattributed to render (`performance.now()` in the `answer()` handler) | Lane 3 §3.2 |
| `components/GuidedBreathingTool.tsx` (×3: lines 99 · 135 · 157) | purity | wall-clock display math (`phaseElapsedMs`) + interval/handler contexts attributed to render | Lane 3 §3.2 |

**Class 3 sum: 1 + 1 + 3 = 5 ✓**

---

## Class 4 — `react-hooks/exhaustive-deps` (W) · 1 accepted

Sanctioned shape (ruling §2 row 4): an omission where every missing dependency is neutralized by construction, stated dep by dep on the row. An instance is a FINDING when a missing dep can go observably stale, or the neutralization cannot be stated dep by dep. Citation: Lane 3 Record §3.2.

| File | Rule | Shape | Citation |
|---|---|---|---|
| `components/PhotoIdDeck.tsx:197` | exhaustive-deps | omission neutralized by construction (clock effect: `cardIdx` is a pure derivation of the `pos` dep · `finishRound` reads `resultsRef.current` fresh · `round.cards.length` covered by the `round.id` dep · functional setState throughout) | Lane 3 §3.2 |

**Class 4 sum: 1 ✓**

---

## Class 5 — `@next/next/no-location-assign-relative-destination` (W) · 3 accepted

Sanctioned shape (ruling §2 row 5): hard navigation where the surface must not survive its own context — a post-mutation exit to the server record of record. An instance is a FINDING when ordinary in-app navigation uses it, or the destination does not require teardown of the mounted surface. Citation for all 3 rows: Lane 3 Record §3.2.

| File (locators at Lane 3 baseline) | Rule | Shape | Citation |
|---|---|---|---|
| `app/profile/get-hired/[runId]/run-room-client.tsx:159` | no-location-assign | post-mutation hard exit (after successful POST; mounted run-room state must not survive) | Lane 3 §3.2 |
| `app/profile/get-hired/[runId]/run-room-client.tsx:171` | no-location-assign | post-mutation hard exit (draw / next-loop) | Lane 3 §3.2 |
| `app/get-hired/page.tsx:78` | no-location-assign | post-mutation hard exit | Lane 3 §3.2 |

**Class 5 sum: 3 ✓**

---

## Class 6 — `@next/next/no-html-link-for-pages` (E) · 1 accepted

Sanctioned shape (ruling §2 row 6): the router-independent global error boundary. An instance is a FINDING when any non-boundary surface uses a plain anchor for an app route. Citation: Lane 3 Record §3.2 (adjudication first stated in the Census, §4 item 4).

| File | Rule | Shape | Citation |
|---|---|---|---|
| `app/global-error.tsx:101` | no-html-link-for-pages | global error boundary's home link (the failure surface must not depend on the client router surviving) | Lane 3 §3.2 · Census §4 |

**Class 6 sum: 1 ✓**

---

## Class 7 — `@typescript-eslint/no-unused-expressions` (W) · 66 accepted — all in `scripts/**`, zero in shipped code

Sanctioned shape (ruling §2 row 7): the harness check idiom — expression statements in harness scripts whose evaluation *is* the assertion. An instance is a FINDING when it appears in shipped code (`app/` · `components/` · `lib/` — standing count zero), or the expression carries no assertion semantics anywhere (a genuinely dead expression is dead code, disposed under Lane 4's form, not this posture). Rows are by file + shape per the census's HARNESS-IDIOM class (`CI Lint Backlog - Census and Classification - 2026-10-28.md` §4), with per-file counts derived first-hand from the census's own lint JSON and the Lane 4 baseline lint JSON, which agree exactly.

| File | Count | Shape | Citation |
|---|---|---|---|
| `scripts/fieldmode-harness.mjs` | 49 | harness check idiom (the `check()` expression-statement form) | Census §2 · §4 + lint JSON |
| `scripts/codebook-landings-harness.mjs` | 1 | harness check idiom | Census §4 + lint JSON |
| `scripts/cohort-aggregate-harness.mjs` | 1 | harness check idiom | Census §4 + lint JSON |
| `scripts/continuation-pitch-harness.mjs` | 1 | harness check idiom | Census §4 + lint JSON |
| `scripts/diagnostic-enforcement-harness.mjs` | 1 | harness check idiom | Census §4 + lint JSON |
| `scripts/diagnostic-harness.mjs` | 1 | harness check idiom | Census §4 + lint JSON |
| `scripts/diagnostic-interval-harness.mjs` | 1 | harness check idiom | Census §4 + lint JSON |
| `scripts/diagnostic-profile-harness.mjs` | 1 | harness check idiom | Census §4 + lint JSON |
| `scripts/diagnostic-reps-harness.mjs` | 1 | harness check idiom | Census §4 + lint JSON |
| `scripts/emblem-wiring-check.mjs` | 1 | harness check idiom | Census §4 + lint JSON |
| `scripts/first-read-overlap-harness.mjs` | 1 | harness check idiom | Census §4 + lint JSON |
| `scripts/fork2-arming-harness.mjs` | 1 | harness check idiom | Census §4 + lint JSON |
| `scripts/fork3-plan-check.mjs` | 1 | harness check idiom | Census §4 + lint JSON |
| `scripts/free-door-machinery-harness.mjs` | 1 | harness check idiom | Census §4 + lint JSON |
| `scripts/mini-diagnostic-harness.mjs` | 1 | harness check idiom | Census §4 + lint JSON |
| `scripts/reviewer-harness.mjs` | 1 | harness check idiom | Census §4 + lint JSON |
| `scripts/sprint-2024-route-harness.mjs` | 1 | harness check idiom | Census §4 + lint JSON |
| `scripts/word-games-verify-harness.mjs` | 1 | harness check idiom | Census §4 + lint JSON |

**Class 7 sum: 49 + 17 × 1 = 66 ✓**

> **Source note (flagged on the Register, both sides shown).** The census report's §3 file table attributes warning totals to `scripts/free-door-machinery-harness.mjs` (7), `lib/paper-incident/harness.mjs` (3), and `scripts/codebook-ibc-census.mjs` (3) under the unused-expressions heading; the census's own lint JSON — and the Lane 4 baseline lint JSON, independently — show those files' warnings are `@typescript-eslint/no-unused-vars`, and the unused-expressions mass outside fieldmode is 17 single instances across the 17 files tabled above. The per-file rows in this class follow the two agreeing JSON artifacts; the §3 table's dominant-rule labels for those three files do not govern. (No count changes: both sides total 66.)

**Accepted total under the ruling's §2 classes 1–7: 38 + 8 + 5 + 1 + 3 + 1 + 66 = 122 ✓** (errors 52 = 38 + 8 + 5 + 1 · warnings 70 = 1 + 3 + 66).

---

## Amendment A — `omit-by-destructure field-strip` (`@typescript-eslint/no-unused-vars`, W) · 12 accepted

**Amendment A to the Lane 5 posture ruling, ruled at the App chair, Oct 28, 2026** (appended with provenance per ruling §4; the ruling's text is unaltered). A new accepted class: an unused-vars instance is sanctioned where the binding's sole work is **excluding a named field from a client-bound return** — the destructure-omit shape `const { userId: _owner, storagePath: _path, ...entry } = record; return entry;`. The stripped fields include the privacy-relevant `userId` and `storagePath`; a bare removal either is a syntax error or leaks the stripped field into the returned entry. An instance is a FINDING when the stripped field is not a client-bound exclusion, or the binding is used elsewhere.

The chair's reasoning, in two lines: the twelve instances are individually adjudicated — Lane 4 read each in place and proved the omission is the work; the config alternative (`ignoreRestSiblings`) was considered and rejected — it would accept future instances silently by code shape rather than by adjudicated row, which is the class-silencing the ruling refuses.

| # | Binding | File (locator) | Stripped field / face | Citation |
|---|---|---|---|---|
| 1 | `_ok` | `app/api/bureau/admin/route.ts:86` | `ok` from the bureau admin JSON response | Lane 4 Record §4 |
| 2 | `_owner` | `lib/member-files.server.ts:267` | `userId` (record write path) | Lane 4 Record §4 |
| 3 | `_path` | `lib/member-files.server.ts:267` | `storagePath` (record write path) | Lane 4 Record §4 |
| 4 | `_owner` | `lib/member-files.server.ts:328` | `userId` (`toEntry`) | Lane 4 Record §4 |
| 5 | `_path` | `lib/member-files.server.ts:328` | `storagePath` (`toEntry`) | Lane 4 Record §4 |
| 6 | `_owner` | `lib/recordings.server.ts:255` | `userId` (`toEntry`) | Lane 4 Record §4 |
| 7 | `_path` | `lib/recordings.server.ts:255` | `storagePath` (`toEntry`) | Lane 4 Record §4 |
| 8 | `_owner` | `lib/store.server.ts:659` | `userId` (`listApplications` map) | Lane 4 Record §4 |
| 9 | `_owner` | `lib/store.server.ts:685` | `userId` (`addApplication`) | Lane 4 Record §4 |
| 10 | `_owner` | `lib/store.server.ts:706` | `userId` (`updateApplication`) | Lane 4 Record §4 |
| 11 | `_owner` | `lib/store.server.ts:735` | `userId` (`addMemberFile`) | Lane 4 Record §4 |
| 12 | `_path` | `lib/store.server.ts:735` | `storagePath` (`addMemberFile`) | Lane 4 Record §4 |

**Amendment A sum: 12 ✓ · Accepted total with Amendment A: 122 + 12 = 134.**

---

## §8 · The cleanup queue — unused `eslint-disable` directives · 11 tracked, NOT accepted

Per ruling §2 row 8: a directive that suppresses nothing is dead code, not an idiom. **No shape is sanctioned.** Each instance stands as a **cleanup queue** item: it is deleted at the next config-hygiene pass and proven by re-run. **Outstanding check (ruling §5.4): the per-directive load-bearing hunt has not been run** — the expectation that each suppresses nothing was verified in aggregate (each reports as *unused*), but no per-directive hunt for a renamed-or-moved-rule suppression has been run; any directive found load-bearing converts its instance to a finding for disposition. Rows derived first-hand from the Lane 4 baseline lint JSON (locators at that baseline).

| # | File (locator) | Directive's named rule | Citation |
|---|---|---|---|
| 1 | `app/cadet/page.tsx:51` | `@next/next/no-img-element` | Lane 4 baseline lint JSON · ruling §2 row 8 |
| 2 | `app/get-hired/page.tsx:75` | `@next/next/no-img-element` | Lane 4 baseline lint JSON · ruling §2 row 8 |
| 3 | `app/products/page.tsx:363` | `@next/next/no-img-element` | Lane 4 baseline lint JSON · ruling §2 row 8 |
| 4 | `app/products/page.tsx:383` | `@next/next/no-img-element` | Lane 4 baseline lint JSON · ruling §2 row 8 |
| 5 | `app/products/page.tsx:405` | `@next/next/no-img-element` | Lane 4 baseline lint JSON · ruling §2 row 8 |
| 6 | `app/products/page.tsx:420` | `@next/next/no-img-element` | Lane 4 baseline lint JSON · ruling §2 row 8 |
| 7 | `components/CertCover.tsx:138` | `@next/next/no-img-element` | Lane 4 baseline lint JSON · ruling §2 row 8 |
| 8 | `components/GuidedBreathingTool.tsx:128` | `react-hooks/exhaustive-deps` | Lane 4 baseline lint JSON · ruling §2 row 8 |
| 9 | `components/InterviewHistory.tsx:42` | `jsx-a11y/media-has-caption` | Lane 4 baseline lint JSON · ruling §2 row 8 |
| 10 | `components/OralBoardRecorder.tsx:482` | `jsx-a11y/media-has-caption` | Lane 4 baseline lint JSON · ruling §2 row 8 (also noted in Lane 3 Record §3.1, C-2) |
| 11 | `scripts/hardening-session-load.mjs:97` | `no-throw-literal` | Lane 4 baseline lint JSON · ruling §2 row 8 |

**Queue sum: 11.** The queue's burn-down is read at every census; "lint green" requires it at zero (§3 of the ruling, as condensed in this Register's header).

---

## §9 · NOT accepted / OPEN — findings-in-waiting and standing edges

### The 6 tutor-gate items — HELD at seeding, ★ CURED Oct 28, 2026 (Lane 4b)

Each passed proof limbs 1–2 (the name greps to its definition only; no export surface is consumed) but limb 3 — the harness re-run — was unprovable at seeding: all three tutor-gate harnesses died at baseline with `ERR_MODULE_NOT_FOUND: next/server` (the gate loader shims only `next/headers` + `server-only`; `lib/entitlements.server.ts` imports `NextResponse` from `next/server`; next@16.4.2 ships no `exports` map, so raw Node ESM cannot resolve the subpath). The breakage was pre-existing and independent of Lane 4. **Disposition:** the loader cure landed (`scripts/tutor-gate/loader.mjs` `f68e082c…`; `files/Tutor-Gate Harness Loader Cure - Record - 2026-10-28.md`), the gate runs again, and **Lint Lane 4b adjudicated all six items CURED** — every item passed all three limbs at the gate's current baseline (budget-proofs 21/0 · n2-proofs 85/0 · proofs 66/3 name-for-name · author-golden exit 0, 0 FAIL · run keyless `DARK ran=109 stale=83 cost=0`), the bindings were removed, and the three cured files landed in the Lane 4b merge (`files/CI Lint Lane 4b - Merge Record - 2026-10-28.md`). The rows below are struck as CURED; the §9 held count is **0**. Citation: `CI Lint Lane 4 (Dead Code) - Record - 2026-10-28.md` §5 (the hold) · `CI Lint Lane 4b (Held Tutor-Gate Items) - Record - 2026-10-28.md` (the cure).

| # | Item | File (locator) | Citation |
|---|---|---|---|
| 1 | `chunkById` | `scripts/tutor-gate/author-golden.mjs:41` | Lane 4 Record §5 · **CURED — Lane 4b Record §2 item 1** |
| 2 | `scopeCerts` | `scripts/tutor-gate/author-golden.mjs:265` | Lane 4 Record §5 · **CURED — Lane 4b Record §2 item 2** |
| 3 | `i` (forEach parameter) | `scripts/tutor-gate/author-golden.mjs:286` | Lane 4 Record §5 · **CURED — Lane 4b Record §2 item 3** |
| 4 | `EVAL_PARTIAL` | `scripts/tutor-gate/budget-proofs.mjs:37` | Lane 4 Record §5 · **CURED — Lane 4b Record §2 item 4** |
| 5 | `EVAL_FREE` | `scripts/tutor-gate/budget-proofs.mjs:38` | Lane 4 Record §5 · **CURED — Lane 4b Record §2 item 5** |
| 6 | `staleSet` | `scripts/tutor-gate/run.mjs:88` | Lane 4 Record §5 · **CURED — Lane 4b Record §2 item 6** |

### Lane 0 Cure 2's edge — OPEN

In-tree local lint remains unverified: Lane 0's second cure (the lockfile-exact in-tree install) stands blocked on the live tree server (Lane 0 Record §3). Every count this Register carries is proven in CI-faithful copies (lockfile-exact `npm ci`, bare `eslint`, build-then-tsc). **The in-tree expectation is 145/52/93** (figure conformed by the Lint Cure 2 lane, Oct 28, 2026 — `files/CI Lint Cure 2 (In-Tree Install) - Record - 2026-10-28.md`). A discrepancy on the in-tree run, when it executes, is a finding against this Register's baselines, to be reconciled on the record (ruling §5.1).

### QA-51's edge — DISCHARGED

Ruling §5.2's open edge (QA-51's behavioral verification of the cured OralBoardRecorder interruption path outstanding) is **closed-verified at QA on Oct 28, 2026**: the track-interruption limb was DRIVEN PASS (a true external track-end funneled to the held state with its panel rendered), with the standard held-recording set and the GuidedBreathingTool toggle sequence also passing. The instance was cured in Lane 3 (C-2) and is therefore not a Register row; no named exception to Class 2's sanctioned shapes arises.

### Closed class — generated output

Ruling §2 row 9 stands closed by Lane 0 (0 standing): generated trees are excluded by the `**/.build/**` ignore and are never hand-edited; generated output appearing in lint output at all is a config finding against the ignore set, cured in config. Disposition of record: `CI Lint Lane 0 (Config Cure) - Record - 2026-10-28.md`.

---

## Standing read (the closing accounting, exhibited)

At seeding, the tree's CI-faithful lint read is **151 problems / 52 errors / 99 warnings** (Lane 4 Merge Landing Record, read on the landed tree):

```
151 standing messages
= 134 accepted   (122 under the ruling's §2 classes 1–7  +  12 under Amendment A)
+  11 §8 cleanup queue   (tracked, NOT accepted)
+   6 §9 held            (findings-in-waiting, NOT Register rows)

Errors:   52 = 52 accepted (Classes 1 · 2 · 3 · 6) + 0 elsewhere — every standing error is a Register-accepted instance.
Warnings: 99 = 70 accepted (Classes 4 · 5 · 7) + 12 Amendment A + 11 queue + 6 held.
```

**Current standing read — amended Oct 28, 2026 by the Lint Lane 4b merge** (count-move trigger under ruling §4 cadence: −6 warnings, §9 held 6 → 0; chair-authorized amendment; adjudication `files/CI Lint Lane 4b (Held Tutor-Gate Items) - Record - 2026-10-28.md`, landing `files/CI Lint Lane 4b - Merge Record - 2026-10-28.md`):

```
145 standing messages
= 134 accepted   (122 under the ruling's §2 classes 1–7  +  12 under Amendment A)
+  11 §8 cleanup queue   (tracked, NOT accepted)
+   0 §9 held

Errors:   52 = 52 accepted (Classes 1 · 2 · 3 · 6) + 0 elsewhere — every standing error is a Register-accepted instance.
Warnings: 93 = 70 accepted (Classes 4 · 5 · 7) + 12 Amendment A + 11 queue + 0 held.
```

**The Register's operating line:** a count move in any class is adjudicated before the observing lane closes.

*Seeded Oct 28, 2026, by the Register-seeding lane at the App chair's charge. Sources: the adopted Lane 5 ruling text · Lane 3 Record §3.2 · Census §3/§4 + its lint JSON · Lane 4 Record §4/§5 + its baseline lint JSON · Lane 4 Merge Landing Record. Seeding record: `files/Lint Posture Register - Seeding Record - 2026-10-28.md`.*
