import type { Metadata } from "next";
import Link from "next/link";
import WellbeingTabs from "@/components/WellbeingTabs";
import {
  W4_BLOCKS,
  W4_CRISIS_SHORT_LINE,
  W4_FIRST_SENTENCES,
  W4_FRAMING_LINE,
  W4_PURPOSE_LINE,
} from "@/lib/wellbeing-w4-draft";

/**
 * W4 — Support Systems (Stage 1 test build, D-6, Oct 22, 2026).
 *
 * Built from the staged draft module `lib/wellbeing-w4-draft.ts`,
 * which remains the content source of record. Presentation
 * normalizations applied at render, all enumerated in the Stage 1
 * build record: the confidentiality notes' staging prefix ("DRAFT — ")
 * is stripped; Block 6's intro line renders without its staging
 * clause ("each one is marked DRAFT until Eric passes this page");
 * the draft's per-block "verify at authoring" source stagings render
 * as plain source lines. No content line is added; the module's
 * confidentiality discipline (program-described, limits named, never
 * guaranteed) is carried exactly.
 *
 * TEST ENVIRONMENT ONLY: this route exists under Eric's Stage 1
 * approval (test environment). Publication still requires his
 * Gate 1 pass on this page. Exclusions carried from the module:
 * no DV Hotline (its landing spot is W5) and no screening or
 * assessment link-out anywhere on this page.
 */
export const metadata: Metadata = {
  title: "Support Systems: Peer Support, CISM, EAP, Chaplains",
  alternates: { canonical: "/profession/wellbeing/support-systems" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/profession/wellbeing/support-systems",
    locale: "en_US",
    title: "Support Systems: Peer Support, CISM, EAP, Chaplains",
    description: "The map page: the support systems inside and around a department — peer support teams, defusings and debriefings (CISM), your EAP, and chaplains — what each one is and how a person actually uses it.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Support Systems: Peer Support, CISM, EAP, Chaplains" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Support Systems: Peer Support, CISM, EAP, Chaplains",
    description: "The map page: the support systems inside and around a department — peer support teams, defusings and debriefings (CISM), your EAP, and chaplains — what each one is and how a person actually uses it.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Support Systems: Peer Support, CISM, EAP, Chaplains" }],
  },
  description:
    "The map page: the support systems inside and around a department — peer support teams, defusings and debriefings (CISM), your EAP, and chaplains — what each one is and how a person actually uses it.",
};

/** Strip the staged confidentiality notes' "DRAFT — " prefix at render. */
function renderNote(note: string): string {
  return note.replace(/^DRAFT — /, "");
}

/** Block 6's intro line, minus its staging clause (see header note). */
const HOW_TO_ASK_INTRO =
  "“Reach out” is not instructions. If you have decided to talk to someone and the only thing missing is the first sentence, use one of these exactly as written — they were drafted for that moment.";

const BLOCK_SOURCES: Record<string, string> = {
  "peer-support": "Sources: IAFF peer-support program pages.",
  cism: "Sources: ICISF (International Critical Incident Stress Foundation), for CISM structure.",
  eap: "Sources: department and employer EAP published descriptions. No EAP figure or session count is printed on this page.",
  chaplains: "Sources: department chaplain program descriptions.",
  "outside-the-department": "Sources: this section's Resource Directory (W6) and Help Now (W2) — entries live in those one homes.",
  "how-to-ask": "The three sentences are original Desk drafting, written for this page.",
};

export default function SupportSystemsPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/profession">The Profession</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/profession/wellbeing">Mental Health Debriefing</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Support Systems</span></li>
        </ol>
      </nav>
      <WellbeingTabs current="/profession/wellbeing/support-systems" />
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>
          🧭 Support Systems: Peer Support, CISM, EAP, Chaplains
        </h1>
        <p className="lede">
          <b>{W4_FRAMING_LINE}</b>
        </p>
        <p>{W4_PURPOSE_LINE.text}</p>
      </section>

      {W4_BLOCKS.map((block) => (
        <section key={block.id} style={{ paddingTop: 0 }}>
          <article className="card">
            <h2>{block.heading}</h2>
            {block.id === "how-to-ask" ? (
              <>
                <p>{HOW_TO_ASK_INTRO}</p>
                {W4_FIRST_SENTENCES.map((item) => (
                  <p key={item.door}>
                    <b>{item.door}:</b> {item.sentence}
                  </p>
                ))}
              </>
            ) : (
              block.lines.map((line) => <p key={line.text.slice(0, 32)}>{line.text}</p>)
            )}
            {block.id === "outside-the-department" ? (
              <p>
                <Link href="/profession/wellbeing/resources">Open the Resource Directory →</Link>
                {"  ·  "}
                <Link href="/profession/wellbeing/help-now">Open Help Now →</Link>
              </p>
            ) : null}
            {block.confidentialityNote ? <p>{renderNote(block.confidentialityNote)}</p> : null}
            <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>{BLOCK_SOURCES[block.id]}</p>
          </article>
        </section>
      ))}

      <section style={{ paddingTop: 0 }}>
        <p>{W4_CRISIS_SHORT_LINE}</p>
      </section>
    </>
  );
}
