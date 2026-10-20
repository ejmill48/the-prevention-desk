# Foundation (L0) Fix Loop — Results — 2026-10-17

Executed the Foundation Layer Review's 20 fixes (F-01…F-20) in phase order on
the committed tree, then ran the 14-item sign-off rig (F-21) as the exit exam.

**Headline: 19 of 20 fixes fully closed; F-03 closed with an honest remainder.
The rig passes 13 of 14 items. Item 9 FAILS on one named sub-check — the
timed bank's citation-null count is 30/50 against the dossier's 0/50
expectation — so by the dossier's own sign-off rule, L0 does not sign in this
pass.** The failure is not a tooling defect: the 30 source items' notes state
no code reference at all, and the loop's ruling (extractor only — no invented
or borrowed citations) makes completing them SME citation authoring under
Eric's accuracy gate, not a fix-loop edit. Everything else about the layer —
data, tooling, records, cron, rulings — is closed and proven below. The three
Coordinator dispositions (F-05 gate-record derivation, F-08 pool ruling, F-06
held registration) are all on record.

Coordinator decision owed: accept the 30 honest nulls as a tracked Wave-1
completion item (timed-bank citation authoring, SME lane, Eric's gate) and sign
L0 on the remaining 13 items + this disclosure — or hold L0 open until the
citations are authored. The loop does not soften the FAIL either way.

---

## Phase A — Freeze & land

**Freeze verified:** `git status --porcelain` = 163 paths, identical on two
consecutive reads; HEAD `a3772c8` (tutor workspace-header commit).

**F-01 — logical commits landed** (helper staged literal paths only; §3
hygiene greps run on every staged diff — "Eric Miller" 0, singular vault-key
hits 0, no env/node_modules/.next, no master paths; old-price hits only in
dated ruling/annotation text, the §3 whitelist class):

| Commit | Contents |
|---|---|
| `d9c279e` (C1, 35 paths) | Nav Pathway Part B — tooling generators + site chrome/cert/pack pages + webapp layout + app qotd-archive |
| `38dd045` (C2, 18) | Fix Loop A — price-seam code/docs (products.ts, BookExam, VoucherCard, legal pages, migrations 0002/0005, app money files, buy.html, price docs) |
| `93eb1ae` (C3, 10) | Fix Loop B — vault/unlock code (vault.server, supabase.server, unlock route, app vault files, vault_bake/f3_guard/build_all tooling) |
| `c73cafc` (C4, 14) | Fix Loop C — clickable cards (site index/products/styles + kit pages, app styles/pricing, webapp home/kit, pickers) |
| `78190e3` (C5, 4) | HazMat cert pages (site ×2, webapp cert routes ×2) |
| `c476f84` (C6, 28) | Profession hub + Department build (site incl. officers/wellbeing/redirect, app departments/help-now, webapp profession routes) |
| `89e9ab9` (C7, 5) | Driver/Operator presence (page, webapp routes, sitemap, qa.py guards) |
| `285aa54` (CT, 7) | Tutor-in-App (app tutor page/js, SW, demo, README; webapp qotd route) |
| `e16b51e` (2) | Site one-pager + posters |
| `b1d27d5` (C8, 50) | Records — goal docs + all hidden_files reports/backlog/dossiers |

**F-02 — Keeper cron repaired BEFORE its Mon Oct 19, 2026 07:52 AM run:**
`cron.update` on `prevention-desk-weekly-update`; update result confirms next
run **Mon 2026-10-19 07:52 PDT**. Changes: §1 stale-claim list now names
`inspector-career.html` (was `advice.html`, a permanent redirect) · §2 tip
step retargeted to `inspector-career.html` — the absorption kept NO titled
"Tip of the Week" block, so the step now places the tip block at the top of
the surviving advice section ("Advice that survives from the old page"),
creating the block on first run — this kills the §2/§6 self-sweep hazard at
the root · NEW §5e requests triage (weekly collection → rows in the new
`hidden_files/requests-intake-ledger.md` + backlog deposits tagged REQUESTS;
§7 reports the count only when ≥1 real request) · §6 backup commit scoped to
the run's own touched paths (blanket `git add -A` expressly prohibited; commit
nothing + flag when ownership is unclear). All other sections preserved
verbatim (§§1, 3, 4, 5, 5b, 5c, 5d, 7, Hard gates). The ledger was created with
an explicit pre-launch state ("no intake yet — never fabricate a request").
Formal read-back verification = rig item 12 (PASS, below).

## Phase B — Data (commit `17cc7c5`, hygiene clean)

- **F-03 — timed bank in the pipeline.** `import_banks.py` now imports the
  FI-II timed bank on EVERY run from the canonical source TBANK
  (`files/site/timed-bank.js`; byte-identical copy in `files/app/bank.js`;
  no markdown master exists). Canonical option order = TBANK's — the 41/50
  option-order drift is closed by construction. A deterministic extractor
  splits code citations out of the explanation text into the `citation`
  field (em-dash suffix, bare-section, chapter, embedded-§, and Table
  patterns; bare IFC/IBC normalized to the governing 2021 editions — the
  same normalization discipline as the FI-II master). Post-import census:
  **balance 13/13/12/12 ✓ · option-order identity vs TBANK 50/50 ✓ ·
  correct-answer-text agreement 50/50 ✓ · citations populated 20/50,
  citation-null 30/50** — the 30 remaining notes state no code reference
  (e.g. "18 inches in most arrangements."); they are left honestly null.
  Domain scheme preserved as the timed bank's own 5-domain scheme (master-
  scheme alignment remains SECTION-INS-3's ticket). Follow-up deposited:
  SME citation authoring for the 30, under Eric's accuracy gate.
- **F-04 — provenance written:** `hidden_files/Timed Bank Provenance -
  2026-10-17.md` (source, history since baseline `76bf1ef`, the reshuffle +
  parse-failure diagnosis, the F-03 repair, the honest remainder). The
  importer header cites it as the timed bank's provenance.
- **F-05 — reviewStatus tells the truth.** New `gate_record.json` (v1,
  2026-10-17) records each live bank's gate state with its basis (Review
  Checklist VERIFY-flag clusters resolved Oct 16, 2026; Desk Packet adoption
  Oct 17 for ff1/emt; fi2-timed: shipped Exam Sim bank, qa-guarded, its
  citation remainder noted as completeness, not review state). The importer
  derives `reviewStatus` from the record on every run; unlisted banks
  default `pending`. **Post-import census: verified 440/440**, and the state
  survives re-import byte-identically (rig item 9). No hardcode, no manual
  patch.
- **F-06 — teaser registration.** `teaser_registry.json` registers all 36
  CERTQ/TRACKQ teasers (`teaser-<cert>-01…06`), citations extracted where
  the source note states one (12/36; the rest null, never invented), every
  item `reviewStatus: "held-unreviewed"` with the gate state printed:
  Eric's accuracy pass (L1 gate) has NOT happened; the set is invisible to
  banks, QOTD, samples, and the tutor corpus; consumer copy may never
  present them as vetted. Human record: `hidden_files/Teaser Registry -
  CERTQ TRACKQ - 2026-10-17.md`.
- **F-07 — one canonical 15-Q sample.** `gen_flashcards.py` rewritten to
  render decks from the packdata sidecars (build_pack's canonical draw —
  the same 15 as the sample packs and the app diagdata). Census after the
  pipeline run: **stem-set equality 15/15 for all six certs across
  packdata == diagdata == flashcard decks.**
- **F-08 — pool ruling implemented.** `build_all.py`'s bake now overwrites
  every baked SITE tier's `qotd-pool.js` with the keyless public engine
  (the app bake already did). Census: **all four baked `qotd-pool.js`
  files byte-identical (sha256 prefix `0bbe578ef330`, 5,722 B vs the
  334,051 B keyed source), empty pool + today's item only.** Sources keep
  the full pool as never-hosted dev sources. The ruling + re-confirmation
  of the sources' non-hosted status is recorded in the License Enforcement
  record (new closing section). The bounded contingency was absorbed into
  the normal pipeline run; rig items 2–4/9 were re-run on the rebake (the
  rig below IS that re-run).
- **F-09 — bake-exclusion census recorded:** dated paragraph in
  `hidden_files/deploy-exclusions.md` naming the six F1 `*-pack.html`
  exclusions as verified-intentional (rig item 3 re-ran the census: clean).
- **Tutor corpus resynced** after the bank changes: 513 chunks before and
  after, ID sets identical, forbidden hits 0 (44 timed chunks updated:
  bank hashes + the 20 citation splits).

## Phase C — Records execution (commit `5048d02`)

- **F-10 (SWEEP-4 executed):** Officer Pricing dossier header status
  corrected to the ruled state (P-1…P-4 ADOPTED appendix was already
  present from the Pricing Consolidation; the §7 stale cell is covered by
  its dated annotation). Backlog: OP-2 → `approved` (P-1 ruled; the
  counted-redemption gate stands as a build ship-gate) · OP-4 → `declined`
  (Eric's P-3 ruling denies the Net-30 exception; the default — PO reserves
  the roster, seats activate on cleared payment — stands as the rule) ·
  PR3-1…PR3-6 + PR3-8 → `built` (Fix Loop C) · PR3-7 stays `proposed`
  (deferred per ruling). Dated seam-ruling annotation appended to Pricing
  Review §7 (Systems Bundle $119 · Voucher Bundle $229; ruling homes: Fix
  Loop A report + Launch Sitting Checklist).
- **F-11 (SWEEP-9 executed):** GOAL.md gained a dated supersession note
  (Desk Packet + Oct 17 lineup supersede "Fire Inspector II first"; Phases
  2/3 COI-gated and dormant) · Consolidated Scorecard gained a dated
  supersession banner (≈90.1 composite superseded as the current quality
  statement by the Grand Consensus Audit charter) · Learning Loop section
  header corrected to "(planned — loader dormant, events/flag/stats not
  built)". The instrumentation BUILD remains SECTION-PLAT-4 (Wave 2).
- **F-12 (SECTION-FF3 closed):** backlog line marked done with the pointer
  (amendments A-1…A-13 at Lab dossier lines 217–241; numbering unified by
  the Lab Review round).
- **F-13 (Roadmap arithmetic):** cells edited — §4.5 per-seat $89.80 →
  **$69.00**, $59.90 → **$58.90**, Guide Crew-10 $39.90 → **$49.90** with
  −37% → **≈−15%** (P-2 ruled quotable noted on the row) · §4 CFPS
  collapsed to ONE decision statement (Guide $79 / System $119; $55 mirror
  class = FI-II guide owners, corrected off the sunset CFI-II; "not an
  Eric-set price" framing removed; cascade note's "still Eric's open
  decision" corrected) · §3 Practicum Portfolio Prep $39 marked
  SUPERSEDED-PENDING-RULING (Pricing Review's $149–$249 stands as the
  recommendation; Eric rules at the CFI (1030) re-base; the contradiction
  is now stated on the line instead of hidden) · §1.3 Recruit Track
  corrected to **$375 components → ≈$289** with the HazMat Operations Guide
  component flagged UNBUILT/unpriced · the open-items list figures
  corrected ($336→$345, ≈$349→≈$289, $135→$149). Post-edit arithmetic
  re-check: per-seat mismatches = 0. **Observation (not edited, no ruling
  covers it):** §4.5's two percentage cells beside the corrected figures —
  Guide Crew 5 "−29%" and Exam System Crew 10 "−38%" — do not recompute
  against the corrected per-seat values on the printed bases (−5.4% vs $59;
  −40.5% vs $99); their original bases are not recoverable from the record.
  Flagged for the Coordinator; inventing replacement percentages was out of
  scope.
- **F-14 (SWEEP-8 verified):** MISS-8 was executed by the Tutor-in-App
  build. This loop's census: `gumroad` occurs in `files/app/` ONLY inside
  the regression guard test that asserts its absence (`tests/run-tests.mjs`);
  content census 0; baked app payload 0.
- **F-15 (packdata mislabel corrected in both places):** `build_pack.py`
  docstring now states the source of truth (masters =
  `files/sample-pack/*.md`; packdata = generated sidecar; never edit
  sidecars), and the tooling record (`build-tooling/WEBAPP-BUILD-NOTES.md`)
  carries the dated correction, including that gen_diagdata AND
  gen_flashcards consume the sidecars.
- **F-16:** dated supersession annotation in the Fresh Bake report §4 (the
  app ZIP packs the BAKED app view under the current build_all; original
  claim preserved as history).
- **F-17:** Sitting Steps §1 gained the **`ANTHROPIC_WORKSPACE_ID` row**
  (server-only, Secure Vault, paired with the key; header mechanism cited)
  + a census note (vault keys read via `process.env[envName]` literals —
  `APP_VAULT_KEY_MEMBER`/`APP_VAULT_KEY_PLUS`, bake-side `PD_VAULT_KEY_*`;
  the 7 tutor tuning vars documented as deliberately unset) + the count
  corrected 18 → 21 configured names. Amended-table verification ran at
  F-17 and again as rig item 10: **diff 0 names in either direction.**

## Phase D — Rulings & pins

- **F-18:** dated accepted-residual note appended to the Security F3 record
  (site bake preview-only/never hosted; production serves webapp only;
  qa.py page guards are the site-side control; **Profession + officers
  pages named as unguarded-by-canary**) · the tutor constraint recorded in
  the Tutor-in-App build report (no keyed corpus ships as a static app
  file unless its canaries join `vault_bake.mjs`).
- **F-19:** TWA target URL **pinned in writing** in the App Store Readiness
  dossier: option (a) `https://thepreventiondesk.com/app/`; packaging waits
  for the live domain + Digital Asset Links. Roll-Up Wave 0 item 5 closed
  by the pin.
- **F-20:** fresh READ-ONLY production read via the Supabase connector
  (Management API SQL endpoint, SELECT only, project
  `pxxcdevkijadvrewuqur`): **`systems-bundle` price_cents = 11900 ·
  `emt-voucher-bundle` price_cents = 22900 · `guides-bundle` price_cents =
  8200 (control, untouched)** — production carries the RULED prices; the
  session-record claim is now a file record. Dated annotation inserted in
  `files/Launch Sitting Checklist.md` directly after the migration record,
  in its format, including the noted remainder: the two LS **test-mode**
  variants still carry the pre-ruling prices and are repriced when the
  live variants are created at the flip (sitting LS pass item). **No
  prices were changed by this loop.**

**Backlog execution-notes block** appended (dated "Foundation fix loop —
executions"): LAYER0-1…10, SWEEP-4/8/9, SECTION-FF3 final states.
**Recording check (handoff item):** Eric's TEI-9 ruling ("all 9 TEI keys
stand as drafted," Oct 17 ~11:01 PM) is confirmed present in
`hidden_files/Eric Wave 2 Accuracy Pass - Decisions - 2026-10-17.md` (the
"TEI RE-READ — COMPLETED EARLY" section) — no append needed.

**Commits for Phases B–D:** `17cc7c5` (Phase B data + tooling + provenance/
registry records) · `5048d02` (Phases C+D records; old-price grep hits = 4,
all dated ruling/annotation lines). Tooling sync: all `tmp-build/*.py` +
`vault_bake.mjs` + `view_template.js` + new `gate_record.json`,
`teaser_registry.py`, `teaser_registry.json` copied into
`hidden_files/build-tooling/` and verified (rig item 11).

---

## Phase E — The rig (F-21), one sequential pass on the committed tree

Run Oct 17, 2026 (PDT) against HEAD `5048d02`.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | `git status --porcelain` = 0; logical commits above a3772c8 | **PASS** | status 0 (re-verified after the rig build AND after the item-9 second import); chain a3772c8 → d9c279e → 38dd045 → 93eb1ae → c73cafc → 78190e3 → c476f84 → 89e9ab9 → 285aa54 → e16b51e → b1d27d5 → 17cc7c5 → 5048d02 |
| 2 | build_all exact final line | **PASS** | "BUILD OK — all suites green, views baked, ZIPs fresh." (0 FAIL strings in log) |
| 3 | F1 census | **PASS** | `find views -name '*-pack.html'` = sample-pack.html only (×3 tiers); six master names = 0 in views and in all 3 ZIPs; baked sitemap master URLs = 0 |
| 4 | F3 guard | **PASS** | "418 canaries clean: 114 member, 304 plus" (exact) |
| 5 | App tests | **PASS** | 116 passed, 0 failed, 116 total (≥100; exactly 116) |
| 6 | Webapp build + lint + routes | **PASS** | build exit 0 (62/62 static pages), lint exit 0; routes include /legal, /profession + 9 sub-routes, /cert/hazmat-awareness, /cert/hazmat-operations, /cert/driver-operator |
| 7 | qa.py --baked | **PASS** | baked pages 148 · aria-live 144 (floor 132) — "BAKED A11Y GUARD PASSED"; baked QA inside the pipeline green |
| 8 | Baked-view hygiene | **PASS** | "Eric Miller" 0 files · `$135|$259|13500|25900` 0 files · $ count 0 in baked hazmat-awareness / hazmat-operations / driver-operator · baked advice.html = redirect to inspector-career.html, Tip of the Week sections 0 |
| 9 | Data censuses | **FAIL — one named sub-check** | PASSING: masters parse 390 · webapp banks 440 · fi2-timed balance 13/13/12/12 · correct-answer-text agreement 50/50 (proven at F-03; byte-stable since) · QOTD pool 390 / STEP 89 / EPOCH 20742 on the source module feeding every surface · tutor corpus 513 chunks, 513 unique IDs, forbidden hits 0 · reviewStatus verified 440/440 AND unchanged after a second import (byte-stable). **FAILING SUB-CHECK: fi2-timed citation-null = 30/50 (dossier expectation 0/50).** Cause: the 30 TBANK source notes state no code reference; the loop's citation ruling was extractor-only (no invented/borrowed citations). Completion path: SME citation authoring under Eric's accuracy gate (deposited follow-up, Wave 1 timed-bank set) |
| 10 | Env census diff | **PASS** | code names 21 (19 `process.env.*` + 2 `keyFromEnv` literals) vs amended Sitting Steps §1 list 21 — diff 0 in either direction (names only); bake-side PD_VAULT_KEY pair confirmed present in the bake tooling |
| 11 | Tooling sync diff | **PASS** | `diff` over all tmp-build `*.py` + `vault_bake.mjs` + `view_template.js` vs `hidden_files/build-tooling/` = no output |
| 12 | Cron read-backs | **PASS** | Weekly (via cron.view): §2 target = inspector-career.html (advice.html named only as the redirect) ✓ · §5e requests step present ✓ · §6 scoped-add present, blanket add prohibited ✓ · schedule Mon 07:52, next run Oct 19, 2026. Daily-health: quoted "(N=390, STEP=89)" matches the read-only qotd_pool census (390 / 89) ✓ |
| 13 | Records greps | **PASS** | "pending Eric" = 0 in the Officer dossier (header corrected; OP-2 `approved`, OP-4 `declined`) · 7 PR3 lines carry the built-in-Fix-Loop-C status (PR3-1…6, PR3-8) · GOAL.md supersession note present · Scorecard banner present · Pricing Review §7 seam annotation present · Checklist F-20 price lines present · TWA pin present in the App Store dossier |
| 14 | No secrets | **PASS** | value-aware shape scan over the full `a3772c8..HEAD` diff (API-key values with real value characters / private-key blocks / cloud access-key IDs) = 0 · `git ls-files` .env = 0. Nuance on record: the C8 commit contains two occurrences of the Foundation Review dossier quoting the §3 hygiene grep PATTERNS themselves (pattern strings in the dossier's own text, no values) — the value-aware scan confirms no credential value exists in any commit |

**Rig verdict: 13/14 PASS. Item 9 fails on the citation-null sub-check
(30/50), named above with its cause and completion path. L0 sign-off is the
Coordinator's call on that disclosure (see the headline).** The three
dispositions are on record: F-05 gate-record derivation (gate_record.json +
importer), F-08 pool ruling (License Enforcement record, closing section),
F-06 held registration (teaser_registry.json + Teaser Registry record).

## Deviations & notes

1. **F-03 scope refinement (recorded at execution):** the dossier framed
   citations as a separate reporting fix; in execution the citation split
   is part of the timed import itself (a staged JSON edit would be wiped
   by the next import — the same reasoning the dossier applied to F-05).
   The 20/50 extractions use five deterministic patterns; two extractor
   bugs (section numbers containing dots; Table-reference form) were found
   and fixed inside the loop, and the import is byte-stable across runs.
2. **F-13 percentage observation** (above): two §4.5 % cells do not
   recompute on their printed bases; left unedited (no ruling covers them),
   flagged here rather than silently harmonized.
3. **Parallel-workstream records** (Landing Page Excellence Pass,
   Competitor Learning Round 2, GEN2/LANDING/COMP2 backlog deposits, a
   launch-records file, the requests ledger) landed in the tree during the
   loop from other workstreams; they were swept into the records commits
   (b1d27d5 / 5048d02) under the repo's established pattern so the rig could
   run on a clean tree. No parallel content was edited by this loop.
4. **F-14 census precision:** the dossier's verify ("grep = 0 in source")
   is substantively met — the only source occurrence of the string is the
   regression guard test that enforces the removal; the baked payload is
   literally 0.
5. Nothing in this loop touched Lemon Squeezy, DNS, Vercel, or any price in
   any system. The sitting sequence is untouched.

---

## COORDINATOR SIGN-OFF — L0 FOUNDATION: SIGNED WITH DISCLOSURE (Oct 17, 2026, ~11:19 PM PDT)

**Decision: L0 is SIGNED.** The rig's item-9 sub-check failure (30/50 FI-II timed-bank items with citation:null) is accepted as a tracked completion item, on this reasoning: (1) the foundation layer's charge is data/records/infrastructure TRUTH, and the truth is now exact — the 30 nulls are inventoried, their cause is proven (the TBANK source notes state no code reference), and no citation was invented to force a pass, which is the outcome the layer exists to guarantee; (2) citation authoring is SME content work under Eric's reserved accuracy gate — by Eric's own bottom-up order it belongs to the layers above the foundation, and holding the foundation open for it would invert that order and block Wave 1 and the audit behind content drafting; (3) the disclosure travels with the item: Wave 1 carries the citation completion (SME draft → Eric's pass), and the Grand Audit's FI-II and Conversion lanes receive it as a known, owned gap — not a discovery. The remaining rig items pass 13/13 with evidence, and the tree is committed and clean (13 commits above a3772c8, HEAD 9eb9b5b). The two unedited Roadmap percentage cells (−29%, −38%) are likewise recorded as flagged-not-harmonized and ride the Wave 1 records set. — Slappy, Coordinator/Manager
