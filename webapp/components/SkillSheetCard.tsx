import type { SkillSheet } from "@/lib/skillsheet";
import { SKILL_CLEAR_RULE, SKILL_FRAMING } from "@/lib/skillsheet";

/**
 * Desk Skill Sheet — the ship-form renderer (PR-2, Oct 18, 2026).
 *
 * Renders one SkillSheet record through the §2a template, in the
 * design system's card language. The static site and the app render
 * the identical structure from files/practicals/template/
 * skill-sheet.template.html — same sections, same order, same words
 * for the framing lines, so a sheet reads the same on every surface.
 *
 * This component is deliberately NOT routed yet: sheets land on live
 * surfaces per desk when their first batch clears Eric's accuracy
 * pass (PR-1 + the design's §2f sequencing). A sheet whose status is
 * not "passed" renders its DRAFT banner unconditionally — the gate
 * travels with the renderer, not with author discipline.
 *
 * The self-score column is a print-and-mark rubric here; the
 * interactive Skills Check logging flow (reps, break marking, drill
 * prescription, two-clean-reps clear state on /profile) is the PR-1
 * build and plugs into this same structure.
 */
export default function SkillSheetCard({ sheet }: { sheet: SkillSheet }) {
  const draft = sheet.status !== "passed";
  return (
    <article className="card" style={{ marginTop: 16 }}>
      {draft && (
        <p className="badge" style={{ display: "block", marginBottom: 10 }}>
          DRAFT — not published. Awaiting the Desk accuracy pass for batch {sheet.batch}.
        </p>
      )}
      <span className="badge">{sheet.jprRef}</span>
      <h3 style={{ marginTop: 8 }}>{sheet.station}</h3>
      {sheet.editionNote && (
        <p style={{ color: "var(--slate)", fontSize: 14 }}>{sheet.editionNote}</p>
      )}
      <p>
        <b>Objective.</b> {sheet.objective}
      </p>

      <h4>Setup &amp; conditions</h4>
      <ul>
        {sheet.setup.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>

      <h4>The steps, in order</h4>
      <ol>
        {sheet.steps.map((step) => (
          <li key={step.text} style={{ marginBottom: 8 }}>
            {step.text}
            <br />
            <span style={{ color: "var(--slate)", fontSize: 14 }}>
              Evaluator cue: {step.cue}
            </span>
          </li>
        ))}
      </ol>

      <h4>⚠ Critical-fail traps — read before you score yourself</h4>
      <ul>
        {sheet.traps.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>

      <h4>Self-score</h4>
      <p>
        Mark each step ✓ or ✗ as you ran it — honestly; nobody sees this but you.{" "}
        {SKILL_CLEAR_RULE}
      </p>
      <ol>
        {sheet.steps.map((step, i) => (
          <li key={step.text} style={{ marginBottom: 4 }}>
            Step {i + 1}: <span aria-hidden="true">☐</span> clean · <span aria-hidden="true">☐</span> break — note the break point before you re-run.
          </li>
        ))}
      </ol>
      {/* Panel Gate F7 (Oct 18, 2026): one signpost line naming the other
          form of this same sheet, so a student moving between surfaces is
          never confused about why the tool feels different. */}
      <p style={{ color: "var(--slate)", fontSize: 14 }}>
        Same sheet, two forms: here it is a print-and-mark rubric. On the Desk website and
        in the app, the same sheet is the interactive Skills Check — you score each step
        on screen as you run the rep. Same steps, same traps, either way.
      </p>

      <h4>Drill prescription</h4>
      <p>{sheet.drill.text}</p>

      <p style={{ color: "var(--slate)", fontSize: 14 }}>
        {sheet.officialPointer.href ? (
          <a href={sheet.officialPointer.href} rel="noopener noreferrer">{sheet.officialPointer.text}</a>
        ) : (
          sheet.officialPointer.text
        )}
      </p>
      <p style={{ color: "var(--slate)", fontSize: 14 }}>{SKILL_FRAMING}</p>
      <p style={{ color: "var(--slate)", fontSize: 14 }}>
        Confirm this sheet against your program&apos;s current skill sheet before you
        rehearse against it.
      </p>
    </article>
  );
}
