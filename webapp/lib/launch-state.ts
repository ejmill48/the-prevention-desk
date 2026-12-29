/**
 * Launch-state removals — Gate-Off Readiness Ledger (Oct 26, 2026),
 * under the Launch Completeness Law (Eric, Oct 23, 2026): at
 * gate-off, no blueprint / "coming soon" / not-ready state may
 * serve. Every entry here names its census item and the FINISH that
 * restores it. A listed surface's doors come off the hubs — the
 * surface is ABSENT at launch, never a placeholder. While the
 * gate stands, a listed LAB surface renders its honest
 * accuracy-review face at its route instead of the designed
 * soft-404 (QA batch-2 Presence cure, Oct 29, 2026): the
 * withholding is unchanged — no content renders, for any account
 * class — only the face stops claiming the surface doesn't
 * exist. The gate-off disposition above is untouched. When a
 * FINISH lands (an accuracy pass, a build), deleting the entry
 * restores the surface; each consuming file carries the same
 * note at its gate.
 */

/** Lab games whose content awaits Eric's accuracy pass
 *  (census items 15, 17, 18, 19, 20). FINISH = the batch pass for
 *  that game; the sets/shells/chains are built and stay in tree.
 *  While a game is listed, its route renders its honest
 *  accuracy-review face (see the header note). */
export const LAUNCH_HIDDEN_LAB: ReadonlySet<string> = new Set([
  "mark-stem",
  "clear-path",
  /* Name That Knot: RE-LISTED Nov 10, 2026 on its art build.
   * It was UNHIDDEN Nov 7, 2026 on Eric's pass at the seat
   * (22:03 PST) — keys, step order, and use-lines; the art pass
   * was reserved as its own sitting. That sitting has now
   * landed: Eric's rope photographs (supplied Nov 10, 2026)
   * seat every face and the game stands BUILT WHOLE on its
   * content of record (lib/knot-game-data.ts). Under the
   * seat's standing unhide condition (Nov 8, 2026 — a named
   * finish alone never unhides; the QA graphics cold read at
   * display size is the second, independent condition; both
   * or neither), the build is the named finish and the
   * graphics cold read is still owed — so the route renders
   * its honest face until that read lands, and deleting this
   * entry on QA's pass is the unhide act. */
  "name-that-knot",
  /* The ERG Walk, Performed (A2-12): LISTED Nov 10, 2026 on
   * its build. The Division authored the walk against the
   * serving HazMat Operations bank and PLI's check sustained
   * it whole the same day (the fence holds on the face — no
   * distance prints, the one guide number inside the bank
   * item's own verbatim statement, hazops-015/024 NOT SPENT
   * honored); the activity stands BUILT whole on its content
   * of record (lib/a2-12-erg-walk.ts). Inside the Lab batch
   * gate as the line stands, the route renders its honest
   * face until its serving release carries it — deleting
   * this entry on the review chain's unhide act is the
   * restore. Scope: the mechanic only; Batch 3's dock scene
   * (A2-18) remains behind Eric's photograph P-16. */
  "erg-walk",
  /* Rookie Line — SCBA + Hose packs (A2-08): LISTED
   * Nov 10, 2026 on their seating. The Division authored both
   * packs against the ff1 bank's Area 4 / Area 6 families;
   * PLI's check sustained the censuses, anatomy and keys
   * whole and charged one presentation conform — the
   * key-position redistribution (option order only, content
   * bytes unmoved) — which landed and stands re-verified
   * clean at PLI. Both packs stand BUILT whole on their
   * content of record (lib/a2-08-rookie-scba.ts ·
   * lib/a2-08-rookie-hose.ts), scoring against the shared
   * First-Year Mark mechanic (lib/first-year-mark.ts).
   * Inside the Lab batch gate as the line stands, the routes
   * render their honest faces until their serving release
   * carries them — deleting these entries on the review
   * chain's unhide act is the restore. */
  "rookie-scba",
  "rookie-hose",
  /* Pump Panel, Worked (A2-15): LISTED Nov 10, 2026 on
   * its build. The Division authored the twelve-problem
   * hydraulics worked set against the Driver/Operator
   * bank; PLI's check sustained it whole (every key
   * recomputes from its printed inputs; every distractor
   * derives from its named slip), and PLI's G-34
   * re-verification discharged the build gate the same
   * day (the companion's `module` field in its contract
   * meaning — source module, never the administering
   * assessment module). The set stands BUILT whole on
   * its content of record (lib/a2-15-pump-panel.ts).
   * Inside the Lab batch gate as the line stands, the
   * route renders its honest face until its serving
   * release carries it — deleting this entry on the
   * review chain's unhide act is the restore. */
  "pump-panel",
  /* The Technician Walk (A2-16): LISTED Nov 10, 2026 on
   * its build. The Division authored the walk in the
   * Gate Circuits form (Sets 1–4) against the
   * PLI-verified Technician Tranche 1 stock; PLI's check
   * sustained it whole (gate coverage 40 of 40 — every
   * verified item keys exactly one gate; closers verbatim
   * 5 of 5; the fences held — no figure prints, no
   * technique gated, the NOT HELD register standing on
   * the face), and PLI's re-verification of the
   * tranche's banking landing released the build the
   * same day. The walk stands BUILT whole on its content
   * of record (lib/a2-16-technician-walk.ts). Inside the
   * Lab batch gate as the line stands, the route renders
   * its honest face until its serving release carries
   * it — deleting this entry on the review chain's
   * unhide act is the restore. */
  "technician-walk",
  /* The Incident Commander Challenge (FF-II Academy model
   * module): LISTED Nov 10, 2026 on its build. The Division
   * authored the module whole in the FF-II Academy filing
   * (Nov 7, 2026); PLI's check sustained it whole (Nov 9,
   * 2026) with ONE directed cure — the scored items' key
   * balance — and PLI's re-verification (Nov 10, 2026)
   * confirmed the cured filing at body grain: keys A×1 ·
   * B×5 · C×3 · D×2, CK-1 reads D, EX-6 reads D, no
   * position empty. G-06 CLOSED on that word and the
   * module was RELEASED TO BUILD on it. The module stands
   * BUILT whole on its content of record (lib/ff2-icc.ts)
   * — eleven scored items at their cured keys, eleven
   * decision nodes, the incident script as data contract,
   * the R-1…R-6 rubric graded from the decision log
   * alone. G-04's chain — the Academy's remaining fifteen
   * modules — is NOT part of this act. Inside the Lab
   * batch gate as the line stands, the route renders its
   * honest face until its serving release carries it —
   * deleting this entry on the review chain's unhide act
   * is the restore. */
  "incident-commander",
  /* Right Hospital, First Time: UNHIDDEN Nov 7, 2026 on
   * Eric's pass at the seat (22:03 PST) — all 10 rounds,
   * destination keys + prenotify lines. It serves with the
   * next composition in queue order. */
  /* Fix the Work: UNHIDDEN Nov 7, 2026 on Eric's pass at
   * the seat (22:08 PST) — MECHANIC + INSTRUMENT ONLY,
   * scope as stated on its face; the served pool is the
   * synthetic test instrument, and the real content pool
   * remains a separate authoring charge (Division's
   * line). It serves with the next composition. */
  /* (Name That Knot's Nov 7, 2026 unhide on Eric's content
   * pass is recorded at its RE-LISTED entry above, Nov 10,
   * 2026 — the art build landed and the QA graphics cold
   * read is the outstanding unhide condition.) */
  /* Assessment Interview + The Call: UNHIDDEN Nov 7, 2026 on
   * Eric's word (20:33 PST) — both SME-passed whole Nov 6
   * (Entries 4920 · 4988); their hiding was serving posture
   * only. They serve with the carrying composition. */
  /* The Occupancy, Worked (five-concept line C-2, Level 1):
   * UNHIDDEN Nov 7, 2026 on Eric's word at the seat (22:08
   * PST) — both scenes. Its content gate stands discharged:
   * Scene 1's pool SME-passed whole (Nov 7) and its v5
   * PHOTOGRAPHIC plate passed and seated the same night;
   * Scene 2's pool PLI-discharged and SME-passed whole,
   * its plate following the same standard. The face serves
   * with the next composition, with the Lab pass batch. */
]);

/** Desks whose study plan is LIVE (rendered + linked).
 *  FI-II's 8-Week Tour is live today. FI-I (6-week) and CFI
 *  (12-week) plans were written dark and restored on Eric's
 *  accuracy pass (Nov 7, 2026, 20:33 PST; WG-06): the slugs
 *  added here AND isStudyPlanDraftLive flipped in
 *  lib/study-plan-drafts.ts in the same change, as prescribed. FF-I / FF-II / EMT have no plan yet (census item 11) —
 *  their desks carry no plan section at launch. */
export const STUDY_PLAN_LIVE: ReadonlySet<string> = new Set(["fi1", "fi2", "cfi"]);

/** Field Training topics whose paired panels are PUBLISHED
 *  (CURE-09, Oct 30, 2026; design of record: the Adopted Field
 *  Training Design §3 + §9 amendment log). The eleven topics are
 *  built (lib/field-training.ts) and their routes render the
 *  honest accuracy-review face while a slug is absent here — the
 *  corpus renders for NO account class until Eric's accuracy
 *  pass (the G-01 gate) lands for that topic, because the Desk
 *  prints nothing it hasn't passed. FINISH, per topic = Eric's
 *  accuracy pass on that topic; add its slug here on the pass.
 *  Publication is necessary but not sufficient: a published panel
 *  still opens only on the member's own self-reported pass
 *  (lib/field-training-unlock.ts), the design's §6.2 unlock. */
export const FIELD_TRAINING_PUBLISHED: ReadonlySet<string> = new Set([
  "close-the-door",
  "vent-with-the-water",
  "isolate-as-you-search",
  "water-from-the-safe-side",
  "pick-the-stream",
  "the-board-is-a-tool",
  "oxygen-is-a-drug",
  "reading-smoke",
  "the-first-five-minutes",
  "benchmarks-lie",
  "your-departments-way",
  "the-4-ls",
]);

/* ── Fire & Rescue (Stage 2, Nov 10, 2026) ──────────────────────
 * The game's hub id lives in its own set: LAUNCH_HIDDEN_LAB is
 * typed as Lab-activity ids, and Fire & Rescue is the career
 * game's hub, not a Lab activity. While "fire-rescue" stands
 * listed, both Fire & Rescue faces (the Ring 1 hub and the
 * creation face) render their honest withheld faces — the build
 * stands whole behind them (character service · creation face ·
 * hub, §16-keyed training), and the review chain (QA play · PLI
 * where content keys · CD gate read at display size) plus the
 * games-finalize-last order govern the unhide. Deleting this
 * entry on the chain's agreement is the unhide act. */
export const LAUNCH_HIDDEN_FR: ReadonlySet<string> = new Set([
  "fire-rescue",
]);

/* ── ESS Batteries — Department Table Training (Nov 11, 2026) ──
 * The training's id lives in its own set: LAUNCH_HIDDEN_LAB is
 * typed as Lab-activity ids, and the ESS face is a Bureau
 * console surface, not a Lab activity. LISTED Nov 11, 2026 on
 * the seat's per-door ruling over the Door Completeness Audit
 * — GATE IN THE FOLD: the face's machinery (this home, its
 * seats, its run flow) stands built, but its substance — the
 * facilitator guide, the four scenario cards, the decision
 * keys — exists only as still-completing seats; no ESS deck
 * exists to wire. While "ess-table-training" stands listed,
 * the face's granted read renders its withheld presentation
 * instead of the facilitator frame over those seats — the
 * build stands whole behind it — and its door on the tab face
 * presents the withheld state. The tab's access law is
 * untouched: signed-out and ungranted reads keep their named
 * states, and they never served the frame. FINISH = the
 * authored content lands and passes Eric's accuracy pass;
 * deleting this entry on that landing restores the face. */
export const LAUNCH_HIDDEN_BUREAU: ReadonlySet<string> = new Set([
  "ess-table-training",
]);
