# Website Construction — Implementation Report 07 (2026-12-19)

**Order:** Eric's 12-hour production sprint directive (owner mail
1444441198762864, 2026-12-19 20:28 PST), Sprint Block 2 — Interactive
Training + Graphics (Increment 07): Session 20 engines deeper
integration/verification; the EMT pocket-card responsive rework;
graphics wiring for bound lessons; the Assembly surface per the
Batch 10 rubric; Cedar Hall / Panel Evidence Lab polish within their
stated deltas. Build/test/git authority: Eric's in-chat approval
19:20 PST, which covers this increment.
**Posture:** isolated development build only. CLOSURE_ACTIVE · RC1
HOLD · Main frozen · $0 spent · nothing deployed, merged, or
published. Repository of record (ejmill48/the-prevention-desk,
f8da0384…) and the mirror untouched. Talk to Dispatch stays dark.
No pricing touched. No bank bytes edited; no bound body bytes edited;
no package file modified.

## 1. Isolated branch / build location

- Tree: `~/workspace/website-construction-2026-12-19/` (webapp inside).
- Branch: `isolated/integration-2026-12-19` · parent commit
  `b5d86c20fd3373061bbf38fe60e8bcc9a18ccc10` (Increment 06) · this
  increment's commit: **see §9** (stated in the return message and the
  zip's COMMIT.txt).
- Local only — no push exists or was made.
- **Census unchanged: 152 slots · 64 BODY_BOUND (registry 5 +
  supplemental 59) · 0 fail-closed · 88 not-integrated.** This
  increment binds no bodies; it deepens what the bound lessons carry.

## 2. Session 20 engines — verification deepened, entry points wired

The engines package (TPD_Session20_Engines_FirePrevention_20261218.zip,
sha256 `91aa5f21…`) has stood served byte-exact behind
`/academies/engines` since Increment 03, package-reported only. This
increment adds this lane's own verification and lesson-level doors.

### 2.1 The harness — `webapp/scripts/engines-harness.mjs` (NEW)

Run: `node scripts/engines-harness.mjs` → **exit 0**. What it does,
first-hand:

1. **Hash verification:** all 5 served files (engines.js `f0d84a83…`,
   engines.css `33681ca0…`, the three academy pages) plus the 6
   package graphics SVGs hash-match the pins in the package's own
   MANIFEST_SHA256.csv (11/11; the live manifest at the extracted
   package path agrees with every embedded pin).
2. **Runtime load:** engines.js parses and executes its IIFE in a
   Node vm with minimal stubs and exposes
   `TPD_ENGINES.initAcademy` as a function; called with an empty
   exercise set it completes its non-rendering path (loadState
   against the localStorage stub; renderAll returns early because
   `#academy-grid` is absent). **No DOM was rendered and no click
   handler was exercised.**
3. **Exercise contracts:** the exercise arrays are extracted from the
   three SERVED academy pages (FI1 **16** · FI2 **18** · CFI **14** =
   **48** — the counts are the pages' own, matching the package's
   tests/executed_test_evidence.json) and every exercise is
   validated against the runtime's declared contracts: required
   fields present; `key_status` exactly
   PRACTICE_KEY_PENDING_SME_APPROVAL; per-kind payload validity —
   each declared correct answer is acceptable under the handler's
   own comparison (calculation expected within its own tolerance;
   sequencing correct_order a permutation of initial_order;
   document_review deficient_indices in range; code_navigation
   correct family/section among the offered options; report
   required_side ∈ {Side A–D} with non-empty required_keywords;
   diagram/recognition svg_file present in the page's svgMap and in
   the package graphics set with correct_index in range — and every
   inlined svgMap value byte-identical to the package SVG of the
   same name; branching every stage carrying at least one ok
   choice).
4. **Cross-check:** the extracted set agrees with the package's
   `source_verification/priority_48_fp_verification.csv` on all 48
   lesson codes, engine kinds, pathways, and key statuses.

**Result: 48/48 exercises contract-valid.** Per engine kind:

| Engine kind | Exercises | Contract-valid |
|---|---|---|
| calculation | 7 | 7/7 |
| measurement | 4 | 4/4 |
| sequencing | 5 | 5/5 |
| document_review | 7 | 7/7 |
| code_navigation | 5 | 5/5 |
| interactive_diagram | 3 | 3/3 |
| equipment_recognition | 9 | 9/9 |
| branching | 4 | 4/4 |
| report_preparation | 1 | 1/1 |
| multi_stage_capstone | 3 | 3/3 |

**Exactly what this is and is not:** it is data-contract verification
— the exercises are well-formed against the runtime that grades them,
and their declared keys are reachable under the handlers' own
comparisons. It is **not** browser verification: DOM rendering, click
behavior, scoring/XP persistence in a real browser, and
keyboard/screen-reader behavior are **NOT VERIFIED** (no browser in
this lane), and the subject-matter correctness of **no** key is
verified — all 48 stand PRACTICE_KEY_PENDING_SME_APPROVAL with
sme_approved=FALSE in the package's own CSV. No key was upgraded.

**Runtime quirk surfaced (recorded, not fixed — the runtime is served
byte-exact):** the handlers grade with `p.tolerance || 0.5`, so an
exercise declaring tolerance 0 is graded at 0.5. Declared expected
answers pass under both readings. Flagged for the SME/runtime lane.

### 2.2 Entry points wired from bound lessons (16)

The package's own linkage (academy exercise sets +
priority_48_fp_verification.csv) carries exercises for 16 of the 64
bound lessons. Each now doors from its lesson page (a labeled
practice-only card under the reader: engine kind, key status, link to
the byte-exact academy page), recorded in
`supplemental-bodies.json → engineLinks` and asserted in the route
check (link rides a BODY_BOUND slot; the served page's exercise set
carries the lesson with the recorded kind + key status):

- **FI1 (5):** FI1-M1-L01 code_navigation · FI1-M1-L02 branching ·
  FI1-M1-L03 report_preparation · FI1-M1-L04 document_review ·
  FI1-M2-L01 sequencing
- **FI2 (5):** FI2-M1-L01 calculation · FI2-M1-L02 measurement ·
  FI2-M1-L03 calculation · FI2-M1-L04 code_navigation · FI2-M2-L01
  branching
- **CFI (6):** CFI-M1-L01 code_navigation · CFI-M1-L02 branching ·
  CFI-M1-L03 code_navigation · CFI-M2-L01 document_review ·
  CFI-M2-L02 calculation · CFI-M2-L03 interactive_diagram

The other 32 exercises' lessons are not bound; their exercises stand
on the academy pages only, and no link was made for them. The engines
page itself now carries the §2.1 verification state on its face
(replacing the Increment 03 "per-engine verification: none on
record" chip, which this increment supersedes).

## 3. Pocket card — responsive rework WIRED; original stays HELD

- **Original:** Batch 10B `EMT-M2-L01_SAMPLE_OPQRST_PocketCard.svg`,
  sha256 `2c809b53…` (= package MANIFEST.sha256, verified first-hand
  again this increment), fixed 760×440 geometry — HELD since
  Increment 05 (Slappy2 QA: labels scale to ~7.2px at a 390px
  viewport). **It stays held and unwired**; the route check's
  absence assertion for its hash stands untouched and passes.
- **Re-authoring (NEW website-lane artifact):**
  `data/canonical/assets/EMT-M2-L01_SAMPLE_OPQRST_PocketCard__RESPONSIVE.svg`,
  sha256 `de02a4ba841a02c455ca9b7c2f607420da822d2dae6917e52390fcae5c5e0833`.
  Single-column stacked panels on a fluid 360-unit viewBox
  (`width="100%"`, no fixed pixel width); the original's text
  content, palette, title and desc are preserved **verbatim** —
  verified string-for-string at authoring (all 20 text elements
  present, none missing; the subtitle and footer wrap across lines,
  wording unchanged); smallest text 11.5 units (≈11.2px effective at
  a 350px render, ≥11.5px at 360px); `role="img"` with the original
  title/desc as its text alternative. An XML comment inside the file
  records the derivation and the original's held state; the
  supplemental record and the on-page caption label it as a
  website-lane re-authoring, never as the original.
- **Wired** to EMT-M2-L01 (registry-bound) under
  `supplemental-bodies.json → assets`, hash-pinned; the route check
  asserts presence + pin + fluid geometry + minimum text size +
  record, and the served lesson page renders it (smoke §7).

## 4. Graphics wiring — one wired, five held, all on package evidence

Mapping evidence is the package's own: exercise payloads'
`svg_file` fields (the only package files that name any lesson
mapping — the register, the verification CSV, and the missions file
name none, verified by the inventory pass).

**WIRED:**
- `egress_diagonal_separation.svg` (Session 20, 1,059 B, sha256
  `410c5191…` = MANIFEST_SHA256.csv pin) → **CFI-M2-L03**, whose
  interactive_diagram payload names exactly this file. Copied
  byte-exact from the ZIP into `data/canonical/assets/`, hash-pinned
  in the supplemental assets record. Rendering note: the drawing is
  fixed-geometry (640 units, smallest labels 11 units); it renders
  at natural size in the reader's scrollable figure so its labels
  stay legible — fluid downscaling would shrink them to ~6px at
  phone width and was rejected for this file; a fluid re-authoring
  on the pocket-card pattern remains available if wanted. **Not**
  wired to FI2-M1-L02: despite the filename, the package maps
  FI2-M1-L02 to a measurement exercise with no svg_file — no mapping
  was inferred from a filename.

**HELD (recorded in consideredNotBound with reasons):**
- `commercial_floorplan_sides.svg` (`f8fac93e…`) → FI1-M2-L02,
  FI1-M3-L01, FI2-M2-L02 — all unbound.
- `fire_alarm_facp_diagram.svg` (`a7905d82…`) → FI1-M3-L04 (the
  media-collision slot — held with its slot; this diagram does not
  resolve or enter the Flow-scene collision) and CFI-M3-L03 —
  unbound.
- `hazmat_control_area_layout.svg` (`db67cff9…`) → FI2-M3-L03,
  CFI-M4-L01 — unbound.
- `kitchen_suppression_hood.svg` (`56b1f57f…`) → FI2-M4-L02,
  CFI-M4-L02 — unbound. (The package does NOT map this file to
  FI1-M3-L04; it was not used to fill that slot.)
- `sprinkler_riser_assembly.svg` (`7fcc185e…`) → FI2-M4-L03,
  CFI-M3-L01 — unbound.

All five already serve inside the byte-exact academy pages (inlined
svgMap) on the engines route; holding them means no standalone
lesson-page wiring, nothing more. A graphic never binds a slot by
itself — each wires the day its lesson binds, on the same standard.

## 5. Assembly surface — built as far as honesty allows

**New route:** `/academies/guided-practice/assembly-observation`
(hub card + site-map entry added in the same change; SITE_MAP_VERSION
2026-12-19.3 → **2026-12-19.4**; site-map problems unchanged at 48,
R1 resolutions 54 → 55).

What the surface is: the Batch 10 cue/caption/evidence rubric
presented as guided practice **without a player** —

- the rubric JSON served from `data/assembly/` byte-exact (4,512 B,
  sha256 `330a68c2…` = the canonical Batch 10 member hash) and its
  three checkpoints rendered from that data: visible evidence, what
  the frame does NOT establish, the required on-site follow-up, the
  correct classification;
- the three Batch 10B checkpoint overlays served byte-exact from
  `public/assembly/` (ASM-OVL-03S `b65d675b…` · ASM-OVL-09S
  `50c56ee0…` · ASM-OVL-19S `f4a85ce6…`, all = Batch 10B
  MANIFEST.sha256) — amber outline per the rubric's rule, presented
  at natural size in scrollable figures so their labels stay
  legible, with the amber-vs-red rule stated beside them;
- the caption scaffold served byte-exact (`assembly_captions_b10.vtt`,
  1,027 B, sha256 `a4d718ab…`) and labeled on the page with its own
  status, **DRAFT_PENDING_SME_AND_AUDIO_SYNC** — a scaffold aligned
  to the checkpoints, **not** a synchronized transcript of any media;
- the media state stated on the page's face: the Assembly footage is
  **not in this build**; the rubric's portable media reference is the
  unresolved placeholder
  `MEDIA_REF_ASSEMBLY_ORIG_MP4_PENDING_PROTECTED_URL`; the historical
  player bytes are not in this lane's custody; producer-local paths
  are forbidden by the rubric itself. Nothing on the page plays and
  nothing is presented as a finished media asset. The rubric's
  playback rules are recorded on the page as rules for a future
  player, not performed.

The overlays' consideredNotBound record is updated with this
disposition (they remain unwired to any lesson slot — no slot hosts
the Assembly player). The produced overlays' wording differs
slightly from the Batch 10 brief's specified labels (e.g. brief
"Boxes near wall" vs produced "Boxes near wall area") — flagged
here, not edited; the served files are the produced bytes.

## 6. Cedar Hall / Panel Evidence Lab — verified, deltas untouched

Polish stayed inside the stated deltas, which means verification,
not invention: both surfaces' assets re-verified byte-exact by the
route check (Cedar Hall ×3 + hotspots 4; Frame 10 ×5 + 3 regions),
both routes serve 200 in the smoke (§7), and every recorded delta
stands on its face unchanged — Cedar Hall's 4-vs-6 hotspots,
1200×850-vs-1200×800 geometry, and OSHA-vs-owed-IFC-pin basis; the
Lab's unmade FI1-M3-L04 binding, synthetic-art caveats, and
package-not-found statement. No delta was resolved by inventing
content, and none is claimed resolved.

## 7. Functional evidence (all first-hand, this increment)

- `node scripts/engines-harness.mjs` → **exit 0** — 11/11 hash
  pins; runtime load + initAcademy exposed; **48/48 exercises
  contract-valid**; CSV cross-check pass. (New this increment.)
- `node scripts/canonical-route-check.mjs` → **exit 0, ALL CHECKS
  PASSED** — census `slots=152 bound=64 (registry 5 + supplemental
  59) fail-closed=0 not-integrated=88`; new Increment 07 assertions
  all pass: pocket-card original absent + rework pinned/fluid/
  min-text/recorded; 16 engine links (bound slot + exercise match
  ×16, count 16); Assembly assets byte-exact ×5 + placeholder-ref
  assertion + page-face assertions; all prior assertions stand
  (Airway scan clean, FI1-M3-L04 unbound, Cedar Hall/Frame 10/S20
  byte-exact).
- Candidate v4 suite → **24/24 PASS** (re-run in the candidate tree).
- Practice-state harness → **53/53 PASS** (store untouched).
- `node scripts/check-site-map.mjs` → 90 entries, 179 routes, **48
  problems** (unchanged; R1 55, up from 54 — the new Assembly route
  resolves through its new entry). `node scripts/check-qotd-pool.mjs`
  → pass (608 pin intact).
- `tsc --noEmit` → **exit 0**. ESLint on all changed files →
  **clean**.
- `npm run build` → **exit 0**.
- Served smoke (production build, GATE_ENABLED=0, `next start`):
  **11/11 URLs 200** — /academies/EMT-M2-L01, /academies/CFI-M2-L03,
  /academies/FI1-M1-L01, /academies/FI2-M2-L01, /academies/engines,
  /academies/guided-practice/assembly-observation,
  /academies/guided-practice/cedar-hall,
  /academies/guided-practice/panel-evidence-lab,
  /assembly/ASM-OVL-03S.svg, /assembly/assembly_captions_b10.vtt,
  /session20-engines/academies/cfi_academy.html. Content markers
  verified in served HTML: EMT-M2-L01 renders the reworked card
  ("Signs (objective)", "responsive re-authoring" caption);
  CFI-M2-L03 renders the egress diagram + the interactive-diagram
  engine card; FI1-M1-L01 renders its engine card (code navigation,
  PRACTICE_KEY_PENDING_SME_APPROVAL); the engines page carries the
  Increment 07 verification section (48/48); the Assembly page
  carries all three checkpoints, the placeholder reference, and the
  DRAFT_PENDING_SME_AND_AUDIO_SYNC label. Negative check:
  /academies/FI1-M3-L04 → 200 "Not integrated" with **no** engine
  card and no FACP graphic.
- **Screenshots: NOT TESTED** — standing instrument limit (headless
  rendering blocked by the Hatch WebGL domain policy). Interactive
  browser behavior (engine widgets, the Assembly page, keyboard /
  screen-reader, 390px rendering of the reworked card) **NOT
  TESTED** — Slappy2's environment owns that pass; the rework's
  legibility claim rests on its geometry (viewBox + font sizes),
  not on a rendered-pixel check.

## 8. Source files changed

| File | Change |
|---|---|
| `webapp/scripts/engines-harness.mjs` | NEW — the Session 20 verification harness (§2.1) |
| `webapp/scripts/canonical-route-check.mjs` | Increment 07 assertions (pocket-card rework pin + geometry, 16 engine links, Assembly assets + placeholder, assembly page in the alert-scan set); held-card label corrected to name the original |
| `webapp/data/canonical/supplemental-bodies.json` | `assets` record created (EMT-M2-L01 rework; CFI-M2-L03 egress); `engineLinks` record created (16); pocket-card + ASM-overlay consideredNotBound records updated with Increment 07 dispositions; one consideredNotBound record added (5 held S20 graphics); `note` extended |
| `webapp/data/canonical/assets/EMT-M2-L01_SAMPLE_OPQRST_PocketCard__RESPONSIVE.svg` | NEW — website-lane responsive re-authoring (§3), sha256 `de02a4ba…` |
| `webapp/data/canonical/assets/egress_diagonal_separation.svg` | NEW — byte-exact Session 20 member (§4), sha256 `410c5191…` |
| `webapp/lib/canonical.ts` | `EngineLink` type + `engineLinkFor()`; header provenance note extended |
| `webapp/app/academies/[lessonId]/page.tsx` | Renders the engine-practice card for linked lessons |
| `webapp/app/academies/engines/page.tsx` | Verification section (§2.1 results + NOT VERIFIED list + tolerance quirk); chips updated — the "no per-engine verification" claim replaced by the harness state |
| `webapp/app/academies/guided-practice/assembly-observation/page.tsx` | NEW — the Assembly observation surface (§5) |
| `webapp/data/assembly/assembly_cue_caption_rubric_b10.json` | NEW — byte-exact Batch 10 member, sha256 `330a68c2…` |
| `webapp/public/assembly/{ASM-OVL-03S,ASM-OVL-09S,ASM-OVL-19S}.svg` + `assembly_captions_b10.vtt` | NEW — byte-exact Batch 10B / Batch 10 members (§5) |
| `webapp/app/academies/page.tsx` | Guided-practice card for the Assembly surface |
| `webapp/lib/tutor/site-map.ts` | Assembly entry added; SITE_MAP_VERSION 2026-12-19.3 → 2026-12-19.4 |

No registry bytes changed; no bank bytes changed; no bound body
bytes changed; no served Session 20 / Cedar Hall / Frame 10 byte
changed (all re-verified).

## 9. Remaining defects and next executable work

1. **Browser verification of everything interactive** — engine
   widgets, the finalize→Passport loop, the reworked card's rendered
   legibility at 390px, keyboard/screen-reader: NOT TESTED here;
   Slappy2's pass owns them (crosswalk row 39's instrument limit
   stands).
2. **The tolerance quirk** (§2.1) — a runtime-lane decision: the
   served runtime is byte-exact from custody, so any fix is a
   separately-versioned candidate, not an edit here.
3. **Assembly media** — the surface waits on a protected URL or
   offline bundle resolving the placeholder ref (producing lane);
   the player, when it exists, must implement the rubric's playback
   rules (sequential cues, replay reissue, no cue burst, blank /
   select-all rejection).
4. **Five held Session 20 graphics** wire the day their lessons bind
   (FI1-M2-L02, FI1-M3-L01, FI2-M2-L02, FI1-M3-L04*, CFI-M3-L03,
   FI2-M3-L03, CFI-M4-L01, FI2-M4-L02, CFI-M4-L02, FI2-M4-L03,
   CFI-M3-L01) — *FI1-M3-L04 additionally waits on the media
   collision's resolution for its slot's media, a separate record.
5. Carried, untouched: 88 slots await bodies (Batches 20–22+ are the
   production lane's); SAMPLE original recovery OPEN; site-map
   residuals (48); miss-journal card route + storage seam (Sprint
   Block 3); real (Supabase) auth NOT TESTED; HazOps bank labels
   (Eric); SME 0/152 (row 42 master gate unchanged).

**Next executable task (this lane):** Sprint Block 3 — navigation,
Passport, functional testing (miss-journal card route; site-map
residuals that close from real trees; Passport completeness; full
functional test pass over the whole build; final sprint evidence
package). In parallel, bind Batches 20–22 bodies in the same act as
they custody, on the Increment 06 standard.

## 10. Commit + package

- Commit: on `isolated/integration-2026-12-19`, immediately after
  this report — SHA stated in the return message and in the
  package's COMMIT.txt.
- Package: `website-construction-increment-07-2026-12-19.zip` — the
  increment's changed source files only (no node_modules, no .next),
  with MANIFEST.sha256 + COMMIT.txt inside; report + zip to Drive
  Gemini Deliveries, zip also to the Slappy2 evidence route
  (SLAPPY2-EVIDENCE- prefix).
- Crosswalk: `CROSSWALK-ROWS-UPDATE-07.md` (rows 10–19, 37) in
  `~/workspace/master-outline-crosswalk-2026-12-19/`.
