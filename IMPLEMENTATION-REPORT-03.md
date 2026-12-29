# Website Construction — Implementation Report 03 (2026-12-19)

**Order:** Eric's chat directive 19:15 PST ("SLIPPY — WEBSITE & INTEGRATION") + the Master
Outline Execution order 19:20 PST (46-item crosswalk accepted as the working execution view)
+ Eric's in-chat approval 19:20 PST to run build/test/git/package commands in this tree.
**Posture:** isolated development build only. CLOSURE_ACTIVE · RC1 HOLD · Main frozen · $0 spent ·
nothing deployed, merged, or published. Repository of record (ejmill48/the-prevention-desk,
f8da0384…) and the mirror untouched. Talk to Dispatch stays dark. No pricing touched.
No consolidation report was produced — this is a construction return.

## 1. Isolated branch / build location

- Tree: `~/workspace/website-construction-2026-12-19/` (webapp inside), a local git repo
  created at the parent agent's setup for this increment.
- Branch: `isolated/integration-2026-12-19` · baseline commit `4db8adedcd99fa9676d86eb5192907d64ddd9553`
  (increments 01–02 state) · this increment's commit: **see §10** (committed after this report
  was packaged into it — the SHA is stated in the return message and in the zip manifest).
- Local only — no push exists or was made.

## 2. Existing source files changed (before → after sha256, first 12)

| File | Before | After | Change |
|---|---|---|---|
| `webapp/data/canonical/canonical-registry.json` | `11b72267c7e5` | `3f56235de2ab` | Replaced byte-exact with candidate **v4** registry (correction-2026-12-19.4); after-hash equals the v4 candidate's own MANIFEST.sha256 pin for `shared/canonical-registry.json` |
| `webapp/lib/canonical.ts` | `5e346004655c` | `29da75b495f1` | v4 header/provenance; supplemental-binding merge in `slotView` (+ `bindingSource`); Career Passport boundary exports (`PASSPORT_BOUNDARY`, `PRACTICE_STATE_KEY`) |
| `webapp/app/academies/[lessonId]/page.tsx` | `06fecbb19ddb` | `b496a3c8e616` | Passes `trackId` to the reader; supplemental-binding chip + provenance line; header comment updated to v4 reality |
| `webapp/components/CanonicalLessonReader.tsx` | `feaa668e9caa` | `7f5d3efaef7e` | New "Finalize practice attempt" act writing the candidate XP policy to the local practice store |
| `webapp/app/academies/page.tsx` | `1d853265a395` | `13ac91043cbf` | Guided-practice cards for Panel Evidence Lab + Session 20 Engines; new "Your record" section (Career Passport + student dashboard) |
| `webapp/components/ChromeNav.tsx` | `110898554bae` | `b150aa179291` | Passport tab added beside Academies (dashboard already stands in the row as My Career, /profile) |
| `webapp/lib/tutor/site-map.ts` | `95956fe5f3d1` | `195eba56eb59` | SITE_MAP_VERSION 2026-12-19.2 → **2026-12-19.3**; 3 new entries (academies-passport, academies-panel-evidence-lab, academies-engines); `mirrorGap` annotation field + 13 annotated entries; `MIRROR_GAP_UNMAPPED` register (see §6) |
| `webapp/scripts/canonical-route-check.mjs` | `f5081ba81958` | `b9aa5bbd78d6` | v4 exception semantics (CLOSED_BY_DELIVERY); supplemental-binding + considered-not-bound checks; Frame 10 + Session 20 byte-exact checks; new-route existence checks; census updated |

**New files:** `webapp/lib/practice-state.ts` (3,876 B) · `webapp/components/PassportPractice.tsx` ·
`webapp/app/academies/passport/page.tsx` · `webapp/app/academies/engines/page.tsx` ·
`webapp/app/academies/guided-practice/panel-evidence-lab/page.tsx` ·
`webapp/app/profile/miss-journal/page.tsx` · `webapp/data/canonical/supplemental-bodies.json` ·
`webapp/data/panel-evidence-lab/points.json` (byte-exact custody copy) ·
bodies + banks + public assets per §3/§5 (all byte-exact copies, hashes there).

## 3. Instructional bodies integrated — new census

**Census: 152 slots · 6 BODY_BOUND · 0 fail-closed · 146 not-integrated**
(was 4 bound · 1 fail-closed · 147 not-integrated).

Bound this increment:
- **EMT-M2-L01** — the SAMPLE & OPQRST body, bound from candidate v4's registry. Copied from the
  staged file in `incoming/`; sha256 `e0f03087c3dc…` — equals the v4 registry pin AND the Batch 10
  custody copy. Provenance stands as recorded: a production-lane EXPANSION of the Session 15 seed,
  not the recovered original; original recovery remains OPEN. The MISSING_BODY exception reads
  CLOSED_BY_DELIVERY in v4 and is preserved, not deleted. The fail-closed machinery stands
  (candidate suite tamper tests pass; unbound slots still state explicitly).
- **DO-M3-L02** — "Residual Intake Pressure Monitoring & Cavitation Recovery". Body: Gemini
  Batch 10B "Relay Pumping, Friction Loss & Intake Pressure Safety" (states its own code
  DO-M3-L02; content is the slot's topic). Bound as a **website-lane supplemental binding**
  (`data/canonical/supplemental-bodies.json`) — the candidate registry copy is never edited by
  this lane. sha256 `05762aab6bf…`; source zip `36e38c13…`, internal manifest verified 11/11.

Considered and **NOT bound** (recorded in supplemental-bodies.json with reasons):
- **HMO-M2-L01** (Batch 10B, defensive isolation & ERG) — no canonical slot carries that code;
  the positionally nearest slot HM_OPERATIONS-M2-L01 is "Diking, Damming, Diverting &
  Retention", a different topic, and the body's content spans the module-1 topics. Topic
  mismatch → not bound; awaits a source-backed recode, the Airway posture.
- **FO1-M1-L02 / FO1-M2-L01 Batch 10B files** — corrections to Session 26 items, not new bodies.
- The uncoded **Airway** body remains bound to nothing and absent from the webapp (route check
  verifies by hash scan). The combined FI1/FI2 lesson remains unbound to any single code.

**Reader banks:** all 11 recovered academy banks now stand in `data/canonical/recovered/`,
byte-identical to the integration tree of record (verified per-file at copy; 3 were already
present, 8 added: emt, ff2, fi1, fi2, cfi, fo1, hm_operations, hm_technician). Every body-bound
lesson's academy bank resolves in the reader check. HazOps bank keeps its DEVELOPMENT-only
standing (labels unreconciled — Eric's reconciliation is still owed; nothing here changes it).

## 4. Career Passport — BUILT (Eric item 1; crosswalk row 9 decision landed)

- Route `/academies/passport`, in the **existing My Career architecture**: a member-record
  surface keyed to the local record, following the Visual Production v2 Passport frame
  (v2-03) — a lesson ledger keyed by lessonId rendering the register's own per-lesson fields
  (title, module, binding state, integration wiring, SME status, access, authority pin).
  **No blended percentages, no completion score.**
- **Mount decision (crosswalk row 9):** the Passport mounts in the /academies build of the
  existing website. The Sprint foundation prototype is superseded as the Passport's home;
  its inline localStorage view does not carry over.
- Practice layer: `lib/practice-state.ts` implements the candidate XP policy against the
  registry's own `careerPassportBoundary` (storage key `tpd_practice_state_v1`,
  serverVerified: false, credentialAward: false): first finalized attempt per lesson = 1
  credit, replays = 0, unfinalized = 0. The lesson reader gained the finalize act
  (`CanonicalLessonReader`), so the loop is real: read a bound lesson → work its practice
  items → finalize → the Passport panel (`PassportPractice`, useSyncExternalStore — the
  miss-journal components' own pattern) shows the record keyed by lesson.

## 5. Engines + Panel Evidence Lab + Cedar Hall (Eric item 4)

- **Session 20 engines** — `public/session20-engines/` serves byte-exact from
  TPD_Session20_Engines_FirePrevention_20261218.zip (zip sha256 `91aa5f21…`): the shared
  runtime `engines.js` (`f0d84a83…`) + `engines.css` (`33681ca0…`) and the three academy
  pages that run on it (FI-I `58d5f8e2…`, FI-II `4e13549a…`, CFI `38451af2…`) — every hash
  equals the package's own MANIFEST_SHA256.csv. Route `/academies/engines` frames them with
  their state on its face: package REPORTED (producer-container Node/Python verification
  only, per its KNOWN_LIMITATIONS), **per-engine verification does not exist**, keys stand
  PRACTICE_KEY_PENDING_SME_APPROVAL, interactive browser behavior **NOT TESTED** in this lane.
- **Panel Evidence Lab** — route `/academies/guided-practice/panel-evidence-lab` on the
  Cedar Hall pattern: the Batch 13 **Frame 10 asset** (ZIP `01411755…`, manifest verified
  6/6) served byte-exact from `public/panel-evidence-lab/` (guided HTML `c0fcfe26…`, still,
  annotated render, overlay SVG) with its three evidence regions rendered from the custody
  points.json. On its face: candidate destination FI1-M3-L04 with the **binding NOT made**
  (the Batch 09 media collision stands unresolved; the slot stays unbound — route check
  asserts it), the synthetic-art caveats from the package's own HANDOFF, and the plain
  statement that **the Panel Evidence Lab package as such was NOT FOUND** in custody —
  this surface is the Frame 10 asset, named as itself. Nothing was fabricated in its place.
- **Cedar Hall** — re-verified: assets byte-exact (route check), route serves 200 in the
  smoke check, deltas unchanged on its face.

## 6. Site-map repair (Eric item 3)

**49 → 48 problems** (`check-site-map.mjs`: 89 entries, 178 routes; R1 resolutions 50 → 54).

- **Fixed genuinely (1 problem):** `miss-journal` — the route now exists (§7), so the entry
  resolves. The 3 new routes (passport, engines, panel-evidence-lab) were added as entries
  in the same change, per the map's own maintenance rule, and resolve R1.
- **Annotated as mirror gaps (13 forward problems, all remaining):** field-mode,
  field-mode-state, hiring-road, interviews, kids-corner (canonical absent, old tree
  redirects to it), nims-training, second-attempt, corrections-report, store, station-store,
  test-your-knowledge, prevention-community-education (no tree at all in this copy),
  app-games (baked public/app absent). Each entry now carries a `mirrorGap` field in the
  data stating the reason and what closes it. **Zero entries were repointed** — the old
  trees 308-redirect to the absent canonicals, so a repoint would serve a redirect into a
  404. No target was fabricated.
- **Registered, not listed (35 unmapped problems):** the 29 old-tree routes
  (`/start-here/kids-corner/**` ×22, `/profession/success/**` ×7) and the 6 launch-hidden
  Lab routes are now named in the exported `MIRROR_GAP_UNMAPPED` register in site-map.ts,
  each with its reason (redirect-to-absent-canonical; LAUNCH_HIDDEN_LAB hold). They stay
  unlisted by design; the checker has no exclusion class for either group — that
  checker-design gap is recorded, not patched around.
- **Residual:** all 48 remaining problems are mirror-completeness or launch-hidden items
  that close from the canonical trees / the review chain's unhide act — none closes from
  anything in this isolated copy.

## 7. Miss Journal route + dashboard dev-auth (Eric items 3, 5)

- **`/profile/miss-journal` BUILT** — from the source's own ruled material: lib/miss-journal.ts
  constants rendered as the journal's face (the six-cause list incl. the mixed-up-pair cause,
  the 3-entry session cap + cap line, the 48-hour retry gap, the 7-day pattern window, the
  privacy promise and the practice-only warning verbatim from the lib). **What was NOT built,
  stated on the page:** the storage seam — the entry components read/write through
  /api/miss-journal, whose routes and server seam are absent from this isolated tree (a
  mirror gap). The page therefore opens onto the honest empty state; no entries were
  invented. The printable card route (/profile/miss-journal/card) remains unbuilt — next work.
- **Dashboard dev-auth RESOLVED without inventing credentials:** the codebase already
  carries its own posture — when the Supabase env vars are absent, lib/auth.tsx selects its
  **dev backend** (DevLocalStore over localStorage; fully local accounts on this device).
  This isolated build configures no Supabase keys, so /profile runs in that built-in dev
  mode; the /api/dev/* grant family stays behind its default-off fence (PD_DEV_ROUTES
  unset — untouched). The dashboard is linked from the academies hub ("Your record" →
  My Career) with the posture stated on the card, and /profile serves 200 in the smoke
  check. **Real (Supabase) auth: NOT TESTED** — no keys exist in this lane and none were
  created; no credentials were invented or stored anywhere.

## 8. Functional evidence (all first-hand, this increment)

- Candidate v4 suite: `node tests/run_tests.js` in the v4 candidate → **24/24 PASS**
  (incl. EMT binding, tamper-refusal, Airway rejection, slot integrity, XP policy tests).
- `node scripts/canonical-route-check.mjs` → **exit 0, ALL CHECKS PASSED** — census line:
  `slots=152 bound=6 (registry 5 + supplemental 1) fail-closed=0 not-integrated=146`;
  includes the Airway hash-scan (absent), FI1-M3-L04 media slot unbound, all byte-exact
  asset checks (Cedar Hall, Frame 10 ×5, Session 20 ×5), 0 alert( in the nav/lesson path.
- `node scripts/check-site-map.mjs` → exit 1, **48 problems** (was 49), all residuals
  classified in §6. `node scripts/check-qotd-pool.mjs` → pass (608 pin intact, untouched).
- `tsc --noEmit` → **exit 0**. ESLint on all changed files → **clean** (two findings during
  the increment — a set-state-in-effect and an `<a>` page navigation — were fixed, not
  suppressed: the Passport panel now uses useSyncExternalStore; the reader uses next/link).
- `npm run build` → **exit 0**; 443 routes in the prerender manifest; every new route
  prerendered (/academies/passport, /academies/engines, …/panel-evidence-lab,
  /profile/miss-journal, /academies/EMT-M2-L01, /academies/DO-M3-L02).
- Served smoke (production build, GATE_ENABLED=0, `next start`): **14/14 URLs 200** —
  /academies, /academies/passport, /academies/engines, both guided-practice routes,
  /profile, /profile/miss-journal, EMT-M2-L01, DO-M3-L02, CFI-M1-L01 (explicit
  not-integrated), and the four static assets (engines.js, fi1_academy.html,
  frame10-guided.html, DO-M2-L01 player). Content markers verified in served HTML:
  Passport ledger + "credentialAward: false" + "6 bodies bound / 146 slots awaiting
  bodies"; EMT page renders SAMPLE + the finalize act; DO-M3-L02 renders the relay body +
  supplemental-binding provenance; Panel Lab renders the regions + the NOT FOUND statement;
  engines page carries PRACTICE_KEY_PENDING_SME_APPROVAL; miss-journal renders its empty
  state; CFI-M1-L01 renders its explicit not-integrated state.
- **Screenshots: NOT TESTED** — standing instrument limit (headless rendering blocked by
  the Hatch WebGL domain policy). No substitute offered; Slappy2's inspection owns the
  visual/accessibility pass. Interactive engine behavior, the finalize→Passport loop in a
  live browser, keyboard/screen-reader, and Android: NOT TESTED (same limit).

## 9. Remaining defects and next executable work

1. **146 slots await bodies** — the binding pipeline stands (registry or supplemental,
   hash-verified at copy). Next bodies bind by data copy as lanes deliver them in the
   website envelope. HMO-M2-L01 awaits a source-backed recode (Gemini lane).
2. **SAMPLE original recovery still OPEN** — the bound EMT body is the Batch 10 expansion;
   `SAMPLE-BODY-RECOVERY-REQUEST.md` stands, annotated in v4.
3. **Site-map residuals (48)** — close only from the canonical trees / unhide acts (§6).
   The checker's missing exclusion classes (mirror-gap, launch-hidden) are a checker-design
   decision for the seat.
4. **Miss-journal card route + storage seam** — the card route builds from the same lib
   constants; the seam arrives with the canonical /profile tree.
5. **Per-engine verification (E01–E10)** — Gaming/Website lane pass over engines.js against
   the Sprint taxonomy before any reuse claim beyond served practice (crosswalk rows 10–19).
6. **Real auth** — Supabase-mode /profile is NOT TESTED; it exercises only when keys are
   configured by the owning lane (none in this build, by design).
7. Carried, untouched: FI1-M3-L04 media collision (bound neither), BYOB picks-to-checkout
   gap, mirror font/public-app gaps, HazOps label reconciliation (Eric), SME review 0/152.

**Next executable task (this lane):** bind the next delivered bodies (Gemini Batch 16
envelope deliveries + the FO-I development bodies as they land) by hash-verified data copy,
then build the miss-journal card route from the lib constants.

## 10. Commit + package

- Commit: on `isolated/integration-2026-12-19`, immediately after this report — SHA stated
  in the return message and in the package manifest (the report cannot carry its own
  commit's SHA).
- Package: `website-construction-increment-03-2026-12-19.zip` — the increment's changed
  source files only (no node_modules, no .next), with MANIFEST.sha256 inside; report + zip
  to Drive Gemini Deliveries, zip also to the Slappy2 evidence route
  (SLAPPY2-EVIDENCE- prefix).
