import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import DoorRow from "@/components/DoorRow";
import { getServerAccess } from "@/lib/entitlements.server";
import { BT_SET } from "@/lib/board-data";
import BeatTheBoard from "@/components/BeatTheBoard";

export const metadata: Metadata = {
  title: "Beat the Board — The Oral-Board Ladder — The Prevention Desk",
  description:
    "One board question, three rungs: the plain ask, a probe at the weakest joint of your answer, and a curveball that changes a fact mid-answer. Scored on structure and composure — never on how your voice sounds.",
  alternates: { canonical: "/profile/success/interviews/beat-the-board" },
};

/**
 * /profile/success/interviews/beat-the-board — the Beat the Board
 * player face (new-formats slate, format of record §5, Oct 29,
 * 2026). The ladder's own room, doored from the Interviews page's
 * #beat-the-board section: Interview Practice is the gym (the
 * practice set, the recorder, the scorecard); this is the meet.
 *
 * Gate: the family's own posture, read SERVER-side in the LabGate
 * shape — the ladder is member machinery (like the recorder's
 * coaching on the Interviews page): a signed-out visitor gets the
 * locknote and ZERO board data (no fixture question, answer frame,
 * or curveball ships in the payload). While the set's accuracy
 * gate stands open, members climb the calibration fixtures; the
 * authored set loads on the pass. The authored set stands loaded
 * (the accuracy pass landed Oct 31, 2026); the player receives
 * the set with the fixture corpus stripped now that the gate has
 * passed — retired data does not ride the payload to admitted
 * accounts (the set object is the player prop, and RSC serializes
 * it whole).
 *
 * Coexistence: the Interviews page keeps the gym whole (practice
 * set · recorder · scorecard · card deck) and its coaching state
 * (ob-criteria-1, the G-1 rig) untouched — this face reads none of
 * it. The Get Hired scored interview (lib/gethired.ts) is a
 * different instrument — a hiring-process simulation with bands —
 * and is not touched either. This ladder scores answer STRUCTURE
 * and composure; it never scores a person, and it is not the
 * hiring game's band.
 */
async function BoardGate() {
  await connection();
  const access = await getServerAccess();
  /* The player prop is the whole set object, serialized — with the
   * gate passed, the fixture corpus is stripped from what ships:
   * the audit keeps the corpus; admitted accounts get the authored
   * set and nothing else. */
  const playerSet = BT_SET.gate.state === "passed" ? { ...BT_SET, fixtures: [] } : BT_SET;
  if (!access.user) {
    return (
      <div className="labcard">
        <p className="kicker">🔒 Members — the ladder room</p>
        <p>
          Beat the Board is the oral-board ladder: one question, three rungs, a scripted
          panel that probes the weakest joint of your answer and then changes a fact
          mid-answer. It stands in the member rooms beside Interview Practice —{" "}
          <strong>sign in</strong> and the ladder is yours. The Interviews page itself —
          what panels score, the answer structure, the twelve-prompt practice set — stands
          open above it for anyone preparing.
        </p>
        <p>
          <Link className="btn ember" href="/login">Sign in</Link>{" "}
          <Link className="btn ghost" href="/profile/success/interviews">Back to Interviews</Link>
        </p>
      </div>
    );
  }
  return (
    <>
      <BeatTheBoard set={playerSet} />
      <div className="labcard">
        <p className="kicker">Sources &amp; standing</p>
        <p className="small"><strong>Authority.</strong> {BT_SET.provenance.authority}</p>
        <p className="small"><strong>Source.</strong> {BT_SET.provenance.source}</p>
        <p className="small"><strong>Standing.</strong> {BT_SET.provenance.closers}</p>
      </div>
    </>
  );
}

export default function BeatTheBoardPage() {
  return (
    <main className="wrap lab">
      <p className="crumbs">
        <Link href="/">Home</Link> / <Link href="/profile/success">Set Yourself Up for Success</Link> /{" "}
        <Link href="/profile/success/interviews">Interviews</Link> / Beat the Board
      </p>
      <p className="kicker">Get Hired · The oral board · The ladder</p>
      <h1>🥊 Beat the Board</h1>
      <p className="lede">{BT_SET.pairline}</p>

      <Suspense
        fallback={
          <div className="labcard">
            <p className="kicker">The ladder room</p>
            <p>Checking your member access…</p>
          </div>
        }
      >
        <BoardGate />
      </Suspense>

      <p className="small muted">
        Beat the Board builds on the practice on the Interviews page — the practice set is
        the gym; this ladder is the meet. It scores your structure and your composure —
        never your accent, your pitch, or how you speak. The TD officer boards variant
        rides the same ladder on the Training Division side.
      </p>

      <DoorRow
        label="From here"
        doors={[
          { href: "/profile/success/interviews", label: "Back to Interviews" },
          { href: "/profile/success/interviews#practice-set", label: "The practice set — the gym" },
          { href: "/profile/success/interviews#record", label: "Record an answer" },
          { href: "/profile/success", label: "Set Yourself Up for Success" },
        ]}
      />
    </main>
  );
}
