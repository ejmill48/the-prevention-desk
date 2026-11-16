"use client";

import type { ReactNode } from "react";
import { renderInlineText } from "@/lib/companion-render";
import {
  EMT_INTRO_BOOKS,
  EMT_INTRO_CAT_MECHANICS,
  EMT_INTRO_DOMAINS,
  EMT_INTRO_HONEST_CENTER,
  EMT_INTRO_NEXT_STEPS,
  EMT_INTRO_ORDER_STEPS,
  EMT_INTRO_OUTCOMES,
  EMT_INTRO_OUTCOMES_HEADING,
  EMT_INTRO_PRACTICE,
  EMT_INTRO_PROVENANCE,
  EMT_INTRO_SECTIONS,
  EMT_INTRO_STUDY_METHOD,
  EMT_INTRO_TITLE,
  EMT_INTRO_UNIT_SLUG,
  SECTION1_CLOSE,
  SECTION1_LEAD,
  SECTION2_CLOSE,
  SECTION2_LEAD,
  SECTION2_MYTHS,
  SECTION2_MYTHS_LEAD,
  SECTION3_BANK,
  SECTION3_LEAD,
  SECTION3_NOTES,
  SECTION4_LEAD,
  SECTION4_METHOD_LEAD,
  SECTION4_PAIRING,
  SECTION4_STANDARDS,
  SECTION5_LEAD,
  SECTION6_FENCE,
  SECTION7_CLOSE,
} from "@/lib/emt-intro";
import EmtIntroNotes from "./EmtIntroNotes";

/**
 * EMT INTRO (STEP 0) — The Assessment Mind: Reading the
 * EMT Path: the unit's face, the intro family's
 * prose-form mount (the I-8 form — the printed form IS
 * the structure). The draft's seven sections in its own
 * order, every authored string rendered verbatim from
 * lib/emt-intro.ts (Eric's SME pass, Nov 5, 2026; PLI
 * fact-check discharged with its one conform executed
 * in the draft as filed).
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
 * the exam frame early (§2) · the map (§3) · added
 * info and deep-dive (§4) · the practice interlock
 * (§5) · the Prove limb as a Notebook self-check (§6 —
 * the five questions as the member's own Notebook
 * entries, on their device, behind the family's
 * fences, with §5's teach-back as the sixth prompt) ·
 * the next step (§7).
 *
 * Posture: a member face behind the gate, like the
 * family's — the server shell signs the learner in or
 * shows the sign-in face; the self-check answers are
 * device-local Notebook state, never a server attempt
 * and never reported. (The shell and the track-face
 * door are HELD on the placement ruling — the draft
 * settles the track and the Step 0 seat, and names no
 * route segment; this component mounts under the held
 * shell once placement rules, in the I-5 posture.)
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
    <section id={id} className="card i1-section">
      <h2>{stage}</h2>
      {children}
    </section>
  );
}

export default function EmtIntroUnit({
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
        <h1>{EMT_INTRO_TITLE}</h1>
        <P text={EMT_INTRO_HONEST_CENTER} k="emt-center" />
        <P text={EMT_INTRO_OUTCOMES_HEADING} k="emt-outcomes-h" />
        <P text={EMT_INTRO_OUTCOMES.join(" · ")} k="emt-outcomes" />
        <nav className="labchips" aria-label="The unit's sections">
          {EMT_INTRO_SECTIONS.map((s) => (
            <a key={s.n} className="optbtn" href={`#section-${s.n}`}>
              {s.n} — {s.name}
            </a>
          ))}
        </nav>
      </section>

      {/* §1 — The EMT's order of thought */}
      <Section id="section-1" stage="1 · The EMT's order of thought">
        <P text={SECTION1_LEAD} k="s1-lead" />
        <ol className="i1-list">
          {EMT_INTRO_ORDER_STEPS.map((step, i) => (
            <li key={i}>{renderInlineText(step, `s1-step-${i}`)}</li>
          ))}
        </ol>
        <P text={SECTION1_CLOSE} k="s1-close" />
      </Section>

      {/* §2 — The exam that changes as you answer it */}
      <Section id="section-2" stage="2 · The exam that changes as you answer it">
        <P text={SECTION2_LEAD} k="s2-lead" />
        <ul className="i1-list">
          {EMT_INTRO_CAT_MECHANICS.map((item, i) => (
            <li key={i}>{renderInlineText(item, `s2-cat-${i}`)}</li>
          ))}
        </ul>
        <P text={SECTION2_MYTHS_LEAD} k="s2-myths-lead" />
        <P text={SECTION2_MYTHS} k="s2-myths" />
        <P text={SECTION2_CLOSE} k="s2-close" />
      </Section>

      {/* §3 — The map: five domains, honestly weighted */}
      <Section id="section-3" stage="3 · The map: five domains, honestly weighted">
        <P text={SECTION3_LEAD} k="s3-lead" />
        <div className="i1-stack">
          {EMT_INTRO_DOMAINS.map((domain, i) => (
            <div key={i} className="labcard">
              <P text={domain} k={`s3-domain-${i}`} />
            </div>
          ))}
        </div>
        <P text={SECTION3_NOTES} k="s3-notes" />
        <P text={SECTION3_BANK} k="s3-bank" />
      </Section>

      {/* §4 — The two books and the one spine */}
      <Section id="section-4" stage="4 · The two books and the one spine">
        <P text={SECTION4_LEAD} k="s4-lead" />
        <div className="i1-stack">
          {EMT_INTRO_BOOKS.map((book, i) => (
            <div key={i} className="labcard">
              <P text={book} k={`s4-book-${i}`} />
            </div>
          ))}
        </div>
        <P text={SECTION4_PAIRING} k="s4-pairing" />
        <P text={SECTION4_METHOD_LEAD} k="s4-method-lead" />
        <ol className="i1-list">
          {EMT_INTRO_STUDY_METHOD.map((step, i) => (
            <li key={i}>{renderInlineText(step, `s4-method-${i}`)}</li>
          ))}
        </ol>
        <P text={SECTION4_STANDARDS} k="s4-standards" />
      </Section>

      {/* §5 — How practice works here */}
      <Section id="section-5" stage="5 · How practice works here">
        <P text={SECTION5_LEAD} k="s5-lead" />
        <div className="i1-stack">
          {EMT_INTRO_PRACTICE.map((item, i) => (
            <div key={i} className="labcard">
              <P text={item} k={`s5-practice-${i}`} />
            </div>
          ))}
        </div>
      </Section>

      {/* §6 — The knowledge check (Prove) */}
      <Section id="section-6" stage="6 · The knowledge check">
        <P text={SECTION6_FENCE} k="s6-fence" className="labnote" />
        <EmtIntroNotes unit={EMT_INTRO_UNIT_SLUG} memberKey={memberKey} signedIn={signedIn} />
      </Section>

      {/* §7 — Your next step */}
      <Section id="section-7" stage="7 · Your next step">
        <ul className="i1-list">
          {EMT_INTRO_NEXT_STEPS.map((step, i) => (
            <li key={i}>{renderInlineText(step, `s7-${i}`)}</li>
          ))}
        </ul>
        <P text={SECTION7_CLOSE} k="s7-close" />
        <P text={EMT_INTRO_PROVENANCE} k="emt-prov" className="labnote" />
      </Section>
    </div>
  );
}
