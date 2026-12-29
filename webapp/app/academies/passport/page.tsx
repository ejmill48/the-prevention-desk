import type { Metadata } from "next";
import Link from "next/link";
import {
  CANONICAL_LESSON_COUNT,
  CANONICAL_REGISTRY_VERSION,
  PASSPORT_BOUNDARY,
  allSlots,
  slotsByTrack,
  accessLabel,
  stateLabel,
} from "@/lib/canonical";
import {
  DIMENSION_COLUMNS,
  dimensionCoverage,
  dimensionsFor,
} from "@/lib/canonical-dimensions";
import PassportPractice from "@/components/PassportPractice";
import PassportAcademyProgress from "@/components/PassportAcademyProgress";

/* Website Construction Increment 03 (Dec 19, 2026): the Career
 * Passport, built on Eric's Master Outline Execution order.
 *
 * Architecture: the existing My Career pattern — the member's own
 * record surface, keyed to the account-free local record in this
 * development build — applied to the canonical curriculum: a lesson
 * ledger keyed by lessonId, following the Visual Production
 * Division v2 Career Passport frame (v2-03): every row is one
 * lessonId from the canonical register, and the columns are the
 * register's own per-lesson fields rendered as-is. No blended
 * percentages, no completion score: body binding, integration-tree
 * wiring, SME status, and access are register fields, not
 * decoration.
 *
 * Mount decision (crosswalk row 9): the Passport mounts HERE, in
 * the /academies build of the existing website — the Sprint
 * foundation prototype is superseded as the Passport's home; its
 * inline localStorage view does not carry over.
 *
 * Boundary (the registry's own careerPassportBoundary):
 * serverVerified: false · credentialAward: false. Progress is the
 * local practice state on this device only (lib/practice-state.ts);
 * the first finalized attempt per lesson carries 1 practice XP,
 * replays carry 0 — the candidate XP policy.
 *
 * Increment 08 audit (Dec 19, 2026): audited end-to-end against
 * the v2 frame (v2-03) and the My Career architecture. One gap
 * found and fixed in this increment: the frame's dimension
 * columns were design-only here — the page rendered the candidate
 * register's fields but not the S17 dimension record. The
 * dimension register was located in custody (the IKS canonical
 * curriculum register, 152 rows) and is now joined by lessonId
 * (lib/canonical-dimensions.ts), rendered as-is with its
 * self-reported label; the register's per-lesson completion
 * percentage is never rendered (standing in words, never a
 * score). Everything else audited stands as built in Increments
 * 03–04: the ledger keyed by lessonId, the hardened practice
 * panel (legacy line, failed-save contract in the reader,
 * once-only credit), no blended percentages, no credential
 * claims. Reachability verified: the academies hub card, the
 * ChromeNav entry, the lesson reader's link, and the site-map
 * entry all name this door.
 *
 * Increment 13 (Dec 21, 2026): the Passport now also aggregates the
 * device practice record across all 11 academies
 * (components/PassportAcademyProgress.tsx): per-academy finalized
 * counts against each academy's census total, the census-wide count,
 * and a resume link per academy into the journey — a read-time
 * aggregation over the same store, no new tracking model, counts in
 * words and numbers, never a blended percentage. */
export const metadata: Metadata = {
  title: "Career Passport — Lesson Ledger",
  alternates: { canonical: "/academies/passport" },
  description:
    `The Career Passport: all ${CANONICAL_LESSON_COUNT} canonical lessons keyed by lessonId with their real register state, plus this device's local practice record. Practice state only — not server-verified, no credential awarded. Development build — development only, unverified, SME review pending (not reviewed).`,
};

export default function PassportPage() {
  const slots = allSlots();
  const bound = slots.filter((s) => s.state === "BODY_BOUND").length;
  const open = slots.length - bound;
  const groups = slotsByTrack();
  const dimCovered = dimensionCoverage(slots.map((s) => s.lesson.lessonId));

  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/">The Prevention Desk</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/academies">Academies</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Career Passport</span></li>
        </ol>
      </nav>
      <section>
        <p className="eyebrow">Career Passport · My Career architecture</p>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>Career Passport</h1>
        <p className="lede">
          Your lesson ledger across every academy: each of the {slots.length}{" "}
          canonical lessons keyed by its lessonId, with the register&apos;s own
          record shown as-is — body binding, integration wiring, SME status,
          and access. Progress here is practice state on this device only.
        </p>
        <p>
          <span className="chip">
            {bound} of {slots.length} bodies bound — development build
          </span>{" "}
          {open > 0 ? (
            <>
              <span className="chip">{open} slots awaiting bodies</span>{" "}
            </>
          ) : null}
          <span className="chip">
            {PASSPORT_BOUNDARY.serverVerified
              ? "Checked by the server"
              : "Not checked by the server"}
          </span>{" "}
          <span className="chip">
            {PASSPORT_BOUNDARY.credentialAward
              ? "A credential is awarded"
              : "No credential is awarded"}
          </span>
        </p>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          Development build — development only, unverified throughout; SME review
          pending (not granted). Register: {CANONICAL_REGISTRY_VERSION}. The
          student dashboard stands at <Link href="/profile">My Career</Link>;
          this Passport is its curriculum-facing ledger, not a second
          progress model. Misses worth revisiting go to the{" "}
          <Link href="/profile/miss-journal">Miss Journal</Link> — the
          journal is the follow-up surface for the attempts this ledger
          records.
        </p>
      </section>

      <PassportPractice
        censusLessonIds={slots.map((s) => s.lesson.lessonId)}
        boundary={PASSPORT_BOUNDARY}
      />

      <PassportAcademyProgress
        boundary={PASSPORT_BOUNDARY}
        groups={groups.map((g) => ({
          trackId: g.trackId,
          label: g.label,
          inRuledSequence: g.inRuledSequence,
          devOnly: g.trackId === "hm_technician",
          lessons: g.slots.map((s) => ({
            lessonId: s.lesson.lessonId,
            title: s.lesson.title,
          })),
        }))}
      />

      <section>
        <h2>Lesson ledger — keyed by lessonId</h2>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          Columns are the register&apos;s per-lesson fields, rendered as-is.
          A lesson with no bound body says so; nothing here is a completion
          percentage. Each card also carries the register&apos;s
          self-reported dimension record, joined by lessonId ({dimCovered} of{" "}
          {slots.length} lessons carried): ● claimed in the self-report
          · ○ not carried. Self-reported is what they are — no dimension is
          verified by being shown (source verification stands 0/
          {slots.length}), and the register&apos;s own per-lesson
          completion percentage is deliberately never shown here: standing
          is carried in words, never a score.
        </p>
      </section>

      {groups.map((g) => (
        <section key={g.trackId}>
          <h2>
            {g.label}{" "}
            <span style={{ color: "var(--slate)", fontSize: "1rem" }}>
              · {g.slots.length} lessons
              {g.inRuledSequence ? "" : " · outside the ruled launch sequence"}
              {/* Increment 34 (Passport audit F1): HazMat Technician is
                  development-only — flag it here exactly as the
                  Progress-by-academy card does. */}
              {g.trackId === "hm_technician"
                ? " · development-only in this build"
                : ""}
            </span>
          </h2>
          <div className="cards">
            {g.slots.map((s) => (
              <article className="card" key={s.lesson.lessonId}>
                <span className="status">{stateLabel(s.state)}</span>
                <h3>
                  <Link
                    href={`/academies/${s.lesson.lessonId}`}
                    aria-label={`${s.lesson.lessonId} — ${s.lesson.title}`}
                  >
                    {s.lesson.lessonId}
                  </Link>
                </h3>
                <p>{s.lesson.title}</p>
                <p>
                  {s.lesson.moduleId} · {accessLabel(s.lesson.access)} · SME:{" "}
                  {s.lesson.smeStatus}
                  {s.wired ? " · wired in the integration tree" : ""}
                  {s.bindingSource === "website-lane-supplemental"
                    ? " · supplemental binding (website lane)"
                    : ""}
                </p>
                {(() => {
                  const dims = dimensionsFor(s.lesson.lessonId);
                  if (!dims) return null;
                  return (
                    <p style={{ color: "var(--slate)", fontSize: ".85rem" }}>
                      Self-reported dimensions:{" "}
                      {DIMENSION_COLUMNS.map((c) => (
                        <span key={c.key}>
                          {c.label}{" "}
                          {/* Increment 18: the ●/○ state in words for
                              AT — the symbol alone may read as
                              nothing. */}
                          <span aria-hidden="true">
                            {dims[c.key] ? "●" : "○"}
                          </span>
                          <span className="sr-only">
                            {dims[c.key]
                              ? "claimed in the self-report"
                              : "not carried"}
                          </span>{" "}
                        </span>
                      ))}
                    </p>
                  );
                })()}
                <p style={{ color: "var(--slate)", fontSize: ".85rem" }}>
                  Authority: {s.lesson.authorityPin}
                </p>
              </article>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
