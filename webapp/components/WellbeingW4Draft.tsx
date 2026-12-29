/**
 * W4 — STAGED DRAFT COMPONENT — NOT IMPORTED.
 *
 * STATUS NOTE (corrected Oct 23, 2026, MHB hunt pass — the original
 * staging text below claimed the W4 route did not exist; it does):
 * the W4 page, "Support Systems: Peer Support, CISM, EAP, Chaplains"
 * (IA spec §B2 W4), was BUILT on Oct 22, 2026 as the Stage 1 test
 * build (D-6) at app/profession/wellbeing/support-systems/page.tsx,
 * which imports the content module `webapp/lib/wellbeing-w4-draft.ts`
 * directly as its content source of record — it does NOT render
 * through this component, and static mirrors (support-systems.html)
 * exist in both trees. This component remains what it always was: a
 * staged structural draft, imported by nothing. Publication of the
 * live page still requires Eric's Gate 1 pass; nothing on the page
 * is passed copy.
 *
 * All copy comes from the staged content module
 * `webapp/lib/wellbeing-w4-draft.ts`; every line there — and every
 * block rendered here — carries DRAFT status for Eric's Mental
 * Health pass (Gate 1). Nothing on this page is passed copy.
 *
 * STAGING GUARDS:
 *  - This file is imported by NOTHING. Do not import it into any
 *    page, layout, or index until Eric passes W4 (Gate 1).
 *  - The tab row staged below is staging furniture from the
 *    three-tab era and does NOT match the live pages: the built
 *    pages render the 15-tab WellbeingTabs row, Support Systems
 *    included. Do not treat the row below as a pattern for the
 *    live corner.
 *  - The live page renders inside wellbeing/layout.tsx (Quiet Mode
 *    wrapper, `.quiet-corner`) like every Corner page, and
 *    inherits the Corner's zero-commerce served-page standard.
 *  - NOT on this page, by design: the National Domestic Violence
 *    Hotline (its landing spot is W5 — see the content module's
 *    W4_EXCLUDED_ITEMS) and any screening/assessment link-out (its
 *    candidate landing spots, if Eric rules one, are Help Now /
 *    Resources — likewise recorded in the content module).
 */
import Link from "next/link";
import {
  W4_BLOCKS,
  W4_CRISIS_SHORT_LINE,
  W4_DRAFT_META,
  W4_FIRST_SENTENCES,
  W4_FRAMING_LINE,
  W4_PURPOSE_LINE,
} from "@/lib/wellbeing-w4-draft";

/**
 * DRAFT — staged W4 page structure. Server Component, like the built
 * Corner pages (no client interactivity anywhere in the Corner).
 */
export default function WellbeingW4Draft() {
  return (
    <div data-draft-status="DRAFT" data-staging="not-live-not-linked">
      {/* DRAFT banner — staging furniture only; it is removed when and
          if Eric passes this page and it is promoted to a live route. */}
      <p className="status" data-draft-status="DRAFT">
        STAGED DRAFT — NOT LIVE — {W4_DRAFT_META.stagingState}
      </p>

      <nav aria-label="Breadcrumb">
        <ol style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profession">The Profession</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profession/wellbeing">Mental Health Debriefing</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Support Systems</span></li>
        </ol>
      </nav>

      {/* Corner tab row — the three live tabs only, as built. The
          future Support Systems tab is NOT added here (see header). */}
      <nav className="tabs" aria-label="Mental Health Debriefing — pages">
        <Link className="tab" href="/profession/wellbeing">Mental Health Debriefing</Link>
        <Link className="tab" href="/profession/wellbeing/help-now">Help Now</Link>
        <Link className="tab" href="/profession/wellbeing/resources">Resources</Link>
      </nav>

      <section>
        {/* DRAFT heading — page title verbatim from the §B2 W4 spec. */}
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>{W4_DRAFT_META.title}</h1>
        {/* Standing framing line — the built Corner pattern (W1/W2),
            reproduced verbatim from the content module. Its placement
            on W4 is DRAFT until Eric's W4 pass. */}
        <p className="lede" data-draft-status="DRAFT">
          <b>{W4_FRAMING_LINE}</b>
        </p>
        {/* DRAFT line — page purpose (map page, §B2 W4). */}
        <p data-draft-status={W4_PURPOSE_LINE.status}>{W4_PURPOSE_LINE.text}</p>
      </section>

      {W4_BLOCKS.map((block) => (
        <section
          key={block.id}
          style={{ paddingTop: 0 }}
          data-draft-status={block.status}
          data-w4-block={block.id}
          data-w4-block-number={block.number}
        >
          <article className="card">
            <span className="status">DRAFT — Eric pass owed</span>
            {/* DRAFT heading — block heading from the content module. */}
            <h2>{block.heading}</h2>
            {block.lines.map((line) => (
              // DRAFT line — draft status carried in data on every line.
              <p key={line.text.slice(0, 32)} data-draft-status={line.status}>
                {line.text}
              </p>
            ))}

            {/* Block 5 only — the outside-the-department pointer's
                link to its one home, the Resource Directory (W6),
                per rule X1. This links OUT to a live page; nothing
                links TO this staged draft. */}
            {block.id === "outside-the-department" ? (
              <p data-draft-status="DRAFT">
                <Link href="/profession/wellbeing/resources">Open the Resource Directory →</Link>
                {"  ·  "}
                <Link href="/profession/wellbeing/help-now">Open Help Now →</Link>
              </p>
            ) : null}

            {/* Block 6 only — the three literal first sentences,
                each a DRAFT line in the content module. */}
            {block.id === "how-to-ask"
              ? W4_FIRST_SENTENCES.map((item) => (
                  <p key={item.door} data-draft-status={item.status}>
                    <b>{item.door}:</b> {item.sentence}{" "}
                    <span className="status">DRAFT</span>
                  </p>
                ))
              : null}

            {/* DRAFT — confidentiality note, where the block has one:
                stated only as programs describe it, limits named,
                never guaranteed (W4 must-not-claim discipline). */}
            {block.confidentialityNote ? (
              <p data-draft-status="DRAFT">{block.confidentialityNote}</p>
            ) : null}

            {/* DRAFT — authoring sources for this block (Gate 2). */}
            <p style={{ color: "var(--slate)", fontSize: ".9rem" }} data-draft-status="DRAFT">
              Sources to verify at authoring: {block.sources.join(" · ")}
            </p>
          </article>
        </section>
      ))}

      <section style={{ paddingTop: 0 }}>
        {/* Crisis short line — the built Corner pages' closing pattern,
            verbatim from the content module; placement on W4 is DRAFT. */}
        <p data-draft-status="DRAFT">{W4_CRISIS_SHORT_LINE}</p>
      </section>
    </div>
  );
}
