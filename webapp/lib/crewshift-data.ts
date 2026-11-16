/**
 * Training Lab — "The Crew Shift" (New Training Formats §4, Oct 29,
 * 2026, approved whole at the CEO seat the same day under Eric's
 * all-of-them ruling): a scenario that answers back. A shift opens
 * with a situation — a still, a dispatch line, one fact that
 * doesn't fit. The learner commits an action plus a one-line
 * rationale. The scene advances on their commitment: the next beat
 * reveals what their call produced, including the consequence they
 * didn't price. Four beats; at the close, the after-action walks
 * the four commitments against the doctrine — pushback where the
 * rationale was thin, credit where the call was right and why.
 *
 * Hand-written data beside the generated lib/lab-data.ts slices,
 * on the lib/tic-data.ts / lib/redtag-data.ts / lib/sizeup-sprint-
 * data.ts precedent. The route is the static sibling
 * /lab/crew-shift (route-validity STATIC_SIBLINGS carried it from
 * the presence build); the set is deliberately NOT a LAB_CARDS/
 * [activity] member — a dynamic twin of the slug would collide
 * with the static route. The face's placement is the presence
 * build's settled home: the Lab room, as a cross-track lab face of
 * the Word Games · Mark the Stem · Casebook family, reached from
 * every desk through the Lab (the seat's Oct 29, 2026 ruling).
 *
 * THE WEB FORM (the slate's standing discipline — the Beat the
 * Board build's decision, applied whole): the format's typed/
 * spoken commitment is the native form; the web form commits from
 * authored action + rationale pairs, each carrying its designed
 * read. A scripted form is verifiable; a free-form one is not.
 *
 * THE AFTER-ACTION, SCRIPTED AT V1 (inscribed decision): the
 * format names Talk to Dispatch as the after-action's voice, and
 * names its own precondition — the live after-action runs on the
 * tutor's per-user cost read (filing §4: "the tutor's after-action
 * needs the per-user cost read (F-3, building) to run inside the
 * budget law"), and the tutor stands dark until the Launch
 * Sitting. So the web build's after-action is SCRIPTED: every
 * after-action line below is authored with its scenario, cites the
 * same sources the banks cite, and stages behind the same accuracy
 * pass — Dispatch's walk in composed form, labeled as such on its
 * face. No line is generated at run time; nothing the player shows
 * is ungrounded improvisation. The live-tutor after-action is the
 * format's later form and changes no player shape when it lands.
 *
 * NO CLOCK IN THE SCORING (inscribed decision): the format prices
 * the commitment, not the clock — "four beats, roughly eight
 * minutes" is the shift's length, not a window (contrast the
 * Size-Up Sprint, whose filing names the clock as the game). A
 * beat never closes on a learner mid-commitment.
 *
 * THE ACCURACY GATE (the format filing's own pass class — "every
 * scenario is authored application — his pass, per scenario, in
 * batches"): the AUTHORED scenarios stood STAGED in
 * lib/crewshift-data-staged.ts, imported by NOTHING the player
 * served, until Eric's pass landed (Oct 31, 2026 — all three
 * passed as staged, none struck). The served set below now
 * points at them BY IMPORT (the TIC Step 6 → Step 7 pattern), so
 * the passed bytes never move and the staged file stands as the
 * data of record. What the player served while the gate stood
 * open was the FIXTURE set: synthetic shifts under an invented
 * fixture department whose every key is true BY CONSTRUCTION
 * against the fixture's own stated facts — they teach the
 * mechanic and assert no doctrine, exactly as the Red Tag and
 * Size-Up fixtures assert no real code and no real read; since
 * the load they stand as the audit's test corpus. The batch is
 * the lead desk's three scenarios (the filing: "ships with three
 * scenarios per desk"); a fourth — cs-s4, the station-side
 * expansion authored at the Division desk — passed its own
 * accuracy pass on Nov 12, 2026 (PLI's verification re-pinned
 * at the current bytes) and loaded the same day by the same
 * import, seated in the staged module beside the batch at its
 * own provenance; the Training Division officer variant
 * and the FI variant are later sets on this same engine — the
 * desk is data on the scenario, not a second player.
 */
import type { LabProvenance } from "./lab-data";
import { CS_STAGED_SCENARIOS } from "./crewshift-data-staged";

/** How one commitment reads against the doctrine the scenario
 *  carries. HELD: the call and its rationale are the ones the
 *  doctrine supports. THIN: a defensible call whose rationale
 *  leaves the governing fact unpriced (or the right fact worked
 *  in the wrong order). MISSED: the call the doctrine refuses. */
export type CsRead = "held" | "thin" | "missed";

export interface CsOption {
  /** The committed action, in spoken register. */
  action: string;
  /** The one-line rationale — the commitment's second half. */
  rationale: string;
  /** The designed read. Exactly one option per beat stands held. */
  read: CsRead;
  /** What this call produced — revealed at the head of the next
   *  beat (on the last beat, at the head of the after-action):
   *  the consequence, including the one the learner didn't price. */
  consequence: string;
  /** The after-action's line on this commitment — pushback where
   *  the rationale was thin, credit where the call was right and
   *  why, citing the sources the banks cite. Authored with the
   *  scenario; staged with it; never generated at run time. */
  afterText: string;
}

export interface CsBeatDef {
  id: string;
  /** The beat's name (Beat 1 — Arrival, and so on). */
  title: string;
  /** The beat's situation: what stands in front of the learner
   *  now. On beats 2–4 the player's chosen consequence from the
   *  beat before prints ahead of this text — the scene advancing
   *  on the learner's own commitment. */
  situation: string;
  /** Exactly four commitments to choose from. */
  options: CsOption[];
}

export interface CsScenarioDef {
  id: string;
  title: string;
  /** The desk this scenario was authored for — data, so the TD
   *  officer variant and the FI variant ride the same engine as
   *  later sets. */
  desk: string;
  /** The shift opens: the dispatch line. */
  dispatch: string;
  /** The one fact that doesn't fit — named on the opening card,
   *  in the format's own terms. */
  oddFact: string;
  vb: string;
  /** Worked-scene SVG inner markup for the opening still — a
   *  scene is DATA first, picture second (the TicScene discipline).
   *  Schematic only: the still sets the ground; the beats are text. */
  art: string;
  /** Exactly four beats, in shift order. */
  beats: CsBeatDef[];
  sourceLine: string;
  provenance: LabProvenance;
}

export interface CsSet {
  id: string;
  pathway: string;
  tier: string;
  title: string;
  pair: string;
  pairline: string;
  brief: string;
  domain: string;
  provenance: LabProvenance;
  /** The accuracy gate, carried as data (the tic-data.ts pattern). */
  gate: { step: string; state: "open" | "passed"; note: string };
  /** The authored scenarios — the served set, loaded on the
   *  founder's accuracy pass (the TIC Step 7 load: this field
   *  points at the staged module's export by import, so the
   *  passed bytes never move). */
  scenarios: CsScenarioDef[];
  /** Fixture (test-data) scenarios — the calibration set the
   *  player served while the gate stood open; since the load
   *  they stand as the audit's test corpus, no longer served.
   *  Construction-true, teaching nothing. */
  fixtures: CsScenarioDef[];
}

const CS_PROVENANCE: LabProvenance = {
  authority: "The Crew Shift format of record (New Training Formats, App Invention Lane, Oct 29, 2026, §4 — approved whole at the CEO seat under Eric's all-of-them ruling): a scenario that answers back — commit an action and a one-line rationale, the scene advances on your call, four beats, then the after-action walks the commitments against the doctrine.",
  source: "Authored scenarios are composed at the App desk on FF company-level doctrine (Field Training's scenario frames + the MAYDAY forms' beat discipline); their commitments, consequences, and after-action lines are authored application — Eric's accuracy pass landed Oct 31, 2026, and no scenario served as scored truth before it.",
  closers: "Every scenario is Eric's accuracy class, per scenario, in batches — the lead batch passed whole on Oct 31, 2026, and the station-side expansion (cs-s4) passed whole on Nov 12, 2026. Fixture scenarios are test data and teach nothing.",
};

const FIXTURE_PROVENANCE: LabProvenance = {
  authority: "Fixture — synthetic test data authored for instrument verification. No doctrine is taught: the fixture department is invented and labeled as such on its face.",
  source: "Fixture facts + commitment keys are chosen so the supported read is known by construction against the fixture's own stated facts.",
  closers: "Fixtures key to no real department, no real doctrine, and score as mechanics practice only.",
};

/* ------------------------------------------------------------------ */
/* FIXTURES — synthetic shifts with construction-true reads. The      */
/* fixture department is invented (the Fixture Department, its drill  */
/* yard and station); every key below is true BY CONSTRUCTION: the    */
/* fixture's own text states the governing fact, and the held         */
/* commitment is the one that acts on the stated fact. No real        */
/* doctrine is asserted anywhere in the served set.                   */
/* ------------------------------------------------------------------ */

const FIXTURE_SCENARIOS: CsScenarioDef[] = [
  {
    id: "cs-fx-1",
    title: "Fixture Shift 1 — the fixture drill yard (test data)",
    desk: "Fixture desk — test data",
    dispatch: "Fixture dispatch: report to the fixture drill yard, prop row, for the morning fixture evolutions.",
    oddFact: "The fixture roster lists a crew of four. Five helmets hang on the fixture rack.",
    vb: "0 0 400 300",
    art: "<rect x=\"30\" y=\"20\" width=\"340\" height=\"260\" fill=\"#F7F4EE\" stroke=\"none\"/><rect x=\"60\" y=\"120\" width=\"280\" height=\"130\" fill=\"#fff\" stroke=\"#0D0E11\" stroke-width=\"3\"/><rect x=\"150\" y=\"136\" width=\"100\" height=\"20\" fill=\"#0D0E11\"/><text x=\"200\" y=\"151\" text-anchor=\"middle\" font-family=\"sans-serif\" font-size=\"11\" fill=\"#F7F4EE\">FIXTURE DRILL YARD</text><circle cx=\"110\" cy=\"205\" r=\"11\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><circle cx=\"145\" cy=\"205\" r=\"11\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><circle cx=\"180\" cy=\"205\" r=\"11\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><circle cx=\"215\" cy=\"205\" r=\"11\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><circle cx=\"250\" cy=\"205\" r=\"11\" fill=\"#B3271E\" stroke=\"#5A6570\" stroke-width=\"2\"/><path d=\"M30 250 H370\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/>",
    beats: [
      {
        id: "fx1-b1",
        title: "Beat 1 — The count",
        situation: "The fixture officer is at the prop row laying out the first evolution. The roster in your hand says four. The rack in front of you holds five helmets — the fifth is red, and it is not on the roster.",
        options: [
          {
            action: "Start the first fixture evolution and count heads as the crews form up",
            rationale: "The count will sort itself out once people are moving and visible.",
            read: "thin",
            consequence: "Crews form up short one set of hands: the unrostered recruit is still standing at the fixture gate, unseen, while the evolution runs one member light.",
            afterText: "Pushback. The instinct to count was right; the order was wrong. The fixture's fact was available before anything moved — deferring the count priced the recruit's wait and the light crew. Test data: the read is true by construction.",
          },
          {
            action: "Hang the fifth helmet in the fixture locker and start the yard day on the roster's four",
            rationale: "The roster is the document of record; the rack is just where gear collects.",
            read: "missed",
            consequence: "The fixture recruit waits at the gate through two evolutions. When the gate check finally happens, the yard has run half a morning on a count that was never true.",
            afterText: "Refused. The held call treats a stated mismatch as a fact to settle; this call erases the evidence and starts on a count the fixture itself contradicts. Test data: the read is true by construction.",
          },
          {
            action: "Count the rack against the roster out loud and name the fifth helmet to the fixture officer before anything moves",
            rationale: "The shift starts on a true count — a head nobody rostered is a fact to settle first, not a detail to carry.",
            read: "held",
            consequence: "The fixture officer checks the yard log: the fifth helmet belongs to a fixture recruit who signed in early and is waiting at the fixture gate. The count is true, and the recruit joins the roster before the first evolution.",
            afterText: "Credit. The fixture stated the mismatch in plain numbers — four on paper, five on the rack — and the held call is the one that settles the count before the work starts. Test data: the read is true by construction.",
          },
          {
            action: "Ask the four rostered members who the fifth helmet belongs to, and go with the first answer",
            rationale: "The crew knows its own gear better than the paperwork does.",
            read: "missed",
            consequence: "Two members give two different names. The count is now a disagreement instead of a roster, and the fixture officer stops the yard to settle it the way it could have been settled at the rack.",
            afterText: "Refused. A guess with four possible owners is not a count. The fixture log — the check the held call makes — settles it in one step. Test data: the read is true by construction.",
          },
        ],
      },
      {
        id: "fx1-b2",
        title: "Beat 2 — The prop",
        situation: "The first evolution is the fixture ladder prop. Its inspection tag, wired to the rail, reads LAST YEAR. This year's fixture tags are blue; this one is white.",
        options: [
          {
            action: "Run the evolution on the prop but keep every climber to the lowest fixture section",
            rationale: "A light load on an out-of-year prop is a fair middle course.",
            read: "thin",
            consequence: "The evolution completes, but the fixture officer notes the compromise in the yard log — the middle course is now the yard's precedent for every stale tag after this one.",
            afterText: "Pushback. The caution was aimed the right way, but the tag's meaning doesn't soften with the load: the fixture's record says the year is up, full stop. The compromise also prices a precedent. Test data: the read is true by construction.",
          },
          {
            action: "Pull the fixture ladder prop from the evolution and tag it out at the fixture shed",
            rationale: "The tag is the prop's record, and the record says its year is up — the evolution waits for a checked prop.",
            read: "held",
            consequence: "The fixture shed swaps in the tagged-in spare. The evolution runs fifteen fixture-minutes late and on a prop whose record is current.",
            afterText: "Credit. The fixture prints the prop's state on the tag itself — white where this year's are blue. The held call reads the record before the load. Test data: the read is true by construction.",
          },
          {
            action: "Run the evolution as planned — the prop stood fine all last season",
            rationale: "It held last year; a tag is a date, not a condition.",
            read: "missed",
            consequence: "Under the second climber the fixture prop's rail shifts a finger's width and the climber comes down shaken. The yard stops; the prop is condemned on the spot.",
            afterText: "Refused. 'It held last year' is exactly the reasoning the tag exists to overrule. The fixture stated the prop's record; the held call is the one that reads it first. Test data: the read is true by construction.",
          },
          {
            action: "Swap the white tag for a blue one from the fixture shed so the paperwork matches the yard",
            rationale: "The prop is sound; the tag is the only thing out of date.",
            read: "missed",
            consequence: "The fixture audit at midday finds a blue tag on a white-tag prop. The yard's whole tag system — the thing every prop's record rides on — is now suspect, and every prop gets re-checked.",
            afterText: "Refused, and the most expensive miss on this beat: falsifying the record doesn't just miss this prop, it devalues every honest tag in the yard. Test data: the read is true by construction.",
          },
        ],
      },
      {
        id: "fx1-b3",
        title: "Beat 3 — The water",
        situation: "The second evolution needs the fixture hydrant at the yard's corner. Its caps are painted shut — the last fixture paint crew went over caps and all. The fixture engine carries a spanner on its side panel, and its tank is full.",
        options: [
          {
            action: "Run the evolution off the fixture engine's tank and leave the hydrant for the next crew",
            rationale: "The tank is full; the drill doesn't care where the water comes from.",
            read: "thin",
            consequence: "The evolution runs — and the tank, sized for a drill's first minutes, runs dry before the last rotation. The caps get worked free anyway, mid-evolution, with the yard watching.",
            afterText: "Pushback. The tank answer was priced for the evolution's start, not its length — the consequence the call didn't price. The hydrant was the durable source all along. Test data: the read is true by construction.",
          },
          {
            action: "Move the evolution to the fixture yard's far corner, out of the hydrant's reach entirely",
            rationale: "No water argument if the drill never asks for water.",
            read: "missed",
            consequence: "The far-corner evolution runs without water at all — a water drill with the water designed out of it. The fixture officer writes it up as a drill that taught the wrong lesson.",
            afterText: "Refused. Moving the problem out of frame is not solving it; the drill's point was the water. The fixture offered the means on the panel. Test data: the read is true by construction.",
          },
          {
            action: "Put the strongest fixture member on the caps with a cheater bar until they move",
            rationale: "Force is faster than paperwork.",
            read: "missed",
            consequence: "The cap moves — and its threads strip. The fixture hydrant is now out of service for real, and the yard's work list gains a repair instead of a note.",
            afterText: "Refused. The spanner was on the panel; the bar bought speed with the hydrant itself. The consequence outlasts the evolution. Test data: the read is true by construction.",
          },
          {
            action: "Work the caps free with the panel spanner before the evolution and report the paint-over for the yard's work list",
            rationale: "The water has to be real before the drill that depends on it — and the next crew deserves the report, not the surprise.",
            read: "held",
            consequence: "The caps come free in a few fixture-minutes. The evolution runs on hydrant water, and the work list gains a line the next paint crew will read.",
            afterText: "Credit. The fixture states both halves: the fault (painted caps) and the means (the spanner on the panel). The held call fixes the water and files the report. Test data: the read is true by construction.",
          },
        ],
      },
      {
        id: "fx1-b4",
        title: "Beat 4 — The early crew",
        situation: "An hour before the afternoon session, a visiting fixture crew of six arrives at the yard gate — expected tomorrow, here today. The yard's afternoon props are half-set and the fixture officer is across the yard.",
        options: [
          {
            action: "Bring the visiting crew to the gate muster point, brief them on what is set and what is not, and hold them there for the fixture officer",
            rationale: "Guests on a live yard stand where the yard can see them, knowing what the ground holds, until the officer takes them.",
            read: "held",
            consequence: "The fixture officer arrives to a briefed crew standing clear of the half-set props. The visit folds into the afternoon with nobody learning the yard by wandering it.",
            afterText: "Credit. The fixture states the two facts that govern the call: guests, and a yard half-set. Muster + brief + hold answers both. Test data: the read is true by construction.",
          },
          {
            action: "Wave the visiting crew in to watch the afternoon setup from the prop row",
            rationale: "They are firefighters; the prop row is out of the work's way and they can see everything from there.",
            read: "thin",
            consequence: "The prop row turns out to be inside the afternoon evolution's swing. The visitors get moved twice, the setup slows, and nobody is quite sure who moved them the first time.",
            afterText: "Pushback. Hospitality was the instinct; the yard's state was the governing fact — half-set props make 'out of the way' a guess. The muster point is never a guess. Test data: the read is true by construction.",
          },
          {
            action: "Send the visiting crew to the fixture station's day room to wait out the setup",
            rationale: "Out of the yard is out of the hazard; the day room has coffee.",
            read: "missed",
            consequence: "The fixture officer finds an empty gate and a visiting crew nobody briefed, in a station nobody walked them to. The visit starts over, an hour late and slightly embarrassed.",
            afterText: "Refused. Out of sight is not accounted for — nobody briefed them, nobody walked them, and the officer's first fact about the visit is a missing crew. Test data: the read is true by construction.",
          },
          {
            action: "Fold the visiting crew straight into the afternoon evolutions to make up the numbers",
            rationale: "Six extra hands make the half-set props a finished yard in half the time.",
            read: "missed",
            consequence: "Unbriefed hands on half-set props: a fixture prop tips in setup, no one is hurt, and the yard stops while the officer rebuilds the afternoon from the count up.",
            afterText: "Refused. The visitors' willingness was never the question — their briefing was. Unbriefed help on unset props is the consequence this call didn't price. Test data: the read is true by construction.",
          },
        ],
      },
    ],
    sourceLine: "Fixture — synthetic shift + invented fixture department, test data. Not a department; teaches nothing.",
    provenance: FIXTURE_PROVENANCE,
  },
  {
    id: "cs-fx-2",
    title: "Fixture Shift 2 — the fixture station morning (test data)",
    desk: "Fixture desk — test data",
    dispatch: "Fixture dispatch: morning muster at the fixture station. Apparatus checks, then the fixture board's drill at ten.",
    oddFact: "The fixture status board shows the fixture engine OUT OF SERVICE. Its bay doors stand open, and the engine is sitting in the bay.",
    vb: "0 0 400 300",
    art: "<rect x=\"30\" y=\"20\" width=\"340\" height=\"260\" fill=\"#F7F4EE\" stroke=\"none\"/><rect x=\"60\" y=\"110\" width=\"280\" height=\"140\" fill=\"#fff\" stroke=\"#0D0E11\" stroke-width=\"3\"/><rect x=\"150\" y=\"126\" width=\"100\" height=\"20\" fill=\"#0D0E11\"/><text x=\"200\" y=\"141\" text-anchor=\"middle\" font-family=\"sans-serif\" font-size=\"11\" fill=\"#F7F4EE\">FIXTURE STATION</text><rect x=\"95\" y=\"170\" width=\"90\" height=\"80\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"215\" y=\"170\" width=\"90\" height=\"80\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"155\" y=\"196\" width=\"90\" height=\"36\" fill=\"#B3271E\" stroke=\"none\"/><path d=\"M30 250 H370\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/>",
    beats: [
      {
        id: "fx2-b1",
        title: "Beat 1 — The board and the bay",
        situation: "Muster is in five minutes. The fixture board says the engine is out of service. The bay says otherwise: doors open, engine home, nothing tagged on its wheel. Both facts are in front of you at once.",
        options: [
          {
            action: "Go with the board — treat the engine as out of service until the fixture shop says otherwise",
            rationale: "The written record is the safer one to be wrong on.",
            read: "thin",
            consequence: "The station runs the morning on the spare fixture engine. At midday the shop asks why a checked-and-cleared engine sat home — the caution cost a front-line rig for half a day.",
            afterText: "Pushback. Deferring to the written record is a defensible instinct, but the fixture put the contradiction in plain sight at muster, where one question settles it. Caution that never asks is just delay. Test data: the read is true by construction.",
          },
          {
            action: "Take the board and the bay to the fixture officer together before muster and get the engine's state settled on the record",
            rationale: "Two records disagree about the same engine; the shift doesn't start until the disagreement is settled, not picked from.",
            read: "held",
            consequence: "The fixture officer finds yesterday's board entry never cleared after the engine's check. The board is corrected before muster and the engine rolls in service, on a record that now agrees with the bay.",
            afterText: "Credit. The fixture states the conflict outright — board against bay. The held call settles the record instead of choosing the convenient half of it. Test data: the read is true by construction.",
          },
          {
            action: "Go with the bay — chalk the board up to a stale entry and roll the engine as in service",
            rationale: "The engine is visibly home and untagged; boards lag reality all the time.",
            read: "missed",
            consequence: "This time the board was stale and no harm follows — but the yard log shows the precedent: the bay's look outranked the written state, unasked. The next stale board may not be stale.",
            afterText: "Refused. The call happened to land, and the after-action still refuses it: rolling on a look against a written state is how a real defect gets driven out of the bay one day. Settle it on the record. Test data: the read is true by construction.",
          },
          {
            action: "Quietly correct the fixture board yourself to match the bay",
            rationale: "You can see the truth from where you stand; the board should say it.",
            read: "missed",
            consequence: "The fixture officer, working from the shop's copy of yesterday's board, dispatches the fixture shop to an engine that is no longer listed as theirs to fix. Two records now disagree in two directions.",
            afterText: "Refused. Editing a record you don't own, without the check that settles it, manufactures a second disagreement. The held call carries the conflict to the officer — that is the whole job on this beat. Test data: the read is true by construction.",
          },
        ],
      },
      {
        id: "fx2-b2",
        title: "Beat 2 — The fuel log",
        situation: "The fixture fuel log for the engine has a gap: three days with no entries, though the engine ran fixture calls on two of them. The fixture fuel card hangs on its hook with its own record printed on the back.",
        options: [
          {
            action: "Enter the three days from the crew's best memory of the fixture calls",
            rationale: "The crew ran the calls; their recollection is close enough for a fuel log.",
            read: "thin",
            consequence: "The memory entries land within a fixture-gallon or two of the card — close, and unverifiable. The next audit can't tell memory from measurement, and says so.",
            afterText: "Pushback. The effort was honest and the numbers were near — but the fixture kept the true record on the card's back the whole time. Memory is the source you use when no record exists. Test data: the read is true by construction.",
          },
          {
            action: "Leave the gap — a blank stretch in the log harms nothing",
            rationale: "Nobody reads a fixture fuel log that closely.",
            read: "missed",
            consequence: "The quarter's fixture fuel reconciliation fails on exactly those three days. What would have been three marked entries becomes a month of somebody's questions.",
            afterText: "Refused. A known gap left silent doesn't stay small; it compounds into the next reconciliation. The fixture made the repair cheap on this beat, and cheaper now than later. Test data: the read is true by construction.",
          },
          {
            action: "Back-fill the three days with round numbers that look like the surrounding entries",
            rationale: "A smooth log is a credible log.",
            read: "missed",
            consequence: "The round numbers don't match the card. The fixture audit stops being about fuel and becomes about the log itself — every honest entry in it is now read twice.",
            afterText: "Refused, the same failure as a swapped tag: a falsified record taxes every true record near it. The marked-late form costs nothing and keeps the log worth reading. Test data: the read is true by construction.",
          },
          {
            action: "Rebuild the three days from the fixture fuel card's own record and enter them in the log as late entries, marked as such",
            rationale: "The log's job is a true history — reconstructed from the card's record and labeled late, never silently filled.",
            read: "held",
            consequence: "The log closes with three marked late entries that match the card exactly. The fixture audit the next week finds a history it can follow, gaps and all.",
            afterText: "Credit. The fixture provides the source (the card's own record) and the honest form (late, marked). A true record with visible seams beats a seamless guess. Test data: the read is true by construction.",
          },
        ],
      },
      {
        id: "fx2-b3",
        title: "Beat 3 — The moved drill",
        situation: "A fixture weather note arrives: the ten o'clock outdoor drill will be rained out by eleven. The fixture training room is free all morning, and the drill's indoor half fits it. The outdoor half does not.",
        options: [
          {
            action: "Split the drill now: run the indoor half in the training room this morning and re-slate the outdoor half for the next dry fixture day",
            rationale: "Half the drill done true beats the whole drill lost — and the outdoor half gets a real day, not a wet apology.",
            read: "held",
            consequence: "The indoor half runs complete. The rain arrives on schedule to an empty yard, and the outdoor half stands on the board for Thursday with the crew already half-briefed.",
            afterText: "Credit. The fixture states the constraint (rain by eleven) and the means (a free room, a splittable drill). The held call prices both and saves the whole program. Test data: the read is true by construction.",
          },
          {
            action: "Start the full drill outdoors at ten and race the weather note",
            rationale: "Fixture forecasts are wrong as often as right; the yard time is already booked.",
            read: "thin",
            consequence: "The rain arrives at eleven sharp with the outdoor half half-done — not lost, not finished, and hard to re-slate, because nobody can say exactly where it stopped.",
            afterText: "Pushback. Booking against a stated note is a wager, and the fixture told you the odds. The split costs nothing but a decision made one beat earlier. Test data: the read is true by construction.",
          },
          {
            action: "Cancel the drill outright and give the crew the morning to station duties",
            rationale: "A rained-out drill is a lost drill; station duties are never wasted.",
            read: "missed",
            consequence: "The training room stands empty all morning while the crew polishes brass. The drill's indoor half — an hour's real training — is simply gone, and the board still owes the whole drill.",
            afterText: "Refused. The fixture offered a splittable drill and a free room; cancelling priced the weather as total when it was only partial. Read the constraint's actual size. Test data: the read is true by construction.",
          },
          {
            action: "Move the whole drill indoors and compress the outdoor half into the room",
            rationale: "The material matters more than the ground it was written for.",
            read: "missed",
            consequence: "The compressed outdoor half teaches positions that don't exist indoors. The fixture officer strikes the session from the training record — worse than a postponement, because the record now shows a drill that taught wrong shapes.",
            afterText: "Refused. A drill taught in the wrong shape is not a saved drill; it is a debt the next instructor pays. Test data: the read is true by construction.",
          },
        ],
      },
      {
        id: "fx2-b4",
        title: "Beat 4 — The relief",
        situation: "The fixture relief member arrives at the station an hour early, bag in hand, saying the fixture captain told him to 'come in early today.' Nobody on your crew has heard this, and the fixture captain is at the fixture yard until noon.",
        options: [
          {
            action: "Seat the relief member on the fixture engine as a full crew member right away",
            rationale: "He's here, he's dressed, and the engine can use him.",
            read: "thin",
            consequence: "The engine rolls one over its fixture crew count on the first call, and the extra member — unbriefed on the morning's changes — works from yesterday's picture of the day.",
            afterText: "Pushback. Willingness isn't readiness: unbriefed and over-count is two small prices that add up on a working call. The muster-in form costs two minutes. Test data: the read is true by construction.",
          },
          {
            action: "Send the relief member home to return at his rostered hour",
            rationale: "The roster is the roster; unscheduled is unscheduled.",
            read: "missed",
            consequence: "The captain's early-start arrangement was real, and the morning's heaviest fixture job — the yard reset — runs a member short for want of the man who was standing in the bay.",
            afterText: "Refused. The roster is a record, not a wall: the fixture put a willing, identified member in front of you, and the muster-in form exists for exactly him. Test data: the read is true by construction.",
          },
          {
            action: "Muster the relief member in as a supernumerary, brief him on the morning, and confirm the early start with the fixture captain at noon",
            rationale: "An extra member is an asset the moment he's accounted for — briefed, on the count, and the arrangement verified with its source when the source is back.",
            read: "held",
            consequence: "The morning runs one strong with the relief member briefed and counted. At noon the captain confirms the early start — the arrangement was real, and it was also already handled.",
            afterText: "Credit. The fixture states an unverified arrangement and an absent source. The held call accounts for the man now and verifies the arrangement at noon — neither blind trust nor a wasted member. Test data: the read is true by construction.",
          },
          {
            action: "Put the relief member to work in the fixture yard on his own until the captain returns",
            rationale: "He can make himself useful without disturbing the crew's count.",
            read: "missed",
            consequence: "A member working alone and unaccounted for is found at the yard's far corner by the returning captain — safe, useful, and entirely off the count for two hours.",
            afterText: "Refused. Useful and unaccounted-for is still unaccounted-for. If he is working, he is on somebody's count, briefed — the held call's whole shape. Test data: the read is true by construction.",
          },
        ],
      },
    ],
    sourceLine: "Fixture — synthetic shift + invented fixture department, test data. Not a department; teaches nothing.",
    provenance: FIXTURE_PROVENANCE,
  },
];

export const CS_SET: CsSet = {
  id: "crew-shift",
  pathway: "ff1",
  tier: "plus",
  title: "The Crew Shift — A Scenario That Answers Back",
  pair: "The scenario form of the Lab",
  pairline: "The Lab's other instruments price a single read. The Crew Shift prices a chain of them: four commitments, each answered by the scene it changed, and an after-action that walks the whole chain at the close.",
  brief: "A shift opens with a situation — a still, a dispatch line, one fact that doesn't fit. You commit: an action, and one line of why. The scene advances on your commitment, and the next beat shows you what your call produced — including the consequence you didn't price. Four beats. At the close, the after-action walks your four commitments against the doctrine: pushback where the rationale was thin, credit where the call was right, and why.",
  domain: "Company-level operations — the committed call (FF-I/FF-II doctrine)",
  provenance: CS_PROVENANCE,
  gate: {
    step: "accuracy pass",
    state: "passed",
    note: "The authored scenarios — the lead desk's first batch of three company-level shifts, and a fourth, cs-s4, the station-side expansion authored at the Division desk — PASSED the founder's accuracy pass as staged (the batch on Oct 31, 2026, the expansion on Nov 12, 2026 on PLI's re-pinned verification; none struck) and serve in place of the calibration set: fixture shifts under an invented fixture department, built to prove the instrument — beats, consequences, the after-action walk — while asserting no doctrine, now standing as the audit's test corpus.",
  },
  scenarios: CS_STAGED_SCENARIOS,
  fixtures: FIXTURE_SCENARIOS,
};

export const CS_SETS: CsSet[] = [CS_SET];
