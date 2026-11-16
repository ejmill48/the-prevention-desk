import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import DoorRow from "@/components/DoorRow";
import { getServerAccess } from "@/lib/entitlements.server";
import { labAllowed } from "@/lib/lab-lookup";
import { CC_SET } from "@/lib/codechase-data";
import CodeChase from "@/components/CodeChase";

export const metadata: Metadata = {
  title: "Code Chase — Training Lab — The Prevention Desk",
  description:
    "The pure chase: a two-line field situation, a 45-second clock, and a code-book index — find the governing section to unlock the item, then answer it with the section open. Inspector-grade citation fluency, drilled.",
  alternates: { canonical: "/lab/code-chase" },
};

/**
 * /lab/code-chase — Code Chase player face (new-formats slate,
 * format of record §2, Oct 29, 2026). The Red Tag's chase half
 * standing alone for the inspector desks: situation → find the
 * governing section against the clock → answer the unlocked item
 * with the section open beside the stem.
 *
 * Gate: the Red Tag / TIC LabGate pattern — the Lab's worked-
 * instrument tier (PLUS or the FI-I Exam System), read SERVER-side;
 * a visitor without the tier gets the locknote and ZERO item data
 * (no fixture situation, citation, or tree ships in the payload).
 * While the set's accuracy gate stands open, admitted members play
 * the calibration fixtures; the authored set loads on the pass.
 * The authored set stands loaded (the accuracy pass landed Oct 31,
 * 2026); the player receives the set with the fixture corpus
 * stripped now that the gate has passed — retired data does not
 * ride the payload to admitted accounts (the set object is the
 * player prop, and RSC serializes it whole).
 */
async function LabGate() {
  await connection();
  const access = await getServerAccess();
  const allowed = labAllowed({ tier: CC_SET.tier, pathway: CC_SET.pathway }, access);
  /* The player prop is the whole set object, serialized — with the
   * gate passed, the fixture corpus is stripped from what ships:
   * the audit keeps the corpus; admitted accounts get the authored
   * set and nothing else. */
  const playerSet = CC_SET.gate.state === "passed" ? { ...CC_SET, fixtures: [] } : CC_SET;
  if (!allowed) {
    return (
      <div className="labcard">
        <p className="kicker">🔒 Training Lab — worked instruments</p>
        <p>
          Code Chase is one of the Lab&rsquo;s worked instruments — the pure citation chase: a two-line
          situation, a running clock, and the code book between you and the answer. It opens with{" "}
          <strong>PLUS membership</strong> or the <strong>Fire Inspector I Exam System</strong>. Free
          accounts keep the full practice decks, the flashcards, and the free sample on every desk.
        </p>
        <p>
          <Link className="btn ember" href="/pricing">See PLUS &amp; the Exam Systems</Link>{" "}
          <Link className="btn ghost" href="/lab">Back to the Lab room</Link>
        </p>
      </div>
    );
  }
  return (
    <>
      <CodeChase set={playerSet} />
      <div className="labcard">
        <p className="kicker">Sources &amp; standing</p>
        <p className="small"><strong>Authority.</strong> {CC_SET.provenance.authority}</p>
        <p className="small"><strong>Source.</strong> {CC_SET.provenance.source}</p>
        <p className="small"><strong>Standing.</strong> {CC_SET.provenance.closers}</p>
      </div>
    </>
  );
}

export default function CodeChasePage() {
  return (
    <main className="wrap lab">
      <p className="crumbs">
        <Link href="/">Home</Link> / <Link href="/lab">Training Lab</Link> / Code Chase
      </p>
      <p className="kicker">Training Lab · New formats · Inspector fluency</p>
      <h1>🧭 Code Chase</h1>
      <p className="lede">{CC_SET.pairline}</p>

      <Suspense
        fallback={
          <div className="labcard">
            <p className="kicker">Training Lab</p>
            <p>Checking your Lab access…</p>
          </div>
        }
      >
        <LabGate />
      </Suspense>

      <p className="small muted">
        Code Chase stands in the Lab room beside The Red Tag — the fused game that weds this same chase
        to a scene find, section committed against a falling clock. Its HazMat standalone form is ERG
        Chase, riding the Awareness desk. Nothing here grades toward a credential; the citation
        instinct it builds is the one the inspector exams — and the field — actually use.
      </p>

      <DoorRow
        label="From here"
        doors={[
          { href: "/lab", label: "Back to the Training Lab" },
          { href: "/lab/red-tag", label: "The Red Tag" },
          { href: "/lab/game-deposits", label: "Game deposits" },
        ]}
      />
    </main>
  );
}
