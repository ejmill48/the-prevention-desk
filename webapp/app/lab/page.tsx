import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { LAB_CARDS, labAllowed, type LabCard } from "@/lib/lab-lookup";
import { LAUNCH_HIDDEN_LAB } from "@/lib/launch-state";
import LabTileArt, { labTileForCard } from "@/components/LabTileArt";

/**
 * The Training Lab hub (Wave L1, Oct 18, 2026). Placement follows the
 * LAB-13 Games-to-Pathways Map: every activity is listed inside the
 * pathway it teaches. Titles/blurbs are public copy (the same text the
 * static site's scrubbed tiers carry); the activities themselves open
 * only through the per-activity server gate.
 */
export const metadata = {
  title: "Training Lab — The Prevention Desk",
  alternates: { canonical: "/lab" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/lab",
    locale: "en_US",
    title: "Training Lab — The Prevention Desk",
    description: "Interactive training, not just questions: labeling games, the Gate Circuit, radio reports, and the Anatomy Lab — keyed to the certification you are studying for.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Training Lab — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Training Lab — The Prevention Desk",
    description: "Interactive training, not just questions: labeling games, the Gate Circuit, radio reports, and the Anatomy Lab — keyed to the certification you are studying for.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Training Lab — The Prevention Desk" }],
  },
  description:
    "Interactive training, not just questions: labeling games, the Gate Circuit, radio reports, and the Anatomy Lab — keyed to the certification you are studying for.",
};

const SECTIONS: { id: string; title: string; intro: string; pick: (c: LabCard) => boolean }[] = [
  {
    id: "lab-ff",
    title: "🚒 Firefighter — Label the Gear",
    intro: "One labeling engine, every rig on the pathway. The ladder pack is free to members; the full gear library rides with PLUS and the Firefighter packets. LAB-13 cross-listing: these gear packs are Firefighter I content, cross-listed for Firefighter II — the same gear the Firefighter II sheets examine.",
    pick: (c) => c.kind === "pack" && (c.pathway === "ff1" || c.pathway === "ff2") && !c.id.startsWith("con"),
  },
  {
    id: "lab-construction",
    title: "🏗️ Construction ID — the crossover packs (LAB-G)",
    intro: "The five construction types, labeled — with the 'what fails first' teach card carried as a committed prediction you make before the reveal. Firefighter + Inspector crossover, labeled on both ladders: SUBSTRATE on CFI (Activity 11); JOB-SKILLS ONLY on ICC FI-I/FI-II, with the §2c line printed on every pack.",
    pick: (c) => c.kind === "pack" && c.id.startsWith("con"),
  },
  {
    id: "lab-plan",
    title: "📐 Plan Review Label Lab (LAB-H) — Inspector pathway",
    intro: "Original floor plans: Learn names the egress components; Find hunts the planted violations room by room, every tap resolved with its citation. CFI placement is DIRECT-partial (identification core of Activities 2/15/16/17 — its limit prints); ICC placements are JOB-SKILLS ONLY with the §2c line.",
    pick: (c) => c.kind === "plan",
  },
  {
    id: "lab-studio",
    title: "🏠 Size-Up Studio + 🆘 MAYDAY Transmitter",
    intro: "The flagship and the worst five minutes: walk all four sides before the report unlocks, then read the model size-up; and the MAYDAY branching trainer — call it early, build the transmission, debrief, re-run clean. Training officers build drills in the TO Configurator, over in the Training Division tab.\n\nBeside them sits Read the Imager — thermal-imager reading for the Firefighter II JPR (NFPA 1010 §7.3.3): its instrument is built, its authored scenes passed the accuracy pass and stand loaded, and the activity is still completing — final verification is its closing act.\n\nBeside it stands Read the Door — forcible-entry reading for the Firefighter I JPR (NFPA 1010 §6.3.4): read the door, commit the call, take the cutaway reveal; its instrument verifies on fixture doors while its authored set stands behind the Desk's accuracy pass — still completing, and its face says so.\n\nBeside them stands Reading Smoke — the family's smoke trainer: walk the four sides, read the plume's volume · velocity · density · color, file the size-up, take the coverage readout. Its instrument is built and verified on fixture truths; its authored scenarios stand behind the Desk's accuracy pass — still completing, and its face says so.",
    pick: (c) => c.kind === "sizeup" || c.kind === "mayday" || c.kind === "maydaybatch" || c.kind === "tic" || c.kind === "door" || c.kind === "smoke",
  },
  {
    id: "lab-bottle",
    title: "🫁 Firefighter — The Bottle: SCBA air management",
    intro: "The air-management game: work a search on one bottle while the gauge drains in real time, and learn the push-deeper-or-start-out decision against the rule of thirds. The readout grades the discipline — work completed, air margin, exit timing — and names the decision that spent the air. Firefighter I content, cross-listed for Firefighter II; pairs with the SCBA skill sheets and the SCBA labeling pack. The first scenario is free to members; the full set rides with PLUS.",
    pick: (c) => c.kind === "bottle",
  },
  {
    id: "lab-emt",
    title: "🫁 EMT — the Gate Circuit",
    intro: "Walk a system gate by gate, naming each part to pass it — then prove it on a different layout. The first complete run of every circuit is free to members.",
    pick: (c) => c.kind === "circuit" || c.kind === "triage" || c.kind === "kit" || c.kind === "interview" || c.kind === "call",
  },
  {
    id: "lab-do",
    title: "🚛 Driver/Operator — apparatus labeling",
    intro: "Pump panel, aerial device, and mobile water supply — labeled off the same sheets the state's practical packets test. PLUS library while the D/O desk builds.",
    pick: (c) => c.kind === "pack" && c.pathway === "do",
  },
  {
    id: "lab-radio",
    title: "📻 Radio Reports — the size-up on the air",
    intro: "Compose the initial report the way the next company needs to hear it: coverage readout, self-critique, then the model transmission. One scenario free to members, in full.",
    pick: (c) => c.kind === "radio",
  },
  {
    id: "lab-anatomy",
    title: "🦴 Anatomy Lab",
    intro: "The EMT structures, labeled the same way as the gear: skeleton, airway, and heart packs on the labeling engine — the heart pack is the name-the-part half of the Working Heart, beside its blood-flow circuit above.",
    pick: (c) => c.kind === "pack" && c.pathway === "emt",
  },
];

export default function LabHubPage() {
  return (
    <section>
      <p className="qotd-domain">Interactive training</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🧪 The Training Lab</h1>
      {/* Copy pass (Phases 3/20, Oct 23, 2026): the intro shipped as one
          ~130-word block. Split at its own sentence boundary — the rules
          sentence now stands as its own short paragraph a cold reader can
          actually land on. Every word verbatim, same order. */}
      <p className="lede" style={{ maxWidth: 680 }}>
        Questions test what you know. The Lab trains how the job actually feels: name the part
        before you climb it, walk the oxygen path gate by gate, and put a size-up on the radio
        in the right shape. Every Lab activity lives inside its own certification pathway and
        runs on the Desk&apos;s rules — <b>training aids, never evaluations</b>: nothing here is
        a grade, a sign-off, or a prediction.
      </p>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        Modes are a progression — Learn, then Drill, then
        Recall, then the job calls — and Timed only unlocks when your Recall earns it.
      </p>
      {/* LAB INDEX CONFORM (CD org line (6), Nov 8, 2026):
          the ruled clusters stand as door cards - Today -
          Play & Practice - The Casebook - For Training
          Officers - and the standing blocks group into
          cluster rooms below. The 18-chip DoorRow retired:
          every destination it named stands in the rooms
          (the sections grid carries the activity doors;
          the cluster doors carry the rest). */}
      <div className="cards" style={{ marginTop: 18 }}>
        <div className="card">
          <span className="status">Daily</span>
          <h2 className="card-heading">☀️ Today</h2>
          <p>The Daily Line-Up — today&apos;s grouping board, open now.</p>
          <p><a href="#lab-today">Open Today →</a></p>
        </div>
        <div className="card">
          <span className="status">The shelf</span>
          <h2 className="card-heading">🎯 Play &amp; Practice</h2>
          <p>Label the Gear · the Gate Circuits · Word Games · Voice Drills · the Photo ID Deck · Watch Me First.</p>
          <p><a href="#lab-play">Open Play &amp; Practice →</a></p>
        </div>
        <div className="card">
          <span className="status">Your field guide</span>
          <h2 className="card-heading">📖 The Casebook</h2>
          <p>Solved cases, blank pages, and the rules you write in your own words.</p>
          <p><a href="#lab-casebook">Open The Casebook →</a></p>
        </div>
        <div className="card">
          <span className="status">Officers</span>
          <h2 className="card-heading">🚒 For Training Officers</h2>
          <p>The TO Configurator — the drill leader&apos;s scenario builder — in the Training Division tab.</p>
          <p><a href="#lab-officers">Open For Training Officers →</a></p>
        </div>
      </div>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>

      <section id="lab-today" tabIndex={-1}>
<h2>Today&apos;s other daily door</h2>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        <b>The Daily Line-Up</b> is the Desk&apos;s daily grouping puzzle — one board per
        certification per day: 16 confusable items, four groups of four, one right
        partition. It is open now.
      </p>
      <p>
        <Link className="btn alt" href="/daily-board">Play today&apos;s Daily Line-Up →</Link>
      </p>
            </section>

      <div id="lab-play" tabIndex={-1}>
      <Suspense fallback={<p role="status" className="lede">Hold on — checking your access…</p>}>
        <LabSections />
      </Suspense>
<h2>New in Play &amp; Practice</h2>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        <b>The Why Round</b> is the EMT desk&apos;s reasoning set — twelve questions where you
        build the causal chain from tiles and name why the runner-up fails, before the reveal.
        It is open now.
      </p>
      <p>
        <Link className="btn alt" href="/why-rounds">Play the Why Round study set →</Link>
      </p>
      <h2>Watch it worked first</h2>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        <b>Watch Me First</b> opens a scenario family: an expert works the call thinking out loud,
        you predict at the freezes, and then the help fades — reasoning blanked, actions blanked —
        until Replay 4 hands you the family&apos;s own Lab run, unaided. Two families are open:
        Oxygen, Start to Finish (seated before the Oxygen Path circuit) and The Ranch House,
        Watched First (seated before Radio Reports). Every script prints its source basis first.
      </p>
      <p>
        <Link className="btn alt" href="/watch-me-first">Watch Me First →</Link>
      </p>
      <h2 id="lab-word-games">🧩 Word Games — Crosswords &amp; Word Search</h2>
      {/* Journey Tabs cure (Oct 28, 2026; QA §9 item 8b + the per-tab
          verification pass): this section's findability rode ONE
          section anchor — a DoorRow chip and a text button, while
          every other Lab activity stands as a door CARD in the
          sections grid above. The card below gives Word Games the
          Lab's own door grammar (status · title · blurb · door) so
          the entrance reads as a door, not a rumor of one. The
          section anchor stands unchanged; its DoorRow chip retired with the row in the Nov 8, 2026 index conform. */}
      <div className="cards" style={{ maxWidth: 680 }}>
        <div className="card">
          {/* Picture Plan Item 4 (Oct 30, 2026): the Lab room set's
              marks-family tile at the door's head (Supply Pack #1 §4). */}
          <LabTileArt tile="lab-room" />
          <span className="status">PLUS</span>
          <h3>🧩 Word Games — Crosswords &amp; Word Search</h3>
          <p>
            Two fire-code crosswords — prevention terms, and Chapter 9 systems — plus a
            daily word search drawn from the Desk glossary. Fill the grid from the
            clues, then check your work; the check runs at the Desk.
          </p>
          <p>
            <Link className="btn alt" href="/lab/word-games">
              Play Word Games →
            </Link>
          </p>
        </div>
      </div>
      <h2 id="lab-voice-drills">🗣️ Voice Drills — call and response</h2>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        <b>Voice Drills</b> is the Lab&apos;s call-and-response room: the Desk asks, you
        answer aloud or type it — both stand equal — and the check shows which of the
        answer&apos;s key facts your words carried. It grades the words, never the voice.
      </p>
      <div className="cards" style={{ maxWidth: 680 }}>
        <div className="card">
          <span className="status">Members · full decks with the track system / PLUS</span>
          <h3>🗣️ Voice Drills</h3>
          <p>
            Decks per track and section, built from the Desk&apos;s own banks: answer by
            voice (push-to-talk) or by typing, and take the key-fact readout item by item.
          </p>
          <p>
            <Link className="btn alt" href="/lab/voice-drills">
              Open Voice Drills →
            </Link>
          </p>
        </div>
      </div>
      <h2 id="lab-hazmat">🧪 HazMat — the Photo ID Deck</h2>
      {/* Picture Plan Item 4 (Oct 30, 2026): the Photo-ID family's
          photographic tile — the doorway-entry keeper — heads this
          door (Supply Pack #1 §4). */}
      <LabTileArt tile="photo-id" section />
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        <b>The Photo ID Deck</b> trains the read that comes before the book: placards drawn
        from the ERG&apos;s own Table of Markings, Labels and Placards, the NFPA 704 diamond,
        orange panels and special marks, and ERG guide-number races — in two tier decks,
        Awareness and Operations, inside the NFPA 470 structure. Member practicals: a free
        account opens both decks.
      </p>
      <p>
        <Link className="btn alt" href="/cert/hazmat-awareness/photo-id">Awareness deck →</Link>{" "}
        <Link className="btn alt" href="/cert/hazmat-operations/photo-id">Operations deck →</Link>
      </p>
      <h2>🎲 Game deposits — every idea has its spot</h2>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        The Lab also keeps the Desk&apos;s deposited game ideas organized: one
        placement index names each deposit&apos;s Lab Room shelf, related desk
        shelf, or host surface — and the game&apos;s true state. Built games
        under a hold keep their hold; unbuilt games are named as build-owed,
        never dressed as playable.
      </p>
      <p>
        <Link className="btn alt" href="/lab/game-deposits">Open the game-deposit placement index →</Link>
      </p>
      <h2 id="lab-formats">🆕 New formats — in build</h2>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        Six formats from the Desk&apos;s new-formats slate stand with their
        spots named — five here in the Lab room, and ERG Chase on the HazMat
        Awareness desk&apos;s lab shelf, beside that desk&apos;s ERG drill. Each
        is in build — its face states what the format is and that it is still
        completing; nothing here calls an unbuilt format playable. Beat the
        Board stands with them — the oral-board game is built and playable,
        homed in the interview room where it belongs.
      </p>
      <div className="cards">
        <article className="card">
          <h3>🔖 The Red Tag <span className="status">In build</span></h3>
          <p>
            Spot the violation — then, on the click, a timer starts: find it
            and cite the code against the clock. Its standalone sibling form is
            ERG Chase.
          </p>
          <p>
            <Link className="btn alt" href="/lab/red-tag">The Red Tag →</Link>
          </p>
        </article>
        <article className="card">
          <h3>🧭 Code Chase <span className="status">In build</span></h3>
          <p>
            A two-line field situation, and the clock is already running: find
            the governing section in the code-book index — land it, and the
            item unlocks to be answered with the section open beside the stem.
          </p>
          <p>
            <Link className="btn alt" href="/lab/code-chase">Code Chase →</Link>
          </p>
        </article>
        <article className="card">
          <h3>⏱️ Size-Up Sprint <span className="status">In build</span></h3>
          <p>
            A scene photo, sixty seconds, four calls: construction, occupancy,
            the hazard that matters most, first action.
          </p>
          <p>
            <Link className="btn alt" href="/lab/size-up">Size-Up Sprint →</Link>
          </p>
        </article>
        <article className="card">
          <h3>🧰 Kit Check <span className="status">In build</span></h3>
          <p>
            Identify the equipment and what it is used for, piece by piece
            across an open kit — anchored on the EMT desk.
          </p>
          <p>
            <Link className="btn alt" href="/lab/kit-check">Kit Check →</Link>
          </p>
        </article>
        <article className="card">
          <h3>🎬 The Crew Shift <span className="status">In build</span></h3>
          <p>
            A scenario that answers back: commit an action and a one-line
            rationale, and the scene advances on your call — four beats, then
            Talk to Dispatch plays the after-action. The slate&apos;s last build.
          </p>
          <p>
            <Link className="btn alt" href="/lab/crew-shift">The Crew Shift →</Link>
          </p>
        </article>
        <article className="card">
          <h3>🗣️ Beat the Board <span className="status">In the interview room</span></h3>
          <p>
            The oral-board game: face the panel, work the question against
            the clock, and take the scorecard the board gives you. Its home
            is the interview room in My Career&apos;s Get Hired path — this
            door lands there.
          </p>
          <p>
            <Link className="btn alt" href="/profile/success/interviews/beat-the-board">Beat the Board →</Link>
          </p>
        </article>
        <article className="card">
          <h3>📙 ERG Chase <span className="status">In build</span></h3>
          <p>
            Code Chase standing alone, in ERG terms: the stem shows a placard
            or an ID number — find the guide page against the clock. Its home
            is the HazMat Awareness desk&apos;s lab shelf.
          </p>
          <p>
            <Link className="btn alt" href="/cert/hazmat-awareness/erg-chase">ERG Chase →</Link>
          </p>
        </article>
      </div>
      <h2>🧑‍🔍 Fire Inspector — the Gate Circuit</h2>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        <b>Gate Circuit — The Egress Path.</b> An occupant starts at the most remote point; your job
        is the tape: trace the route they actually walk to an exit entrance and measure it — travel
        distance and common path — against the limits the stem gives you.</p><p> What this entry carries
        today is the <b>measurement mode</b> — Walk the Path: three floor diagrams (mercantile,
        business office, assembly), an unscored orientation trace first, and a commit on every
        trace. The gate-by-gate Egress Path circuit run is a separate follow-on, still in authoring;
        it is not part of this entry yet. A job skill, trained as a job skill — the ICC Fire
        Inspector I and II exams examine it on plans (2021 IBC §1017.3, §1006.2.1).
      </p>
      <p>
        <Link className="btn alt" href="/walk-the-path">Walk the Path — measure the egress route →</Link>
      </p>      </div>

      <section id="lab-casebook" tabIndex={-1}>
{/* LAUNCH STATE (Gate-Off Readiness Ledger, Oct 26, 2026;
          census items 15, 17–20): the Mark the Stem · Clear Path ·
          Right Hospital · Fix the Work doors stood here, each
          carrying an "in accuracy review" holding line. Under the
          Launch Completeness Law those doors are ABSENT at gate-off
          (their routes render honest accuracy-review faces via
          LAUNCH_HIDDEN_LAB — the QA batch-2 Presence cure, Oct 29,
          2026) and restore
          here the day each game's accuracy pass lands. Name That
          Knot was never hub-linked; it hides by the same set. */}
      <h2>📖 The Casebook</h2>
      {/* Picture Plan Item 4 (Oct 30, 2026): the Lab room set's
          marks-family tile heads this door (Supply Pack #1 §4) —
          the same tile as the Word Games card below. */}
      <LabTileArt tile="lab-room" section />
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        <b>The Casebook</b> is your personal field guide: a case unlocks a blank page only when you
        have solved it, and the rule you write in your own words files as a rule only when it
        carries the cited governing rule — otherwise it files as a question, wording preserved.
        Nothing unlocks by authoring. Open now, on already-passed bank cases.
      </p>
      <p>
        <Link className="btn alt" href="/lab/casebook">The Casebook →</Link>
      </p>
            </section>

{/* Placement Batch 1 (Oct 28, 2026; census row 50): this
          section existed to point at the TO Configurator, and the
          Configurator has re-homed to the Training Officer tab —
          so the section conforms to what the census prescribed:
          at most a one-line door, not an officer section. The
          A-5c line that stood here (RUN FIRST, REVEAL FULLY,
          REGISTER TO SAVE) is a property of the crew RUNS, which
          stay in the Lab as activities; it never belonged to the
          pointer. */}
      <h2 id="lab-officers" tabIndex={-1}>For training officers</h2>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        The TO Configurator — the drill leader&apos;s scenario builder — lives in the
        Training Division tab now:{" "}
        <Link href="/bureau/training-officer/studio">Open the TO Configurator →</Link>
      </p>
      <p>
        The full Lab comes with PLUS and the packets → <Link href="/products">See PLUS and the packets →</Link>
      </p>
      </section>
  );
}

async function LabSections() {
  await connection();
  const access = await getServerAccess();
  return (
    <>
      {SECTIONS.map((s) => {
        const items = LAB_CARDS.filter(s.pick).filter((c) => !LAUNCH_HIDDEN_LAB.has(c.id));
        if (!items.length && s.id !== "lab-anatomy") return null;
        return (
          <div key={s.id} id={s.id}>
            <h2>{s.title}</h2>
            <p style={{ maxWidth: 680, color: "var(--slate)" }}>{s.intro}</p>
            <div className="cards">
              {items.map((c) => {
                const open = labAllowed(c, access);
                const tile = labTileForCard(c);
                return (
                  <div className="card" key={c.id}>
                    {/* Picture Plan Item 4 (Oct 30, 2026): family
                        tiles at the named doors' heads (Supply
                        Pack #1 §4) — Command & Size-Up (the sizeup
                        cards) and Read the Imager (the tic card);
                        every other card keeps its standing face. */}
                    {tile && <LabTileArt tile={tile} />}
                    <span className="status">{c.tier === "member" ? "Free members" : "PLUS"}</span>
                    <h3>{c.title}</h3>
                    <p>{c.blurb}</p>
                    {c.crossList && <p className="pairline">{c.crossList}</p>}
                    <p className="pairline">{c.pairline}</p>
                    <p>
                      <Link className="btn alt" href={`/lab/${c.id}`}>
                        {open ? "Open →" : c.tier === "member" ? "Members — sign in →" : "See how to unlock →"}
                      </Link>
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </>
  );
}
