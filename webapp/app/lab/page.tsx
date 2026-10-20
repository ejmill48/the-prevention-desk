import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { HEART_GATE, LAB_CARDS, labAllowed, type LabCard } from "@/lib/lab-lookup";

/**
 * The Training Lab hub (Wave L1, Oct 18, 2026). Placement follows the
 * LAB-13 Games-to-Pathways Map: every activity is listed inside the
 * pathway it teaches. Titles/blurbs are public copy (the same text the
 * static site's scrubbed tiers carry); the activities themselves open
 * only through the per-activity server gate.
 */
export const metadata = {
  title: "Training Lab — The Prevention Desk",
  description:
    "Interactive training, not just questions: labeling games, the Gate Circuit, radio reports, and the Anatomy Lab — keyed to the certification you are studying for.",
};

const SECTIONS: { id: string; title: string; intro: string; pick: (c: LabCard) => boolean }[] = [
  {
    id: "lab-ff",
    title: "🚒 Firefighter — Label the Gear",
    intro: "One labeling engine, every rig on the pathway. The ladder pack is free to members; the full gear library rides with PLUS and the Firefighter packets. LAB-13 cross-listing: these gear packs are Firefighter I content, cross-listed for Firefighter II — the same gear the Firefighter II sheets examine.",
    pick: (c) => c.kind === "pack" && (c.pathway === "ff1" || c.pathway === "ff2"),
  },
  {
    id: "lab-bottle",
    title: "🫁 Firefighter — The Bottle: SCBA air management",
    intro: "The air-management game: work a search on one bottle while the gauge drains in real time, and learn the push-deeper-or-start-out decision against the rule of thirds. The readout grades the discipline — work completed, air margin, exit timing — and names the decision that spent the air. Firefighter I content, cross-listed for Firefighter II (LAB-13); pairs with the SCBA skill sheets and the SCBA labeling pack. The first scenario is free to members; the full set rides with PLUS.",
    pick: (c) => c.kind === "bottle",
  },
  {
    id: "lab-emt",
    title: "🫁 EMT — the Gate Circuit",
    intro: "Walk a system gate by gate, naming each part to pass it — then prove it on a different layout. The first complete run of every circuit is free to members.",
    pick: (c) => c.kind === "circuit",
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
    intro: "The EMT structures, labeled the same way as the gear: skeleton and airway packs on the labeling engine.",
    pick: (c) => c.kind === "pack" && c.pathway === "emt",
  },
];

export default function LabHubPage() {
  return (
    <section>
      <p className="qotd-domain">Interactive training</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🧪 The Training Lab</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        Questions test what you know. The Lab trains how the job actually feels: name the part
        before you climb it, walk the oxygen path gate by gate, and put a size-up on the radio
        in the right shape. Every Lab activity lives inside its own certification pathway and
        runs on the Desk&apos;s rules — <b>training aids, never evaluations</b>: nothing here is
        a grade, a sign-off, or a prediction. Modes are a progression — Learn, then Drill, then
        Recall, then the job calls — and Timed only unlocks when your Recall earns it.
      </p>
      <Suspense fallback={<p className="lede">Hold on — checking your access…</p>}>
        <LabSections />
      </Suspense>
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
        <b>The Daily Board</b> is the Desk&apos;s daily grouping puzzle — one board per
        certification per day: 16 confusable items, four groups of four, one right
        partition. It lives in Play &amp; Practice, not the Lab, and it is open now.
      </p>
      <p>
        <Link className="btn alt" href="/daily-board">Play today&apos;s Daily Board →</Link>
      </p>
      <h2>New in Play &amp; Practice</h2>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        <b>The Why Round</b> is the EMT desk&apos;s reasoning set — twelve questions where you
        build the causal chain from tiles and name why the runner-up fails, before the reveal.
        It lives in Play &amp; Practice, not the Lab, and it is open now.
      </p>
      <p>
        <Link className="btn alt" href="/why-rounds">Play the Why Rounds study set →</Link>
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
              {s.id === "lab-anatomy" && (
                <div className="card">
                  <span className="status">In review</span>
                  <h3>❤️ The Working Heart</h3>
                  <p>{HEART_GATE}</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}
