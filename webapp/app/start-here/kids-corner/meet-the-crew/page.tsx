import type { Metadata } from "next";
import Link from "next/link";
import { CHARACTERS } from "@/lib/kids";

/**
 * Meet the Crew — the Junior Fire Academy character gallery
 * (master prompt Phase 3; Dev Tranche 1, 2026-10-22).
 *
 * The five characters are ORIGINAL Desk art (Fence 5): generated
 * through the estate media pipeline, then put through an independent
 * cold anatomy read and an explicit protected-mascot resemblance
 * check before being wired here (results per character in the Dev
 * Tranche 1 record). Rescue is modeled on Lilly, Eric's own dog
 * (directive, Oct 22, 19:38 PDT): a big white fluffy Samoyed-type
 * whose signature pose is her wave — paw raised. An earlier
 * golden-retriever Rescue passed the same gates and is kept on
 * file as an alternate; the breed change materially distances
 * the design from the dalmatian fire-pup references (see record).
 * Character art carries no text and no third-party marks.
 *
 * Names, roles, trait sets, and descriptions are Eric's lineup
 * poster of record (uploaded Oct 22, 2026, 19:36 PDT; d87b6e7d…).
 * The poster's own drawn designs were put through the same two
 * gates: its Rescue (a dalmatian in a red helmet) FAILED the
 * resemblance check — superseded by Eric's Lilly directive above —
 * and its Medic Max carries Star of Life marks; findings and
 * staged redraw direction are in the Dev Tranche 1 record for
 * the seat; the gated art below stands as the serving candidate
 * set meanwhile. Personality/pose depth beyond this
 * first pass (multiple poses, animations, narration) is
 * later-tranche work and is not claimed here.
 */
export const metadata: Metadata = {
  title: "Meet the Crew — Kids Corner",
  alternates: { canonical: "/start-here/kids-corner/meet-the-crew" },
  openGraph: {
    title: "Meet the Crew — Kids Corner",
    description: "Meet the Junior Fire Academy crew: Captain Blaze, Rescue the firehouse dog, Inspector Ember, Medic Max, and Rookie.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Meet the Crew — Kids Corner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Meet the Crew — Kids Corner",
    description: "Meet the Junior Fire Academy crew: Captain Blaze, Rescue the firehouse dog, Inspector Ember, Medic Max, and Rookie.",
    images: ["/og-image.png"],
  },
  description:
    "Meet the Junior Fire Academy crew: Captain Blaze, Rescue the firehouse dog, Inspector Ember, Medic Max, and Rookie.",
};

export default function MeetTheCrewPage() {
  return (
    <div className="kids">
      <nav aria-label="Breadcrumb" className="kids-crumb">
        <Link href="/start-here">Start Here</Link> ›{" "}
        <Link href="/start-here/kids-corner">Kids Corner</Link> ›{" "}
        <span aria-current="page">Meet the Crew</span>
      </nav>

      <header className="kids-subhead">
        <h1>👋 Meet the Crew</h1>
        <p className="kids-welcome">
          These are the friends who learn and play with you at the Junior
          Fire Academy.
        </p>
      </header>

      <div className="kids-crew-grid">
        {CHARACTERS.map((c) => (
          <article key={c.id} className="kids-crew-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.art} alt={c.artDescription} className="kids-crew-art" />
            <h2>{c.name}</h2>
            <p className="kids-crew-role">{c.role}</p>
            <p className="kids-crew-traits">{c.traits}</p>
            <p>{c.description}</p>
          </article>
        ))}
      </div>

      <footer className="kids-foot">
        <Link className="kids-btn kids-btn-back" href="/start-here/kids-corner">
          ⬅ Back to Kids Corner
        </Link>
      </footer>
    </div>
  );
}
