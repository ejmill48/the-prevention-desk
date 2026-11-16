import type { AcademyModule, AcademyModuleState, AcademyProgressRow } from "@/lib/academy-types";
import { academyHref } from "@/lib/academies";
import { renderInlineText } from "@/lib/companion-render";
import type { PublicQuestion } from "@/lib/types";
import AcademyCheck from "./AcademyCheck";
import AcademyComplete from "./AcademyComplete";

/**
 * AcademyLesson — ONE ACADEMY MODULE'S FACE (Academy Seating
 * Machinery build, Nov 12, 2026; the design of record §4.2 —
 * PackageLesson's card-room composition, the Academy's
 * rooms):
 *
 *   1 · THE HEAD — the module's fence lines verbatim, in
 *       authored order, before any teaching.
 *   2 · THE LESSON — §1's points in authored order, each
 *       point's keyed bank ids printed as its cite line.
 *   3 · THE CHAINS ROOM (T-11's species part only) — the
 *       decision chains read-only, at decision grain; D5
 *       (the chains' citation form) is Division's post-build
 *       chain step, not this face's invention.
 *   4 · THE CHECK ROOM — the roster's runner (AcademyCheck),
 *       or, for a check-less module, the module's own
 *       authored §2 statement of that fact (its `checkNote`).
 *   5 · THE EXIT — this module's state read off the member's
 *       completion record, and the next module's door in its
 *       state (open → the door; locked → named, with the
 *       reason). At T-12 the Academy's record closes here.
 *
 * The face renders ONLY for a member whose module stands
 * open or complete — the shell (AcademyGate) serves the two
 * locked states without ever mounting this component, so no
 * lesson byte exists on a locked response.
 */
export default function AcademyLesson(props: {
  mod: AcademyModule;
  questions: PublicQuestion[];
  state: Exclude<AcademyModuleState, "locked">;
  row: AcademyProgressRow | null;
  nextMod: AcademyModule | null;
  nextState: AcademyModuleState | null;
  academyComplete: boolean;
}) {
  const { mod, questions, state, row, nextMod, nextState, academyComplete } = props;
  const complete = state === "complete";

  return (
    <div id="lesson">
      {/* 1 · THE HEAD */}
      <article className="card" style={{ marginTop: 16 }}>
        <span className="status">Module T-{mod.number} · The fences at its head</span>
        {mod.fences.map((f, i) => (
          <p key={i} style={{ marginTop: 8, maxWidth: 680 }}>
            {renderInlineText(f, `ac-f-${mod.number}-${i}`)}
          </p>
        ))}
      </article>

      {/* 2 · THE LESSON */}
      <article className="card" style={{ marginTop: 16 }}>
        <span className="status">The lesson — {mod.points.length} points</span>
        {mod.points.map((p, i) => (
          <div key={i}>
            <p style={{ marginTop: 10, maxWidth: 680 }}>
              <b>{i + 1}.</b> {renderInlineText(p.text, `ac-p-${mod.number}-${i}`)}
            </p>
            {p.loci.length > 0 && (
              <p className="cite" style={{ marginTop: 4 }}>
                Keyed to {p.loci.join(" · ")}
              </p>
            )}
          </div>
        ))}
      </article>

      {/* 3 · THE CHAINS ROOM (the species part) */}
      {mod.chains?.map((chain, ci) => (
        <article className="card" key={ci} style={{ marginTop: 16 }}>
          <span className="status">{chain.title}</span>
          {chain.beats.map((b, i) => (
            <div key={i}>
              <p style={{ marginTop: 10, maxWidth: 680 }}>
                <b>{i + 1}.</b> {renderInlineText(b.text, `ac-b-${mod.number}-${ci}-${i}`)}
              </p>
              {b.loci.length > 0 && (
                <p className="cite" style={{ marginTop: 4 }}>
                  Keyed to {b.loci.join(" · ")}
                </p>
              )}
            </div>
          ))}
        </article>
      ))}

      {/* 4 · THE CHECK ROOM */}
      <article className="card" style={{ marginTop: 16 }}>
        <span className="status">
          {mod.check.length > 0
            ? `The check — ${mod.check.length} questions`
            : "The check — none, by the module's own accounting"}
        </span>
        {mod.check.length > 0 ? (
          <AcademyCheck moduleId={mod.id} moduleNumber={mod.number} questions={questions} />
        ) : (
          mod.checkNote && (
            <p style={{ marginTop: 8, maxWidth: 680 }}>
              {renderInlineText(mod.checkNote, `ac-cn-${mod.number}`)}
            </p>
          )
        )}
      </article>

      {/* 5 · THE EXIT */}
      <article className="card" style={{ marginTop: 16 }}>
        <span className="status">The exit — Module T-{mod.number} on your record</span>
        {complete && row ? (
          <p style={{ marginTop: 8, maxWidth: 680 }}>
            <b>Recorded complete</b>
            {row.lessonOnly
              ? " — completed at the lesson's exit: this module carries no check, so nothing was scored."
              : ` — score ${row.score}% · band ${row.band}, recorded ${new Date(
                  row.completedAt,
                ).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}.`}
          </p>
        ) : mod.check.length > 0 ? (
          <p style={{ marginTop: 8, maxWidth: 680 }}>
            Not yet recorded. The check above is this module&apos;s exit: a completed
            run records Module T-{mod.number} complete on your Academy record.
          </p>
        ) : (
          <AcademyComplete moduleId={mod.id} moduleNumber={mod.number} />
        )}

        {nextMod ? (
          nextState === "locked" ? (
            <p style={{ marginTop: 12, maxWidth: 680 }}>
              🔒 <b>Module T-{nextMod.number} — {nextMod.title}</b> opens when Module
              T-{mod.number} stands complete on your record.
            </p>
          ) : (
            <p style={{ marginTop: 12 }}>
              <a className="btn" href={academyHref(nextMod)}>
                Module T-{nextMod.number} — {nextMod.title} →
              </a>
            </p>
          )
        ) : academyComplete ? (
          <p style={{ marginTop: 12, maxWidth: 680 }}>
            <b>The Academy&apos;s record closes here.</b> All eleven modules stand
            complete on your Academy record — a training record, never a credential.
          </p>
        ) : (
          <p style={{ marginTop: 12, maxWidth: 680 }}>
            This is the Academy&apos;s last module: when it stands complete, the
            Academy&apos;s record closes here — a training record, never a
            credential.
          </p>
        )}
      </article>
    </div>
  );
}
