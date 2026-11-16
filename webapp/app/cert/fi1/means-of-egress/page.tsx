import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import Fi1EgressCheck from "@/components/Fi1EgressCheck";
import Fi1EgressPractice from "@/components/Fi1EgressPractice";
import { getServerAccess } from "@/lib/entitlements.server";
import { fi1EgressCluster, fi1EgressDraw, toPublicSet } from "@/lib/questions";
import {
  EGRESS_PLATE,
  LIMIT_ROWS,
  TEACH_STEPS,
  WALK_INTRO,
  WALK_STEPS,
} from "@/lib/fi1-egress-lesson";

/**
 * /cert/fi1/means-of-egress — MEASURING THE MEANS OF EGRESS,
 * the FI-I desk's egress lesson (Division's FI-I lesson spec,
 * Nov 14, 2026; THE LIST item 19 CREATE — the CREATE the
 * g12-05 measure plate waited on). Form: the Lesson Flow
 * Template's lesson shape as the spec states it — hook · why
 * it matters · teach steps · worked example · practice ·
 * check. The six teach steps run in field order; the worked
 * example walks one business occupancy end to end on PLI's
 * business-row pins; the practice is measure-the-plan; the
 * check draws on the bank's 17-item egress cluster by the
 * seeded draw of record (lib/questions.ts) and is graded on
 * the server — keys never ship.
 *
 * Every quantity on the face is PLI's pin, transcribed from
 * its quantity-pins filing (2021 IFC Ch. 10, pinpoint).
 * NFPA 101 Ch. 7 is named as the parallel reference only —
 * PLI carried it unpinned (LiNK-gated), so no 101 figure
 * prints. Eric's SME pass stands above the built lesson, as
 * with every FI-I face.
 *
 * The plate seats at the head under CD's Lesson Head Plate
 * form (Nov 14, 2026): between the lede and the first teach
 * step, at the face's content measure, natural aspect, its
 * caption under it — the rookie-scba seat is the form's first
 * application and this page follows its JSX exactly.
 *
 * A member face in the estate's posture (the intro-3 mount):
 * signed in, the lesson serves; signed out, the sign-in face.
 * The route is a static three-segment /cert path — the
 * estate's route guard judges cert paths only at exactly two
 * segments ("deeper cert paths are static routes"), so no
 * validity-manifest entry is owed, and none is added.
 */

export const metadata: Metadata = {
  title: "Measuring the Means of Egress — Fire Inspector I · The Prevention Desk",
  description:
    "The FI-I desk's egress lesson: the three parts, people first, widths and distances measured in the field against the 2021 IFC Chapter 10 limits, the maintained egress, and the field method — with a worked occupancy walk, a measure-the-plan practice, and a check drawn from the bank's own egress cluster.",
};

async function EgressLessonFace() {
  await connection();
  const access = await getServerAccess();
  const user = access.user;

  if (!user) {
    return (
      <section className="card">
        <h1>Measuring the Means of Egress</h1>
        <p>
          The Fire Inspector I desk&apos;s egress lesson: a field skill, taught in
          field order — the three parts of the way out, the occupant load counted
          before any width is judged, corridor, door and stair widths measured
          against the 2021 IFC Chapter 10 limits, travel distance and common path
          paced along the walking path, the maintained egress looked at, and the
          field method that turns a measurement into a finding. It closes with a
          worked occupancy walk, a measure-the-plan practice, and a check drawn
          from the bank&apos;s own egress cluster.
        </p>
        <p>
          The lesson is a member face. Sign in to walk it.
        </p>
        <div className="actions">
          <Link className="btn" href="/login">
            Sign in
          </Link>
          <Link className="btn ghost" href="/register">
            Create free account
          </Link>
        </div>
      </section>
    );
  }

  const draw = fi1EgressDraw();
  const population = fi1EgressCluster().length;

  return (
    <section>
      <p className="qotd-domain">ICC Fire Inspector I · Desk lesson — General Provisions for Fire Safety</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Measuring the Means of Egress</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        The inspector arrives with a tape and leaves with numbers that either meet
        the code or don&apos;t. Plans make claims; buildings tell the truth — in
        inches and feet, along the path a person actually walks. This lesson
        teaches the measuring: the widths, the distances, and the discipline of
        judging every number against its limit, on the spot, with the section
        cited. It is the lesson the bank&apos;s egress questions have been
        examining all along.
      </p>

      {/* The Lesson Head Plate (CD's form ruling, Nov 14, 2026):
          the passed g12-05 measure plate seats between the lede
          and the first teach step, at the face's content
          measure, natural aspect — the subject entire in frame,
          never cover-cropped — with its one caption line under
          it, never overlaid. Division authored the caption in
          the lesson spec §1. */}
      <figure style={{ margin: "18px 0 6px", maxWidth: 680 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={EGRESS_PLATE.src}
          srcSet={EGRESS_PLATE.srcSet}
          sizes="(max-width: 760px) 94vw, 680px"
          alt={EGRESS_PLATE.alt}
          style={{
            display: "block",
            width: "100%",
            height: "auto",
            borderRadius: 12,
            border: "1px solid var(--line, #d8d2c4)",
          }}
        />
        <figcaption style={{ fontSize: "0.82rem", color: "var(--slate)", marginTop: 8 }}>
          {EGRESS_PLATE.caption}
        </figcaption>
      </figure>

      <h2 style={{ marginTop: 30 }}>The six steps, in field order</h2>
      {TEACH_STEPS.map((s) => (
        <div className="card" key={s.n} style={{ marginTop: 14 }}>
          <h3 style={{ marginTop: 0 }}>
            Step {s.n} — {s.name}
          </h3>
          {s.body.map((p, i) => (
            <p key={i} style={i === s.body.length - 1 ? { marginBottom: 0 } : undefined}>
              {p}
            </p>
          ))}
        </div>
      ))}

      <h2 style={{ marginTop: 30 }}>The limits, in one table</h2>
      <p style={{ maxWidth: 680 }}>
        Every limit the steps spend, in one place — the 2021 IFC Chapter 10
        figures, as pinned for this lesson. NFPA 101 Chapter 7 states the
        parallel means-of-egress rules and is named here as the parallel
        reference; this lesson prints the IFC figures Exam 66 keys.
      </p>
      <div className="card" style={{ marginTop: 14, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 560 }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: "6px 10px 6px 0" }}>Quantity</th>
              <th style={{ textAlign: "left", padding: "6px 10px" }}>The limit</th>
              <th style={{ textAlign: "left", padding: "6px 0 6px 10px" }}>Locus</th>
            </tr>
          </thead>
          <tbody>
            {LIMIT_ROWS.map((r) => (
              <tr key={r.quantity} style={{ borderTop: "1px solid var(--line, #d8d2c4)" }}>
                <td style={{ padding: "8px 10px 8px 0", fontWeight: 600 }}>{r.quantity}</td>
                <td style={{ padding: "8px 10px" }}>{r.pin}</td>
                <td style={{ padding: "8px 0 8px 10px", whiteSpace: "nowrap" }}>2021 IFC {r.locus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 style={{ marginTop: 30 }}>The worked example — one occupancy, walked end to end</h2>
      <p style={{ maxWidth: 680 }}>{WALK_INTRO}</p>
      {WALK_STEPS.map((w, i) => (
        <div className="card" key={w.name} style={{ marginTop: 14 }}>
          <p style={{ margin: 0 }}>
            <span className="status">
              {i + 1}. {w.name} — {w.verdict}
            </span>
          </p>
          <p style={{ marginTop: 8, marginBottom: 0 }}>{w.read}</p>
        </div>
      ))}

      <h2 style={{ marginTop: 30 }}>Practice — measure the plan</h2>
      <Fi1EgressPractice />

      <h2 style={{ marginTop: 30 }}>The check — the bank&apos;s own questions</h2>
      <p style={{ maxWidth: 680 }}>
        The lesson teaches what the bank examines, and the check proves the
        join: ten questions drawn from the FI-I bank&apos;s egress cluster —
        the means-of-egress items of the General Provisions for Fire Safety
        domain. Formative, graded on the server, and read against the steps
        above.
      </p>
      <Fi1EgressCheck questions={toPublicSet(draw)} population={population} />

      <p style={{ marginTop: 26, maxWidth: 680 }}>
        Back to{" "}
        <Link className="doorlink" href="/cert/fi1">
          the Fire Inspector I desk →
        </Link>{" "}
        or run the cluster&apos;s whole shelf on{" "}
        <Link className="doorlink" href="/practice/fi1">
          the practice face →
        </Link>
      </p>
    </section>
  );
}

export default function Fi1MeansOfEgressPage() {
  return (
    <Suspense
      fallback={
        <section className="card">
          <p className="labnote">Opening the egress lesson…</p>
        </section>
      }
    >
      <EgressLessonFace />
    </Suspense>
  );
}
