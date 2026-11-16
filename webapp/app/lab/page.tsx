import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { LAB_CARDS, labAllowed, type LabCard } from "@/lib/lab-lookup";
import { LAB_FAMILY_DOORS } from "@/lib/lab-door-dressing";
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
    title: "Training Lab — The Prevention Desk",
    description: "Interactive training, not just questions: labeling games, the Gate Circuit, radio reports, and the Anatomy Lab — keyed to the certification you are studying for.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Training Lab — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Training Lab — The Prevention Desk",
    description: "Interactive training, not just questions: labeling games, the Gate Circuit, radio reports, and the Anatomy Lab — keyed to the certification you are studying for.",
    images: ["/og-image.png"],
  },
  description:
    "Interactive training, not just questions: labeling games, the Gate Circuit, radio reports, and the Anatomy Lab — keyed to the certification you are studying for.",
};

{/* HUB CONFORM (CD ruling on Eric's sight, Nov 12, 2026 — "Why are
    these here · This needs to be cleaned up"): the sections carry
    heads + card rows only. The family essays that stood as section
    intros strike whole: their member facts live on the cards (the
    tier chip, the blurb) and behind the doors (the activity faces
    carry the pairline + the §2c job-skills lines, PLI-guarded);
    placement apparatus (LAB-13/LAB-G/LAB-H codes, SUBSTRATE and
    DIRECT-pair claims) never rides the hub. */}
const SECTIONS: { id: string; title: string; pick: (c: LabCard) => boolean }[] = [
  {
    id: "lab-ff",
    title: "🚒 Firefighter — Label the Gear",
    pick: (c) => c.kind === "pack" && (c.pathway === "ff1" || c.pathway === "ff2") && !c.id.startsWith("con"),
  },
  {
    id: "lab-construction",
    title: "🏗️ Construction ID — the crossover packs",
    pick: (c) => c.kind === "pack" && c.id.startsWith("con"),
  },
  {
    id: "lab-plan",
    title: "📐 Plan Review Label Lab — Inspector pathway",
    pick: (c) => c.kind === "plan",
  },
  {
    id: "lab-studio",
    title: "🏠 Size-Up Studio + 🆘 MAYDAY Transmitter",
    pick: (c) => c.kind === "sizeup" || c.kind === "mayday" || c.kind === "maydaybatch" || c.kind === "tic" || c.kind === "door" || c.kind === "smoke",
  },
  {
    id: "lab-bottle",
    title: "🫁 Firefighter — The Bottle: SCBA air management",
    pick: (c) => c.kind === "bottle",
  },
  {
    id: "lab-emt",
    title: "🫁 EMT — the Gate Circuit",
    pick: (c) => c.kind === "circuit" || c.kind === "triage" || c.kind === "kit" || c.kind === "interview" || c.kind === "call",
  },
  {
    id: "lab-do",
    title: "🚛 Driver/Operator — apparatus labeling",
    pick: (c) => c.kind === "pack" && c.pathway === "do",
  },
  {
    id: "lab-radio",
    title: "📻 Radio Reports — the size-up on the air",
    pick: (c) => c.kind === "radio",
  },
  {
    id: "lab-anatomy",
    title: "🦴 Anatomy Lab",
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
          <h3>☀️ Today</h3>
          <p>The Daily Line-Up — today&apos;s grouping board, open now.</p>
          <p><a href="#lab-today">Open Today →</a></p>
        </div>
        <div className="card">
          <span className="status">The shelf</span>
          <h3>🎯 Play &amp; Practice</h3>
          <p>Label the Gear · the Gate Circuits · Word Games · Voice Drills · the Photo ID Deck · Watch Me First.</p>
          <p><a href="#lab-play">Open Play &amp; Practice →</a></p>
        </div>
        <div className="card">
          <span className="status">Your field guide</span>
          <h3>📖 The Casebook</h3>
          <p>Solved cases, blank pages, and the rules you write in your own words.</p>
          <p><a href="#lab-casebook">Open The Casebook →</a></p>
        </div>
        <div className="card">
          <span className="status">Officers</span>
          <h3>🚒 For Training Officers</h3>
          <p>The TO Configurator — the drill leader&apos;s scenario builder — in the Training Division tab.</p>
          <p><a href="#lab-officers">Open For Training Officers →</a></p>
        </div>
      </div>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>

      <section id="lab-today">
<h2>Today&apos;s other daily door</h2>
      <div className="cards" style={{ maxWidth: 680 }}>
        <div className="card">
          <span className="status">Daily</span>
          <h3>The Daily Line-Up</h3>
          <p>
            The Desk&apos;s daily grouping puzzle — one board per certification per day:
            16 confusable items, four groups of four, one right partition.
          </p>
          <p>
            <Link className="btn alt" href="/daily-board">Play today&apos;s Daily Line-Up →</Link>
          </p>
        </div>
      </div>
            </section>

      <div id="lab-play">
      <Suspense fallback={<p className="lede">Hold on — checking your access…</p>}>
        <LabSections />
      </Suspense>
<h2>New in Play &amp; Practice</h2>
      <div className="cards" style={{ maxWidth: 680 }}>
        <div className="card">
          <h3>The Why Round</h3>
          <p>
            The EMT desk&apos;s reasoning set — twelve questions where you build the causal
            chain from tiles and name why the runner-up fails, before the reveal.
          </p>
          <p>
            <Link className="btn alt" href="/why-rounds">Play the Why Round study set →</Link>
          </p>
        </div>
      </div>
      <h2>Watch it worked first</h2>
      <div className="cards" style={{ maxWidth: 680 }}>
        <div className="card">
          <h3>Watch Me First</h3>
          <p>
            An expert works a scenario family thinking out loud; you predict at the freezes,
            and then the help fades — reasoning blanked, actions blanked — until Replay 4
            hands you the family&apos;s own Lab run, unaided. Two families: Oxygen, Start to
            Finish, and The Ranch House, Watched First.
          </p>
          <p>
            <Link className="btn alt" href="/watch-me-first">Watch Me First →</Link>
          </p>
        </div>
      </div>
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
      <div className="cards" style={{ maxWidth: 680 }}>
        <div className="card">
          <span className="status">Members · full decks with the track system / PLUS</span>
          <h3>🗣️ Voice Drills</h3>
          <p>
            Decks per track and section, built from the Desk&apos;s own banks: the Desk asks,
            you answer by voice (push-to-talk) or by typing — both stand equal — and the
            check shows which of the answer&apos;s key facts your words carried. It grades
            the words, never the voice.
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
      {/* HUB CONFORM (CD ruling 2, Nov 12, 2026): the Photo ID Deck's
          family paragraph comes off the hub; its facts compress into
          the card's line below, and the two deck doors stand as the
          card's doors. The deposit-ledger section that stood after
          it (ruling 1) strikes whole with its placement-index door —
          internal record, internal home; the /lab/game-deposits
          route itself stands, unlinked from the member face. */}
      <div className="cards" style={{ maxWidth: 680 }}>
        <div className="card">
          <span className="status">Free members</span>
          <h3>🧪 The Photo ID Deck</h3>
          <p>
            The read that comes before the book: placards drawn from the ERG&apos;s own
            Table of Markings, Labels and Placards, the NFPA 704 diamond, orange panels
            and special marks, and ERG guide-number races — in two tier decks, Awareness
            and Operations, inside the NFPA 470 structure. A free account opens both decks.
          </p>
          <p>
            <Link className="btn alt" href="/cert/hazmat-awareness/photo-id">Awareness deck →</Link>{" "}
            <Link className="btn alt" href="/cert/hazmat-operations/photo-id">Operations deck →</Link>
          </p>
        </div>
      </div>
      {/* Lab Index Correction (F2 item 8, Nov 11, 2026): the
          section's blanket "in build" claim retired where the
          faces outgrew it. The Crew Shift (four scenarios
          serving; the set's accuracy gate passed Oct 31, 2026,
          and the fourth — cs-s4, the station-side expansion —
          passed the accuracy pass Nov 12, 2026 and stands loaded) and Code Chase (six chases serving; gate passed
          Oct 31, 2026) stand built and playable — their cards
          and this intro now say so, in the Beat the Board
          clause's own form. The Red Tag and Size-Up Sprint
          cards kept their standing labels that night: their
          drawn sets serve while the photographic generation
          builds, and which truth their badges carry was the
          seat's ruling. Badge correction (Nov 12, 2026): Eric
          ruled PLAYABILITY — the badge answers "can I play it
          now?", generation state rides in the blurb — and both
          cards now read "Built and playable," their blurbs
          carrying the photographic state (Red Tag: six scenes
          play now, the photographic plates in build, two more
          scenes in verification · Sprint: five scenes play now,
          the photographic set in build). */}
      {/* HUB CONFORM (CD ruling 1, Nov 12, 2026): the New formats
          status essay strikes as interstitial prose. The format
          cards below carry their own homes and states (Eric's
          Nov 12 badge ruling: playability on the badge, generation
          state in the blurb) and stand untouched. */}
      <h2 id="lab-formats">🆕 New formats</h2>
      <div className="cards">
        <article className="card">
          <h3>🔖 The Red Tag <span className="status">Built and playable</span></h3>
          <p>
            Spot the violation — then, on the click, a timer starts: find it
            and cite the code against the clock. Its standalone sibling form is
            ERG Chase. Six scenes play now. The photographic plates are in
            build, and two more scenes are in verification.
          </p>
          <p>
            <Link className="btn alt" href="/lab/red-tag">The Red Tag →</Link>
          </p>
        </article>
        <article className="card">
          <h3>🧭 Code Chase <span className="status">Built and playable</span></h3>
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
          <h3>⏱️ Size-Up Sprint <span className="status">Built and playable</span></h3>
          <p>
            A scene photo, sixty seconds, four calls: construction, occupancy,
            the hazard that matters most, first action. Five scenes play now.
            The photographic set is in build.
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
          <h3>🎬 The Crew Shift <span className="status">Built and playable</span></h3>
          <p>
            A scenario that answers back: commit an action and a one-line
            rationale, and the scene advances on your call — four beats, then
            Talk to Dispatch plays the after-action. The slate&apos;s last build.
            Four scenarios play now.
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
      {/* HUB CONFORM (CD rulings 3+4, Nov 12, 2026): the entry's
          two-paragraph essay — its measurement-mode self-explanation
          and its still-in-authoring status narration — compresses to
          the card's line; the run's own mechanics and state live on
          the Walk the Path face behind the door. */}
      <div className="cards" style={{ maxWidth: 680 }}>
        <div className="card">
          <h3>Gate Circuit — The Egress Path</h3>
          <p>
            An occupant starts at the most remote point; your job is the tape: trace the
            route they actually walk to an exit entrance and measure it — travel distance
            and common path — against the limits the stem gives you, on three floor
            diagrams (mercantile, business office, assembly). A job skill, trained as a
            job skill — the ICC Fire Inspector I and II exams examine it on plans
            (2021 IBC §1017.3, §1006.2.1).
          </p>
          <p>
            <Link className="btn alt" href="/walk-the-path">Walk the Path — measure the egress route →</Link>
          </p>
        </div>
      </div>      </div>

      <section id="lab-casebook">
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
        Nothing unlocks by authoring.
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
      <h2 id="lab-officers">For training officers</h2>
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
        const all = LAB_CARDS.filter(s.pick).filter((c) => !LAUNCH_HIDDEN_LAB.has(c.id));
        {/* HUB DOOR CURE (CD Addendum 3, Nov 14, 2026): in the
            studio section the two families present as ONE DOOR
            each — the family door carries its whole count + one
            line on the hub's first screen, and the scenario
            doors stand behind it on the family's own face
            (lib/lab-door-dressing.ts). The flat five-high
            MAYDAY stack retires: nothing hides below the fold
            without a sign. The section's other kinds (tic ·
            door · smoke) keep their standing cards below the
            two doors. */}
        const studio = s.id === "lab-studio";
        const items = studio
          ? all.filter((c) => c.kind !== "sizeup" && c.kind !== "mayday" && c.kind !== "maydaybatch")
          : all;
        if (!all.length && s.id !== "lab-anatomy") return null;
        return (
          <div key={s.id} id={s.id}>
            <h2>{s.title}</h2>
            <div className="cards">
              {studio && (
                <>
                  {[LAB_FAMILY_DOORS.sizeup, LAB_FAMILY_DOORS.mayday].map((f) => (
                    <div className="card" key={f.href}>
                      <span className="status">{f.count}</span>
                      <h3>{f.title}</h3>
                      <p>{f.line}</p>
                      <p>
                        <Link className="btn alt" href={f.href}>
                          {f.openLabel}
                        </Link>
                      </p>
                    </div>
                  ))}
                </>
              )}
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
                    {/* HUB CONFORM (CD rulings 2+3, Nov 12, 2026):
                        the card carries title · one line · the tier
                        chip · Open — nothing else. The pairline and
                        the cross-list line leave the hub card: the
                        gold-rule curriculum blocks and the placement
                        claims (LAB-13/LAB-G codes, SUBSTRATE,
                        DIRECT-pair) never ride the doors. The
                        pairline itself stands in the data and renders
                        inside the activity's own room, behind the
                        door — relocated, not dropped. */}
                    <span className="status">{c.tier === "member" ? "Free members" : "PLUS"}</span>
                    <h3>{c.title}</h3>
                    <p>{c.blurb}</p>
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
