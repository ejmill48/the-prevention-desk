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
        <strong>Still completing</strong> — the drill line is in build, and its
        authored packages open when they pass the Desk&apos;s accuracy review.
        Keyed to NFPA 1020 Chapter 9 (JPRs 9.7.1–9.7.3 · 9.3.1).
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

      <p style={{ marginTop: 24 }}>
        <Link className="btn alt" href="/bureau/training-officer#officer-development">
          Back to Officer Development →
        </Link>
      </p>
    </div>
  );
}
