"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { renderInlineText } from "@/lib/companion-render";
import {
  INTRO8_COURSES,
  INTRO8_DOORS,
  INTRO8_HONEST_CENTER,
  INTRO8_NEXT_STEPS,
  INTRO8_NOT_FEMA_LINE,
  INTRO8_OUTCOMES,
  INTRO8_OUTCOMES_HEADING,
  INTRO8_PROVENANCE,
  INTRO8_SECTIONS,
  INTRO8_START_STEPS,
  INTRO8_TITLE,
  INTRO8_UNIT_SLUG,
  SECTION1_BODY,
  SECTION3_CLOSE,
  SECTION3_LEAD,
  SECTION4_LEAD,
  SECTION4_NOTES,
  SECTION5_BODY,
  SECTION6_FENCE,
} from "@/lib/intro8";
import Intro8Notes from "./Intro8Notes";

/**
 * INTRO 8 (ORIENTATION) — FEMA EMI: The Federal Ground:
 * the orientation's face, the intro family's
 * orientation-form mount. The printed form IS the
 * structure — the draft's seven sections in its own
 * order, every authored string rendered verbatim from
 * lib/intro8.ts (Eric's SME pass, Nov 5, 2026; PLI
 * fact-check discharged whole, no corrections).
 *
 * Where the orientation's text differs in SHAPE from the
 * full intros, the face follows the text, not the twins:
 * no baseline battery, no lessons-with-checks apparatus,
 * no scenario, no games, no flashcard deck, no audio
 * section — the draft authors none (an orientation is
 * never padded into a class). The loop's substance rides
 * in orientation form: the frame (§§1–2) · the sequence
 * (§3) · the ruled content (§4, the Desk's four in
 * FEMA's chain order) · the wider shelf (§5) · the
 * self-check as the Prove limb (§6 — the four questions
 * as the member's own Notebook entries, on their device,
 * behind the family's fences) · the next step (§7).
 *
 * The ICS settlement stands over the face as it stands
 * over the text: the courses, the exams, and the
 * certificates are FEMA's, taken at FEMA; nothing here
 * offers, issues, or grants an ICS certification of any
 * kind. §7's door button is the estate's own furniture
 * (the Training Division board's button, in its words)
 * pointing where the draft points — into the NIMS
 * TRAINING door.
 *
 * Posture: a member face behind the gate, like the
 * family's — the server shell signs the learner in or
 * shows the sign-in face; the self-check answers are
 * device-local Notebook state, never a server attempt
 * and never reported.
 */

function P({ text, k, className }: { text: string; k: string; className?: string }) {
  return <p className={className}>{renderInlineText(text, k)}</p>;
}

function Section({
  id,
  stage,
  children,
}: {
  id: string;
  stage: string;
  children: ReactNode;
}) {
  return (
    <section id={id} tabIndex={-1} className="card i1-section">
      <h2>{stage}</h2>
      {children}
    </section>
  );
}

export default function Intro8Unit({
  signedIn,
  memberKey,
}: {
  signedIn: boolean;
  /** The member's id — namespaces their Notebook record on
   *  this device (the Notebook is device-first; the key never
   *  leaves the device because the store never does). */
  memberKey: string | null;
}) {
  return (
    <div className="stack">
      <section className="card">
        <h1>{INTRO8_TITLE}</h1>
        <P text={INTRO8_NOT_FEMA_LINE} k="i8-notfema" />
        <P text={INTRO8_HONEST_CENTER} k="i8-center" />
        <P text={INTRO8_OUTCOMES_HEADING} k="i8-outcomes-h" />
        <P text={INTRO8_OUTCOMES.join(" · ")} k="i8-outcomes" />
        <nav className="labchips" aria-label="The orientation's sections">
          {INTRO8_SECTIONS.map((s) => (
            <a key={s.n} className="optbtn" href={`#section-${s.n}`}>
              {s.n} — {s.name}
            </a>
          ))}
        </nav>
      </section>

      {/* §1 — Whose ground it is */}
      <Section id="section-1" stage="1 · Whose ground it is">
        {SECTION1_BODY.map((para, i) => (
          <P key={i} text={para} k={`s1-${i}`} />
        ))}
      </Section>

      {/* §2 — The two doors */}
      <Section id="section-2" stage="2 · The two doors">
        <div className="i1-stack">
          {INTRO8_DOORS.map((door) => (
            <div key={door.id} className="labcard">
              <h3>{door.label}</h3>
              {door.body.map((para, i) => (
                <P key={i} text={para} k={`s2-${door.id}-${i}`} />
              ))}
            </div>
          ))}
        </div>
      </Section>

      {/* §3 — How you actually start (fifteen minutes, once) */}
      <Section id="section-3" stage="3 · How you actually start (fifteen minutes, once)">
        <P text={SECTION3_LEAD} k="s3-lead" />
        <ol className="i1-list">
          {INTRO8_START_STEPS.map((step, i) => (
            <li key={i}>{renderInlineText(step, `s3-step-${i}`)}</li>
          ))}
        </ol>
        <P text={SECTION3_CLOSE} k="s3-close" />
      </Section>

      {/* §4 — The Desk's four, on EMI's ground */}
      <Section id="section-4" stage="4 · The Desk's four, on EMI's ground">
        <P text={SECTION4_LEAD} k="s4-lead" />
        <div className="i1-stack">
          {INTRO8_COURSES.map((course) => (
            <div key={course.code} className="labcard">
              <p>
                <strong>
                  {course.code} — {course.name}.
                </strong>{" "}
                {renderInlineText(course.body, `s4-${course.code}`)}
              </p>
            </div>
          ))}
        </div>
        <P text={SECTION4_NOTES} k="s4-notes" />
      </Section>

      {/* §5 — Beyond the four */}
      <Section id="section-5" stage="5 · Beyond the four">
        {SECTION5_BODY.map((para, i) => (
          <P key={i} text={para} k={`s5-${i}`} />
        ))}
      </Section>

      {/* §6 — The orientation self-check (Prove) */}
      <Section id="section-6" stage="6 · The orientation self-check">
        <P text={SECTION6_FENCE} k="s6-fence" className="labnote" />
        <Intro8Notes unit={INTRO8_UNIT_SLUG} memberKey={memberKey} signedIn={signedIn} />
      </Section>

      {/* §7 — Your next step */}
      <Section id="section-7" stage="7 · Your next step">
        <ul className="i1-list">
          {INTRO8_NEXT_STEPS.map((step, i) => (
            <li key={i}>{renderInlineText(step, `s7-${i}`)}</li>
          ))}
        </ul>
        <p>
          <Link className="btn alt" href="/bureau/training-officer/nims-training">
            Open NIMS Training →
          </Link>
        </p>
        <P text={INTRO8_PROVENANCE} k="i8-prov" className="labnote" />
      </Section>
    </div>
  );
}
