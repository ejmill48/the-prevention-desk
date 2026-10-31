import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { trainingOfficerAccess } from "@/lib/bureau.server";

export const metadata: Metadata = {
  title: "Command Post — Training Division — The Prevention Desk",
  description:
    "The Command Post tab in Training Division's Command & Size-Up family: the incident-command drill line, keyed to NFPA 1020 Chapter 9 — structure set, drills in build.",
  // A granted console surface — noindex by class, like every account
  // surface in this family (the tab's own posture, Slice 0).
  robots: { index: false, follow: false },
};

/**
 * The Command Post tab — PRESENCE FACE (Door-Presence Reconciliation,
 * Oct 29, 2026). The seat's §26 charge (Master List Entry 571) places
 * the Command Post as a TAB in the Command & Size-Up family under
 * Training Division, anchored by GEN2-7 Command Post with its
 * crew-table mode (the Four Action Points fold) standing here. Until
 * tonight the tab had a ruling and a shelf position but no route at
 * all — this face is its honest spot: present, named, and stating
 * plainly that the drill line itself is still completing.
 *
 * ACCESS mirrors the tab's own seam exactly (the TD page's
 * TrainingOfficerGate): signed-out visitors meet the lock note;
 * signed-in accounts with no officer grant and no Training Division
 * membership meet the named state; a class_pass_instructor-only
 * holder meets the scoped state (Officer Development — and with it
 * this tab — is outside that role's read). Granted officers and
 * members meet the tab's structure below.
 *
 * NO content is invented here: the nine drill parts and the Final
 * print as the structure of record names them; the authored
 * scenario packages take Eric's accuracy pass before any drill
 * renders as playable.
 */
export default function CommandPostPage() {
  return (
    <section>
      <p className="eyebrow">Training Division — Command &amp; Size-Up</p>
      <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>🎖️ Command Post</h1>
      <p className="lede" style={{ marginBottom: 22 }}>
        The command tab: run the incident from the command post — size-up,
        objectives, organization, resources, communications, accountability,
        safety, transfer, termination — drilled part by part, then whole.
      </p>
      <Suspense fallback={<p className="lede">Hold on — reading your access…</p>}>
        <CommandPostGate />
      </Suspense>
    </section>
  );
}

async function CommandPostGate() {
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <div className="locknote">
        🔒 Command Post is a Training Division surface — it reads a department
        officer grant or your Training Division membership, not just your
        account.
        <br />
        <Link className="btn" href="/login" style={{ marginTop: 12 }}>
          Log in
        </Link>
      </div>
    );
  }
  const toa = await trainingOfficerAccess(access.user, access.entitlements);
  if (toa.grants.length === 0 && !toa.membership) {
    return (
      <div className="locknote" data-testid="command-post-named-state">
        <strong>Command Post</strong> — the incident-command tab inside Training
        Division&apos;s Command &amp; Size-Up family. It opens the same two ways
        the tab itself opens, and neither stands for your account today: a
        department officer grant, or the individual Training Division
        membership, which is not yet open — there is nothing to buy yet. The
        tab&apos;s structure stands below in its honest state; the drills
        themselves are still completing.
        <br />
        <Link href="/bureau/training-officer" style={{ display: "inline-block", marginTop: 12 }}>
          Back to Training Division →
        </Link>
      </div>
    );
  }
  const instructorOnly =
    toa.grants.length > 0 && toa.grants.every((g) => g.role === "class_pass_instructor");
  if (instructorOnly) {
    return (
      <div className="locknote" data-testid="command-post-instructor-state">
        <strong>Command Post</strong> stands in Officer Development&apos;s
        Command &amp; Size-Up family, which is outside the class pass
        instructor&apos;s scoped read in this tab — that role&apos;s read is
        the activation list in Records. The tab&apos;s spot stands here with
        its structure named; its drills are still completing.
        <br />
        <Link href="/bureau/training-officer" style={{ display: "inline-block", marginTop: 12 }}>
          Back to Training Division →
        </Link>
      </div>
    );
  }
  return <CommandPostFace />;
}

const DRILL_PARTS = [
  "Size-up",
  "Objectives & strategy",
  "Organization & assignments",
  "Resources",
  "Communications",
  "Accountability",
  "Safety",
  "Transfer of command",
  "Termination",
] as const;

function CommandPostFace() {
  return (
    <div data-testid="command-post-face">
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        <strong>Still completing.</strong> The tab&apos;s structure is set and
        stands below; the drill line itself is in build. Keyed to NFPA 1020
        Chapter 9 (JPRs 9.7.1–9.7.3 · 9.3.1). Authored scenario packages take
        the Desk&apos;s accuracy pass before any drill renders as playable —
        nothing here calls an unbuilt drill playable.
      </p>

      <h2 style={{ marginTop: 28 }}>The drill line</h2>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>
        Nine parts, each weighted with its own drills, worked in command
        order:
      </p>
      <div style={{ display: "grid", gap: 10 }}>
        {DRILL_PARTS.map((part, i) => (
          <article className="card" key={part} style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>
              {i + 1}. {part}
            </h3>
            <p style={{ marginBottom: 0, color: "var(--slate)" }}>
              In build — this part&apos;s drills are still completing.
            </p>
          </article>
        ))}
      </div>

      <h2 style={{ marginTop: 28 }}>The Final</h2>
      <article className="card" style={{ maxWidth: 680 }}>
        <h3 style={{ marginTop: 0 }}>One whole incident, start to finish</h3>
        <p>
          The line closes on a whole incident run start to finish: the command
          board and a complete IAP packet stand as its artifacts, and a
          post-incident analysis closes it. First tracks: fires and car
          accidents.
        </p>
        <p style={{ marginBottom: 0, color: "var(--slate)" }}>
          In build — the Final is still completing.
        </p>
      </article>

      <h2 style={{ marginTop: 28 }}>Standing in this tab</h2>
      <div style={{ display: "grid", gap: 10 }}>
        <article className="card" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>GEN2-7 Command Post — the anchor</h3>
          <p>
            The deposited command game anchors this tab, and its crew-table
            mode stands here with it — the table form folded in from the Four
            Action Points deposit, played around the table rather than solo.
          </p>
          <p style={{ marginBottom: 0, color: "var(--slate)" }}>
            In build — the anchor game and its crew-table mode are still
            completing.
          </p>
        </article>
        <article className="card" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>The ICS Forms Drill Set — the paperwork spine</h3>
          <p>
            The incident&apos;s own forms, drilled as the paperwork spine of
            the tab: the forms an incident commander actually fills, in the
            order the incident asks for them.
          </p>
          <p style={{ marginBottom: 0, color: "var(--slate)" }}>
            In build — the drill set is still completing.
          </p>
        </article>
      </div>

      {/* Queue Item 1, Fold 2 (Four Action Points → GEN2-7 crew-table
          mode), structure-only build, Oct 31, 2026, on App's spec
          supply + the Fold 2 UNBLOCK seat file (supplied bytes,
          sha256 ed876c76…): the mode's structure on this tab face,
          doored from the GEN2-7 anchor card above. Structure only
          pending authored content — the grid, the fire-advance rules,
          and the inject set are GREY until Eric's accuracy pass and
          nothing renders as playable before that pass. UNSCORED BY
          LAW: no scoring, attribution, or autopsy plumbing is built
          for this mode, ever. Station Mode is the mode's named native
          surface (the native program's build, not this one). No
          distinct table name is of record in the supplies; the mode
          stands named as the crew-table mode via the anchor card —
          the seat names a distinct table name if it holds one. The
          face's access seam stands as supplied; this fold extends
          the face, it does not re-gate it. */}
      <h2 style={{ marginTop: 28 }}>The crew-table mode</h2>
      <article className="card" style={{ maxWidth: 680 }}>
        <h3 style={{ marginTop: 0 }}>Four Action Points — around the table, not solo</h3>
        <p>
          The crew-table mode, folded in from the Four Action Points
          deposit and doored from the GEN2-7 anchor card above: a
          shared-device, same-room crew form — pass-and-play on one
          device at drill night. A burning building on a grid; four
          action points per turn to move, force, search, extinguish,
          or treat; a deterministic fire-advance; authored injects.
        </p>
        <p>
          <strong>Unscored by law.</strong> A shared run cannot be
          attributed to one student, so no score, no per-student
          attribution, and no per-student autopsy ever prints from
          this mode.
        </p>
        <p style={{ marginBottom: 0, color: "var(--slate)" }}>
          Structure only — the grid, the fire-advance rules, and the
          inject set do not exist yet as authored content. They are
          authored once at App and stand behind Eric&apos;s accuracy
          pass; nothing here is playable before that pass. When the
          native program builds, this mode&apos;s named native surface
          is Station Mode.
        </p>
      </article>

      <p style={{ marginTop: 24 }}>
        <Link className="btn alt" href="/bureau/training-officer#officer-development">
          Back to Officer Development →
        </Link>
      </p>
    </div>
  );
}
