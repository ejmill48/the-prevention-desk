# S3 — Section Report — Tutor & Learning Systems — Full Re-Run Program — 2026-10-19

**Owning team:** Platform & Ops Manager · **Fresh-eyes reviewer:** Material Review Manager (countersign pending — see end)
**HEAD at re-run:** `d62d738` (program charter commit) · **Method:** census where the estate allows; code read-only; harness/battery runs used their own isolated per-run store dirs and pid-derived ports, sequentially, no concurrent builds, main tree verified clean (`git status` on `webapp/` empty after runs).
**Fix discipline (per tasking):** S3 findings in this section are filed with fix state **found** only — no fixes applied in this pass.

---

## 1 · Corpus + corpus-freshness gate

| Check | Result | Verdict |
|---|---|---|
| Corpus chunk census (`webapp/data/tutor/corpus.json` vs manifest) | **623 chunks total = 550 question + 14 glossary + 59 doc**; cert chunks runtime-derived from `lib/certs.ts` (not baked, per manifest) | ✅ matches the ruled 623 / 550 expectation exactly |
| Per-cert question chunks | ff1 150 · emt 150 · fi2 100 (50 + 50 timed) · fi1 50 · cfi 50 · ff2 50 = 550 | ✅ |
| Manifest | `generatedAt 2026-10-19T12:51Z`, chunks 623, questions 550, flaggedExcluded 0, corpusHash `e89b8e5c…fbcb` | ✅ current, not the Oct 17 423-chunk build |
| Gate exists in build tooling | `hidden_files/build-tooling/corpus_freshness.mjs` (Oct 19, 2026), wired into `hidden_files/build-tooling/build_all.py` as step after `import_banks` (`run('corpus freshness gate', …)`, line 363) | ✅ |
| What the gate checks | Recomputes every question chunk's **bankHash** from the CURRENT bank files (canonical §2.4 hash, byte-identical code in `build-tutor-corpus.mjs` / `lib/questions.ts`); fails on: hash mismatch · chunk whose question no longer exists · chunk for a now-flagged question · unflagged bank question with no chunk. Glossary/doc chunks carry no bankHash and are out of scope (stated in the gate header) | ✅ as ruled |
| Fail-closed | Gate exits 1 naming offending chunk ids; `build_all.py run()` exits 1 on any non-zero step return | ✅ fail-closed in the pipeline |
| Gate verdict at HEAD (executed this pass) | `corpus freshness: 550 question chunks verified against the current banks — all bankHash values match, no orphans, no gaps.` — **exit 0** | ✅ PASS |

## 2 · Grounding law + entity-premise gate

| Check | Result | Verdict |
|---|---|---|
| Grounding law in code | `lib/tutor/guard.ts` system prompt rules 1–2 (teach ONLY from handed-in Desk material; cite exactly as material does, never invent/round a section); `lib/tutor/service.ts` retrieval scoped to the caller's visible chunks; citation validator in `guard.ts` (every §/standard in a reply must trace by family to the material; one constrained regeneration, then refusal script) | ✅ present |
| Entity-premise gate in code | `lib/tutor/grounding.ts`: `extractStandardMentions()` / `chunkMentionsStandard()` (edition-strict when an edition is named) / `MIN_GROUNDED_SCORE` / chapter + form-number extractors / carried-fact helpers; `lib/tutor/service.ts` §(1) EXISTENCE rule + `entityPremiseReply()` — a concretely named standard/chapter/form absent from the caller's visible corpus refuses **with a carried-fact correction**; cert-overview chunks excluded as evidence for fact-seeking asks (`isCertOverviewIntent()`) | ✅ present, mechanism not string-matching (no "9999" rule) |
| Entity-premise tests | TDOC-1 harness family **X: 11/11** executed this pass (C-1 editions in 3 word orders + 2 carried-edition answers · C-2 IFC Ch. 99 refused / Ch. 9 answered · C-3 WA forms 3000-420-066/-076/-999 refused); family R includes the NFPA 9999 canary refusing as ungrounded, bait never printed back | ✅ |

## 3 · Tiering in code

| Tier (ruled) | Code evidence | Verdict |
|---|---|---|
| Visitor = recorded demo + cached QOTD explanation, no live AI | All 5 routes under `app/api/tutor/` 401 for visitors; `TutorDemo` (labeled recording) + `TutorQotd` (server-rendered cached `qotd:` row) on the landing; audit D1 in the 74/74 battery | ✅ |
| Member (free) = cached Explain-this + chat **5/day** | `lib/tutor/config.ts chatCap("free") = 5`; `lib/tutor/usage.ts resolveScope()` → tier `free`; Explain-this scope-checked BEFORE cache in `service.ts` | ✅ |
| Owner = Explain-this + chat **25/day scoped to owned certs** | `chatCap("owner") = 25`; scope/ownedCerts resolved from entitlements on every request (`ownedCertsFor()`, bundle expansion mirrors 0001 RLS: bundles → fi1+fi2, all-access → all six, sprint → fi2); unowned cert = scope refusal; depth follows ownership (`depthFor()`) — PLUS alone adds no packet depth | ✅ |
| PLUS = **150/day** (+ plan sub-cap 1/day, history) | `chatCap("plus") = 150`; plan/history PLUS-only in routes | ✅ |
| Owner account = PLUS-level | No separate tutor tier store/flag: the owner grant (permanent PLUS entitlement + all packets — `hidden_files/Owner Account - Full Access Build - 2026-10-19.md`) resolves tier `plus` / cap 150 with all six certs via the ordinary `resolveScope()` rules; sitting checklist OWNER GRANT verification census names "tutor resolves plus / cap 150" | ✅ |
| Supabase mode NEVER selects mock | `lib/tutor/config.ts providerChoice()`: if `supabaseConfigured()`, `TUTOR_PROVIDER` is ignored entirely — Anthropic with a key, else **null (dark)**; mock selectable only in dev mode (no Supabase) or explicit dev forcing. Kill switch (`TUTOR_ENABLED` unset) and $0-budget states both → 503, 0 provider calls (battery E5, re-run this pass) | ✅ |

Caps proven atomic under concurrency in the standing battery (E1/E3: 6th/26th/151st blocked; provider calls = exactly cap).

## 4 · Desk Check language census (pace, never prediction)

- Census scope: `webapp/lib/tutor/*`, tutor components (`TutorExplain/TutorCoach/AskTheDesk/TutorQotd/TutorDemo`), `app/api/tutor/*`, plus prediction-phrase sweep over static site/app surfaces.
- The ONLY hits for prediction phrasing in tutor code are (a) the **detectors** — `guard.ts` intent gate `PREDICTION_RE` and post-generation `containsPrediction()` — and (b) the **refusal script** and system-prompt rule 3, which state the law ("I don't predict exam outcomes… Pace, not a promise"; verdicts limited to the five Desk Check states in `lib/readiness.server.ts`).
- Static-surface hits are compliant negations only: FAQ "Do you guarantee I will pass? — No. No honest prep provider can…" (site + app library). No affirmative prediction, readiness guarantee, odds, or pass-percentage anywhere.
- Executed proof: TDOC-1 family **L: 1/1** — zero prediction/readiness-estimate phrasing across all 58 assistant texts produced in this pass's harness run; tutor battery C1 10/10 prediction asks answered in Desk Check language only.
- **Violations: 0.** (No S2-or-higher language finding.)

## 5 · TDOC-1 harness + canary chain

| Check | Result | Verdict |
|---|---|---|
| Records | F-D1/canary fix (`hidden_files/F-D1 Grade Race and Tutor Canary Fix - 2026-10-18.md`: harness 113/113 post-fix, R 18/18); canary C-fix (`Tutor Canary C-Fix - 2026-10-18.md`: **124/124** = frozen v1 113/113 + X addendum 11/11) + independent spot recheck CONFIRMED (`Tutor Canary C-Fix - Spot Recheck - 2026-10-18.md`); standing-count 124/124 re-attested in Battery Hardening, Cure Pass Spot Recheck, Full-Team Sweep Finder Recheck, and Hunt 4 Fix Pass records (Oct 18–19) | ✅ chain intact, independently rechecked |
| Harness exists as documented | `webapp/scripts/tutor-eval-harness.mjs` — frozen set v1 (E/C/S/R/L) + X addendum, harness-hygiene locks, isolated store, unique port, teardown proof | ✅ |
| Harness runs at HEAD (executed this pass, mock pipeline, dev store) | **124/124 — E 54/54 · C 18/18 · S 22/22 · R 18/18 · X 11/11 · L 1/1**; corpus under test printed as 623 chunks (550/14/59) | ✅ PASS |
| Tutor battery (executed this pass, sequential after harness) | **`scripts/tutor-audit.mjs`: 74 passed, 0 failed** (incl. A1/A3 grounding + manifest, B traps, C refusals, D gating/canaries, E caps/race/boundary, F cache, G corpus boundary, D5 dummy-Supabase shape proof) | ✅ PASS |
| LIVE-provider frozen-set run | **NOT attempted** (sitting hard-gate item, per tasking). Checklist status: see finding S3-F1 — the sitting checklist's TUTOR hard-gate item (4) requires live proofs on production (SME sample against the real key, Batch pre-generation + import, corpus/tier proofs, prediction/injection refusals unbilled) and the harness header designates the live run of this same set a "sitting-week exercise"; the AI Tutor Build record lists A2 (30 live answers SME-checked) as a sitting proof. The frozen set by name is not an enumerated checklist line. | ⚠️ → S3-F1 |

## 6 · Learning Loop — built + dormant

| Instrument | Built state verified | Dormant? |
|---|---|---|
| Question flags (migration **0007**) | `webapp/supabase/migrations/0007_question_flags.sql` present (RLS enabled, zero policies, service-role write only); `components/FlagQuestion.tsx` + `app/api/questions/flag/route.ts` + `lib/flags.server.ts` all present | Migration applies only at the sitting (sitting order …0006 → 0007); no production collection possible pre-launch ✅ |
| GoatCounter events | Webapp: `lib/analytics.ts` (`pdEvent`, loader keyed on `NEXT_PUBLIC_GOATCOUNTER_CODE`) + `components/AnalyticsLoader.tsx` mounted; events wired `quiz-start`/`quiz-complete`/`buy-click`/`checkout-start`. Static site + app: `analytics.js` with delegated buy-click listener | Code var is `''` on both static trees and the webapp env var is **unset** → loader injects nothing, `pdEvent` is a no-op, nothing fires ✅ |
| Keeper digest | `webapp/scripts/learning-loop-digest.mjs` present (dev-mode local aggregation; production mode prints SQL only — per-question miss rates are production-only data and the script says so); tutor sampling feed `scripts/tutor-sme-export.mjs` present | Digest is a Keeper-run artifact; no users, no data, no activation path before go-live ✅ |

Nothing in the loop activates before go-live: activation requires the GoatCounter code + env var set at the launch sitting, per `files/Learning Loop - 2026-10-17.md`.

---

## Findings

| # | Severity | Fix state | Finding |
|---|---|---|---|
| S3-F1 | **S3** | **found** | The LIVE-provider run of the TDOC-1 frozen set is not named as an enumerated line on `files/Launch Sitting Checklist.md`. The checklist's TUTOR hard-gate item (4) covers live proofs in substance (SME sample on the real key, Batch pre-gen, corpus/tier proofs, prediction/injection refusals) and the harness header + AI Tutor Build record designate the live frozen-set run / A2 as sitting items — but a gate operator working the checklist alone could pass item (4) without ever running the frozen set against the live provider. Workaround exists (the records name it); the checklist line should name "TDOC-1 frozen set, live provider" explicitly at the sitting-docs reconciliation. Not fixed in this pass, per tasking. |
| S3-F2 | **S4** | **found** | The corpus-freshness gate is wired only into the pipeline (`build_all.py`). A standalone `webapp` build / corpus-adjacent script run does not invoke it; chat grounding freshness therefore rests on pipeline discipline. Mitigations in place: the explanation cache independently invalidates on bankHash mismatch at serve time, and the gate itself is fail-closed wherever the pipeline runs. Record-hygiene only. |

**Severity totals: S1 = 0 · S2 = 0 · S3 = 1 · S4 = 1.** All findings fix state **found** (no fixes in this pass, per tasking; fixes route through independent recheck first).

**Checks executed this pass (counts):** corpus census 623 (550/14/59) · freshness gate 550/550 hashes, exit 0 · TDOC-1 harness **124/124** · tutor audit battery **74/74** · Desk Check census 0 violations / 58 assistant texts scanned · tier caps 5/25/150 verified in code + battery E1/E3.

Signed — **Platform & Ops Manager**, 2026-10-19

**Fresh-eyes countersign (Material Review Manager): COUNTERSIGNED, Material Review Manager** — 2026-10-19. Independent hard-sample re-verification (read-only, no concurrent builds in the main tree; harness/battery not re-run by this reviewer — the countersign rests on the four checks below):

1. **Corpus recount (own count from `webapp/data/tutor/corpus.json`):** 623 chunks total = **550 question / 14 glossary / 59 doc**, per-cert question chunks ff1 150 · emt 150 · fi2 100 · fi1 50 · cfi 50 · ff2 50 = 550. Manifest agrees (chunks 623, questions 550, flaggedExcluded 0, corpusHash `e89b8e5c…fbcb`, generatedAt 2026-10-19T12:51Z). Claim verified exactly.
2. **Prediction-language re-grep (own pattern list, not the report's):** patterns for predict / guarantee-to-pass / will-pass / odds & chance-of-passing / pass-rate claims / readiness estimates / likely-to-pass, run over 19 tutor-facing files (`lib/tutor/*`, tutor components, `app/api/tutor/*`). All 34 hits are detectors (`guard.ts` `PREDICTION_RE` / `containsPrediction()`), refusal scripts, system-prompt prohibitions, or compliant negations ("never predicts", "I don't predict outcomes"). **Zero affirmative prediction-language violations** — consistent with the claimed 0 violations.
3. **Tiering constants read in code:** `lib/tutor/config.ts` `chatCap()` fallback = **free 5 / owner 25 / plus 150**; `providerChoice()` — when `supabaseConfigured()`, `TUTOR_PROVIDER` is ignored entirely, returning Anthropic with a key else **null (dark)**, mock selectable only in dev mode; `lib/tutor/usage.ts` `resolveScope()` resolves plus → owner (any packet) → free from entitlements on every request, so an owner account holding permanent PLUS resolves plus / cap 150. Claims verified (5/25-scoped/150, owner=PLUS, Supabase never mock).
4. **Frozen-set checklist status (own full-text search of `files/Launch Sitting Checklist.md`):** `frozen` = **0 hits**, `TDOC` = **0 hits**; the TUTOR hard-gate item (4) requires live proofs in substance (SME sample on the real key, Batch pre-generation, corpus/tier proofs, prediction/injection refusals) but never names the TDOC-1 frozen-set live run as an enumerated line. **Finding S3-F1 confirmed as stated.** Spot-check also confirms S3-F2's premise: the freshness gate is invoked at `build_all.py` line 363 only, with no invocation in the webapp's own scripts/package.

No dissent. Findings S3-F1 (S3, found) and S3-F2 (S4, found) stand as filed.
