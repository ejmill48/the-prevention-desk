# Website Construction — Implementation Report 05 (2026-12-19)

**Order:** Eric's Owner Directive "Remove Content Transfer Blockers" (2026-12-19
20:01 PST): ZIP-only deliveries are insufficient; Slippy is to integrate every
eligible instructional body retrievable, reconcile with the existing Increment 04
branch, create no competing website, and attempt alternative transfer methods
rather than return an unchanged blocker report. Build/test/git authority: Eric's
in-chat approval 19:20 PST, which covers this increment.
**Posture:** isolated development build only. CLOSURE_ACTIVE · RC1 HOLD · Main
frozen · $0 spent · nothing deployed, merged, or published. Repository of record
(ejmill48/the-prevention-desk, f8da0384…) and the mirror untouched. Talk to
Dispatch stays dark. No pricing touched. No bank bytes edited.

## 1. Isolated branch / build location

- Tree: `~/workspace/website-construction-2026-12-19/` (webapp inside).
- Branch: `isolated/integration-2026-12-19` · parent commit
  `fbb78cecf8748c70c67d482f124c6e3fee801a2f` (Increment 04) · this increment's
  commit: **see §8** (stated in the return message and the zip manifest).
- Local only — no push exists or was made.

## 2. What the sweep covered (sources, in the brief's order)

1. **Integration tree** (`~/workspace/integration-2026-12-19/`): its registry
   (v2026-12-19.4) carries 11 wired lessons — 4 carry S27 codes (DO-M2-L01,
   HMA-M2-L02→HM_AWARENESS-M2-L02, FF1-M1-L04, FF1-M2-L01; all already
   website-bound) and 7 are outside the 152 index (the MoEG/egress pilot family,
   the assembly video, the FF-I sample pack, the FI-II complex-egress proof) —
   held separate by design, unchanged.
2. **Gemini Batch 10B custody**: all four lesson members extracted read-only
   (python zipfile text reads; no archive code executed) and read first-hand.
3. **907 recovery package**: all 11 track-level lesson guides + the superseded
   FF-I legacy variant examined (headers + the package's INTEGRATION-READY.md).
4. **Session custody (S26/S27/S28 + Sessions 01–25 archives)**: every custody
   ZIP's member list scanned for code-named text bodies; loose files across all
   custody folders scanned the same way. S26 = banks + simulators only; S27 =
   index + simulators only; S28 = the 5 comprehensive lessons (3 wired, 2 ruled
   exclusions). No other coded lesson body exists in custody.
5. **Means of Egress framework** (K02): examined — see §4.
6. **Drive individual-file mirrors (arrived mid-sweep, 20:02 PST)**: the new
   transfer format — Batch 10's seven files as loose Drive files + Google Docs,
   Batch 10B unpacked as Google Docs. Downloaded and compared against custody —
   see §5.

## 3. Integrated this increment (1 integration + 1 QA hold; census unchanged)

**New slot census: 152 slots · 6 BODY_BOUND · 0 fail-closed · 146 not-integrated
— unchanged.** No additional body in custody passes the code + topic gate
(§4 gives every refusal its reason). The increment's integration gain is one
hash-pinned component wired onto an already-bound lesson, closing a real gap
between what custody holds and what the website served:

| Component | Slot | Source | sha256 | What changed |
|---|---|---|---|
| Comprehensive reading — "Pump Operations, Friction Loss & Safe Transitions" | DO-M2-L01 | Session 28 package, `comprehensive_lessons/DO-M2-L01_Pump_Operations_Comprehensive.md` (zip `34c8e61b…`; hash = package MANIFEST.sha256 entry = integration registry pin) | `5753ed55…` | The integration tree wired this reading inside the DO-M2-L01 package (registry v.4 `comprehensiveReading`), but the website served only the player. It now renders on the lesson page as a labeled reading component (supplemental record in `supplemental-bodies.json → readingComponents`). Crosswalk verdict for the lesson: EXACT (code + topic — PDP, friction loss, transitions; the slot's own topic). |

Copied byte-exact; destination hash re-verified after copy; the route check
now verifies the pin and asserts it rides only on a BODY_BOUND slot.

**Withdrawn during this same increment — the EMT-M2-L01 pocket-card SVG.**
The Batch 10B pocket card (`graphics/svg/EMT-M2-L01_SAMPLE_OPQRST_PocketCard.svg`,
sha256 `2c809b53…` = package manifest) was wired inline onto the bound
EMT-M2-L01 page, and the build passed with it. Slappy2's QA fact then landed
(owner mail, 2026-12-19 evening): the card's **fixed 760-wide layout scales
its labels to ~7.2px at a 390px viewport — a responsive defect**, and a wired
fixed-width SVG must render responsively (fluid width AND legible minimum
label size at 390px) or be held. For this asset the two requirements are
jointly impossible without re-authoring: fluid scaling reproduces the 7.2px
defect, and a native-size scroll view is not fluid. The wiring was therefore
**withdrawn in this increment**: the asset record moved to
`consideredNotBound` as HELD FOR RESPONSIVE REWORK (§4.10), the copied bytes
were removed from the webapp, and the route check now asserts the card's hash
is absent from every servable tree (the Airway-scan pattern). The general
assets machinery (`assetsFor` / `readAssetText` + the route check's
bound-slot and hash assertions) stands ready; the graphic wires the moment a
responsive re-authoring (new bytes, new hash) is delivered. The same QA's
second fact is confirmed consistent with this build: the Batch 10 Assembly
JSON points at a placeholder media reference
(`MEDIA_REF_ASSEMBLY_ORIG_MP4_PENDING_PROTECTED_URL`) and its caption VTT is
four observation overlays, not a synchronized transcript — **neither is
presented anywhere in this build** as a finished player/transcript asset
(the Assembly surface is not wired at all; §4.9).

## 4. Considered and NOT bound — every candidate, with its specific reason

All ten records stand in `data/canonical/supplemental-bodies.json →
consideredNotBound`, and the route check asserts each stays unbound:

1. **FO1-M1-L02 (Batch 10B)** — "Initial Command Transition, Size-Up & Radio
   Discipline" (5,316 B; member sha256 `927af6f6…` = package manifest). Read in
   full: a **complete standalone body** (objectives, core instruction, worked
   scenario, 3 practice questions) — Increment 03's "corrections, not bodies"
   characterization is **superseded by this first-hand read**. NOT bound: the
   slot FO1-M1-L02 is "Unity of Command, Span of Control (3–7) & Delegation";
   the body teaches none of that. Its content spans FO1-M2-L01 (size-up) and
   FO1-M2-L03 (transfer of command). **Code matches, topic does not** (and
   one-to-many). Awaits a source-backed recode.
2. **FO1-M2-L01 (Batch 10B)** — "Pre-Incident Company Walkthrough &
   Corrective-Action Handoff" (4,493 B; sha256 `b6f3cb81…`). Complete body.
   NOT bound: the slot FO1-M2-L01 is "Structured Initial Radio Size-Up
   (Side A/B/C/D)"; the body teaches pre-incident inspections — FO1-M4-L02's
   topic. **Code matches, topic does not.** Awaits a source-backed recode.
3. **HMO-M2-L01 (Batch 10B)** — re-examined; no new evidence; Increment 03's
   topic-mismatch refusal stands (nearest slot HM_OPERATIONS-M2-L01 is diking/
   damming; the body is APIET/isolation/ERG, spanning module 1).
4. **Recovery academy guides (11)** — complete lessons at **academy level**
   (FF-I guide = all 16 IFSTA chapters; EMT guide = all 5 NREMT domains; …),
   no S27 code. The package's own INTEGRATION-READY.md rule 3 forbids
   fabricating a per-lesson split. Same defect class as the combined FI1/FI2
   exclusion. Their banks already bind at academy level in the reader.
   The superseded FF-I legacy guide is likewise excluded (pre-IFSTA-8,
   ID-colliding by design).
5. **Means of Egress FI-I pilot** — held separate by design
   (`legacyPilotsHeldSeparate`; no S27 code); its content spans the FI1-M2
   module family rather than one slot; only K02 is verified content
   (K01/K03–K05 placeholders); the IBC-vs-IFC pin is owner-gated
   (crosswalk row 30). No clean single-slot map → not bound.
6. **Session 11A scaffolding** — domains/objectives/structure, no lesson prose.
7. **Session 15 EMT module_02 file** — module-level, spans several M2 slots;
   its §2.1 seed is the recorded origin of the already-bound SAMPLE body.
8. **Fire-systems recovery episodes (5)** — bytes not in this lane's custody
   (prefix hashes only); orientation media, not bodies; retrieval owed by the
   Samsonite/ChatGPT chain.
9. **ASM-OVL-03S/09S/19S Assembly overlays + EMT narration script (Batch 10B)**
   — graphics **held with their surface**: the overlays belong to the Assembly
   player (Batch 10 rubric, 3/9/19 s, amber observation framing); no bound slot
   hosts that player (FI1-M3-L04's binding was NOT made — the media collision
   stands) and the drill surface is pilot-family material held separate.
   Held byte-exact in custody. The narration script is script-only (no audio
   generated; ElevenLabs lane), captions DRAFT_PENDING_SME_AND_AUDIO_SYNC.
10. **EMT-M2-L01 pocket-card SVG (Batch 10B)** — HELD FOR RESPONSIVE REWORK
    (Slappy2 QA; §3): fixed 760-wide layout → ~7.2px labels at 390px. Bytes
    hash-verified in custody (`2c809b53…`); wiring withdrawn in this
    increment; route check asserts its absence from the webapp. Unblocks on
    a responsive re-authoring from the production lane.

**Standing exclusions honored:** the uncoded Airway body is bound nowhere and
remains absent from the webapp (route-check hash scan passes); the combined
FI1/FI2 lesson remains unbound to any single code; HazOps-labeled content keeps
its DEVELOPMENT-only standing.

## 5. Drive individual-file mirrors — variance record (new transfer format)

Gemini's response to the directive arrived mid-sweep: Batch 10 mirrored as
loose Drive files + a Google-Docs folder; Batch 10B as a Google-Docs folder
(Drive folder activity 04:01–04:03Z). Every file was retrieved (loose files by
`files get` alt=media; Docs by `files export` text/plain — exported-text
copies; byte identity with the native Doc is **not** claimed) and compared
against the custody ZIP members:

- **Loose Batch 10 files: 5 of 6 BYTE-IDENTICAL to the custody members**
  (MANIFEST.sha256, verify script, graphics brief, evidence rubric, captions
  VTT — hashes match exactly, e.g. MANIFEST `0af76aa2…` both sides).
- **`assembly_cue_caption_rubric_b10.json`: retrieval failure** — the Drive
  download returned 0 bytes on three attempts (Drive reports 4,512 B). This is
  a transfer defect, not a content difference: the byte-identical mirrored
  MANIFEST pins the member's expected hash (`330a68c2…`), and the custody
  member stands. Recorded explicitly; not silently passed over.
- **Google Doc exports: content-equivalent, byte-different — by export
  conversion.** Docs import converted the markdown to rich text; the
  text/plain export returns the same wording with markdown syntax stripped
  (`#`/`**`/backticks removed, bullets re-marked) plus a BOM. Verified on the
  EMT body (72 formatting-only line diffs; title, track, lineage, labels and
  objectives identical) and spot-verified on both FO1 bodies (same titles,
  objectives, topics — the §4 verdicts are unaffected). The manifests, SVGs,
  caption plan and narration export the same way (1–51 formatting-only line
  diffs each).
- **Binding rule applied:** all bindings use **custody-verified bytes** (the
  DO-M2-L01 reading bound in §3 is the custody package member, hash
  `5753ed55…`; the pocket card's custody bytes, hash `2c809b53…`, are the
  ones standing in custody behind its responsive-rework hold — never the Doc
  exports). The mirror changes nothing's eligibility and upgrades no
  provenance; it does prove the no-ZIP transfer path works for text content,
  with the one JSON retrieval failure noted for the Samsonite transfer-path
  workstream.

## 6. Source files changed

| File | Change |
|---|---|
| `webapp/data/canonical/bodies/DO-M2-L01__READING__DO-M2-L01_Pump_Operations_Comprehensive.md` | NEW — byte-exact S28 comprehensive reading (sha256 `5753ed55…`) |
| `webapp/data/canonical/supplemental-bodies.json` | `readingComponents` record added (DO-M2-L01); the `assets` machinery record added with its first candidate withdrawn to `consideredNotBound` as HELD (§3, §4.10); `consideredNotBound` replaced with the sweep's ten first-hand records (FO1 reasons corrected per §4.1–4.2); note extended with the Increment 05 sweep record |
| `webapp/lib/canonical.ts` | `SupplementalReading` / `SupplementalAsset` types; `readingComponentsFor()` / `assetsFor()` / `readAssetText()`; header comment updated. No behavior change to slot states. |
| `webapp/app/academies/[lessonId]/page.tsx` | Renders reading components (labeled, provenance + hash on the page) and asset figures (inline SVG + caption) inside the bound-lesson reader — the assets path is exercised by zero assets this increment (its only candidate is held, §3) |
| `webapp/scripts/canonical-route-check.mjs` | New checks: reading components + assets exist, hash-verify, and ride only on BODY_BOUND slots; considered-not-bound assertions now cover all ten sweep records; the held pocket-card's hash is asserted absent from every servable tree |

No registry bytes changed (the candidate registry copy is never edited by this
lane); no bank bytes changed; census data unchanged.

## 7. Functional evidence (all first-hand, this increment)

- `node scripts/canonical-route-check.mjs` → **exit 0, ALL CHECKS PASSED** —
  census line unchanged (`slots=152 bound=6 (registry 5 + supplemental 1)
  fail-closed=0 not-integrated=146`); new PASS lines: reading component rides
  a bound slot + hash-verified (DO-M2-L01); assets machinery checks green
  (zero wired assets — the only candidate is held); all 10
  considered-not-bound records stay unbound; Airway hash scan clean; held
  pocket-card hash scan clean; FI1-M3-L04 media slot still unbound.
- Candidate v4 suite → **24/24 PASS** (re-run in the candidate tree).
- Practice-state harness → **53/53 PASS** (re-run; the store is untouched).
- `tsc --noEmit` → **exit 0**. ESLint on all changed files → **clean**.
- `npm run build` → **exit 0**.
- Served smoke (production build, GATE_ENABLED=0, `next start`):
  /academies/DO-M2-L01 → **200**, markers 3/3 ("Comprehensive reading",
  "Safe Transitions", "Pump Discharge Pressure" — the reading renders on the
  page); /academies/EMT-M2-L01 → **200** with the bound SAMPLE body rendering
  and **no pocket-card content** (the held graphic does not leak onto the
  page — verified by marker absence on a clean server; a first post-hold
  smoke hit a stale pre-hold server process and was re-run clean rather
  than reported); /academies/DO-M3-L02 → 200;
  /academies/FO1-M1-L02 and /academies/FO1-M2-L01 → 200 with the explicit
  **Not integrated** state (the refused bodies do not leak onto their pages);
  /academies → 200 (census computed live from slot data); /academies/passport
  → 200 with the boundary markers.
- **Screenshots: NOT TESTED** — standing instrument limit (headless rendering
  blocked by the Hatch WebGL domain policy). Interactive browser behavior,
  keyboard/screen-reader: NOT TESTED (Slappy2's pass owns them).

## 8. Remaining defects and next executable work

1. **146 slots still await bodies** — the sweep establishes this is now a
   **production/recode gap, not a transfer gap**: every retrievable body in
   custody has been examined, and the binding pipeline (registry or
   supplemental, hash-verified, reading/asset components) stands ready.
   What unblocks census movement: (a) Gemini **source-backed recodes** of the
   three Batch 10B bodies (FO1-M1-L02, FO1-M2-L01, HMO-M2-L01) to codes whose
   canonical topics their content actually teaches, or new bodies written to
   the S27 codes; (b) per-slot bodies produced against the 152 index (the
   Batch 16 envelope deliveries); (c) Eric's MoEG pin + holder (row 30) for
   the pilot family.
2. **Drive mirror JSON retrieval failure** (§5) — one file of 18; for the
   Samsonite transfer-path workstream to chase; custody bytes stand meanwhile.
3. **Assembly overlays held** — they wire the moment an Assembly surface is
   bound (blocked on the FI1-M3-L04 collision / pilot disposition, not on
   transfer).
4. **Pocket-card responsive rework owed** (production lane): a re-authored
   fluid-width card with legible labels at 390px unblocks the EMT-M2-L01
   graphic; the wiring machinery stands ready for its new hash.
5. Carried, untouched: SAMPLE original recovery OPEN; site-map residuals
   (48); miss-journal storage seam + card route; per-engine verification;
   real (Supabase) auth NOT TESTED; HazOps label reconciliation (Eric);
   SME review 0/152.

**Next executable task (this lane):** bind the next delivered bodies by
hash-verified data copy as the recodes/envelope deliveries land (the pipeline
now also takes reading components and graphics in the same act), then build
the miss-journal card route from the lib constants.

## 9. Commit + package

- Commit: on `isolated/integration-2026-12-19`, immediately after this
  report — SHA stated in the return message and in the package manifest.
- Package: `website-construction-increment-05-2026-12-19.zip` — the
  increment's changed source files only (no node_modules, no .next), with
  MANIFEST.sha256 inside; report + zip to Drive Gemini Deliveries, zip also
  to the Slappy2 evidence route (SLAPPY2-EVIDENCE- prefix).
