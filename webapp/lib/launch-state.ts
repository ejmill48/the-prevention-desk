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
  /* Fix the Work: RE-LISTED Nov 11, 2026 on the seat's
   * per-door ruling over the Door Completeness Audit — GATE
   * IN THE FOLD. History: listed at the ledger (census item
   * 20) · UNHIDDEN Nov 7, 2026 on Eric's pass at the seat
   * (22:08 PST), MECHANIC + INSTRUMENT ONLY — the served
   * pool the synthetic test instrument, the real content
   * pool a separate authoring charge (Division's line). The
   * audit found the door serving on that synthetic pool
   * alone, and Eric's completeness condition (no door serves
   * carrying incomplete training) gates it again: a serving
   * face on a synthetic test pool does not serve in the
   * core. The build stands whole behind this entry — the
   * player, the server-side gate, the test instrument
   * itself; while listed, its route renders its honest face
   * and its API refuses, for every account class. FINISH =
   * Division's real content pool seats and passes the Desk's
   * accuracy review; deleting this entry on that landing is
   * the unhide act. */
  "fix-the-work",
  /* Read the Door · Reading Smoke: LISTED Nov 11, 2026 on
   * the seat's ruling over the six-scene census — the same
   * completeness condition, in the fold. Both trainers stand
   * built (frames · anatomy · the call) on fixture-only
   * sets: Read the Door's authored scenes stand EMPTY
   * (scenes: []) behind its build gate, four fixture doors +
   * anatomy in front of it (lib/door-data.ts); Reading
   * Smoke's authored scenarios stood EMPTY behind its
   * Step 5 gate, three fixture scenarios in front of it
   * (lib/smoke-data.ts) — Smoke's stock has since loaded
   * and its entry is deleted on its unhide inscription
   * below. A fixtures-only set does not serve
   * in the core, whatever a Set's own gate data says — so
   * the switch moves here: while listed, the [activity]
   * route renders each scene's honest withheld face for
   * every account class and the player never renders. Each
   * Set's own gate data stood UNTOUCHED at "open" behind
   * this entry: it is the content switch inside the
   * preserved build (fixtures before the pass, authored
   * stock after), no pass had landed at listing for it to
   * record, and flipping it would print a pass that never
   * happened. The launch entry is the route switch, and it
   * governs at serve time. FINISH, per scene = the authored stock
   * loads · Eric's accuracy pass lands · the scene chain
   * closes (PLI verdict · QA play-through · Eric's sight);
   * deleting the entry on that close is the unhide act. The
   * fixture sets + builds stand preserved in tree behind
   * the gate. */
  /* Game Deposits — the placement index: LISTED Nov 11, 2026 on
   * the seat's SIDE A ruling (16:45 PST) over PLI's Claims Annex
   * item 9 — GATE IN THE FOLD. Grounds, on the ruling's record:
   * (1) Eric's completeness condition — no internal material
   * serves inside the core, and this face is process furniture
   * end to end (deposit codes · next-gate lines · the reserved /
   * killed / source-gated bookkeeping); (2) the E-2 condition's
   * own text reaches every served face carrying internal gate
   * vocabulary — a face that admits no member-true conform
   * closes the condition by gating, not by exception; (3) the
   * route's Launch Cut disposition already reads GATE on the
   * lab-faces rationale — the ruling concurs with the
   * enumeration of record; (4) the treatment matches the fold's
   * standing form (ESS · Fix the Work · Door · Smoke): the
   * registry's data and machinery stand intact behind the gate
   * (lib/game-deposits.ts byte-untouched; the page's registry
   * body preserved whole below its gate branch), and the gate
   * is reversible on one line. The id joins THIS set because the
   * route is a static Lab room page and its static siblings
   * (fix-the-work · mark-stem · clear-path · right-hospital)
   * gate here behind page-level withheld faces; the build
   * record's census shows no other consumer reads this id (the
   * [activity] switch keys on activity ids, which this is not;
   * the Lab hub's card filter holds no card of this id; the
   * sitemap list is literal, conformed in the same build).
   * FINISH = the registry has a ruled use; deleting this entry
   * on that ruling restores the index — that deletion is the
   * whole un-gate act. */
  "game-deposits",
  /* Right Hospital, First Time: UNHIDDEN Nov 7, 2026 on
   * Eric's pass at the seat (22:03 PST) — all 10 rounds,
   * destination keys + prenotify lines. It serves with the
   * next composition in queue order. */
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
  /* Read the Door: UNHIDDEN Nov 12, 2026 on Eric's accuracy
   * pass at the seat (04:12 PST) — the authored plate set
   * passed whole as presented (the 31 starter questions, the
   * Plate 1 key read (Q7) included, no scene struck), and its
   * FINISH as named at its listing above stands complete: the
   * authored stock loaded (lib/door-data.ts's gate record
   * flipped to passed; DOOR_SET.scenes assembled onto
   * lib/door-data-staged.ts's exports in lib/lab-lookup.ts) ·
   * the pass landed · the scene chain closed (PLI verdicts on
   * the three tranches · QA play-through PASS whole · Eric's
   * sight). Deleting its entry above is the unhide act; it
   * serves with the carrying composition, and the served-form
   * verification closes at that composition's Step 12.
   * Reading Smoke's entry stands above: its chain has not
   * closed — this unhide is the Door's alone. */
  /* Reading Smoke: UNHIDDEN Nov 12, 2026 on Eric's pass at
   * the seat (14:41 PST) — the per-archetype set passed
   * whole as presented (all six archetypes, S1-A/B ·
   * S2-A/B · S3-A/B; the two standing observations —
   * S1-B's near-black core · S2-B's heavy dark pane — rode
   * as observations, not conditions, and no archetype was
   * struck), and its FINISH as named at its listing above
   * stands complete: the authored stock loaded
   * (lib/smoke-data.ts's gate record flipped to passed;
   * the six records seated from
   * lib/smoke-data-step5-staged.ts, which stands in tree
   * as the provenance copy) · the pass landed · the scene
   * chain closed (PLI's verification of Tranche 1 · the
   * F-1 floor chain closed whole · QA Step 3 + PLI byte
   * grade on the seating composition · Eric's sight).
   * Deleting its entry above is the unhide act; it serves
   * with the carrying composition, and the served-form
   * verification closes at that composition's Step 12
   * re-read. The Door's inscription above closes by naming
   * this chain open; this deletion is that close. */
]);

/** Desks whose study plan is LIVE (rendered + linked).
 *  FI-II's 8-Week Tour is live today. FI-I (6-week) and CFI
 *  (12-week) plans were written dark and restored on Eric's
 *  accuracy pass (Nov 7, 2026, 20:33 PST; WG-06): the slugs
 *  added here AND isStudyPlanDraftLive flipped in
 *  lib/study-plan-drafts.ts in the same change, as prescribed. FF-I / FF-II / EMT have no plan yet (census item 11) —
 *  their desks carry no plan section at launch.
 *  FLIP CONFORM (Nov 13, 2026): Division authored the FF-I ·
 *  FF-II · EMT tours (lib/study-plan-tours.ts) and Eric's
 *  accuracy pass on all five plans landed the same day (seat
 *  ruling, 19:22 PST) — the three slugs join this set, their
 *  routes render live, and census item 11 closes. */
export const STUDY_PLAN_LIVE: ReadonlySet<string> = new Set(["fi1", "fi2", "cfi", "ff1", "ff2", "emt"]);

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

/* ── Cert desks withheld at the door (Nov 11, 2026) ─────────────
 * The HazMat Technician completion build (the Door Completeness
 * Audit + the seat's ruling of Nov 11, 2026: "BUILD THE
 * COMPLETION — loader + route + face in the successor fold; the
 * door SERVES only when PLI verifies the stock and the held
 * item (haztech-050) resolves — machinery now, serving on
 * verification"). The machinery stands whole in tree: the
 * Tranche 1 bank (40 items, PLI-verified at banking) loads in
 * lib/questions.ts, the A2-04 deck (40 cards) is consumed on
 * the desk face, and the practice face gates on the server like
 * its siblings'. While a desk stands listed here, its desk and
 * practice routes render their honest withheld faces instead —
 * the desk named, its state stated, doors out — and NO bank or
 * deck content renders, for any account class: the withholding
 * sits at the face, ahead of the member gate, exactly as the
 * Lab faces above withhold ahead of theirs. FINISH = BOTH
 * conditions, in the ruling's words: PLI verifies the stock as
 * served through this machinery, AND haztech-050 resolves (the
 * item stands held outside the bank — its key asserts what its
 * explanation refutes; resolution is a conformed item landing
 * through the governed banking path or Eric's disposition of
 * it). Deleting the entry when both stand is the serve act;
 * each consuming face carries the same note at its gate. */
export const LAUNCH_WITHHELD_CERT_DESKS: ReadonlySet<string> = new Set([
]);
