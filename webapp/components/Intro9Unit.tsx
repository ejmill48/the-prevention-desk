"use client";

import type { ReactNode } from "react";
import { renderInlineText } from "@/lib/companion-render";
import {
  INTRO9_COURSE_LINK_LABEL,
  INTRO9_COURSE_LINK_URL,
  INTRO9_HONEST_CENTER,
  INTRO9_NOT_TEEX_LINE,
  INTRO9_OUTCOMES,
  INTRO9_OUTCOMES_HEADING,
  INTRO9_PROVENANCE,
  INTRO9_SECTIONS,
  INTRO9_SINGLE_LINK_LINE,
  INTRO9_TITLE,
  INTRO9_UNIT_SLUG,
  SECTION1_BODY,
  SECTION2_BODY,
  SECTION3_ITEMS,
  SECTION4_ITEMS,
  SECTION5_FENCE,
  SECTION6_BODY,
} from "@/lib/intro9";
import Intro9Notes from "./Intro9Notes";

/**
 * INTRO 9 (BRIDGE) — AWR-160: WMD Awareness, Across the
 * Bridge: the bridge's face, the intro family's
 * orientation-form mount in its bridge instance (the
 * I-8 face, components/Intro8Unit.tsx, is the form of
 * record). The printed form IS the structure — the
 * draft's six sections in its own order, every authored
 * string rendered verbatim from lib/intro9.ts (Eric's
 * SME pass, Nov 5, 2026; PLI fact-check discharged
 * whole).
 *
 * Where the bridge's text differs in SHAPE from the
 * full intros, the face follows the text, not the
 * twins: no baseline battery, no lessons-with-checks
 * apparatus, no scenario, no games, no flashcard deck,
 * no audio section — the draft authors none (a bridge
 * is never padded into a class). The loop's substance
 * rides in bridge form: the frame (the header + §1) ·
 * the alignment (§2) · the mechanics (§3) · the
 * preparation (§4) · the self-check as the Prove limb
 * (§5 — the four questions as the member's own Notebook
 * entries, on their device, behind the family's
 * fences) · the crossing as the FINAL section (§6).
 *
 * The fences stand on the face as authored: TEEX's
 * awareness fence verbatim inside the header's honest
 * center, before anything else; the D-2 posture line
 * at the head (not a TEEX product, no endorsement
 * implied). The piece's ONLY link-out is TEEX's course
 * link, rendered at §6 where the draft slots it —
 * a plain external anchor in the estate's button form;
 * no Desk certification is offered, issued, or implied
 * anywhere on this face: the Desk bridges, never
 * certifies (the ICS/NIMS settlement + D-17).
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

export default function Intro9Unit({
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
        <h1>{INTRO9_TITLE}</h1>
        <P text={INTRO9_NOT_TEEX_LINE} k="i9-notteex" />
        <P text={INTRO9_HONEST_CENTER} k="i9-center" />
        <P text={INTRO9_OUTCOMES_HEADING} k="i9-outcomes-h" />
        <P text={INTRO9_OUTCOMES.join(" · ")} k="i9-outcomes" />
        <P text={INTRO9_SINGLE_LINK_LINE} k="i9-linkline" />
        <nav className="labchips" aria-label="The bridge's sections">
          {INTRO9_SECTIONS.map((s) => (
            <a key={s.n} className="optbtn" href={`#section-${s.n}`}>
              {s.n} — {s.name}
            </a>
          ))}
        </nav>
      </section>

      {/* §1 — What the course is */}
      <Section id="section-1" stage="1 · What the course is">
        {SECTION1_BODY.map((para, i) => (
          <P key={i} text={para} k={`s1-${i}`} />
        ))}
      </Section>

      {/* §2 — The alignment: why this bridge is short */}
      <Section id="section-2" stage="2 · The alignment: why this bridge is short">
        {SECTION2_BODY.map((para, i) => (
          <P key={i} text={para} k={`s2-${i}`} />
        ))}
      </Section>

      {/* §3 — How the eight hours actually run */}
      <Section id="section-3" stage="3 · How the eight hours actually run">
        <ul className="i1-list">
          {SECTION3_ITEMS.map((item, i) => (
            <li key={i}>{renderInlineText(item, `s3-${i}`)}</li>
          ))}
        </ul>
      </Section>

      {/* §4 — Arrive ready (the bridge's preparation) */}
      <Section id="section-4" stage="4 · Arrive ready (the bridge's preparation)">
        <ul className="i1-list">
          {SECTION4_ITEMS.map((item, i) => (
            <li key={i}>{renderInlineText(item, `s4-${i}`)}</li>
          ))}
        </ul>
      </Section>

      {/* §5 — The bridge self-check (Prove) */}
      <Section id="section-5" stage="5 · The bridge self-check">
        <P text={SECTION5_FENCE} k="s5-fence" className="labnote" />
        <Intro9Notes unit={INTRO9_UNIT_SLUG} memberKey={memberKey} signedIn={signedIn} />
      </Section>

      {/* §6 — The crossing (the final section): the provider
          named, the leaving marked, the return anchor named —
          then the piece's single link-out, where the draft
          slots it, and the provenance closing the piece. */}
      <Section id="section-6" stage="6 · The crossing">
        {SECTION6_BODY.map((para, i) => (
          <P key={i} text={para} k={`s6-${i}`} />
        ))}
        <p>
          <a className="btn alt" href={INTRO9_COURSE_LINK_URL}>
            {INTRO9_COURSE_LINK_LABEL}
          </a>
        </p>
        <P text={INTRO9_PROVENANCE} k="i9-prov" className="labnote" />
      </Section>
    </div>
  );
}
