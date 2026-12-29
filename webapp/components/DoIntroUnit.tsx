"use client";

import type { ReactNode } from "react";
import { renderInlineText } from "@/lib/companion-render";
import {
  DO_INTRO_CRAFTS,
  DO_INTRO_DOMAINS,
  DO_INTRO_HONEST_CENTER,
  DO_INTRO_NEXT_STEPS,
  DO_INTRO_ORDER_STEPS,
  DO_INTRO_OUTCOMES,
  DO_INTRO_OUTCOMES_HEADING,
  DO_INTRO_PRACTICE,
  DO_INTRO_PROVENANCE,
  DO_INTRO_SECTIONS,
  DO_INTRO_TITLE,
  DO_INTRO_UNIT_SLUG,
  DO_SECTION1_CLOSE,
  DO_SECTION1_LEAD,
  DO_SECTION2_NEIGHBOR,
  DO_SECTION3_CHAPTERS,
  DO_SECTION3_FENCE,
  DO_SECTION3_LEAD,
  DO_SECTION4_BUDGET,
  DO_SECTION4_EQUATION,
  DO_SECTION4_EQUATION_LEAD,
  DO_SECTION4_LEAD,
  DO_SECTION4_METHOD,
  DO_SECTION4_TEACHING,
  DO_SECTION4_THEORY,
  DO_SECTION4_WORKED,
  DO_SECTION5_CANDOR,
  DO_SECTION5_LEAD,
  DO_SECTION6_FENCE,
  DO_SECTION7_CLOSE,
} from "@/lib/do-intro";
import DoIntroNotes from "./DoIntroNotes";

/**
 * DRIVER/OPERATOR INTRO (STEP 0) — The Machine, the
 * Road, the Water: Reading the Driver/Operator Path:
 * the unit's face, the intro family's prose-form mount
 * (the I-8 form — the printed form IS the structure).
 * The draft's seven sections in its own order, every
 * authored string rendered verbatim from
 * lib/do-intro.ts (Eric's SME pass, Nov 6, 2026; PLI
 * fact-check discharged clean, 0 defects).
 *
 * Where this full intro's text differs in SHAPE from
 * the apparatus intros (1–4), the face follows the
 * text, not the twins: no baseline battery, no
 * lessons-with-checks apparatus, no scenario, no
 * games, no flashcard deck, no audio section — the
 * draft authors none, and §5's flashcard passage
 * describes the library's practice stock, not a deck
 * for this unit. The loop's limbs ride in the draft's
 * own mapping (its authoring record): the order (§1) ·
 * the frame (§2) · the map (§3) · added info and
 * deep-dive (§4) · the practice interlock (§5) · the
 * Prove limb as a Notebook self-check (§6 — the five
 * questions as the member's own Notebook entries, on
 * their device, behind the family's fences, with §5's
 * teach-back as the sixth prompt) · the next step (§7).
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

export default function DoIntroUnit({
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
        <h1>{DO_INTRO_TITLE}</h1>
        <P text={DO_INTRO_HONEST_CENTER} k="do-center" />
        <P text={DO_INTRO_OUTCOMES_HEADING} k="do-outcomes-h" />
        <P text={DO_INTRO_OUTCOMES.join(" · ")} k="do-outcomes" />
        <nav className="labchips" aria-label="The unit's sections">
          {DO_INTRO_SECTIONS.map((s) => (
            <a key={s.n} className="optbtn" href={`#section-${s.n}`}>
              {s.n} — {s.name}
            </a>
          ))}
        </nav>
      </section>

      {/* §1 — The operator's order of thought */}
      <Section id="section-1" stage="1 · The operator's order of thought">
        <P text={DO_SECTION1_LEAD} k="s1-lead" />
        <ol className="i1-list">
          {DO_INTRO_ORDER_STEPS.map((step, i) => (
            <li key={i}>{renderInlineText(step, `s1-step-${i}`)}</li>
          ))}
        </ol>
        <P text={DO_SECTION1_CLOSE} k="s1-close" />
      </Section>

      {/* §2 — Two crafts, one seat */}
      <Section id="section-2" stage="2 · Two crafts, one seat">
        {DO_INTRO_CRAFTS.map((para, i) => (
          <P key={i} text={para} k={`s2-craft-${i}`} />
        ))}
        <P text={DO_SECTION2_NEIGHBOR} k="s2-neighbor" />
      </Section>

      {/* §3 — The map: five domains, two chapters */}
      <Section
        id="section-3"
        stage="3 · The map: five domains, two chapters — at the grain the Desk can honestly claim"
      >
        <P text={DO_SECTION3_LEAD} k="s3-lead" />
        <div className="i1-stack">
          {DO_INTRO_DOMAINS.map((domain, i) => (
            <div key={i} className="labcard">
              <P text={domain} k={`s3-domain-${i}`} />
            </div>
          ))}
        </div>
        <P text={DO_SECTION3_CHAPTERS} k="s3-chapters" />
        <P text={DO_SECTION3_FENCE} k="s3-fence" />
      </Section>

      {/* §4 — The math is worked, honestly */}
      <Section id="section-4" stage="4 · The math is worked, honestly">
        <P text={DO_SECTION4_LEAD} k="s4-lead" />
        <P text={DO_SECTION4_TEACHING} k="s4-teaching" />
        <P text={DO_SECTION4_EQUATION_LEAD} k="s4-eq-lead" />
        <div className="labcard">
          <P text={DO_SECTION4_EQUATION} k="s4-equation" />
        </div>
        <P text={DO_SECTION4_BUDGET} k="s4-budget" />
        <div className="labcard">
          <P text={DO_SECTION4_WORKED} k="s4-worked" />
        </div>
        <P text={DO_SECTION4_METHOD} k="s4-method" />
        <P text={DO_SECTION4_THEORY} k="s4-theory" />
      </Section>

      {/* §5 — How practice works here */}
      <Section
        id="section-5"
        stage="5 · How practice works here — and what this track does not yet contain"
      >
        <P text={DO_SECTION5_LEAD} k="s5-lead" />
        <div className="i1-stack">
          {DO_INTRO_PRACTICE.map((item, i) => (
            <div key={i} className="labcard">
              <P text={item} k={`s5-practice-${i}`} />
            </div>
          ))}
        </div>
        <P text={DO_SECTION5_CANDOR} k="s5-candor" />
      </Section>

      {/* §6 — The knowledge check (Prove) */}
      <Section id="section-6" stage="6 · The knowledge check">
        <P text={DO_SECTION6_FENCE} k="s6-fence" className="labnote" />
        <DoIntroNotes unit={DO_INTRO_UNIT_SLUG} memberKey={memberKey} signedIn={signedIn} />
      </Section>

      {/* §7 — Your next step */}
      <Section id="section-7" stage="7 · Your next step">
        <ul className="i1-list">
          {DO_INTRO_NEXT_STEPS.map((step, i) => (
            <li key={i}>{renderInlineText(step, `s7-${i}`)}</li>
          ))}
        </ul>
        <P text={DO_SECTION7_CLOSE} k="s7-close" />
        <P text={DO_INTRO_PROVENANCE} k="do-prov" className="labnote" />
      </Section>
    </div>
  );
}
