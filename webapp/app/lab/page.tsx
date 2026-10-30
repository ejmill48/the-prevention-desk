import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { LAB_CARDS, labAllowed, type LabCard } from "@/lib/lab-lookup";
import DoorRow from "@/components/DoorRow";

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
    intro: "The flagship and the worst five minutes: walk all four sides before the report unlocks, then read the model size-up; and the MAYDAY branching trainer — call it early, build the transmission, debrief, re-run clean. Training officers build drills in the TO Configurator, over in the Training Officer tab.",
    pick: (c) => c.kind === "sizeup" || c.kind === "mayday" || c.kind === "maydaybatch",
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
    pick: (c) => c.kind === "circuit" || c.kind === "triage" || c.kind === "kit",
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
      {/* DoorRow (Organization Pass, Oct 21, 2026): the Lab's groups
          already carry ids (lab-ff … lab-anatomy) — this row hangs the
          doors on them (P13: the estate's most common defect shape was
          an id nothing points at). */}
      <DoorRow
        label="In the Lab"
        doors={[
          { href: "#lab-ff", label: "Firefighter — Label the Gear" },
          { href: "#lab-construction", label: "Construction ID" },
          { href: "#lab-plan", label: "Plan Review Label Lab" },
          { href: "#lab-studio", label: "Size-Up Studio + MAYDAY" },
          { href: "#lab-bottle", label: "The Bottle" },
          { href: "#lab-emt", label: "EMT — the Gate Circuit" },
          { href: "#lab-do", label: "Driver/Operator" },
          { href: "#lab-radio", label: "Radio Reports" },
          { href: "#lab-anatomy", label: "Anatomy Lab" },
          { href: "#lab-word-games", label: "Word Games" },
          { href: "#lab-hazmat", label: "HazMat — Photo ID Deck" },
          { href: "/lab/game-deposits", label: "Game deposits — placement index" },
          { href: "#lab-officers", label: "For training officers" },
        ]}
      />
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p className="lede">Hold on — checking your access…</p>}>
        <LabSections />
      </Suspense>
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
        Training Officer tab now:{" "}
        <Link href="/bureau/training-officer/studio">Open the TO Configurator →</Link>
      </p>
      <h2>The Lab is the warm-up&apos;s next level</h2>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        The free ladder pack and the first run of every Gate Circuit are the taste. The full
        Lab — every gear pack, every circuit, the Anatomy Lab, and the Radio Reports library —
        comes with <b>PLUS</b> and with the packets for the pathway you&apos;re studying, at no
        extra charge to owners.
      </p>
      <p>
        <Link className="btn" href="/products">See PLUS and the packets →</Link>
      </p>
      <h2>Today&apos;s other daily door</h2>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        <b>The Daily Line-Up</b> is the Desk&apos;s daily grouping puzzle — one board per
        certification per day: 16 confusable items, four groups of four, one right
        partition. It lives in Play &amp; Practice, not the Lab, and it is open now.
      </p>
      <p>
        <Link className="btn alt" href="/daily-board">Play today&apos;s Daily Line-Up →</Link>
      </p>
      <h2>New in Play &amp; Practice</h2>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        <b>The Why Round</b> is the EMT desk&apos;s reasoning set — twelve questions where you
        build the causal chain from tiles and name why the runner-up fails, before the reveal.
        It lives in Play &amp; Practice, not the Lab, and it is open now.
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
      {/* LAUNCH STATE (Gate-Off Readiness Ledger, Oct 26, 2026;
          census items 15, 17–20): the Mark the Stem · Clear Path ·
          Right Hospital · Fix the Work doors stood here, each
          carrying an "in accuracy review" holding line. Under the
          Launch Completeness Law those doors are ABSENT at gate-off
          (their routes soft-404 via LAUNCH_HIDDEN_LAB) and restore
          here the day each game's accuracy pass lands. Name That
          Knot was never hub-linked; it hides by the same set. */}
      <h2>📖 The Casebook</h2>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        <b>The Casebook</b> is your personal field guide: a case unlocks a blank page only when you
        have solved it, and the rule you write in your own words files as a rule only when it
        carries the cited governing rule — otherwise it files as a question, wording preserved.
        Nothing unlocks by authoring. Open now, on already-passed bank cases.
      </p>
      <p>
        <Link className="btn alt" href="/lab/casebook">The Casebook →</Link>
      </p>
      <h2 id="lab-word-games">🧩 Word Games — Crosswords &amp; Word Search</h2>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        <b>Word Games</b> are the Lab&apos;s PLUS word puzzles: two fire-code crosswords —
        prevention terms, and Chapter 9 systems — plus a daily word search drawn from the Desk
        glossary, a fresh board every day. Fill the grid from the clues, then check your work;
        the check runs at the Desk.
      </p>
      {/* Journey Tabs cure (Oct 28, 2026; QA §9 item 8b + the per-tab
          verification pass): this section's findability rode ONE
          section anchor — a DoorRow chip and a text button, while
          every other Lab activity stands as a door CARD in the
          sections grid above. The card below gives Word Games the
          Lab's own door grammar (status · title · blurb · door) so
          the entrance reads as a door, not a rumor of one. The
          section anchor and its DoorRow chip stand unchanged. */}
      <div className="cards" style={{ maxWidth: 680 }}>
        <div className="card">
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
      <h2 id="lab-hazmat">🧪 HazMat — the Photo ID Deck</h2>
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
      <h2>🧑‍🔍 Fire Inspector — the Gate Circuit</h2>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        <b>Gate Circuit — The Egress Path.</b> An occupant starts at the most remote point; your job
        is the tape: trace the route they actually walk to an exit entrance and measure it — travel
        distance and common path — against the limits the stem gives you. What this entry carries
        today is the <b>measurement mode</b> — Walk the Path: three floor diagrams (mercantile,
        business office, assembly), an unscored orientation trace first, and a commit on every
        trace. The gate-by-gate Egress Path circuit run is a separate follow-on, still in authoring;
        it is not part of this entry yet. A job skill, trained as a job skill — the ICC Fire
        Inspector I and II exams examine it on plans (2021 IBC §1017.3, §1006.2.1).
      </p>
      <p>
        <Link className="btn alt" href="/walk-the-path">Walk the Path — measure the egress route →</Link>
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
        const items = LAB_CARDS.filter(s.pick);
        if (!items.length && s.id !== "lab-anatomy") return null;
        return (
          <div key={s.id} id={s.id}>
            <h2>{s.title}</h2>
            <p style={{ maxWidth: 680, color: "var(--slate)" }}>{s.intro}</p>
            <div className="cards">
              {items.map((c) => {
                const open = labAllowed(c, access);
                return (
                  <div className="card" key={c.id}>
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
