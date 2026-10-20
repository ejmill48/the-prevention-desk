# Foundation (Layer-0) Review — 2026-10-17

**Mandate:** Eric's directive (Oct 17, 2026, ~10:52 PM): *"Start from the bottom and make the teams review it all as we build up. We need a solid base before we move up. Making each layer better."* Coordinator's layer stack: **L0 Foundation (data, records, infra, pipeline) → L1 Learning engine → L2 Surfaces → L3 Money → L4 Growth/Support.** Fix loops run in stack order; no upper-layer build proceeds on an unsigned layer beneath it.

**Method:** two read-only lanes verifying on disk (Lane 1 Data Truth, Lane 2 Infra & Pipeline Truth), synthesized here. The Tutor-in-App build was live in the tree throughout — both lanes observed it (path count moved 153→154 mid-audit; a bank regeneration landed at 2026-10-18 05:49 UTC mid-census). Nothing was edited by this review except this dossier and the LAYER0 backlog deposits in §6. The Section Completion Reviews already inventoried the 105 section gaps; this dossier scopes only the foundation layer's exact fixes and their proofs.

**Headline verdict:** the foundation's *numbers* are sound and its *records* are not landed. Every headline figure in the record verifies exactly on disk today (corpus 440, QOTD 390/STEP 89, tutor 513 chunks, non-timed cross-copy agreement perfect). The debt is concentrated in three places: **(1)** one bank (FI-II timed) whose webapp copy was imported defectively and is structurally excluded from regeneration, **(2)** a `reviewStatus` field that is incapable of telling the truth as built, **(3)** a records layer where the corrective tickets (SWEEP-4/8/9, the Roll-Up Wave 0.3 set) are deposited but unexecuted — plus an uncommitted 154-path stack with a live build still writing into it. **Sign-off path: ONE fix loop (§4), conditional on two Coordinator rulings and one Eric-gated disposition (§5). Not two loops — unless the QOTD-pool ruling goes "strip," which adds a bounded half-loop for that item only.**

---

## §1 — Lane 1: Data truth — findings with evidence

### 1.1 What is TRUE (verified, no fix needed)

- **Live-bank counts exactly as recorded:** masters in `files/sample-pack/*.md` (the true source — see 1.3 NEW-1) parse to FF-I 100 · EMT 90 · FI-I 50 · FI-II 50 · FF-II 50 · CFI 50 = 390; webapp adds FI-II timed 50 → **440**. IDs sequential and complete per bank.
- **Key balance healthy on all six main banks** (webapp): FF-I 26/24/26/24 · EMT 23/24/22/21 · FI-I 12/14/12/12 · FI-II 14/12/12/12 · FF-II 13/12/13/12 · CFI 13/13/12/12. Citations null **0** on all six. Flagged 0 everywhere.
- **Cross-copy agreement (non-timed) is PERFECT:** QOTD pool — 0/390 stems missing from webapp banks, 0/390 answerIndex mismatches; sample sidecar + app diagdata — 15/15 stems per cert, in order, 0 key mismatches; site-vs-baked HTML deltas verified as tier injection only, not content drift.
- **QOTD:** pool 390, STEP 89, EPOCH 20742, byte-identical across site/app/visitor/member/plus copies (sha256 prefix `6e8d7a8aa33f`); webapp derives the same pool with the same constants (`webapp/lib/questions.ts:241`).
- **Tutor corpus is clean and current:** `webapp/data/tutor/corpus.json` = **513 chunks exactly** (440 question + 59 doc + 14 glossary), question-chunk IDs set-identical to the webapp banks including timed; forbidden content (TEI / TEI-PILOT / bench / Wave-2 drafts / PILOT) = **0 hits** (`reserve` hits are the ordinary word in legitimate content).

### 1.2 Known symptoms — verdicts

**S1 · FI-II timed bank mismatch — CONFIRMED, root cause refined.** Webapp `fi2-timed.json`: 50 items, stored balance **14/27/8/1**, `citation: null` on **50/50** — exactly as recorded. Static `TBANK` (site/app/all baked tiers, byte-identical): **13/13/12/12**. But it is **not two different banks**: stem sets identical 50/50, option *sets* identical 50/50, **correct-answer TEXT matches 50/50**. Only **option order** differs — answerIndex differs on **41/50** items (the webapp copy's options were reshuffled). Each copy is internally consistent, but grading by index against the other copy's order would mis-key 41/50. Citations: the static copy has no citation *field* either — its explanation string carries the citation inline (e.g. `"30 minutes — 2021 IFC §3504.2.1."`), and the webapp `explanation` carries that same string verbatim while its separate `citation` field was never populated. **Defect = a parse/import failure on the webapp timed import (citation never split out), compounded by an unrecorded reshuffle.** Already ticketed: SECTION-INS-2 (citations + rebalance), SECTION-INS-3 (domain-scheme alignment).

**S2 · `reviewStatus:"pending"` — CONFIRMED, and stale-by-construction.** **440/440** webapp items read `pending`; 0 verified, 0 retired. No other copy carries the field at all. Intended semantics (`webapp/lib/types.ts`: `"pending" | "verified" | "retired"`; DB default `'pending'`) should be *"passed the recorded accuracy gate."* But **`import_banks.py:75` hardcodes `reviewStatus = 'pending'` for every question on every run**, and no code anywhere ever transitions it. As built the field can only ever mean *"importer default."* The gate logs are the real record; the field contradicts them on 440/440 items, and any manual flip is wiped by the next import — which is exactly what the 05:49 UTC regeneration would have done. SECTION-INS-8 covers reconciliation for the 200 inspector questions only; the all-440 importer fix is NEW (deposit LAYER0-2).

**S3 · Records-truth items (GOAL.md, scorecard, Learning Loop, Roadmap math, stale headers):**

| Item | Verdict | Coverage |
|---|---|---|
| GOAL.md leads "Fire Inspector II first," no supersession note | TRUE on disk | SWEEP-9 — deposited, **not executed** |
| Consolidated Scorecard (≈90.1) describes a superseded tree (pre-HazMat, pre-Loop-C bake) | TRUE; **no supersession note exists in the file** | Roll-Up Wave 0.3 names it; **no backlog ID** → deposit LAYER0-6 |
| Learning Loop file claims instrumentation "(added to the integration build)" | **REFUTED — claim false on disk.** GoatCounter loader exists but is dormant (empty code, pageview-only, zero event hooks; webapp has none); "Flag this question" = **0 occurrences anywhere**; per-question stats view = **does not exist** (attempts persistence only). Score 0/3 as claimed | Roll-Up Wave 0.3 cluster; build itself = SECTION-PLAT-4 (Wave 2) |
| Catalog Roadmap Guide Crew-10 per-seat **$39.90** (line 180) | **WRONG:** $499 ÷ 10 = **$49.90**; the printed −37% is also wrong (≈ −15% true). Crew-5's $55.80 is correct — the error is isolated to the Crew-10 cell | Roll-Up Wave 0.3; Inspector B14 |
| Catalog Roadmap CFPS contradictions | CONFIRMED: "DECIDED by Eric" (line 155) vs "not an Eric-set price" (same section) vs "still Eric's open decision" (line 258); $55 owner mirror written for sunset "CFI-II" owners; §3 Practicum Prep **$39** vs Pricing Review **$149–$249** | SECTION-INS-14 |
| Catalog Roadmap HazMat Recruit Track (line 77) | **WRONG:** "…= $495 in components → ≈ $349" — Pricing Review already disproved it: **$375** standard components ($404 list / $289 in the corrected structure), and it prices an *unbuilt* HazMat product inside a bundle | HazMat G16 / Wave 0.3 |
| Officer Pricing dossier header + backlog OP-2/OP-4 still "pending Eric" after the 10:31 PM P-1…P-4 adoption; PR3-1…6/8 still `proposed` after Fix Loop C built them; Pricing Review §7 has no dated seam annotation | ALL TRUE on disk | SWEEP-4 — deposited, **not executed** |
| Lab dossier amendments A-1…A-13 | **SETTLED: PRESENT.** Dossier is 241 lines; amendments appendix at lines 217–241 carries all 13 markers. The Firefighter lane was right when it checked; the content has since landed; backlog SECTION-FF3 still stands `proposed` — *content landed, ticket never closed* (the mirror image of the SWEEP pattern) | SECTION-FF3 (close the ticket) |
| FI-II timed-bank provenance record | **DOES NOT EXIST.** No file states where `fi2-timed.json` came from, when/why its options were reshuffled, or why citations are null. The file itself is the only evidence (unique `source:"timed-bank"` field; oldest mtime in the bank set, Oct 16; excluded from the importer) | SECTION-INS-8 (record half) |

### 1.3 NEW drift found beyond the known symptoms

- **NEW-1 — Source-of-truth mislabelled.** `tmp-build/packdata/*.json` is treated in working records as generator input; it is actually a *downstream 15-Q sample sidecar* written by `build_pack.py` from the `files/sample-pack/*.md` masters. Anyone "fixing" a question in packdata would be overwritten and desynced from the masters. → Fix F-15.
- **NEW-2 — Two different "15-question samples" coexist.** Flashcards decks (`gen_flashcards.py` proportional draw) and the pack/diag samples are *different draws* from the same banks. Overlap per cert: FI-I 15/15 · FF-I 13/15 · FI-II 12/15 · EMT 12/15 · FF-II 11/15 · CFI **8/15**. Nothing is wrong, but "the free 15" is not one canonical set — worst on CFI, where 7 of 15 differ between surfaces. → Fix F-07, deposit LAYER0-3.
- **NEW-3 — A seventh, unbanked question set: the 6-Q cert-page teasers.** `CERTQ` (site cert pages) / `TRACKQ` (app): **36 questions (6×6) with 0/36 stems in any bank, sample, or QOTD pool** — no IDs, no citation field, no reviewStatus, no flag state. Invisible to every census, gate log, tutor corpus, and QOTD. No accuracy pass has a recorded object to attach to here. → Fix F-06, deposit LAYER0-4.
- **NEW-4 — QOTD pool exposure on the web bake is unruled.** The app bake strips the pool (F3 pattern: today-item only). The web bakes (visitor/member/plus) ship the **full 390-question pool in plaintext** (334,051 B, identical hash), and the *source* tree's `files/site/timed-bank.js` + `files/app/bank.js` carry the full plaintext TBANK. The web QOTD archive plausibly needs the pool client-side — but no recorded ruling says the full pool is public-by-design on the web bake, and hosting `files/` directly would bypass every F3 protection. This needs a ruling, not a presumption. → Fix F-08, deposit LAYER0-5.
- **NEW-5 — Timed bank is structurally excluded from regeneration.** `import_banks.py`'s bank map has no timed entry; `fi2-timed.json` is the only bank not refreshed in the 05:49 UTC regeneration and the only one carrying a `source` field. This is the mechanism that guarantees S1 recurs after any one-off repair. → Fix F-03, deposit LAYER0-1.
- **NEW-6 — Regeneration happens under live builds with no freeze.** All bank mtimes moved to the second (05:49 UTC) during this audit. Counts survived *this time*; the process is how censuses go stale mid-audit. Closed procedurally by Fix F-01 (freeze rule) + the sign-off rig's clean-tree precondition.

*(Also verified en passant: SWEEP-8 Gumroad residue is still in `files/app/data.js:48-49` + `checks.js:38` — deposited, not executed → Fix F-14.)*

---

## §2 — Lane 2: Infra & pipeline truth — findings with evidence

### 2.1 The uncommitted stack

- HEAD `a3772c8`; **`git status --porcelain` = 154 paths** at audit end (96 modified + 1 deleted + 57 collapsed untracked entries; 163 expanded). Surface census: `files/site/` 54 · `files/app/` 18 (incl. deleted `pitch.html`) · `files/` other docs 16 · `webapp/` 25 · `hidden_files/` 41. `git diff --stat`: 97 tracked files, +1,861 / −553.
- ~20 files were touched by 3–5 workstreams each (products.html, index.html, styles.css, sitemap.xml, build-tooling generators, webapp layout/products) — a per-file partition cannot be perfectly logical; the commit plan (§3) uses hunk staging with each shared file landing in the earliest commit that needs it.
- **Contamination verdict: NONE in the untracked set.** The six `files/sample-pack/*DRAFT.md` masters and the paid master are already tracked and unmodified; no untracked entry is a master, a bank-with-keys file, or an `.env`. `.gitignore` excludes node_modules/.next/.env classes only — it does **not** name PACK_MASTERS/sample-pack/paid-masters, so the masters' protection is at bake/deploy time (F1), not commit time. Structural note, not a current fault.

### 2.2 Bake guards

- **F1 (pack masters) — COVERS the tree.** `build_all.py` excludes the closed six-name tuple from every baked tier, scrubs the sitemap (fail-closed if a master name remains), re-asserts on a final walk and inside every ZIP. **Gap:** the tuple is filename-closed — a future 7th master under a new name would sail through. Tonight's new page classes (Profession, HazMat, D/O) are legitimate customer pages; non-coverage is correct for them. *(This also settles Lane 1's NEW-5 question: the six `*-pack.html` files' absence from all bakes is the deliberate F1 exclusion, documented identically in `deploy-exclusions.md`. Residual: record the file-level census at sign-off — rig item 3.)*
- **F3 (vault/plaintext) — COVERS the baked app generically; does NOT cover the baked site or webapp.** `f3_guard.py` validates vault format v2 with both envelopes, checks TBANK/QOTD stubs, then walks **every** baked app file against per-tier canaries — proven live tonight: the guard stopped the Profession build when `departments.html` quoted keyed scenario text verbatim; the builder paraphrased rather than waiving. **Gap 1:** site-tier bakes get no canary sweep; keyed text quoted into a new site page would be caught only by qa.py's page-specific guards (which do cover HazMat + D/O, but there is **no qa content guard for the 11 Profession pages or officers.html**). **Gap 2 (tutor):** canaries derive only from vault datasets; a new keyed corpus shipped as a separate static app file by the Tutor-in-App build would be in no canary set. Current design keeps the tutor corpus server-side — a build constraint to state on the record, not a current leak. → Fix F-18.
- **Canary count 418 (114 member + 304 plus) is a DERIVED invariant**, computed per bake from `.vault-canaries.json` — identical across Loops A/B/C, Profession, and D/O reports because the datasets didn't change. No code update needed; any future delta must be explained dataset-by-dataset at sign-off or it fails (rig item 4).
- **Baked a11y guard is generic** (globbed pages, `<main>`/skip-link/single-h1/aria-live floor 132) — new pages are covered automatically; the page count must be re-recorded at the next bake (last recorded: 144 customer pages / 142 aria-live).
- **Stale record found:** the Fresh Bake report §4 claims the app ZIP packs from the app *source* folder. Current `build_all.py` packs the *baked* app (`zip_tree(views/app …)`). Code wins; the note needs a dated annotation. → Fix F-16.
- **Tooling sync VERIFIED clean:** every `tmp-build/*.py` + `vault_bake.mjs` + `view_template.js` is byte-identical to `hidden_files/build-tooling/`. Key files (`.vault-key*`, `.vault-canaries.json`) exist only in tmp-build — correct.

### 2.3 Crons

- **Keeper tip step — STALE, confirmed, time-critical.** Keeper §2 verbatim: *"Add a NEW "Tip of the Week" card to `advice.html`…"* — but `advice.html` is now a permanent redirect to `inspector-career.html`, and qa.py's guard asserts the redirect itself. §1's stale-claim surface list still names `advice.html`; §7 requires reporting the tip title. **The next run (Monday Oct 19, 07:52 AM) will fail against the redirect, resurrect a tips page over it, or trip the retargeted guard.** Already ticketed as SECTION-PLAT-9; the repair itself is Fix F-02.
- **Second Keeper hazard — `git add -A`.** Keeper §6 orders a blanket `git add -A` + commit as its backup step. Run before the Coordinator's logical commits land, it sweeps all 154 paths (including in-flight tutor paths) into one undifferentiated commit. → Deposit LAYER0-7; repair rides F-02.
- **Requests triage — ABSENT, confirmed.** No step in the live Keeper body reads the "Want to see something added?" channel — yet the hub build shipped that channel on 4 surfaces with the printed promise *"requests enter the team's evolution backlog, reviewed weekly."* The weekly reviewer does not exist in the cron that is supposed to do the reviewing. Companion piece: the requests-intake ledger (SECTION-PLAT-10). → Fix F-02.
- **Daily-health constants MATCH:** cron body "(N=390, STEP=89 as of Oct 17, 2026…)" vs `qotd_pool.py` (STEP=89, N derived = 390, coprimality-guarded) vs webapp `QOTD_STEP=89` — consistent everywhere; N is structurally derived on both code sides, so drift would require a bank change, not a typo.

### 2.4 Supabase & env (records only — database untouched by this review)

- **Production as recorded** (Launch Sitting Checklist): migrations 0001→0006 + `entitlements(order_id)` partial unique index ran clean on `pxxcdevkijadvrewuqur`; independently verified 12 public tables, products seeded = 37, RLS on all 12. Migration files on disk corroborate the 12-table shape (7 + 4 tutor + 1 voucher).
- **⚠️ RECORD CONFLICT — production price UPDATE.** Lane 2 found **no record in the goal files** that the production `products.price_cents` UPDATE (systems-bundle 13500→11900, emt-voucher-bundle 25900→22900) has run; the Checklist's Loop-A flag still reads as an owed action. The Coordinator's session record states the UPDATE ran and was verified Oct 17 ~9:45 PM from the main chat. Both cannot stand: either the UPDATE ran and the Checklist was never annotated (a records fault), or it didn't (a money fault). L0 cannot sign over an unreconciled conflict on a price — → Fix F-20: one dated annotation in the Checklist, sourced from a fresh read of production `products` (price_cents for the two slugs), closing it in whichever direction is true. The same annotation pass covers the two LS test variants' repricing state.
- **Env truth diff (names only; no values read):** every core env name in the recorded required list exists in code, and vice versa — **except** `ANTHROPIC_WORKSPACE_ID`, which is in code (HEAD a3772c8) and in the Checklist hard gate but **missing from the Sitting Steps §1 "Definitive env list"** tutor table (staged before the workspace-header commit). → Fix F-17. Two standing notes: the 7 tutor tuning vars (`TUTOR_MODEL_*`, `TUTOR_MONTHLY_BUDGET_USD`, `TUTOR_CAP_*`) are in code with safe defaults and must stay *documented as deliberately unset*; the vault keys are read via `process.env[envName]` literals in `vault.server.ts`, so any future env census must grep string literals, not just `process.env.` patterns.
- **Sitting infra still open (recorded):** Vercel env wiring (no deployment exists) · vault handoff (Anthropic key/workspace + `TUTOR_ENABLED=1`, `TUTOR_PROVIDER` unset) · app vault key generation + 3-part live proof · deploy + DNS flip + Supabase Auth Site URL · full hard gate · LS live-mode variants at ruled prices + test-order sweep · Vercel Pro $20/mo (Eric's spend tap; deploy/hard gate don't wait on it). These are sitting work, not L0 fix-loop work — L0 sign-off (§5) scopes them as launch preconditions tracked in the Checklist, not as foundation defects.
- **TWA target-URL pin — ABSENT from every file** (goal-wide grep returns only the App Store dossier's own statement of the debt). The webapp is not a PWA (no manifest/service-worker), so option (b) is real new work; option (a) — wrap `https://thepreventiondesk.com/app/` — matches every existing launch document. → Fix F-19.

---

## §3 — The commit plan (executes as Fix F-01)

Freeze rule first: **no commit — and especially no Keeper `git add -A` — until the Tutor-in-App builder's report lands and `git status --porcelain | wc -l` is identical across two consecutive runs.** Counts below are primary-path counts per workstream; they overlap on ~20 shared files and do not sum (the reconciling total is the surface census in §2.1). Hunk staging (`git add -p`) throughout; each shared file lands in the earliest commit that needs it.

| Order | Commit | Primary paths | Notes |
|---|---|---|---|
| C0 | **Tutor-in-App — PENDING, do not commit yet** | in-flight | Identifiable in-tree already (`files/app/index.html` "Ask the Desk" card; "We're here" riders expected on site wellbeing/help-now/contact/profession + webapp profession + app surfaces). The webapp tutor core is already committed (ff18c28) — only the app surface + riders + build report are pending |
| C1 | Nav Pathway Part B (base chrome/generators) | ≈30 | build-tooling generators (nav/certbar/footer constants), 6 cert pages + 6 pack pages (chrome hunks), chrome-only site pages, webapp layout/cert page |
| C2 | Fix Loop A (prices / wording / license) | ≈22 | `webapp/lib/products.ts`, VoucherCard/BookExam, products/profile/one-pager, **new `webapp/app/legal/page.tsx`**, migrations 0002/0005 hunks, app data/checks/tests; **price-bearing docs ride here** (Catalog Roadmap, Refund Ops Runbook, Tap-Through Pack, Checklist price lines) — they are part of the price proof |
| C3 | Fix Loop B (vault key split + unlock identity) | ≈10 | `vault.server.ts`, `supabase.server.ts`, unlock route, app vault.js/library/profile/tests, tooling vault_bake/f3_guard/build_all; **the Checklist's vault-key hard-gate line rides here** |
| C4 | Fix Loop C (new-material findings) | ≈18 | site index/products/styles/flashcards/study-plan, app styles, webapp home/globals, ByobPicker + new PracticalsCta; app-test baseline 90→94 lands here |
| C5 | HazMat desks | 4 new + C1 certbar hunks | hazmat-awareness/operations × static + webapp |
| C6 | Profession hub + Department build | ≈30 | 11 new static pages, advice.html → redirect, app departments.html + help-now.html, **deleted pitch.html**, 10 webapp profession routes; app tests 94→96 |
| C7 | Driver/Operator presence | ≈12 | driver-operator × static + webapp; D/O certbar-order hunks across all 51 certbar site pages; app rung hunks; qa.py D/O guard; app tests 96→100 |
| C8 | Records / docs (separate commit — recommended) | 34 untracked + modified docs | All build/review dossiers + goal files + backlog. Separate because the reports are the *evidence trail for* C1–C7, not product code; mixing them makes code review unreadable. Split C8a (`files/` dossiers) / C8b (`hidden_files/` reports) if too large |

**Per-commit hygiene greps (on the staged set, before every commit C1–C8):**

```bash
git diff --cached --name-only                        # eyeball vs the group list
git diff --cached | grep -n "Eric Miller"             # 0 in customer surfaces; dated internal records exempt
git diff --cached | grep -nE '\$135|\$259|13500|25900'  # 0 outside the Loop A whitelist (dated decision/audit records, Roadmap history lines, BYOB $155-basket vectors)
git diff --cached --name-only | grep -E 'sample-pack/.*DRAFT|paid-masters'   # 0 in C1–C7
git diff --cached | grep -nE 'DRAFT|⚠️ VERIFY' -- files/site files/app webapp  # customer surfaces: only the 6 bannered *-pack.html sources, unchanged in substance
git diff --cached | grep -nE 'APP_VAULT_KEY[^_]|PD_VAULT_KEY[^_]'   # singular pre-split env names: 0 new uses
git diff --cached --name-only | grep -E '\.env|node_modules|\.next'  # 0 — if any, STOP
git diff --cached | grep -niE 'sk-ant-|BEGIN [A-Z ]*PRIVATE KEY'     # secret shapes: 0
```

---

## §4 — CONSOLIDATED L0 FIX LIST (execution order)

One loop, five phases. Each item: the fix · owner lane · the verification that proves it. Items already ticketed cite their ticket; NEW items cite their LAYER0 deposit (§6).

### Phase A — Freeze & land (before anything else can be verified)

- **F-01 · Freeze + logical commits.** Wait for the Tutor-in-App report; execute commit plan §3 (C1–C8) with per-commit hygiene greps. *Owner: Coordinator.* *Verify:* two consecutive `git status --porcelain` = 0; `git log` shows the logical commits above `a3772c8`; a frozen census snapshot (Lane 1's scripts) is archived as the baseline all data fixes diff against.
- **F-02 · Keeper cron repair — BEFORE the Mon Oct 19, 07:52 AM run.** Via `cron.update` on `prevention-desk-weekly-update`: retarget the §2 tip step from `advice.html` to `inspector-career.html`; replace `advice.html` in the §1 stale-claim list; add a requests-triage step (read the "Want to see something added?" intake since last run → deposit each as a dated backlog entry → create/refresh the requests-intake ledger → report the count in §7); amend §6 so the backup commit is scoped (`git add` of the Keeper's own touched paths only — never `git add -A` while any build is in flight). Preserve all other sections verbatim. *Owner: Coordinator.* *Verify:* `cron.view` read-back — §2 names inspector-career.html, zero `advice.html` tip instructions remain, requests step + ledger path present, §6 scoped-add language present. *(Tickets: SECTION-PLAT-9 + SECTION-PLAT-10 + LAYER0-7.)*

### Phase B — Data fixes

- **F-03 · Timed bank repaired at the source, permanently.** Split the citation out of `explanation` into `citation` for all 50 timed items (the code-reference suffix is already in the string); decide and record ONE canonical option order; add the timed bank to the regeneration pipeline (`import_banks.py` entry or a dedicated importer) so it can never again be the one bank left behind. *Owner: SME data / Webapp Lead.* *Verify:* fresh census — `fi2-timed.json` cit-null **0/50**; stem-set vs static TBANK 50/50; correct-answer **text** agreement 50/50; the canonical balance identical in webapp + static + all baked copies (TBANK sha256 equal across site/app/visitor/member/plus); a second regeneration run leaves the timed file byte-stable. *(Tickets: SECTION-INS-2 + SECTION-INS-3 + LAYER0-1.)*
- **F-04 · Timed-bank provenance record.** Write it: source, import date, the reshuffle event, the citation-parse defect, the F-03 fix. *Owner: Coordinator.* *Verify:* file exists in `hidden_files/`, is cited from the timed importer's header comment, and its stated counts match a fresh census. *(Ticket: SECTION-INS-8.)*
- **F-05 · `reviewStatus` made capable of truth — all 440.** Coordinator picks one: **(a)** the importer preserves an externally maintained verified-ID list sourced from the gate logs instead of hardcoding `'pending'` (`import_banks.py:75`), flipping gate-passed items to `verified`; or **(b)** the field is formally deprecated in `types.ts` + a migration comment ("importer default — gate logs are authoritative"). *Owner: Webapp Lead.* *Verify:* after a full re-import the census shows the chosen distribution **and survives a second re-import unchanged** — the idempotence run is the proof. *(Extends SECTION-INS-8 beyond its inspector-200 scope; deposit LAYER0-2.)*
- **F-06 · CERTQ/TRACKQ teasers brought under the bank regime.** Assign IDs + citation fields to the 36 teaser questions and record an accuracy pass for them as a named set (Eric's reserved gate — see §5 disposition), or fold them into the banks proper. *Owner: SME.* *Verify:* the census script enumerates CERTQ/TRACKQ with bank-grade fields; the stem-overlap-vs-banks result is a *documented* property of a named set, not an accident. *(Deposit LAYER0-4.)*
- **F-07 · One canonical 15-Q sample per cert.** Pick one draw as THE sample; regenerate the other surface from it (or rename one surface so both no longer claim to be "the 15-question sample"). *Owner: Platform/SME.* *Verify:* per-cert stem-set equality across packdata / DIAG / FC_DECKS = 15/15 — or the renamed surface carries no "sample" language (grep proof). *(Deposit LAYER0-3.)*
- **F-08 · QOTD-pool exposure ruled + bake conformed.** Coordinator/Security ruling recorded in the License Enforcement record: the full 390 pool in the web bake is public-by-design, OR the web bake is stripped to the app pattern. The `files/` source tree's non-hosted status is re-confirmed in the same record. *Owner: Coordinator (ruling) + Platform (any bake change).* *Verify:* hash census of every baked `qotd-pool.js` matches the ruling (all full, or all today-only). *(Deposit LAYER0-5. If the ruling is "strip," this item alone needs a second short loop: bake change → rebake → rig re-run.)*
- **F-09 · Bake-exclusion census recorded.** One dated line in the Bake Exclusion record naming the six F1-excluded `*-pack.html` files as verified-intentional. *Owner: Coordinator.* *Verify:* `files/site/` vs each `views/*/` file-list diff contains only documented exclusions.

### Phase C — Records execution (the deposited-but-unexecuted set)

- **F-10 · Execute SWEEP-4.** Officer Pricing dossier header + backlog OP-2/OP-4 → "P-1…P-4 ADOPTED Oct 17, 10:31 PM"; PR3-1…PR3-6 + PR3-8 → built-in-Fix-Loop-C (PR3-7 stays `proposed`/deferred); dated seam-ruling note appended to Pricing Review §7 naming Fix Loop A + the Checklist as ruling homes. *Owner: Coordinator.* *Verify:* grep — `"pending Eric"` = 0 across the Officer dossier header + backlog §211/OP-2/OP-4; PR3 statuses read as prescribed; §7 carries the dated annotation.
- **F-11 · Execute SWEEP-9 + scorecard supersession + Learning Loop correction.** Append the dated supersession note to GOAL.md (Desk Packet + Oct 17 lineup ruling; Phases 2/3 COI-gated and dormant); add a dated supersession banner to the Consolidated Scorecard pointing at its successor; correct the Learning Loop instrumentation header to "(planned — loader dormant, events/flag/stats not built)" until the build lands (build = SECTION-PLAT-4, Wave 2; L0 closes on truthful wording). *Owner: Coordinator.* *Verify:* grep "superseded" hits both files with the new notes; the Learning Loop claim text matches a fresh code grep. *(Tickets: SWEEP-9 + LAYER0-6.)*
- **F-12 · Close SECTION-FF3's dossier half.** Mark the A-1…A-13 dossier-amendment item done with a pointer to Lab dossier lines 217–241; finish the numbering unification noted there. *Owner: Coordinator.* *Verify:* dossier grep shows ≥13 distinct A-markers (already true) + backlog status updated.
- **F-13 · Catalog Roadmap math corrected.** Line 180: $39.90 → **$49.90** and −37% → ≈−15%. CFPS section collapsed to ONE decision statement; the $55 owner-mirror class corrected off the sunset CFI-II; §3 Practicum Prep $39 marked superseded-pending-ruling → Pricing Review's $149–$249 (Eric rules at the re-base; L0 only removes the contradiction). Recruit Track line 77 corrected to the Pricing Review figures ($375 components / $289) with the unbuilt HazMat component flagged as unbuilt. *Owner: Coordinator/Pricing.* *Verify:* an arithmetic re-check over the Roadmap's per-seat cells (price ÷ seats = printed per-seat) returns 0 mismatches; grep shows exactly one CFPS decision statement. *(Tickets: SECTION-INS-14 + HazMat G16.)*
- **F-14 · Execute SWEEP-8.** Remove `GUMROAD` constants + `gumroadKeep()` from `files/app/data.js` and the test in `checks.js` — rides the in-flight Tutor-in-App build if its scope touches those files, else the first app-touching build after. *Owner: Platform/Code Pro.* *Verify:* `grep -ri gumroad files/app/` = 0 in source and in the rebaked app payload.
- **F-15 · Source-of-truth relabelled.** Correct the working records that call `packdata` the generator source: masters = `files/sample-pack/*.md`; packdata = generated 15-Q sample sidecar (`build_pack.py` output). One annotation in the build-tooling README/record + the generator header comment. *Owner: Platform.* *Verify:* grep for the corrected description in the tooling record; no record still describes packdata as bank source. *(Deposit LAYER0-10.)*
- **F-16 · Fresh Bake §4 annotation.** Date-annotate the stale app-ZIP claim (superseded by current `build_all.py`, which packs the baked app). Original text preserved as history. *Owner: Coordinator.* *Verify:* annotation present on grep. *(Rides commit C8.)*
- **F-17 · Env list of record completed.** Add the `ANTHROPIC_WORKSPACE_ID` row (server-only, Secure Vault, paired with `ANTHROPIC_API_KEY`) to Sitting Steps §1's tutor table; add the census note (vault keys read via `process.env[envName]` literals; tutor tuning vars deliberately unset). *Owner: Webapp Lead/Coordinator.* *Verify:* the amended table diffs clean against a fresh code census — zero names in either direction (rig item 9).

### Phase D — Rulings & pins

- **F-18 · F3 site-side gap closed or owned.** Either extend a canary sweep to the baked site tiers, or record a dated accepted-residual note in the Security F3 record (site bake is preview-only/never hosted; production serves the webapp only; qa's page-specific guards are the site-side control — with Profession/officers pages named as unguarded-by-canary). In the same pass, state the tutor constraint in the Tutor-in-App build record: no keyed corpus ships as a static app file unless its canaries join `vault_bake.mjs`. *Owner: Security lane/Coordinator.* *Verify:* either a tooling change (cmp-synced to `hidden_files/build-tooling/`) or the signed residual note exists.
- **F-19 · TWA target-URL pin, written.** One paragraph in the App Store dossier pinning option (a) `https://thepreventiondesk.com/app/` — or explicitly choosing (b) with its PWA-layer scope attached. No Eric tap (no spend, no account). *Owner: Coordinator.* *Verify:* the pin paragraph greps; Roll-Up Wave 0 item 5 marked closed with a pointer. *(Ticket: Platform B3.)*
- **F-20 · Production price record reconciled.** Resolve the §2.4 conflict on evidence: a fresh read of production `products.price_cents` for systems-bundle + emt-voucher-bundle, then a dated Checklist annotation recording the true state (UPDATE confirmed-done with the read values, or the UPDATE executed at the sitting and recorded). The two LS test variants' repricing state recorded in the same pass. *Owner: Main chat (DB read) + Coordinator (record).* *Verify:* the Checklist carries a dated ✅ line for the DB prices and the LS variants, in the same format as the migration-run record; no goal file still describes the UPDATE as owed if it has run.

### Phase E — Sign-off

- **F-21 · Run the L0 sign-off rig (§5) on the committed tree** in one sequential pass; the Coordinator signs the foundation or loops only the failed items. *Owner: Coordinator.*

---

## §5 — L0 sign-off criteria (the rig — ALL must pass on the committed tree)

Run in order, one sequential pass, never on a tree with a build in flight:

1. **Clean tree:** `git status --porcelain | wc -l` = **0**; `git log --oneline -10` shows C1–C8 (or merged equivalents) above `a3772c8`.
2. **Pipeline:** `python3 ~/workspace/tmp-build/build_all.py` ends with the exact line "BUILD OK — all suites green, views baked, ZIPs fresh." — one run, no hand-patches after it.
3. **F1 census:** `find ~/workspace/tmp-build/views -name '*-pack.html'` returns only `sample-pack.html` instances; each of the six master names returns 0; `unzip -l` on all three ZIPs in `~/workspace/your_files/` agrees; baked `sitemap.xml` contains 0 master URLs.
4. **F3 census:** the bake's guard line reads "418 canaries clean: 114 member, 304 plus" — **or** a different total whose delta is explained dataset-by-dataset in that run's build report. Unexplained delta = FAIL.
5. **App tests:** `node files/app/tests/run-tests.mjs` — all passed, 0 failed, total **≥100** (100 = post-D/O baseline; tutor fixtures only raise it).
6. **Webapp:** `npm run build && npm run lint` both green; route table includes `/legal`, `/profession` + its 9 sub-routes, `/cert/{hazmat-awareness, hazmat-operations, driver-operator}`.
7. **Baked a11y:** `qa.py --baked` passes; the exact baked-page count and aria-live count are written into the sign-off record (floor 132; last recorded 142).
8. **Hygiene greps on baked views:** `grep -r "Eric Miller" views/` = 0 (masters are absent per item 3, so this is absolute); `grep -rnE '\$135|\$259|13500|25900' views/` = **0**; `$` count in baked hazmat-awareness / hazmat-operations / driver-operator pages = **0** each; baked `advice.html` contains the redirect to `inspector-career.html` and no Tip of the Week section.
9. **Data censuses (Lane 1's scripts, re-run fresh):** masters parse to 390; webapp banks total 440; `fi2-timed` cit-null = **0/50** with correct-answer-text agreement 50/50 vs TBANK; QOTD pool = 390 with STEP 89 on every surface; tutor corpus = 513 chunks, ID set-identical to the banks, forbidden-content grep = 0; `reviewStatus` distribution matches the F-05 decision **and is unchanged after a second import run**.
10. **Env census diff:** the code-side name set (`process.env.` names + `keyFromEnv("…")` literals across webapp/app|lib|components) equals the recorded required + optional + deliberately-unset list (Sitting Steps §1 as amended by F-17) — zero names in either direction. Names only; no values printed or read.
11. **Tooling sync:** `diff` of every `tmp-build/*.py` + `vault_bake.mjs` + `view_template.js` against `hidden_files/build-tooling/` = no output.
12. **Cron read-back:** `cron.view prevention-desk-weekly-update` — §2 target is **not** `advice.html`; requests-triage step present; §6 scoped-add language present. `cron.view prevention-desk-daily-health` — its (N=390, STEP=89) quote matches a read-only `qotd_pool` census.
13. **Records greps:** `"pending Eric"` = 0 in the Officer Pricing dossier header + backlog OP-2/OP-4; PR3-1…6/8 statuses updated; GOAL.md + Scorecard carry their supersession notes; Pricing Review §7 carries the dated seam annotation; the Checklist carries the F-20 dated price lines; the TWA pin paragraph greps in the App Store dossier.
14. **No-secrets proof:** a shape-scan over the new commits (`sk-ant-`, private-key headers, value-bearing service-role strings) = 0 hits; `git ls-files | grep -E '(^|/)\.env'` = 0.

**Sign-off rule:** the Coordinator signs L0 when items 1–14 pass in one pass on the committed tree, AND the three dispositions below are on record. Sitting items (env wiring, vault handoff, deploy, hard gate, LS live mode, Vercel Pro) are **not** L0 sign-off criteria — they are launch preconditions owned by the Checklist; L0 certifies the base they will run on.

**Dispositions required alongside the rig (rulings, not builds):**
- **F-05 choice** — reviewStatus option (a) preserve-verified or (b) deprecate: Coordinator's call, recorded before the fix runs.
- **F-08 ruling** — QOTD pool public-by-design or strip: Coordinator/Security, recorded in the License Enforcement record.
- **F-06 gate** — the 36 teasers are question content; their accuracy pass is Eric's reserved class. L0 signs when the teasers are either (i) passed and recorded, or (ii) formally registered as a named set with the pass scheduled — the foundation fact (they exist, they're inventoried, they're owned) is what L0 certifies; the pass itself is an L1 content gate.

**One loop or two?** One. Every Phase A–D item is executable inside a single fix loop, and the rig is that loop's exit exam. The only contingency: if the F-08 ruling is "strip the pool," the bake change + rebake + items 2–4/9 re-run form a bounded half-loop for that item alone — it does not reopen the rest of the layer. The foundation is therefore signable after **one fix loop + the three dispositions**, and Eric's notification rule is untouched: he hears the launch score only at 100/100 on the live deployment, manager-signed — L0 sign-off is an internal layer gate, reported as work status, not as a score.

---

## §6 — Backlog deposits made with this review (append-only, tagged LAYER0)

Deposited in `hidden_files/evolution-backlog.md` under "Foundation (Layer-0) Review deposits — Oct 17, 2026". Only items NOT already ticketed were deposited; the fix list's other items ride SECTION-INS-2/3/8/14, SECTION-PLAT-9/10, SWEEP-4/8/9, SECTION-FF3, Platform B3:

- **LAYER0-1** — Timed bank joins the regeneration pipeline with the F-03 canonical order + citation split (NEW-5; complements SECTION-INS-2/8).
- **LAYER0-2** — `reviewStatus` truth fix across all 440 (importer preservation or formal deprecation; extends SECTION-INS-8's inspector-200 scope).
- **LAYER0-3** — Canonical 15-Q sample per cert across pack/diag/flashcards (NEW-2).
- **LAYER0-4** — CERTQ/TRACKQ 36 teasers under the bank regime: IDs, citations, named accuracy pass (NEW-3).
- **LAYER0-5** — QOTD-pool web-bake exposure ruling + bake conformance (NEW-4).
- **LAYER0-6** — Consolidated Scorecard supersession note (Roll-Up Wave 0.3 names it; no backlog ID existed).
- **LAYER0-7** — Keeper §6 `git add -A` sequencing guard (distinct from SECTION-PLAT-9's retarget/triage scope).
- **LAYER0-8** — F3 site-side canary gap: extend the sweep or record the signed accepted residual + the tutor-corpus canary constraint.
- **LAYER0-9** — Production price record reconciliation (Checklist annotation sourced from a fresh production read; DB prices + LS test variants).
- **LAYER0-10** — Source-of-truth relabel: packdata = generated sample sidecar; masters = `files/sample-pack/*.md` (NEW-1).

*Foundation Layer Review, Oct 17, 2026 — Lane 1 (Data Truth) + Lane 2 (Infra & Pipeline Truth), Coordinator synthesis. Read-only review; the only writes are this dossier and the §6 deposits.*
